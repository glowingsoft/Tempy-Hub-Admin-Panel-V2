import { useState } from 'react';

import Box from '@mui/material/Box';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { InfiniteAutocomplete } from 'src/components/infinite-autocomplete';
import { DashboardContent } from 'src/layouts/dashboard';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { ALL_BRANCHES_VALUE, useOwnerBranchFilter } from 'src/sections/branch/owner-branch-select';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';
import { usePathname } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { VisitorFeedbackTable } from '../visitor-feedback-table';

// ----------------------------------------------------------------------

const ALL_SITES_OPTION = { value: ALL_BRANCHES_VALUE, label: 'All sites' };
const SITE_EXTRA_OPTIONS = [ALL_SITES_OPTION];

const mapBranchOption = (item) => ({
  value: item._id || item.id,
  label: item.name || '',
});

function VisitorFeedbackListView({ ownerDashboard = false }) {
  const pathname = usePathname();
  const isOwnerDashboard = ownerDashboard || pathname.includes('/owner-dashboard');
  const isLineManager = pathname.includes('/line-manager');
  const dashboardRoot = isOwnerDashboard
    ? paths.owner.root
    : isLineManager
      ? paths.lineManager.root
      : paths.siteManager.root;
  const { branchId, onBranchChange } = useOwnerBranchFilter();
  const { organizationId } = useCurrentOrganization();
  const [selectedSite, setSelectedSite] = useState(ALL_SITES_OPTION);

  const handleSiteChange = (option) => {
    const next = option || ALL_SITES_OPTION;
    setSelectedSite(next);
    onBranchChange(next.value);
  };

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Visitor Feedback"
        links={[
          { name: 'Dashboard', href: dashboardRoot },
          { name: 'Visitor Feedback' },
        ]}
        action={
          isOwnerDashboard ? (
            <Box sx={{ minWidth: { xs: 1, sm: 260 } }}>
              <InfiniteAutocomplete
                key={organizationId || 'no-organization'}
                value={selectedSite}
                onChange={handleSiteChange}
                useQuery={useGetBranchesQuery}
                queryArgs={{ organizationId }}
                mapOption={mapBranchOption}
                extraOptions={SITE_EXTRA_OPTIONS}
                enabled={Boolean(organizationId)}
                disabled={!organizationId}
                label="Site"
                placeholder="Search site..."
                size="small"
                disableClearable
                fullWidth
              />
            </Box>
          ) : null
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <VisitorFeedbackTable ownerDashboard={isOwnerDashboard} selectedBranchId={branchId} />
    </DashboardContent>
  );
}

export default VisitorFeedbackListView;
