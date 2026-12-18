import { useEffect, useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import LoadingButton from '@mui/lab/LoadingButton';
import Stack from '@mui/material/Stack';

import { useCanManage } from 'src/auth/hooks';
import { ModuleSlug } from 'src/auth/permissions';
import { DashboardContent } from 'src/layouts/dashboard';

import {
  getFloorPlanFile,
  getFloorPlanPins,
  setFloorPlanPins,
  RESIDENTS,
  setFloorPlanFile,
} from '../mocks/data';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { ConfirmDialog } from 'src/components/custom-dialog/confirm-dialog';
import { useBoolean } from 'src/hooks/use-boolean';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useParams, useSearchParams, useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';
import { useGetResidentsQuery } from 'src/store/Reducer/residents-api';
import {
  useCreateFloorPlanPinMutation,
  useDeleteFloorPlanPinMutation,
  useGetFloorPlanByIdQuery,
} from 'src/store/Reducer/floor-plans-api';
import { RouterLink } from 'src/routes/components';
import { toast } from 'src/components/snackbar';
import { mockBranches } from 'src/sections/branch/mocks/data';
import { ResidentAddEditDialog } from 'src/sections/resident/resident-add-edit-dialog';
import { FloorPlanViewer, mapBranchResident } from '../floor-plan-viewer';
import { ResidentPeepDrawer } from '../resident-peep-drawer';
import { PinnedResidentDetails } from '../pinned-resident-details';
import { UploadFloorPlanDialog } from '../upload-floor-plan-dialog';

export function PeepFloorPlanView({ ownerDashboard = false, siteManagerDashboard = false }) {
  const canManagePeep = useCanManage(ModuleSlug.PEEP_FLOOR_PLAN);
  // Owner and Site Manager both reach this screen with the site id in the
  // URL (Org Rollup -> site -> map) and share the same routed flow. A bare
  // dashboard (e.g. admin) mounts this without a site-scoped route at all.
  const { siteId } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const floorPlanId = searchParams.get('floorPlanId');
  const { organizationId } = useCurrentOrganization();

  const {
    data: apiFloorPlan,
    isLoading: isFloorPlanLoading,
    isError: isFloorPlanError,
    error: floorPlanError,
  } = useGetFloorPlanByIdQuery(
    { floorPlanId, organizationId },
    { skip: !floorPlanId || !organizationId }
  );
  const [createFloorPlanPin, { isLoading: isCreatingPin }] = useCreateFloorPlanPinMutation();
  const [deleteFloorPlanPin, { isLoading: isDeletingPin }] = useDeleteFloorPlanPinMutation();
  const [pinToDelete, setPinToDelete] = useState(null);
  // Resident whose PEEP questions are being completed from the map (no PEEP level yet).
  const [peepEditResident, setPeepEditResident] = useState(null);
  const [peepCompletedResidentId, setPeepCompletedResidentId] = useState('');

  const floorPlanBranchId = apiFloorPlan?.branchId || siteId;
  const residentPickerContextKey = `${organizationId || ''}:${floorPlanBranchId || ''}:${floorPlanId || ''}`;
  const { data: apiResidentsData } = useGetResidentsQuery(
    {
      organizationId,
      branchId: floorPlanBranchId,
      page: 1,
      limit: 100,
    },
    { skip: !floorPlanId || !organizationId || !floorPlanBranchId }
  );

  const apiResidents = useMemo(
    () =>
      Array.isArray(apiResidentsData?.data)
        ? apiResidentsData.data.map(mapBranchResident).filter(Boolean)
        : [],
    [apiResidentsData]
  );
  const [additionalApiResidentState, setAdditionalApiResidentState] = useState({
    contextKey: residentPickerContextKey,
    residents: [],
  });
  const additionalApiResidents =
    additionalApiResidentState.contextKey === residentPickerContextKey
      ? additionalApiResidentState.residents
      : [];
  const apiResidentsWithSelected = useMemo(
    () => [
      ...apiResidents,
      ...additionalApiResidents.filter(
        (extraResident) => !apiResidents.some((resident) => resident.id === extraResident.id)
      ),
    ],
    [apiResidents, additionalApiResidents]
  );
  const apiPinsFromRecord = useMemo(
    () => mapFloorPlanPins(apiFloorPlan?.pins, apiResidentsWithSelected),
    [apiFloorPlan?.pins, apiResidentsWithSelected]
  );
  const apiFloorPlanForViewer = useMemo(() => {
    if (!apiFloorPlan) return null;

    const imageUrl = getTrustedS3Url(apiFloorPlan.imageUrl);
    const pdfUrl = getTrustedS3Url(apiFloorPlan.pdfUrl);

    return {
      ...apiFloorPlan,
      imageUrl,
      pdfUrl,
      url: pdfUrl,
      fileName: apiFloorPlan.name || 'Floor Plan',
    };
  }, [apiFloorPlan]);

  const siteScoped = ownerDashboard || siteManagerDashboard;
  const base = ownerDashboard ? paths.owner : siteManagerDashboard ? paths.siteManager : null;

  const mockSiteName = useMemo(
    () => mockBranches.find((branch) => branch._id === siteId)?.name,
    [siteId]
  );
  const siteName = apiFloorPlan?.branch?.name || mockSiteName;

  const [residents, setResidents] = useState(RESIDENTS);

  const [floorPlanFile, setFloorPlanFileState] = useState(() => getFloorPlanFile());

  const [selectedResidentId, setSelectedResidentId] = useState('');

  const [selectedResident, setSelectedResident] = useState(null);

  // Real floor plans: resident (API _id) whose pin was clicked → details card under the map.
  const [detailResidentId, setDetailResidentId] = useState('');

  const [pins, setPins] = useState(() => getFloorPlanPins());

  const [pinPositionOverrides, setPinPositionOverrides] = useState({});

  const placementMode = useBoolean();

  const uploadOpen = useBoolean();

  useEffect(() => {
    setSelectedResidentId('');
    setDetailResidentId('');
    setAdditionalApiResidentState({ contextKey: residentPickerContextKey, residents: [] });
    setPinToDelete(null);
    setPinPositionOverrides({});
    placementMode.onFalse();
  }, [floorPlanId, floorPlanBranchId, organizationId, placementMode.onFalse, residentPickerContextKey]);

  const visibleResidents = floorPlanId ? apiResidentsWithSelected : residents;
  const rawVisiblePins = floorPlanId ? apiPinsFromRecord : pins;
  const visiblePins = useMemo(() => {
    return rawVisiblePins.map((pin) => {
      const override = pinPositionOverrides[pin.id] || (pin.apiPinId && pinPositionOverrides[pin.apiPinId]);
      if (override) {
        return { ...pin, x: override.x, y: override.y };
      }
      return pin;
    });
  }, [rawVisiblePins, pinPositionOverrides]);
  const visibleFloorPlan = floorPlanId ? apiFloorPlanForViewer : floorPlanFile;

  const residentsById = useMemo(
    () =>
      visibleResidents.reduce((acc, resident) => {
        acc[resident.id] = resident;
        return acc;
      }, {}),
    [visibleResidents]
  );

  // Once the refetched resident has a PEEP level after completing the questions, allow placing the pin.
  useEffect(() => {
    if (
      peepCompletedResidentId &&
      peepCompletedResidentId === selectedResidentId &&
      residentsById[selectedResidentId]?.peepLevel
    ) {
      setPeepCompletedResidentId('');
      if (canManagePeep && visibleFloorPlan) placementMode.onTrue();
    }
  }, [
    canManagePeep,
    peepCompletedResidentId,
    placementMode,
    residentsById,
    selectedResidentId,
    visibleFloorPlan,
  ]);

  const handlePlanClick = async ({ x, y }) => {
    if (!visibleFloorPlan || !placementMode.value || !selectedResidentId) return;

    if (floorPlanId) {
      const selectedResident = apiResidentsWithSelected.find(
        (resident) => resident.id === selectedResidentId
      );
      if (!selectedResident?.residentId) {
        toast.error('This PEEP record is not linked to a resident.');
        return;
      }
      if (!selectedResident.peepLevel) {
        toast.error('Complete the PEEP questions for this resident first.');
        return;
      }
      if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
        toast.error('Pin coordinates are invalid.');
        return;
      }

      const isUpdatingPin = apiPinsFromRecord.some((pin) => pin.residentId === selectedResidentId);

      try {
        await createFloorPlanPin({
          floorPlanId,
          organizationId,
          residentId: selectedResident.residentId,
          x,
          y,
        }).unwrap();
        toast.success(isUpdatingPin ? 'Pin updated successfully.' : 'Pin placed successfully.');
        setSelectedResidentId('');
        placementMode.onFalse();
      } catch (error) {
        toast.error(error?.data?.message || error?.message || 'Unable to save this pin.');
      }
      return;
    }

    const currentPins = pins;
    const filteredPins = currentPins.filter((pin) => pin.residentId !== selectedResidentId);

    const newPin = {
      id: `pin-${Date.now()}`,
      residentId: selectedResidentId,
      x,
      y,
    };

    const nextPins = [...filteredPins, newPin];
    setPins(nextPins);
    setFloorPlanPins(nextPins);

    setSelectedResidentId('');
    placementMode.onFalse();
  };

  const handlePinClick = (resident) => {
    if (floorPlanId) {
      setSelectedResidentId(resident.id);
      setDetailResidentId(resident.residentId || resident.id);
      placementMode.onTrue();
      return;
    }
    setSelectedResident(resident);
  };

  // Double-click a pin → resident detail. Only for real (API) floor plans in the
  // owner / site-manager dashboards, where the pin's resident id is the API _id.
  const canOpenResident = Boolean(base?.residents?.detail && floorPlanId);
  const handlePinDoubleClick = (resident) => {
    const residentId = resident?.residentId || resident?.id;
    if (!canOpenResident || !residentId) return;
    router.push(base.residents.detail(residentId));
  };

  const handlePinMove = async ({ pin, x, y }) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
      toast.error('Pin coordinates are invalid.');
      return;
    }

    // Set optimistic position
    setPinPositionOverrides((prev) => ({
      ...prev,
      [pin.id]: { x, y },
      ...(pin.apiPinId ? { [pin.apiPinId]: { x, y } } : {}),
    }));

    if (floorPlanId) {
      const selectedResident = apiResidentsWithSelected.find(
        (resident) => resident.id === pin.residentId
      );
      const residentId = selectedResident?.residentId || pin.residentId;

      if (!residentId) {
        toast.error('This PEEP record is not linked to a resident.');
        setPinPositionOverrides((prev) => {
          const next = { ...prev };
          delete next[pin.id];
          if (pin.apiPinId) delete next[pin.apiPinId];
          return next;
        });
        return;
      }

      try {
        const response = await createFloorPlanPin({
          floorPlanId,
          organizationId,
          residentId,
          x,
          y,
        }).unwrap();
        toast.success(response?.message || response);
      } catch (error) {
        // Rollback
        setPinPositionOverrides((prev) => {
          const next = { ...prev };
          delete next[pin.id];
          if (pin.apiPinId) delete next[pin.apiPinId];
          return next;
        });
        toast.error(error?.data?.message || error?.message || 'Unable to move this pin.');
      }
      return;
    }

    // Mock / demo mode
    const currentPins = pins;
    const nextPins = currentPins.map((p) => (p.id === pin.id ? { ...p, x, y } : p));
    setPins(nextPins);
    setFloorPlanPins(nextPins);
    toast.success('Pin moved successfully.');
  };

  // Click outside the floor plan (and its details card) → back to the normal state:
  // no resident selected, no pin placement, no details card.
  const handleClickAway = () => {
    // Clicks inside this page's dialogs (delete pin, PEEP questions) must not reset the selection.
    if (pinToDelete || peepEditResident) return;
    if (!selectedResidentId && !detailResidentId && !placementMode.value) return;
    setSelectedResidentId('');
    setDetailResidentId('');
    placementMode.onFalse();
  };

  const handleConfirmDeletePin = async () => {
    if (!floorPlanId || !organizationId || !pinToDelete?.apiPinId) {
      toast.error('Unable to delete this pin because its floor plan or pin ID is unavailable.');
      return;
    }

    try {
      await deleteFloorPlanPin({
        floorPlanId,
        floorPlanPinId: pinToDelete.apiPinId,
        organizationId,
      }).unwrap();
      toast.success('Pin deleted successfully.');
      setSelectedResidentId('');
      setDetailResidentId('');
      setPinToDelete(null);
      placementMode.onFalse();
    } catch (error) {
      toast.error(error?.data?.message || error?.message || 'Unable to delete this pin.');
    }
  };

  return (
    <DashboardContent maxWidth="xl" sx={{ py: { xs: 2, md: 1.5 }, px: { xs: 2, md: 3 } }}>

      <CustomBreadcrumbs
        heading="PEEP Floor Map"
        links={[
          { name: 'Dashboard', href: siteScoped ? base.root : paths.siteManager.root },
          {
            name: 'PEEP & Floor Plans',
            href: siteScoped ? base.peepAndFloorPlans.root : undefined,
          },
          ...(siteId && siteName
            ? [{ name: siteName, href: siteScoped ? base.peepAndFloorPlans.site(siteId) : undefined }]
            : siteName ? [{ name: siteName }] : []),
          { name: 'Floor Map' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />
      <Stack spacing={2} sx={{ minWidth: 0, p: { xs: 0.5, md: 2.5 } }}>
        {floorPlanId && isFloorPlanError && (
          <Alert severity="error">
            {floorPlanError?.data?.message || floorPlanError?.message || 'Unable to load this floor plan.'}
          </Alert>
        )}
        {floorPlanId && !organizationId && (
          <Alert severity="error">Organization context is unavailable.</Alert>
        )}
        <ClickAwayListener onClickAway={handleClickAway}>
        <Stack spacing={2} sx={{ minWidth: 0 }}>
        <FloorPlanViewer
          pins={visiblePins}
          floorPlan={visibleFloorPlan}
          residentsById={residentsById}
          residents={visibleResidents}
          organizationId={organizationId}
          branchId={floorPlanBranchId}
          floorPlanId={floorPlanId}
          placementMode={placementMode.value}
          selectedResidentId={selectedResidentId}
          onResidentChange={(option) => {
            const nextResidentId = option?.value || '';
            setSelectedResidentId(nextResidentId);
            // A resident without a PEEP level must complete the PEEP questions before a pin is placed.
            const hasPeepLevel = !floorPlanId || Boolean(option?.resident?.peepLevel);
            if (nextResidentId && canManagePeep && visibleFloorPlan && hasPeepLevel) {
              placementMode.onTrue();
            } else {
              placementMode.onFalse();
            }
            if (floorPlanId && option?.resident) {
              setAdditionalApiResidentState((current) => {
                const currentResidents =
                  current.contextKey === residentPickerContextKey ? current.residents : [];
                return {
                  contextKey: residentPickerContextKey,
                  residents: [
                    ...currentResidents.filter(
                      (resident) => resident.id !== option.resident.id
                    ),
                    option.resident,
                  ],
                };
              });
            }
          }}
          onCompletePeep={floorPlanId && canManagePeep ? setPeepEditResident : undefined}
          onPlanClick={handlePlanClick}
          onPinClick={handlePinClick}
          onPinDoubleClick={canOpenResident ? handlePinDoubleClick : undefined}
          onPinMove={canManagePeep ? handlePinMove : undefined}
          onDeletePin={canManagePeep ? setPinToDelete : undefined}
          isDeletingPin={isDeletingPin}
          loading={Boolean(floorPlanId) && isFloorPlanLoading}
          showEmptyWhenMissing
          pinPlacementDisabled={!canManagePeep || !visibleFloorPlan || isCreatingPin}
          pinPlacementBusy={isCreatingPin}
        />

        {floorPlanId && detailResidentId && (
          <PinnedResidentDetails
            residentId={detailResidentId}
            organizationId={organizationId}
            profileHref={canOpenResident ? base.residents.detail(detailResidentId) : undefined}
            onClose={() => setDetailResidentId('')}
          />
        )}
        </Stack>
        </ClickAwayListener>
      </Stack>

      <ConfirmDialog
        open={Boolean(pinToDelete)}
        onClose={() => {
          if (!isDeletingPin) setPinToDelete(null);
        }}
        title="Delete pin"
        content="Are you sure you want to delete this pin from the floor plan?"
        action={
          <LoadingButton
            variant="contained"
            color="error"
            loading={isDeletingPin}
            onClick={handleConfirmDeletePin}
          >
            Delete
          </LoadingButton>
        }
      />

      {floorPlanId && (
        <ResidentAddEditDialog
          open={Boolean(peepEditResident)}
          currentResident={peepEditResident}
          organizationId={organizationId}
          ownerDashboard={ownerDashboard}
          onClose={() => setPeepEditResident(null)}
          onSave={() => {
            setPeepCompletedResidentId(peepEditResident?.id || '');
            setPeepEditResident(null);
          }}
        />
      )}

      {!floorPlanId && (
        <ResidentPeepDrawer
          resident={selectedResident}
          open={Boolean(selectedResident)}
          onClose={() => setSelectedResident(null)}
          onUpdate={(updatedResident) => {
            setResidents((current) => current.map((resident) => (resident.id === updatedResident.id ? updatedResident : resident)));
            setSelectedResident(updatedResident);
          }}
        />
      )}

      {!floorPlanId && (
        <UploadFloorPlanDialog
          open={uploadOpen.value}
          onClose={uploadOpen.onFalse}
          onUpload={async (file) => {
            const imagePreview = { imageUrl: URL.createObjectURL(file) };
            const updated = setFloorPlanFile(file, imagePreview);
            setFloorPlanFileState(updated);
            setPins([]);
            setSelectedResidentId('');
            placementMode.onFalse();
          }}
        />
      )}
    </DashboardContent>
  );
}

function getTrustedS3Url(value) {
  if (typeof value !== 'string' || !value) return '';

  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase();
    const isS3Host =
      hostname === 's3.amazonaws.com' ||
      (hostname.startsWith('s3.') && hostname.endsWith('.amazonaws.com')) ||
      (hostname.endsWith('.amazonaws.com') && hostname.includes('.s3.'));

    return url.protocol === 'https:' && isS3Host ? url.href : '';
  } catch {
    return '';
  }
}

function mapFloorPlanPins(pins, residents) {
  if (!Array.isArray(pins)) return [];

  const residentIds = new Set(residents.map((resident) => resident.id));

  return pins.flatMap((pin, index) => {
    const rawResidentId =
      (typeof pin?.residentId === 'string' && pin.residentId) ||
      pin?.residentId?._id ||
      pin?.residentId?.id ||
      (typeof pin?.resident === 'string' && pin.resident) ||
      pin?.resident?._id ||
      pin?.resident?.id ||
      '';
    const residentId = rawResidentId ? String(rawResidentId) : '';
    const x = Number(pin?.x);
    const y = Number(pin?.y);

    if (
      !residentIds.has(residentId) ||
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      x < 0 ||
      x > 1 ||
      y < 0 ||
      y > 1
    ) {
      return [];
    }

    const rawPinId = pin?._id || pin?.id;
    const apiPinId =
      typeof rawPinId === 'string' || typeof rawPinId === 'number'
        ? String(rawPinId)
        : null;

    return [
      {
        ...pin,
        id: apiPinId || `pin-${index}`,
        apiPinId,
        residentId,
        x,
        y,
      },
    ];
  });
}