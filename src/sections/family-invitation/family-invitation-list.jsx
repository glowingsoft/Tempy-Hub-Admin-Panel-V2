import { useCallback, useMemo } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
import { StatusTabsFilterWrapper } from 'src/components/generic-table/tabs-filter-wrapper';
import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableBodySkeleton,
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  useTable,
} from 'src/components/table';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { getListStatusTabCount } from 'src/utils/table-utils';
import { useDebounce } from 'src/hooks/use-debounce';
import { useSetState } from 'src/hooks/use-set-state';
import { DashboardContent } from 'src/layouts/dashboard';
import { RouterLink } from 'src/routes/components';
import { useFamilyEngagementPaths } from 'src/sections/family-engagement/hooks/use-family-engagement-paths';
import {
  ALL_BRANCHES_VALUE,
  OwnerBranchSelect,
  useOwnerBranchFilter,
} from 'src/sections/branch/owner-branch-select';
import {
  useGetFamilyInvitationsQuery,
  useGetFamilyRelationshipsQuery,
} from 'src/store/Reducer/family-invitations-api';

import { FamilyInvitationActionDialog } from './family-invitation-action-dialog';
import { FamilyInvitationTableRow } from './family-invitation-table-row';
import { useFamilyInvitationActions } from './use-family-invitation-actions';
import { FAMILY_INVITATION_STATUS_OPTIONS, getInvitationId } from './utils';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'sr', label: 'Sr#', width: 60 },
  { id: 'name', label: 'Invited Member', minWidth: 200 },
  { id: 'relationship', label: 'Relationship', minWidth: 140 },
  { id: 'resident', label: 'Resident', minWidth: 180 },
  { id: 'status', label: 'Status', width: 120, align: 'center' },
  { id: 'createdAt', label: 'Started At', width: 130 },
  { id: 'actions', label: 'Actions', width: 140, align: 'center' },
];

// Owner view: Site column right after Resident.
const OWNER_TABLE_HEAD = TABLE_HEAD.flatMap((cell) =>
  cell.id === 'resident' ? [cell, { id: 'site', label: 'Site', minWidth: 140 }] : [cell]
);

const FILTER_FIELDS = [
  createFilterField.status({ options: FAMILY_INVITATION_STATUS_OPTIONS, showCounts: true }),
  createFilterField.search({ placeholder: 'Search name, email, or resident...' }),
];

export function FamilyInvitationListView() {
  const table = useTable({
    defaultDense: true,
    defaultRowsPerPage: 10,
  });
  const familyPaths = useFamilyEngagementPaths();
  const { organizationId, isOwner } = useCurrentOrganization();

  // Owner-only Site filter ("All sites" sends no branchId); other roles are unchanged.
  const { branchId: ownerBranchFilter, onBranchChange } = useOwnerBranchFilter();
  const ownerBranchId =
    isOwner && ownerBranchFilter !== ALL_BRANCHES_VALUE ? ownerBranchFilter : undefined;
  const tableHead = isOwner ? OWNER_TABLE_HEAD : TABLE_HEAD;

  const filters = useSetState({
    search: '',
    status: 'all',
  });
  const trimmedKeyword = useDebounce(filters.state.search, 400).trim();
  const { status } = filters.state;

  const { data: relationshipOptions = [] } = useGetFamilyRelationshipsQuery();

  const { data, isLoading, isFetching, isError } = useGetFamilyInvitationsQuery(
    {
      organizationId,
      page: table.page + 1,
      limit: table.rowsPerPage,
      ...(status && status !== 'all' ? { status } : {}),
      ...(trimmedKeyword ? { keyword: trimmedKeyword } : {}),
      ...(ownerBranchId ? { branchId: ownerBranchId } : {}),
    },
    { skip: !organizationId }
  );

  const { onResetPage } = table;
  const handleBranchChange = useCallback(
    (nextBranchId) => {
      onResetPage();
      onBranchChange(nextBranchId);
    },
    [onBranchChange, onResetPage]
  );

  const invitations = data?.data ?? [];
  const statusCounts = data?.meta?.counts ?? {};
  const totalRecords = data?.meta?.totalRecords ?? invitations.length;
  const loading = isLoading || isFetching;

  const { resend, askRevoke, confirmProps } = useFamilyInvitationActions({ organizationId });

  const statusFilterField = useMemo(
    () => FILTER_FIELDS.find((field) => field.type === 'status'),
    []
  );
  const toolbarFilterFields = useMemo(
    () => FILTER_FIELDS.filter((field) => field.type !== 'status'),
    []
  );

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

  const getStatusCount = useCallback(
    (tabStatus) => getListStatusTabCount(statusCounts, tabStatus, totalRecords),
    [statusCounts, totalRecords]
  );

  const newPath = familyPaths.familyMemberships?.invitations?.new || '#';

  return (
    <DashboardContent maxWidth="xl">
      <CustomBreadcrumbs
        heading="Invitations"
        links={[
          { name: 'Dashboard', href: familyPaths.dashboardRoot },
          { name: 'Family Engagement', href: familyPaths.familyOverview || familyPaths.dashboardRoot },
          { name: 'Memberships', href: familyPaths.familyMemberships?.invitations?.root },
          { name: 'Invitations' },
        ]}
        action={
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ xs: 'stretch', sm: 'center' }}
          >
            {isOwner && <OwnerBranchSelect value={ownerBranchFilter} onChange={handleBranchChange} />}
            <Button
              component={RouterLink}
              href={newPath}
              variant="contained"
              color="primary"
              startIcon={<Iconify icon="mingcute:add-line" />}
            >
              Invite Family Member
            </Button>
          </Stack>
        }
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      <Card>
        <StatusTabsFilterWrapper
          filterField={statusFilterField}
          value={filters.state.status}
          onChange={handleFilterChange}
          getCount={getStatusCount}
        />

        <FlexibleTableToolbar
          filterFields={toolbarFilterFields}
          filterValues={filters.state}
          onFilterChange={handleFilterChange}
          onSearchChange={handleSearchChange}
        />

        <Box sx={{ position: 'relative' }}>
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
              <TableHeadCustom headLabel={tableHead} />

              <TableBody>
                {loading ? (
                  <TableBodySkeleton
                    rowCount={table.rowsPerPage}
                    cellCount={tableHead.length}
                    dense={table.dense}
                  />
                ) : (
                  <>
                    {invitations.map((row, index) => {
                      const invitationId = getInvitationId(row);
                      return (
                        <FamilyInvitationTableRow
                          key={invitationId}
                          row={row}
                          serialNumber={table.page * table.rowsPerPage + index + 1}
                          relationshipOptions={relationshipOptions}
                          onResend={resend}
                          onRevoke={askRevoke}
                          showSite={isOwner}
                          detailPath={
                            familyPaths.familyMemberships?.invitations?.detail(invitationId) || '#'
                          }
                          editPath={
                            familyPaths.familyMemberships?.invitations?.edit(invitationId) || '#'
                          }
                        />
                      );
                    })}

                    <TableNoData
                      notFound={!invitations.length}
                      title={isError ? 'Unable to load invitations' : 'No invitations found'}
                    />
                  </>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          count={totalRecords}
          page={table.page}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
          dense={table.dense}
          onChangeDense={table.onChangeDense}
        />
      </Card>

      <FamilyInvitationActionDialog {...confirmProps} />
    </DashboardContent>
  );
}
