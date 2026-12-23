import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useCanManage } from 'src/auth/hooks';
import { ModuleSlug } from 'src/auth/permissions';
import LoadingButton from '@mui/lab/LoadingButton';

import { useParams, useRouter, useSearchParams } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { DashboardContent } from 'src/layouts/dashboard';
import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';
import { LoadingScreen } from 'src/components/loading-screen';

import { useBoolean } from 'src/hooks/use-boolean';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { getOwnerOrganizationId } from 'src/sections/branch/utils';
import { useGetPeepFloorSummaryQuery } from 'src/store/Reducer/peep-floor-plan-api';
import { getZipActionState, usePeepZipExport } from 'src/sections/floor-plans/peep-export-dialog';
import { mockBranches } from 'src/sections/branch/mocks/data';
import { PEEP_RECORDS } from 'src/sections/peep-records/mocks/data';
import { createMockFloor, mockFloors, getFloorStatusMeta } from 'src/sections/floor-plans/mocks/data';
import { FloorCreateModal } from 'src/sections/floor-plans/floor-create-modal';
import { FloorPlanTableCard } from 'src/sections/floor-plans/floor-plan-table-card';
import { AnalyticsCurrentVisits } from 'src/sections/overview/analytics/analytics-current-visits';
import { getAssignedBranch } from './utils';

// ----------------------------------------------------------------------

const EMPTY_LEVELS = { low: 0, medium: 0, high: 0, total: 0 };

export function OrgRollupSiteDetail({
  site: siteProp,
  levels: levelsProp,
  ownerDashboard = true,
}) {
  const theme = useTheme();
  const canManagePeep = useCanManage(ModuleSlug.PEEP_FLOOR_PLAN);
  const params = useParams();
  const currentSiteId = siteProp?._id || params.siteId;
  const base = ownerDashboard ? paths.owner : paths.siteManager;

  const { user } = useSelector((state) => state.user);
  const { organizationId: currentOrgId, user: currentUser } = useCurrentOrganization();
  const organizationId = currentOrgId || getOwnerOrganizationId(user);
  const assignedBranch = getAssignedBranch(currentUser || user);
  const assignedBranchId = assignedBranch?.id;
  const siteManagerSiteAllowed =
    ownerDashboard || Boolean(assignedBranchId && currentSiteId === assignedBranchId);

  // Fetch site-scoped PEEP & floor summary
  const { data: summaryData, isLoading, refetch: refetchSummary } = useGetPeepFloorSummaryQuery(
    {
      organizationId,
      branchId: currentSiteId,
    },
    { skip: !organizationId || !currentSiteId || !siteManagerSiteAllowed }
  );

  const site = useMemo(() => {
    if (siteProp) return siteProp;
    if (summaryData?.site) return summaryData.site;
    const foundInSites = summaryData?.sites?.find(
      (s) => (s.branch?._id || s.site?._id || s._id) === currentSiteId
    );
    if (foundInSites) return foundInSites.branch || foundInSites.site || foundInSites;
    if (!ownerDashboard) return assignedBranchId === currentSiteId ? assignedBranch : null;
    return mockBranches.find((branch) => branch._id === currentSiteId);
  }, [siteProp, summaryData, currentSiteId, ownerDashboard, assignedBranchId, assignedBranch]);

  const levels = useMemo(() => {
    if (levelsProp) return levelsProp;
    if (summaryData?.levels) {
      const low = summaryData.levels.low ?? 0;
      const medium = summaryData.levels.medium ?? 0;
      const high = summaryData.levels.high ?? 0;
      const total = summaryData.levels.total ?? (low + medium + high);
      return { low, medium, high, total };
    }
    const foundInSites = summaryData?.sites?.find(
      (s) => (s.branch?._id || s.site?._id || s._id) === currentSiteId
    );
    if (foundInSites?.levels) {
      const low = foundInSites.levels.low ?? 0;
      const medium = foundInSites.levels.medium ?? 0;
      const high = foundInSites.levels.high ?? 0;
      const total = foundInSites.levels.total ?? (low + medium + high);
      return { low, medium, high, total };
    }
    if (!currentSiteId) return EMPTY_LEVELS;
    if (!ownerDashboard) return EMPTY_LEVELS;

    const counts = { low: 0, medium: 0, high: 0, total: 0 };
    PEEP_RECORDS.filter((r) => r.branchId === currentSiteId).forEach((record) => {
      if (record.peepLevel && counts[record.peepLevel] !== undefined) {
        counts[record.peepLevel] += 1;
      }
      counts.total += 1;
    });
    return counts;
  }, [levelsProp, summaryData, currentSiteId, ownerDashboard]);

  const floorPlansList = useMemo(() => {
    if (Array.isArray(summaryData?.floorPlans)) {
      return summaryData.floorPlans;
    }
    const foundInSites = summaryData?.sites?.find(
      (s) => (s.branch?._id || s.site?._id || s._id) === currentSiteId
    );
    if (Array.isArray(foundInSites?.floorsSummary?.floors)) {
      return foundInSites.floorsSummary.floors;
    }
    if (!currentSiteId) return [];
    if (!ownerDashboard) return [];

    return mockFloors.filter((f) => f.branchId === currentSiteId);
  }, [summaryData, currentSiteId, ownerDashboard]);

  // --- Add floor ------------------------------------------------------------
  const createOpen = useBoolean();
  const [reloadKey, setReloadKey] = useState(0);

  // Mirrors the Floor Plans page: the table refreshes via the FloorPlans tag,
  // the summary (right-side floor list) lives in another slice so refetch it.
  const handleCreateSuccess = useCallback(
    (payload) => {
      createMockFloor(payload);
      setReloadKey((key) => key + 1);
      if (organizationId && currentSiteId && siteManagerSiteAllowed) {
        refetchSummary();
      }
    },
    [organizationId, currentSiteId, siteManagerSiteAllowed, refetchSummary]
  );

  // --- PEEP ZIP export --------------------------------------------------------
  // The header button follows this site's `peepExport` from the summary; floor rows follow
  // their own `peepExport` when the floor list sends one. Tracking and the dialog live in
  // PeepExportProvider (dashboard layout), so they carry on across pages.
  // Keys: `site:<branchId>` and `floor:<floorPlanId>`. A notification link (?exportId=…) opens
  // that export's dialog.
  const router = useRouter();
  const searchParams = useSearchParams();
  const notifiedExportId = searchParams.get('exportId');
  const {
    startExport,
    busyKey: exportBusyKey,
    trackedKey: exportTrackedKey,
    trackedStatus: exportTrackedStatus,
    disabledKeys: exportDisabledKeys,
  } = usePeepZipExport(organizationId, {
    notifiedExportId,
    // Drop ?exportId once it is tracked, so a refresh doesn't track it again.
    onNotifiedTracked: () => router.replace(window.location.pathname),
  });

  const siteExportKey = `site:${site?._id || currentSiteId}`;
  // Floor keys are `floor:<floorPlanId>`; the floor table works with plain floor ids.
  const floorIdOf = (key) => (key?.startsWith('floor:') ? key.slice('floor:'.length) : null);
  const exportDisabledFloorIds = useMemo(
    () => new Set([...exportDisabledKeys].map(floorIdOf).filter(Boolean)),
    [exportDisabledKeys]
  );
  const trackedFloorId = floorIdOf(exportTrackedKey);

  const sitePeepExport =
    summaryData?.peepExport ||
    summaryData?.site?.peepExport ||
    summaryData?.sites?.find((s) => (s.branch?._id || s.site?._id || s._id) === currentSiteId)?.peepExport ||
    null;

  const handleExport = useCallback(
    (floor) => {
      const floorPlanId = floor ? floor.id || floor._id : undefined;
      startExport({
        key: floorPlanId ? `floor:${floorPlanId}` : siteExportKey,
        branchId: site?._id || currentSiteId,
        floorPlanId,
        title: floor ? `${site?.name || 'Site'}: ${floor.name} ZIP` : `${site?.name || 'Site'}: site ZIP`,
        // A floor uses its own `peepExport` when the floor list sends one.
        peepExport: floor ? floor.peepExport || null : sitePeepExport,
      });
    },
    [currentSiteId, site, siteExportKey, sitePeepExport, startExport]
  );

  // The site ZIP state: the tracked site export's first, else the list's. The header button
  // shows it, and so do floor rows that have no state of their own.
  const siteZipStatus = (exportTrackedKey === siteExportKey && exportTrackedStatus) || sitePeepExport?.status || null;
  const siteZip = getZipActionState({
    status: siteZipStatus,
    hasData: (levels?.total ?? 0) > 0,
    blocked: exportDisabledKeys.has(siteExportKey),
    busy: exportBusyKey === siteExportKey,
  });

  if (!siteManagerSiteAllowed) {
    return (
      <DashboardContent>
        <CustomBreadcrumbs
          heading="Site Not Available"
          links={[
            { name: 'Dashboard', href: base.root },
            { name: 'PEEP & Floor Plans', href: base.peepAndFloorPlans.root },
            { name: 'Site' },
          ]}
          sx={{ mb: 3 }}
        />
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Site not available</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            This site is not assigned to your account.
          </Typography>
          <Button component={RouterLink} href={base.peepAndFloorPlans.root} variant="contained">
            Back to PEEP &amp; Floor Plans
          </Button>
        </Card>
      </DashboardContent>
    );
  }

  if (isLoading) {
    return (
      <DashboardContent>
        <LoadingScreen sx={{ py: 10 }} />
      </DashboardContent>
    );
  }

  if (!site) {
    return (
      <DashboardContent>
        <CustomBreadcrumbs
          heading="Site Not Found"
          links={[
            { name: 'Dashboard', href: base.root },
            { name: 'PEEP & Floor Plans', href: base.peepAndFloorPlans.root },
            { name: 'Site' },
          ]}
          sx={{ mb: 3 }}
        />
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Site not found</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
            The requested site could not be found or you do not have permission to view it.
          </Typography>
          <Button component={RouterLink} href={base.peepAndFloorPlans.root} variant="contained">
            Back to PEEP &amp; Floor Plans
          </Button>
        </Card>
      </DashboardContent>
    );
  }

  return (
    <DashboardContent>
      <Box sx={{ mb: 2 }}>
        <Button
          component={RouterLink}
          href={base.peepAndFloorPlans.root}
          size="small"
          color="primary"
          startIcon={<Iconify icon="eva:arrow-ios-back-fill" />}
        >
          Back
        </Button>
      </Box>

      <CustomBreadcrumbs
        heading={site.name}
        sx={{
          mb: { xs: 3, md: 5 },
          '& .MuiTypography-h4': { textTransform: 'capitalize' },
          '& .MuiBreadcrumbs-li': { textTransform: 'capitalize' },
        }}
        links={[
          { name: 'Dashboard', href: base.root },
          { name: 'PEEP & Floor Plans', href: base.peepAndFloorPlans.root },
          { name: site.name },
        ]}
        action={
          <Stack direction="row" spacing={1.5}>
            <LoadingButton
              variant="outlined"
              color={siteZip.color || 'primary'}
              loading={siteZip.loading}
              loadingPosition="start"
              disabled={siteZip.disabled}
              onClick={() => handleExport()}
              // Preparing: the hourglass flips. Ready: the green download icon.
              startIcon={<Iconify icon={siteZip.icon} />}
              sx={siteZip.sx}
              title={siteZip.tooltip}
            >
              {siteZip.label}
            </LoadingButton>
            {canManagePeep && (
              <Button
                variant="contained"
                color="primary"
                onClick={createOpen.onTrue}
                startIcon={<Iconify icon="mingcute:add-line" />}
              >
                Add Floor
              </Button>
            )}
          </Stack>
        }
      />

      <FloorPlanTableCard
        ownerDashboard={ownerDashboard}
        organizationId={organizationId}
        branchId={site._id || currentSiteId}
        canManage={canManagePeep}
        reloadKey={reloadKey}
        onExportFloor={handleExport}
        exportingFloorId={floorIdOf(exportBusyKey)}
        exportDisabledFloorIds={exportDisabledFloorIds}
        siteZipStatus={siteZipStatus}
        trackedExport={
          trackedFloorId ? { floorPlanId: trackedFloorId, status: exportTrackedStatus } : null
        }
        sx={{ mb: 3 }}
      />


      <Card>
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ textTransform: 'capitalize' }}>{site.name}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
            {levels.total} {levels.total === 1 ? 'resident' : 'residents'} with a PEEP record
          </Typography>

          <Grid container spacing={3}>
            <Grid xs={12} md={5}>
              <AnalyticsCurrentVisits
                title="PEEP level breakdown"
                chart={{
                  colors: [theme.palette.success.main, theme.palette.warning.main, theme.palette.error.main],
                  series: [
                    { label: 'Low', value: levels.low },
                    { label: 'Medium', value: levels.medium },
                    { label: 'High', value: levels.high },
                  ],
                }}
              />
            </Grid>

            <Grid xs={12} md={7}>
              <Typography variant="subtitle2" sx={{ mb: 1.5 }}>
                Floor plans
              </Typography>

              {floorPlansList.length ? (
                <Stack spacing={1.5} divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
                  {floorPlansList.map((floor) => {
                    const statusMeta = getFloorStatusMeta(floor.status);
                    return (
                      <Stack
                        key={floor._id || floor.id}
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                      >
                        <Stack>
                          <Typography variant="body2" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                            {floor.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {floor.pinsCount || 0} pins placed
                          </Typography>
                        </Stack>

                        <Label color={statusMeta.color}>{statusMeta.label}</Label>
                      </Stack>
                    );
                  })}
                </Stack>
              ) : (
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  No floors set up for this site yet.
                </Typography>
              )}
            </Grid>
          </Grid>
        </Box>
      </Card>

      <FloorCreateModal
        open={createOpen.value}
        onClose={createOpen.onFalse}
        siteOptions={[{ value: site._id || currentSiteId, label: site.name }]}
        defaultBranchId={site._id || currentSiteId}
        ownerDashboard={ownerDashboard}
        lockSite
        onSuccess={handleCreateSuccess}
      />
    </DashboardContent>
  );
}