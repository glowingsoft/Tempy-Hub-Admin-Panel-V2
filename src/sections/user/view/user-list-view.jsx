import { useCallback, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { useCanManage } from 'src/auth/hooks';
import { ModuleSlug } from 'src/auth/permissions';
import { paths } from 'src/routes/paths';
import { useRouter, useSearchParams } from 'src/routes/hooks';

import { useBoolean } from 'src/hooks/use-boolean';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useDebounce } from 'src/hooks/use-debounce';
import { useOrganizationLookups } from 'src/hooks/use-organization-lookups';
import { useSetState } from 'src/hooks/use-set-state';

import { DashboardContent } from 'src/layouts/dashboard';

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

import { InfiniteAutocomplete } from 'src/components/infinite-autocomplete';
import { API_ROUTES } from 'src/store/apiRoutes';
import { downloadCsvFromApi } from 'src/utils/export-helper';
import { getListStatusTabCount } from 'src/utils/table-utils';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';
import { ConfirmDialog } from 'src/components/custom-dialog';
import {
  useExportExternalPeopleCsvMutation,
  useGetExternalPeopleQuery,
  useUpdateUserAccountStatusMutation,
} from 'src/store/Reducer/general-directory-api';
import { downloadBlob } from 'src/utils/export-helper';
import { toast } from 'src/components/snackbar';
import {
  VisitInvitationsView,
  VisitSessionsView,
  AppAccountsView,
  NewVisitInvitationDialog,
  InviteToAppDialog,
} from 'src/sections/visitor';
import QuickAddUserModal from '../quick-add-user-modal';
import { OwnerBranchSelect } from 'src/sections/branch/owner-branch-select';
import QuickStatusChangeModal from '../user-status-dialog';
import { UserTableRow } from '../user-table-row';

// ----------------------------------------------------------------------

const EXTRA_BRANCH_OPTIONS = [{ value: 'all', label: 'All sites' }];

const mapBranchOption = (item) => ({
  value: item._id || item.id,
  label: item.name || '',
});


const USER_TYPE_OPTION = [
  { value: 'all', label: 'All', color: 'default' },
  { value: 'visitor', label: 'Visitors' },
  { value: 'contractor', label: 'Contractors' },
  { value: 'professional', label: 'Professionals' },
];

const SITE_STATUS_OPTIONS = [
  { value: 'all', label: 'All', color: 'default' },
  { value: 'onSite', label: 'On Site', color: 'success' },
  { value: 'offSite', label: 'Off Site', color: 'default' },
];

const TABLE_HEAD = [
  { id: 'sr#', label: 'Sr#', width: 60 },
  { id: 'name', label: 'Name', minWidth: 220 },
  { id: 'branch', label: 'Site', minWidth: 180 },
  { id: 'role', label: 'Role', minWidth: 180 },
  { id: 'department', label: 'Department', minWidth: 160 },
  { id: 'status', label: 'Site Status', width: 120, align: 'center' },
  { id: 'actions', label: 'Actions', width: 140, align: 'right' },
];

const FILTER_FIELDS = [
  createFilterField.status({
    key: 'siteStatus',
    options: SITE_STATUS_OPTIONS,
    showCounts: true,
  }),
  createFilterField.search({
    placeholder: 'Search ...',
  }),
  createFilterField.select({
    key: 'userType',
    label: 'User Type',
    options: USER_TYPE_OPTION,
    defaultValue: 'all',
  }),
];

const SITE_STATUS_LABEL = {
  onSite: 'On Site',
  offSite: 'Off Site',
};

// ----------------------------------------------------------------------

export function UserListView() {
  const canManageVisitors = useCanManage(ModuleSlug.FIRE_DRILL_EVACUATION);
  const table = useTable({
    defaultDense: true,
    defaultRowsPerPage: 10,
  });

  const router = useRouter();
  const location = useLocation();
  const { organizationId } = useCurrentOrganization();
  const isOwnerDirectory = location.pathname.startsWith(paths.owner.root);
  const basePath = isOwnerDirectory ? paths.owner.directory.root : paths.siteManager.directory.root;

  const currentTab = useMemo(() => {
    if (location.pathname.includes('/visitor-invitation')) return 'visits';
    if (location.pathname.includes('/visit-sessions')) return 'sessions';
    if (location.pathname.includes('/app-accounts')) return 'accounts';
    return 'people';
  }, [location.pathname]);

  const isPeopleTab = currentTab === 'people';
  const shouldLoadBranches = isPeopleTab;

  const { branchOptions: siteOptions, departmentOptions, getBranchName } = useOrganizationLookups({
    organizationId,
    jobTitles: false,
    departments: isPeopleTab,
    branches: shouldLoadBranches,
    limit: 100,
  });

  const handleTabChange = useCallback(
    (event, newValue) => {
      if (newValue === 'visits') {
        router.push(`${basePath}/visitor-invitation`);
      } else if (newValue === 'sessions') {
        router.push(`${basePath}/visit-sessions`);
      } else if (newValue === 'accounts') {
        router.push(`${basePath}/app-accounts`);
      } else {
        router.push(basePath);
      }
    },
    [basePath, router]
  );

  // Allow deep-linking a status tab, e.g. ?siteStatus=onSite from Family Overview
  const searchParams = useSearchParams();
  const initialSiteStatus = searchParams.get('siteStatus');

  const filters = useSetState({
    search: '',
    siteStatus: ['onSite', 'offSite'].includes(initialSiteStatus) ? initialSiteStatus : 'all',
    branchId: 'all',
    departmentId: 'all',
    userType: 'all',
  });

  const [selectedSiteFilter, setSelectedSiteFilter] = useState({ value: 'all', label: 'All sites' });
  const handleTopSiteChange = useCallback((nextVal) => {
    setSelectedSiteFilter(nextVal || { value: 'all', label: 'All sites' });
  }, []);

  const [currentUser, setCurrentUser] = useState(null);
  const openStatusChangeModal = useBoolean();
  const openModal = useBoolean();
  const openNewInvitationModal = useBoolean();
  const openInviteAppModal = useBoolean();
  const [userToLock, setUserToLock] = useState(null);
  const lockConfirm = useBoolean();

  const [selectedPersonForInvite, setSelectedPersonForInvite] = useState(null);
  const openPersonVisitInviteModal = useBoolean();
  const openPersonAppInviteModal = useBoolean();

  const handleNewVisitInvite = useCallback(
    (person) => {
      setSelectedPersonForInvite(person);
      openPersonVisitInviteModal.onTrue();
    },
    [openPersonVisitInviteModal]
  );

  const handleClosePersonVisitInviteModal = useCallback(() => {
    openPersonVisitInviteModal.onFalse();
    setSelectedPersonForInvite(null);
  }, [openPersonVisitInviteModal]);

  const handleInviteToApp = useCallback(
    (person) => {
      setSelectedPersonForInvite(person);
      openPersonAppInviteModal.onTrue();
    },
    [openPersonAppInviteModal]
  );

  const handleClosePersonAppInviteModal = useCallback(() => {
    openPersonAppInviteModal.onFalse();
    setSelectedPersonForInvite(null);
  }, [openPersonAppInviteModal]);

  const keyword = useDebounce(filters.state.search, 500);
  const trimmedKeyword = keyword.trim();

  const statusFilterField = useMemo(
    () => FILTER_FIELDS.find((field) => field.type === 'status'),
    []
  );

  const { branchId, departmentId, userType, siteStatus } = filters.state;

  const directoryFilters = useMemo(
    () => ({
      organizationId,
      ...(trimmedKeyword ? { keyword: trimmedKeyword } : {}),
      ...(branchId && branchId !== 'all' ? { branchId } : {}),
      ...(departmentId && departmentId !== 'all' ? { departmentId } : {}),
      ...(userType && userType !== 'all' ? { type: userType } : {}),
      ...(siteStatus && siteStatus !== 'all' ? { siteStatus } : {}),
    }),
    [organizationId, trimmedKeyword, branchId, departmentId, userType, siteStatus]
  );

  const { data, isLoading, isFetching } = useGetExternalPeopleQuery(
    {
      ...directoryFilters,
      page: table.page + 1,
      limit: table.rowsPerPage,
    },
    { skip: !organizationId || currentTab !== 'people' }
  );

  const [exportExternalPeopleCsv, { isLoading: isExportingCsv }] =
    useExportExternalPeopleCsvMutation();
  const [updateUserAccountStatus, { isLoading: isTogglingAccountStatus }] =
    useUpdateUserAccountStatusMutation();

  const apiUsers = data?.data || [];
  const meta = data?.meta || {};
  const siteStatusCounts = meta.counts || {};
  const totalRecords = meta.totalRecords ?? apiUsers.length;

  const branchOptions = useMemo(
    () => [{ value: 'all', label: 'All Sites' }, ...siteOptions],
    [siteOptions]
  );

  const departmentFilterOptions = useMemo(
    () => [{ value: 'all', label: 'All Departments' }, ...departmentOptions],
    [departmentOptions]
  );

  const tableData = apiUsers.map((user) => {
    const hasAccount = Boolean(user.hasAccount || user.userId || user.user);
    const resolvedUserId =
      user.user?._id ||
      (typeof user.userId === 'object' ? user.userId?._id : user.userId) ||
      user._id;
    const isLocked =
      user.user?.status === 'inactive' ||
      user.user?.active === false ||
      user.status === 'inactive' ||
      user.userStatus === 'inactive' ||
      user.accountState?.status === 'inactive' ||
      user.accountState?.status === false ||
      Boolean(user.isLocked);

    return {
      id: user._id,
      userId: resolvedUserId,
      hasAccount,
      image: user.photoUrl || user.image,
      name: user.name,
      email: user.email,
      phone: user.phone,
      carRegistration: user.carRegistration || '',
      userStatus: user.status,
      departmentId: user.departmentId || user.department?._id || '',
      type: user.type || '',
      role: user.type ? user.type.charAt(0).toUpperCase() + user.type.slice(1) : '—',
      department: user.department?.name || '—',
      branchId:
        (typeof user.branchId === 'object' ? user.branchId?._id : user.branchId) ||
        user.branch?._id ||
        user.branch?.id ||
        '',
      branch: user.branch?.name || getBranchName(user),
      status: SITE_STATUS_LABEL[user.siteStatus] || user.siteStatus || '—',
      siteStatus: user.siteStatus,
      isLocked,
      user: user.user,
    };
  });

  const getStatusCount = useCallback(
    (status) => getListStatusTabCount(siteStatusCounts, status, totalRecords),
    [siteStatusCounts, totalRecords]
  );

  const notFound = !isLoading && !isFetching && tableData.length === 0;

  const handleExportCSV = useCallback(() => {
    if (!organizationId) return;
    downloadCsvFromApi(
      API_ROUTES.ORGANIZATION_EXTERNAL_PEOPLE(organizationId),
      'directory.csv',
      {
        keyword: trimmedKeyword || undefined,
        branchId: branchId && branchId !== 'all' ? branchId : undefined,
        departmentId: departmentId && departmentId !== 'all' ? departmentId : undefined,
        type: userType && userType !== 'all' ? userType : undefined,
        siteStatus: siteStatus && siteStatus !== 'all' ? siteStatus : undefined,
      },
      organizationId
    );
  }, [organizationId, trimmedKeyword, branchId, departmentId, userType, siteStatus]);

  const handleEditRow = useCallback(
    (user) => {
      setCurrentUser(user);
      openStatusChangeModal.onTrue();
    },
    [openStatusChangeModal]
  );

  const handleCloseStatusChangeModal = useCallback(() => {
    openStatusChangeModal.onFalse();
    setCurrentUser(null);
  }, [openStatusChangeModal]);

  const handleLockRow = useCallback(
    (row) => {
      setUserToLock(row);
      lockConfirm.onTrue();
    },
    [lockConfirm]
  );

  const handleConfirmLockToggle = useCallback(async () => {
    if (!userToLock) return;

    const targetUserId = userToLock.userId || userToLock.id;
    const nextStatus = userToLock.isLocked ? 'active' : 'inactive';

    try {
      await updateUserAccountStatus({
        organizationId,
        userId: targetUserId,
        status: nextStatus,
      }).unwrap();

      toast.success(
        userToLock.isLocked
          ? 'User account activated successfully'
          : 'User account deactivated successfully'
      );
      lockConfirm.onFalse();
      setUserToLock(null);
    } catch (error) {
      toast.error(error?.data?.message || error?.message || 'Failed to update account status');
    }
  }, [userToLock, organizationId, updateUserAccountStatus, lockConfirm]);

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

  const handleExportCsv = useCallback(async () => {
    if (!organizationId) return;

    try {
      const result = await exportExternalPeopleCsv(directoryFilters).unwrap();
      if (!(result?.blob instanceof Blob)) {
        toast.error(result?.message || 'Unable to export directory');
        return;
      }
      downloadBlob(result.blob, result.filename || 'directory.csv');
    } catch (error) {
      toast.error(error?.data?.message || error?.message || 'Unable to export directory');
    }
  }, [directoryFilters, exportExternalPeopleCsv, organizationId]);

  const toolbarFilterFields = useMemo(
    () => [
      ...FILTER_FIELDS.filter((field) => field.type !== 'status'),
      // Owner: paginated / searchable site filter. Site Manager keeps the static select.
      isOwnerDirectory
        ? createFilterField.custom({
            key: 'branchId',
            label: 'Sites',
            defaultValue: 'all',
            component: OwnerBranchSelect,
            componentProps: { label: 'Sites', size: 'medium', sx: { width: 1 } },
          })
        : createFilterField.select({
            key: 'branchId',
            label: 'Sites',
            options: branchOptions,
            defaultValue: 'all',
          }),
      createFilterField.select({
        key: 'departmentId',
        label: 'Department',
        options: departmentFilterOptions,
        defaultValue: 'all',
      }),
    ],
    [isOwnerDirectory, branchOptions, departmentFilterOptions]
  );

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="General Directory"
        links={[
          { name: 'Dashboard', href: isOwnerDirectory ? paths.owner.root : paths.siteManager.root },
          {
            name: 'Directory',
            href: basePath,
          },
          {
            name:
              currentTab === 'visits'
                ? 'Visit invitations'
                : currentTab === 'sessions'
                  ? 'Visit sessions'
                  : currentTab === 'accounts'
                    ? 'App accounts'
                    : 'List',
          },
        ]}
        action={
          currentTab === 'people' ? (
            <Stack direction={{ md: 'row', xs: 'column' }} spacing={1.5}>
              <LoadingButton
                variant="outlined"
                color="primary"
                startIcon={<Iconify icon="solar:export-bold" />}
                onClick={handleExportCsv}
                disabled={!organizationId || isExportingCsv}
                loading={isExportingCsv}
                loadingPosition="start"
              >
                Export to CSV
              </LoadingButton>
              <Button
                variant="contained"
                color="primary"
                onClick={openModal.onTrue}
                startIcon={<Iconify icon="mingcute:add-line" />}
              >
                Add People
              </Button>
            </Stack>
          ) : currentTab === 'sessions' ? null : (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.5}
              alignItems={{ xs: 'stretch', sm: 'center' }}
            >
              {isOwnerDirectory && (
                <InfiniteAutocomplete
                  value={selectedSiteFilter}
                  onChange={handleTopSiteChange}
                  useQuery={useGetBranchesQuery}
                  queryArgs={{ organizationId }}
                  mapOption={mapBranchOption}
                  extraOptions={EXTRA_BRANCH_OPTIONS}
                  label="Site"
                  placeholder="Search site..."
                  disabled={!organizationId}
                  size="small"
                  sx={{ minWidth: { xs: 1, sm: 240 } }}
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
              )}

              {currentTab === 'visits' && canManageVisitors && (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={openNewInvitationModal.onTrue}
                  startIcon={<Iconify icon="mingcute:add-line" />}
                >
                  New visit invitation
                </Button>
              )}

              {currentTab === 'accounts' && (
                <Button
                  variant="contained"
                  color="primary"
                  onClick={openInviteAppModal.onTrue}
                  startIcon={<Iconify icon="mingcute:add-line" />}
                >
                  Invite to app
                </Button>
              )}
            </Stack>
          )
        }
        sx={{ mb: { xs: 2, md: 3 } }}
      />

      <Tabs
        value={currentTab}
        onChange={handleTabChange}
        sx={{
          mb: { xs: 3, md: 3 },
          borderBottom: 1,
          borderColor: 'divider',
          '& .MuiTab-root': {
            typography: 'subtitle1',
            fontWeight: 600,
            textTransform: 'none',
            fontSize: 16,
            px: 2,
            minHeight: 48,
          },
          '& .Mui-selected': {
            color: 'primary.main',
          },
          '& .MuiTabs-indicator': {
            backgroundColor: 'primary.main',
            height: 3,
          },
        }}
      >
        <Tab value="people" label="People" />
        <Tab value="visits" label="Visit invitations" />
        <Tab value="sessions" label="Visit sessions" />
        <Tab value="accounts" label="App accounts" />
      </Tabs>

      {currentTab === 'people' && (
        <>
          <Card>
            <StatusTabsFilterWrapper
              filterField={statusFilterField}
              value={filters.state.siteStatus}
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
                        {tableData.map((row, index) => (
                          <UserTableRow
                            key={row.id}
                            row={row}
                            serialNumber={table.page * table.rowsPerPage + index + 1}
                            selected={table.selected.includes(row.id)}
                            onEditRow={() => handleEditRow(row)}
                            onLockRow={() => handleLockRow(row)}
                            onNewVisitInvite={handleNewVisitInvite}
                            onInviteToApp={handleInviteToApp}
                          />
                        ))}

                        <TableNoData notFound={notFound} />
                      </>
                    )}
                  </TableBody>
                </Table>
              </Scrollbar>
            </Box>

            <QuickStatusChangeModal
              open={openStatusChangeModal.value}
              onClose={handleCloseStatusChangeModal}
              currentUser={currentUser}
            />

            {userToLock && (
              <ConfirmDialog
                open={lockConfirm.value}
                onClose={() => {
                  lockConfirm.onFalse();
                  setUserToLock(null);
                }}
                title={userToLock.isLocked ? 'Activate User Account' : 'Deactivate User Account'}
                content={
                  <Typography variant="body2" color="text.secondary">
                    Are you sure you want to{' '}
                    <strong>{userToLock.isLocked ? 'activate' : 'deactivate'}</strong> user account (
                    <strong>{userToLock.name || 'User'}</strong>
                    )?
                  </Typography>
                }
                action={
                  <LoadingButton
                    variant="contained"
                    color={userToLock.isLocked ? 'success' : 'error'}
                    loading={isTogglingAccountStatus}
                    onClick={handleConfirmLockToggle}
                  >
                    {userToLock.isLocked ? 'Activate' : 'Deactivate'}
                  </LoadingButton>
                }
              />
            )}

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

          <QuickAddUserModal open={openModal.value} onClose={openModal.onFalse} currentUser={{}} />

          <NewVisitInvitationDialog
            open={openPersonVisitInviteModal.value}
            onClose={handleClosePersonVisitInviteModal}
            organizationId={organizationId}
            initialData={selectedPersonForInvite}
          />

          <InviteToAppDialog
            open={openPersonAppInviteModal.value}
            onClose={handleClosePersonAppInviteModal}
            organizationId={organizationId}
            initialData={selectedPersonForInvite}
          />
        </>
      )}

      {currentTab === 'visits' && (
        <VisitInvitationsView
          siteOptions={siteOptions}
          openModal={openNewInvitationModal}
          branchId={isOwnerDirectory ? selectedSiteFilter?.value : undefined}
        />
      )}

      {currentTab === 'sessions' && <VisitSessionsView />}

      {currentTab === 'accounts' && (
        <AppAccountsView
          siteOptions={siteOptions}
          openModal={openInviteAppModal}
          branchId={isOwnerDirectory ? selectedSiteFilter?.value : undefined}
        />
      )}
    </DashboardContent>
  );
}
