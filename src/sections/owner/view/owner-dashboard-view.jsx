import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';

import { CONFIG } from 'src/config-global';
import { varAlpha } from 'src/theme/styles';
import { Iconify } from 'src/components/iconify';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { DashboardContent } from 'src/layouts/dashboard';
import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { AnalyticsActiveModules } from 'src/sections/overview/analytics/analytics-active-modules';
import { AnalyticsConversionRates } from 'src/sections/overview/analytics/analytics-conversion-rates';
import { AnalyticsLeaveBreakdownList } from 'src/sections/overview/analytics/analytics-leave-breakdown-list';
import { AnalyticsFireDrills } from 'src/sections/overview/analytics/analytics-fire-drills';
import { AnalyticsOrderTimeline } from 'src/sections/overview/analytics/analytics-order-timeline';
import { DashboardGlanceTable } from 'src/sections/overview/analytics/dashboard-glance-table';
import { AnalyticsWebsiteVisits } from 'src/sections/overview/analytics/analytics-website-visits';
import {
  ALL_BRANCHES_VALUE,
  OwnerBranchSelect,
  useOwnerBranchFilter,
} from 'src/sections/branch/owner-branch-select';
import { CourseWidgetSummary } from 'src/sections/overview/course/course-widget-summary';
import { TempyConnectCard } from 'src/sections/tempy-connection/tempy-connect-card';
import { useGetOrganizationDashboardQuery } from 'src/store/Reducer/organizations-api';

import { DashboardWidgetSkeleton } from '../dashboard-widget-skeleton';
import { EmptyDashboardCard } from '../empty-dashboard-card';
import { mapOwnerDashboard } from '../map-dashboard';
import { OwnerDashboardCard } from '../owner-dashboard-card';
import { OwnerResidentEvacuation } from '../owner-resident-evacuation';
import { OwnerPeepReviews } from '../peeps/owner-peep-reviews';
import { OwnerWorkspaceAreas } from '../workspace/owner-workspace-areas';
import { OwnerComplianceTrackers } from '../compliance/owner-compliance-trackers';

// ----------------------------------------------------------------------

const GLANCE_CARD_HEIGHT = 380;

const icon = (name) => `${CONFIG.site.basePath}/assets/icons/navbar/${name}.svg`;

const SUMMARY_CARD_GRID = { xs: 12, sm: 6, md: 2.4 };

const PERIOD_OPTIONS = [
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'quarter', label: 'This quarter' },
];

// Period pill → `period` query value (dashboard and compliance trackers APIs).
const PERIOD_API_VALUE = { week: 'thisWeek', month: 'thisMonth', quarter: 'thisQuarter' };

// Staff by department: staff counts are whole numbers, and a few departments should not
// stretch into one huge bar. Passed through the chart's `options` override (shallow merge,
// so xaxis/plotOptions repeat the shared component's settings).
function staffByDepartmentOptions(categories, values) {
  const maxValue = Math.max(1, ...values);
  const tickAmount = maxValue <= 5 ? maxValue : 5;
  const max = maxValue <= 5 ? maxValue : Math.ceil(maxValue / 5) * 5;
  // ~28px bars: about 280px of plot height is shared by the rows.
  const barHeight = `${Math.min(48, Math.round((28 / (280 / Math.max(categories.length, 1))) * 100))}%`;

  return {
    xaxis: {
      categories,
      min: 0,
      max,
      tickAmount,
      labels: { formatter: (value) => `${Math.round(value)}` },
    },
    plotOptions: {
      bar: { horizontal: true, borderRadius: 2, barHeight, dataLabels: { position: 'top' } },
    },
  };
}

const WORKSPACE_TABS = [
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'compliance', label: 'Compliance trackers' },
  { value: 'peeps', label: 'PEEPs' },
  { value: 'all', label: 'All workspace areas' },
];

export function OwnerDashboardView() {
  const { user } = useSelector((state) => state.user);
  const router = useRouter();
  const { organizationId } = useCurrentOrganization();
  const { branchId, onBranchChange } = useOwnerBranchFilter();
  const [period, setPeriod] = useState('week');
  const [workspaceTab, setWorkspaceTab] = useState('dashboard');
  // currentData: show the loading state, not the previous site/period, while the new one loads.
  const { currentData: data, isFetching } = useGetOrganizationDashboardQuery(
    {
      organizationId,
      period: PERIOD_API_VALUE[period],
      branchId: branchId === ALL_BRANCHES_VALUE ? undefined : branchId,
    },
    // Always hit the API on a period/site switch, even when that combination is still cached.
    { skip: !organizationId, refetchOnMountOrArgChange: true }
  );

  const loading = !organizationId || (isFetching && !data);
  const dashboard = useMemo(() => mapOwnerDashboard(data), [data]);
  const { summary } = dashboard;

  return (
    <DashboardContent maxWidth="xl">
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', md: 'flex-start' }}
        justifyContent="space-between"
        sx={{ mt: { xs: 2, md: 3 }, mb: { xs: 3, md: 5 } }}
      >
        {/* Title, subtitle and period pills share one equal 12px gap. */}
        <Stack spacing={1.5} alignItems="flex-start">
          <Typography variant="h4" sx={{ lineHeight: 1.2 }}>
            Hi, {user?.basicInfo?.name || 'Owner'} 👋
          </Typography>
          <Typography
            variant="body1"
            sx={{ color: 'text.secondary', lineHeight: 1.5, maxWidth: 560 }}
          >
            A clear operational view across your care homes, people and shifts.
          </Typography>

          {/* Period pills: drive the dashboard and compliance trackers `period` query. */}
          <ToggleButtonGroup
            exclusive
            value={period}
            onChange={(event, next) => next && setPeriod(next)}
            sx={{
              gap: 0.5,
              border: 0,
              bgcolor: 'transparent',
              flexWrap: 'wrap',
              '& .MuiToggleButtonGroup-grouped': {
                m: 0,
                border: 0,
                borderRadius: '10px !important',
              },
            }}
          >
            {PERIOD_OPTIONS.map((option) => (
              <ToggleButton
                key={option.value}
                value={option.value}
                sx={{
                  px: 2,
                  py: 0.875,
                  fontSize: 14,
                  fontWeight: 700,
                  lineHeight: 1.5,
                  whiteSpace: 'nowrap',
                  color: 'text.secondary',
                  '&:hover': { bgcolor: 'action.hover' },
                  '&.Mui-selected, &.Mui-selected:hover': {
                    color: 'background.paper',
                    bgcolor: 'text.primary',
                  },
                }}
              >
                {option.label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          {/* All workspace areas is not site-scoped, so the Site filter is hidden there. */}
          {workspaceTab !== 'all' && (
            <OwnerBranchSelect value={branchId} onChange={onBranchChange} />
          )}
          {/* Static for now: export behaviour to be added later. */}
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<Iconify icon="solar:export-bold" />}
          >
            Export overview
          </Button>
        </Stack>
      </Stack>

      {/* Workspace tabs. */}
      <Card
        sx={{
          mb: 3,
          px: 1.5,
          py: 1.25,
          gap: 1.5,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {WORKSPACE_TABS.map((tab) => (
            <ButtonBase
              key={tab.value}
              disabled={tab.disabled}
              onClick={() => setWorkspaceTab(tab.value)}
              sx={{
                px: 2,
                py: 1,
                fontSize: 14,
                fontWeight: 700,
                borderRadius: '10px',
                color: 'text.secondary',
                '&:hover': { bgcolor: 'action.hover' },
                ...(workspaceTab === tab.value && {
                  color: 'primary.main',
                  bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.12),
                  '&:hover': {
                    bgcolor: (theme) => varAlpha(theme.vars.palette.primary.mainChannel, 0.16),
                  },
                }),
                '&.Mui-disabled': { color: 'text.secondary' },
              }}
            >
              {tab.label}
            </ButtonBase>
          ))}
        </Stack>
      </Card>

      {workspaceTab === 'compliance' && (
        <OwnerComplianceTrackers period={PERIOD_API_VALUE[period]} branchId={branchId} />
      )}

      {workspaceTab === 'peeps' && <OwnerPeepReviews branchId={branchId} />}

      {workspaceTab === 'all' && <OwnerWorkspaceAreas />}

      {workspaceTab === 'dashboard' && (
      <>
      <TempyConnectCard usagePath={paths.owner.tempyConnection} sx={{ mb: 3 }} />

      <Grid container spacing={3}>
        <Grid {...SUMMARY_CARD_GRID}>
          <CourseWidgetSummary
            title="Total Staff"
            total={summary.totalStaff}
            color="primary"
            icon={icon('ic-job')}
            loading={loading}
            onClick={loading ? undefined : () => router.push(paths.owner.staffProfiles.root)}
            sx={{ cursor: loading ? 'default' : 'pointer', width: 1 }}
          />
        </Grid>

        <Grid {...SUMMARY_CARD_GRID}>
          <CourseWidgetSummary
            title="Total Residents"
            total={summary.totalResidents}
            color="success"
            icon={icon('ic-user')}
            loading={loading}
            onClick={loading ? undefined : () => router.push(paths.owner.residents.root)}
            sx={{ cursor: loading ? 'default' : 'pointer', width: 1 }}
          />
        </Grid>

        <Grid {...SUMMARY_CARD_GRID}>
          <CourseWidgetSummary
            title="Today Visitors"
            total={summary.todayVisitors}
            color="warning"
            icon={icon('ic-calendar')}
            loading={loading}
            onClick={loading ? undefined : () => router.push(paths.owner.directory.root)}
            sx={{ cursor: loading ? 'default' : 'pointer', width: 1 }}
          />
        </Grid>

        <Grid {...SUMMARY_CARD_GRID}>
          <CourseWidgetSummary
            title="Total Contractors"
            total={summary.totalContractors}
            color="info"
            icon={icon('ic-analytics')}
            loading={loading}
            onClick={loading ? undefined : () => router.push(paths.owner.directory.root)}
            sx={{ cursor: loading ? 'default' : 'pointer', width: 1 }}
          />
        </Grid>

        <Grid {...SUMMARY_CARD_GRID}>
          <CourseWidgetSummary
            title="Total Professionals"
            total={summary.totalProfessionals}
            color="primary"
            icon={icon('ic-users')}
            loading={loading}
            onClick={loading ? undefined : () => router.push(paths.owner.directory.root)}
            sx={{ cursor: loading ? 'default' : 'pointer', width: 1 }}
          />
        </Grid>

        {/* Second row: always starts on its own line below the cards above */}
        <Grid xs={12} container spacing={3}>
          <Grid {...SUMMARY_CARD_GRID}>
            <CourseWidgetSummary
              title="Active sites"
              total={summary.activeSites}
              color="primary"
              icon={icon('ic-booking')}
              loading={loading}
              onClick={loading ? undefined : () => router.push(paths.owner.sites.root)}
              sx={{ cursor: loading ? 'default' : 'pointer', width: 1 }}
            />
          </Grid>

          <Grid {...SUMMARY_CARD_GRID}>
            <CourseWidgetSummary
              title="Agency shifts filled"
              total={summary.agencyShiftsFilled}
              color="info"
              icon={icon('ic-check')}
              loading={loading}
              onClick={loading ? undefined : () => router.push(paths.owner.shifts.root)}
              sx={{ cursor: loading ? 'default' : 'pointer', width: 1 }}
            />
          </Grid>
        </Grid>

        <Grid xs={12} md={6} lg={8}>
          <OwnerDashboardCard href={paths.owner.attendance.root} linkLabel="Open attendance" hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton titleWidth={120} subheaderWidth={200} variant="chart" />
          ) : dashboard.hasAttendance ? (
            <AnalyticsWebsiteVisits
              title="Attendance"
              subheader="Present vs absent this week"
              chart={{
                categories: dashboard.attendance.categories,
                series: dashboard.attendance.series,
                options: {
                  tooltip: {
                    y: {
                      formatter: (value) => (value == null ? '—' : `${value}`),
                    },
                  },
                },
              }}
            />
          ) : (
            <EmptyDashboardCard title="Attendance" subheader="Present vs absent this week" />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6} lg={4}>
          {/* Leave breakdown already has its own Collapse button. */}
          <OwnerDashboardCard
            href={paths.owner.leaveRequests.root}
            linkLabel="Open leave requests"
            collapsible={false}
            hideControls={loading}
          >
          {loading ? (
            <DashboardWidgetSkeleton titleWidth={140} subheaderWidth={180} variant="list" />
          ) : dashboard.hasLeave ? (
            <AnalyticsLeaveBreakdownList
              title="Leave breakdown"
              subheader="Share of leave by category"
              list={dashboard.leaveBreakdown}
              sx={{ height: 1, width: 1 }}
            />
          ) : (
            <EmptyDashboardCard title="Leave breakdown" />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6}>
          <OwnerDashboardCard href={paths.owner.departments.root} linkLabel="Open departments" hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton titleWidth={180} subheaderWidth={240} variant="bars" />
          ) : dashboard.hasStaffByDepartment ? (
            <AnalyticsConversionRates
              title="Staff by department"
              subheader={`${dashboard.staffByDepartment.total} staff across the organization`}
              chart={{
                categories: dashboard.staffByDepartment.categories,
                series: dashboard.staffByDepartment.series,
                options: staffByDepartmentOptions(
                  dashboard.staffByDepartment.categories,
                  dashboard.staffByDepartment.series[0]?.data ?? []
                ),
              }}
            />
          ) : (
            <EmptyDashboardCard
              title="Staff by department"
              subheader={`${dashboard.staffByDepartment.total} staff across the organization`}
            />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6}>
          <OwnerDashboardCard hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton titleWidth={170} subheaderWidth={210} variant="bars" />
          ) : dashboard.hasWorkforce ? (
            <AnalyticsConversionRates
              title="Workforce overview"
              subheader="This month, organization-wide"
              chart={{
                categories: dashboard.workforceOverview.categories,
                series: dashboard.workforceOverview.series,
              }}
            />
          ) : (
            <EmptyDashboardCard
              title="Workforce overview"
              subheader="This month, organization-wide"
            />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6}>
          {/* The evacuation card already links to PEEP & Floor Plans itself. */}
          <OwnerDashboardCard
            href={paths.owner.peepAndFloorPlans.root}
            linkLabel="Open PEEP summary"
            hideControls={loading}
          >
          {loading ? (
            <DashboardWidgetSkeleton titleWidth={200} subheaderWidth={150} variant="list" />
          ) : (
            <OwnerResidentEvacuation
              evacuation={data?.evacuationRisk}
              totalResidents={data?.summary?.totalResidents}
            />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6}>
          <OwnerDashboardCard hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton titleWidth={140} subheaderWidth={240} variant="chips" />
          ) : dashboard.hasModules ? (
            <AnalyticsActiveModules
              title="Active modules"
              subheader={`${dashboard.activeModules.filter((item) => item.enabled).length} of ${dashboard.activeModules.length} currently entitled`}
              modules={dashboard.activeModules}
              sx={{ height: 1 }}
            />
          ) : (
            <EmptyDashboardCard
              title="Active modules"
              subheader="Currently entitled for this organization"
            />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6} lg={4}>
          <OwnerDashboardCard href={paths.owner.fireDrills} linkLabel="Open fire drills" hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton titleWidth={110} subheaderWidth={170} variant="stats" />
          ) : (
            <AnalyticsFireDrills
              title="Fire drills"
              subheader="Org-wide, this quarter"
              completed={dashboard.fireDrills.completed}
              overdueSites={dashboard.fireDrills.overdueSites}
              sx={{ height: 1 }}
            />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6} lg={4}>
          <OwnerDashboardCard href={paths.owner.teamCompliance} linkLabel="Open compliance" hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton
              titleWidth={120}
              subheaderWidth={140}
              variant="table"
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          ) : dashboard.hasCompliance ? (
            <DashboardGlanceTable
              title="Compliance"
              subheader={`${dashboard.compliance.scoreLabel} compliant · Org-wide`}
              columns={dashboard.compliance.columns}
              rows={dashboard.compliance.rows}
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          ) : (
            <EmptyDashboardCard
              title="Compliance"
              subheader="Org-wide"
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6} lg={4}>
          <OwnerDashboardCard href={paths.owner.training} linkLabel="Open staff training" hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton
              titleWidth={140}
              subheaderWidth={140}
              variant="table"
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          ) : dashboard.hasTraining ? (
            <DashboardGlanceTable
              title="Staff Training"
              subheader={`${dashboard.training.scoreLabel} compliant · Org-wide`}
              columns={dashboard.training.columns}
              rows={dashboard.training.rows}
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          ) : (
            <EmptyDashboardCard
              title="Staff Training"
              subheader="Org-wide"
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6} lg={4}>
          <OwnerDashboardCard href={paths.owner.supervision} linkLabel="Open supervision" hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton
              titleWidth={200}
              subheaderWidth={140}
              variant="table"
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          ) : dashboard.hasSupervision ? (
            <DashboardGlanceTable
              title="Supervision & Appraisal"
              subheader={`${dashboard.supervision.scoreLabel} compliant · Org-wide`}
              columns={dashboard.supervision.columns}
              rows={dashboard.supervision.rows}
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          ) : (
            <EmptyDashboardCard
              title="Supervision & Appraisal"
              subheader="Org-wide"
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          )}
          </OwnerDashboardCard>
        </Grid>

        <Grid xs={12} md={6} lg={4}>
          <OwnerDashboardCard href={paths.owner.shifts.root} linkLabel="Open shifts" hideControls={loading}>
          {loading ? (
            <DashboardWidgetSkeleton
              titleWidth={180}
              subheaderWidth={180}
              variant="timeline"
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          ) : dashboard.hasOpenShifts ? (
            <AnalyticsOrderTimeline
              title="Open shifts to claim"
              subheader="Across organization sites"
              list={dashboard.openShifts}
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          ) : (
            <EmptyDashboardCard
              title="Open shifts to claim"
              subheader="Across organization sites"
              sx={{ height: GLANCE_CARD_HEIGHT }}
            />
          )}
          </OwnerDashboardCard>
        </Grid>
      </Grid>
      </>
      )}
    </DashboardContent>
  );
}
