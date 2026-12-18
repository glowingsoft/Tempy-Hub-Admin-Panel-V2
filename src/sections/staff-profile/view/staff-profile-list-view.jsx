import { useCallback, useMemo, useState } from 'react';

import Box from '@mui/material/Box';
// import Button from '@mui/material/Button'; // used by the commented-out "Create staff profile" button
import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';

import { paths } from 'src/routes/paths';

import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useDebounce } from 'src/hooks/use-debounce';
import { useSetState } from 'src/hooks/use-set-state';

import { DashboardContent } from 'src/layouts/dashboard';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { Iconify } from 'src/components/iconify';
import { InfiniteAutocomplete } from 'src/components/infinite-autocomplete';
import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
import { StatusTabsFilterWrapper } from 'src/components/generic-table/tabs-filter-wrapper';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableBodySkeleton,
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  useTable,
} from 'src/components/table';

import { MEMBERSHIP_ROLE_OPTIONS } from 'src/sections/membership/mocks/data';
import { ALL_BRANCHES_VALUE } from 'src/sections/branch/owner-branch-select';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';
import { getListStatusTabCount } from 'src/utils/table-utils';
import { useGetStaffProfilesQuery } from 'src/store/Reducer/staff-profiles-api';
import { StaffProfileNewEditForm } from '../staff-profile-new-edit-form';
import { StaffProfileTableRow } from '../staff-profile-table-row';

// ----------------------------------------------------------------------

const ROLE_ORDER = ['staff', 'lineManager', 'siteManager'];

const ROLE_OPTIONS = [
  { value: 'all', label: 'All', color: 'default' },
  ...[...MEMBERSHIP_ROLE_OPTIONS]
    .sort((a, b) => ROLE_ORDER.indexOf(a.value) - ROLE_ORDER.indexOf(b.value))
    .map((option) => ({
      ...option,
      color:
        (option.value === 'siteManager' && 'info') ||
        (option.value === 'lineManager' && 'warning') ||
        (option.value === 'staff' && 'success') ||
        'default',
    })),
];

const ROLE_FILTER_FIELD = createFilterField.status({
  key: 'role',
  label: 'Role',
  options: ROLE_OPTIONS,
  showCounts: true,
});

const TABLE_HEAD = [
  { id: 'sr', label: 'Sr#', width: 56 },
  { id: 'user', label: 'Staff', minWidth: 220 },
  { id: 'role', label: 'Role', minWidth: 120 },
  { id: 'branch', label: 'Site', minWidth: 140 },
  { id: 'jobTitle', label: 'Job Title', minWidth: 140 },
  // { id: 'departments', label: 'Departments', minWidth: 160 },
  { id: 'startDate', label: 'Start Date', width: 130 },
  { id: 'createdAt', label: 'Created', width: 130 },
  { id: 'actions', label: 'Actions', width: 100, align: 'center' },
];

const FILTER_FIELDS = [createFilterField.search({ placeholder: 'Search staff or email...' })];

const mapBranchOption = (item) => ({ value: item._id, label: item.name });

const ALL_SITES_OPTION = { value: ALL_BRANCHES_VALUE, label: 'All sites' };
const EXTRA_BRANCH_OPTIONS = [ALL_SITES_OPTION];

// ----------------------------------------------------------------------

export function StaffProfileListView({
  organizationId: propOrgId,
  organizationName: propOrgName,
  pathsConfig,
  embedded = false,
} = {}) {
  const table = useTable({
    defaultDense: true,
    defaultRowsPerPage: 10,
  });

  const { organizationId, organizationName: defaultOrgName, isOwner } = useCurrentOrganization(propOrgId);
  const orgName = propOrgName !== undefined ? propOrgName : defaultOrgName;

  const resolvedPaths = useMemo(
    () => ({
      dashboardRoot: isOwner ? paths.owner.root : paths.dashboard.root,
      root: isOwner ? paths.owner.staffProfiles.root : paths.dashboard.staffProfiles.root,
      new: isOwner ? paths.owner.staffProfiles.new : paths.dashboard.staffProfiles.new,
      detail: (id) =>
        isOwner ? paths.owner.staffProfiles.detail(id) : paths.dashboard.staffProfiles.detail(id),
      edit: (id) =>
        isOwner ? paths.owner.staffProfiles.edit(id) : paths.dashboard.staffProfiles.edit(id),
      ...pathsConfig,
    }),
    [isOwner, pathsConfig]
  );

  const filters = useSetState({ search: '', role: 'all' });
  const [openCreateModal, setOpenCreateModal] = useState(false);
  const keyword = useDebounce(filters.state.search, 500);
  const trimmedKeyword = keyword.trim();

  // Site filter — owner dashboard only (not for site managers, not when embedded in the admin org detail).
  const showBranchFilter = isOwner && !embedded;
  const [selectedBranch, setSelectedBranch] = useState(ALL_SITES_OPTION);
  const branchId = selectedBranch?.value || ALL_BRANCHES_VALUE;

  const handleBranchChange = useCallback(
    (option) => {
      table.onResetPage();
      setSelectedBranch(option?.value ? option : ALL_SITES_OPTION);
    },
    [table]
  );

  const { data, isLoading, isFetching } = useGetStaffProfilesQuery(
    {
      organizationId,
      page: table.page + 1,
      limit: table.rowsPerPage,
      ...(trimmedKeyword ? { keyword: trimmedKeyword } : {}),
      ...(filters.state.role !== 'all' ? { role: filters.state.role } : {}),
      ...(showBranchFilter && branchId !== ALL_BRANCHES_VALUE ? { branchId } : {}),
    },
    { skip: !organizationId }
  );

  const profiles = useMemo(() => data?.data ?? [], [data]);
  const totalRecords = data?.meta?.totalRecords ?? profiles.length;
  const roleCounts = data?.meta?.counts ?? {};

  const getRoleCount = useCallback(
    (role) => getListStatusTabCount(roleCounts, role, totalRecords),
    [roleCounts, totalRecords]
  );

  const notFound = !isLoading && !isFetching && profiles.length === 0;

  const handleFilterChange = useCallback(
    (key, value) => {
      table.onResetPage();
      filters.setState({ [key]: value });
    },
    [filters, table]
  );

  const handleSearchChange = useCallback(
    (event) => {
      table.onResetPage();
      filters.setState({ search: event.target.value });
    },
    [filters, table]
  );

  // "Create staff profile" button hidden for now — uncomment to bring it back
  // (and its two usages in the breadcrumb action below).
  // const createButton = (
  //   <Button
  //     variant="contained"
  //     color="primary"
  //     onClick={() => setOpenCreateModal(true)}
  //     startIcon={<Iconify icon="mingcute:add-line" />}
  //   >
  //     Create staff profile
  //   </Button>
  // );

  const content = (
    <>
      {!embedded && (
        <CustomBreadcrumbs
          heading="Staff Profiles"
          links={[
            { name: 'Dashboard', href: resolvedPaths.dashboardRoot },
            { name: 'Staff Profiles' },
            ...(orgName ? [{ name: orgName }] : []),
          ]}
          action={
            showBranchFilter ? (
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ xs: 'stretch', sm: 'center' }}
              >
                <InfiniteAutocomplete
                  value={selectedBranch}
                  onChange={handleBranchChange}
                  useQuery={useGetBranchesQuery}
                  queryArgs={{ organizationId }}
                  mapOption={mapBranchOption}
                  extraOptions={EXTRA_BRANCH_OPTIONS}
                  label="Site"
                  placeholder="Search site..."
                  disabled={!organizationId}
                  disableClearable={branchId === ALL_BRANCHES_VALUE}
                  size="small"
                  sx={{ minWidth: { xs: 1, sm: 260 } }}
                  textFieldProps={{
                    InputProps: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <Iconify
                            icon="solar:buildings-2-bold-duotone"
                            width={20}
                            sx={{ color: 'text.disabled' }}
                          />
                        </InputAdornment>
                      ),
                    },
                  }}
                />
                {/* {createButton} */}
              </Stack>
            ) : // createButton
            null
          }
          sx={{ mb: { xs: 3, md: 5 } }}
        />
      )}

      <Card>
        <StatusTabsFilterWrapper
          filterField={ROLE_FILTER_FIELD}
          value={filters.state.role}
          onChange={handleFilterChange}
          getCount={getRoleCount}
        />

        <FlexibleTableToolbar
          filterFields={FILTER_FIELDS}
          filterValues={filters.state}
          onFilterChange={handleFilterChange}
          onSearchChange={handleSearchChange}
        />

        <Box sx={{ position: 'relative' }}>
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom headLabel={TABLE_HEAD} />

              <TableBody>
                {isLoading || isFetching ? (
                  <TableBodySkeleton
                    rowCount={table.rowsPerPage}
                    cellCount={TABLE_HEAD.length}
                    dense={table.dense}
                  />
                ) : (
                  <>
                    {profiles.map((row, index) => (
                      <StaffProfileTableRow
                        key={row._id}
                        row={row}
                        serialNumber={table.page * table.rowsPerPage + index + 1}
                        detailPath={resolvedPaths.detail(row._id)}
                        editPath={resolvedPaths.edit(row._id)}
                      />
                    ))}

                    <TableNoData notFound={notFound} title="No staff profiles yet" />
                  </>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          page={table.page}
          dense={table.dense}
          count={totalRecords}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onChangeDense={table.onChangeDense}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </Card>

      <Dialog
        open={openCreateModal}
        onClose={() => setOpenCreateModal(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Create staff profile
          <IconButton onClick={() => setOpenCreateModal(false)} size="small">
            <Iconify icon="mingcute:close-line" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pb: 3 }}>
          <StaffProfileNewEditForm
            organizationId={organizationId}
            pathsConfig={resolvedPaths}
            inModal
            onCancel={() => setOpenCreateModal(false)}
            onSuccess={() => setOpenCreateModal(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );

  if (embedded) {
    return <Box>{content}</Box>;
  }

  return <DashboardContent>{content}</DashboardContent>;
}
