import { useMemo } from 'react';

import { useParams } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { LoadingScreen } from 'src/components/loading-screen';
import { useGetStaffProfileQuery } from 'src/store/Reducer/staff-profiles-api';

import { StaffProfileNewEditForm } from '../staff-profile-new-edit-form';

// ----------------------------------------------------------------------

export function StaffProfileEditView({ staffProfile: propStaffProfile, pathsConfig } = {}) {
  const { id } = useParams();
  const { organizationId, isOwner } = useCurrentOrganization();

  const profileId = id || propStaffProfile?._id;

  const {
    data: apiProfile,
    isLoading,
    isFetching,
  } = useGetStaffProfileQuery(
    { staffProfileId: profileId, organizationId },
    { skip: !profileId }
  );

  const currentStaffProfile = apiProfile || propStaffProfile;

  const effectiveOrgId =
    (typeof currentStaffProfile?.organizationId === 'object'
      ? currentStaffProfile.organizationId._id
      : currentStaffProfile?.organizationId) || organizationId;

  const resolvedPaths = useMemo(
    () => ({
      dashboardRoot: isOwner ? paths.owner.root : paths.dashboard.root,
      root: isOwner
        ? paths.owner.staffProfiles.root
        : effectiveOrgId
          ? `${paths.dashboard.organizations.detail(effectiveOrgId)}?tab=staff-profiles`
          : paths.dashboard.organizations.root,
      detail: (detailId) =>
        isOwner
          ? paths.owner.staffProfiles.detail(detailId)
          : effectiveOrgId
            ? `${paths.dashboard.staffProfiles.detail(detailId)}?orgId=${effectiveOrgId}`
            : paths.dashboard.staffProfiles.detail(detailId),
      ...pathsConfig,
    }),
    [isOwner, pathsConfig, effectiveOrgId]
  );

  const baseBreadcrumbs = [
    { name: 'Dashboard', href: resolvedPaths.dashboardRoot },
    ...(!isOwner ? [{ name: 'Organizations', href: paths.dashboard.organizations.root }] : []),
    { name: 'Staff Profiles', href: resolvedPaths.root },
  ];

  if (isLoading || isFetching) {
    return (
      <DashboardContent>
        <CustomBreadcrumbs
          heading="Edit staff profile"
          links={[...baseBreadcrumbs, { name: 'Loading...' }]}
          sx={{ mb: { xs: 3, md: 5 } }}
        />
        <LoadingScreen sx={{ py: 10 }} />
      </DashboardContent>
    );
  }

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Edit staff profile"
        links={[
          ...baseBreadcrumbs,
          { name: currentStaffProfile?.userId?.name || currentStaffProfile?.user?.name || 'Edit' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <StaffProfileNewEditForm
        organizationId={effectiveOrgId}
        currentStaffProfile={currentStaffProfile}
        pathsConfig={resolvedPaths}
      />
    </DashboardContent>
  );
}
