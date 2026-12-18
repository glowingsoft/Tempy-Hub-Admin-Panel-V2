import dayjs from 'dayjs';
import { z as zod } from 'zod';
import { useMemo, useCallback, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';
import { useGetDepartmentsQuery } from 'src/store/Reducer/departments-api';
import { useGetJobTitlesQuery } from 'src/store/Reducer/job-titles-api';
import { useGetStaffProfilesQuery } from 'src/store/Reducer/staff-profiles-api';

import {
  useCreateInvitationMutation,
  useUpdateInvitationMutation,
  useGetGrantablePermissionsQuery,
} from 'src/store/Reducer/invitations-api';
import { blockLeadingDigits, isLetterFirstName } from 'src/utils/name-input';
import { PhoneCheckInField } from 'src/sections/staff-profile/phone-check-in-field';
import { MEMBERSHIP_ROLE_OPTIONS } from './mocks/data';

// ----------------------------------------------------------------------

const lookupOptionSchema = zod.object({
  value: zod.string().min(1),
  label: zod.string(),
});

export const MembershipSchema = zod
  .object({
    name: zod.string().min(1, { message: 'Name is required!' }),
    email: zod
      .string()
      .min(1, { message: 'Email is required!' })
      .email({ message: 'Enter a valid email address!' }),
    role: zod.string().min(1, { message: 'Role is required!' }),
    branchId: lookupOptionSchema.nullable().refine((value) => !!value?.value, {
      message: 'Site is required!',
    }),
    jobTitleId: lookupOptionSchema.nullable(),
    permissions: zod.array(zod.string()),
    departmentIds: zod.array(lookupOptionSchema),
    startDate: zod.union([zod.string(), zod.null()]),
    reportsToStaffId: lookupOptionSchema.nullable().optional(),
    allowDeviceCheckIn: zod.boolean(),
  })
  .superRefine((data, ctx) => {
    // Job title applies to Staff only (not Site Manager / Line Manager).
    if (data.role === 'staff' && !data.jobTitleId?.value) {
      ctx.addIssue({ code: 'custom', path: ['jobTitleId'], message: 'Job title is required!' });
    }
    if (data.role !== 'siteManager' && data.role !== 'lineManager' && !data.startDate) {
      ctx.addIssue({ code: 'custom', path: ['startDate'], message: 'Start date is required!' });
    }
  });

// New invitations only: the name must start with a letter (numbers allowed after it). Edit
// keeps the base schema, because the name is locked there and existing names must still save.
const MembershipCreateSchema = MembershipSchema.superRefine((data, ctx) => {
  const name = data.name?.trim() || '';
  if (name && !isLetterFirstName(name)) {
    ctx.addIssue({
      code: 'custom',
      path: ['name'],
      message: 'Name must start with a letter and contain only letters, numbers and spaces!',
    });
  }
});

const toTokenSource = (options) => {
  const labelById = Object.fromEntries(options.map((option) => [option.value, option.label]));
  return { ids: options.map((option) => option.value), labelById };
};

function toLookupOption(id, name) {
  if (!id) return null;
  return { value: id, label: name || id };
}

function mapLookupOption(item) {
  return {
    value: item._id,
    label: item.name,
  };
}

function mapLineManagerOption(profile) {
  const name =
    profile?.userId?.name ||
    profile?.user?.name ||
    profile?.name ||
    profile?.employeeCode ||
    profile?._id ||
    '—';
  const email = profile?.userId?.email || profile?.user?.email || profile?.email || '';
  return {
    value: profile?._id,
    label: email ? `${name} (${email})` : name,
    name,
    email,
  };
}

function lookupId(value) {
  if (!value) return '';
  if (typeof value === 'object') return value._id || value.value || '';
  return value;
}

function lookupName(value, fallback) {
  if (value && typeof value === 'object') return value.name || fallback || '';
  return fallback || '';
}

function getDepartmentBranchId(department) {
  const branch = department?.branchId || department?.branch;
  return typeof branch === 'object' ? branch?._id || branch?.id || '' : branch || '';
}

function getJobTitleBranchId(jobTitle) {
  const branch = jobTitle?.branchId || jobTitle?.branch;
  return typeof branch === 'object' ? branch?._id || branch?.id || '' : branch || '';
}

// ----------------------------------------------------------------------

export function MembershipNewEditForm({ organizationId, currentMembership }) {
  const router = useRouter();
  const { organizationId: currentOrgId } = useCurrentOrganization();

  const isEdit = !!currentMembership;
  const resolvedOrganizationId =
    organizationId || currentMembership?.organizationId || currentOrgId;

  const [createInvitation, { isLoading: isCreating }] = useCreateInvitationMutation();
  const [updateInvitation, { isLoading: isUpdating }] = useUpdateInvitationMutation();

  const lookupQueryArgs = useMemo(
    () => ({ organizationId: resolvedOrganizationId }),
    [resolvedOrganizationId]
  );

  const { data: grantablePermissions, isFetching: isFetchingPermissions } =
    useGetGrantablePermissionsQuery(
      { organizationId: resolvedOrganizationId },
      { skip: !resolvedOrganizationId || currentMembership?.role === 'staff' || currentMembership?.role === 'siteManager' }
    );

  const { data: departmentsData, isLoading: isLoadingDepartments } = useGetDepartmentsQuery(
    { organizationId: resolvedOrganizationId, page: 1, limit: 100, status: 'active' },
    { skip: !resolvedOrganizationId }
  );

  const permissionTokens = useMemo(() => {
    const options = [...(grantablePermissions?.options ?? [])];
    (currentMembership?.permissions || []).forEach((key) => {
      if (!options.some((option) => option.value === key)) options.push({ value: key, label: key });
    });
    const moduleByKey = Object.fromEntries(options.map((option) => [option.value, option.moduleName]));
    return { ...toTokenSource(options), moduleByKey };
  }, [grantablePermissions, currentMembership]);

  const allPermissionIds = permissionTokens.ids;

  const getPermissionLabel = useCallback(
    (id) => {
      if (id === 'all') return 'All';
      return permissionTokens.labelById[id] ?? id;
    },
    [permissionTokens]
  );

  const defaultValues = useMemo(
    () => ({
      name: currentMembership?.name || '',
      email: currentMembership?.email || '',
      role: currentMembership?.role || MEMBERSHIP_ROLE_OPTIONS[0]?.value || '',
      branchId: toLookupOption(
        lookupId(currentMembership?.branchId || currentMembership?.branch),
        lookupName(currentMembership?.branch, currentMembership?.branchName)
      ),
      jobTitleId: toLookupOption(
        lookupId(currentMembership?.jobTitleId || currentMembership?.jobTitle),
        lookupName(currentMembership?.jobTitle, currentMembership?.jobTitleName)
      ),
      permissions: currentMembership?.permissions || [],
      departmentIds: Array.isArray(currentMembership?.departments)
        ? currentMembership.departments
            .map((department) => toLookupOption(department?._id, department?.name))
            .filter(Boolean)
        : Array.isArray(currentMembership?.departmentIds)
          ? currentMembership.departmentIds
              .map((department) =>
                typeof department === 'object'
                  ? toLookupOption(department._id, department.name)
                  : toLookupOption(department, department)
              )
              .filter(Boolean)
          : [],
      startDate: currentMembership?.startDate || null,
      reportsToStaffId: toLookupOption(
        lookupId(
          currentMembership?.reportsToStaffId ||
            currentMembership?.reportsTo ||
            currentMembership?.reportedBy ||
            currentMembership?.lineManagerId ||
            currentMembership?.lineManager
        ),
        lookupName(
          currentMembership?.reportsTo ||
            currentMembership?.reportedBy ||
            currentMembership?.lineManager,
          currentMembership?.reportsToName ||
            currentMembership?.reportedByName ||
            currentMembership?.lineManagerName
        )
      ),
      allowDeviceCheckIn: currentMembership?.allowDeviceCheckIn === true,
    }),
    [currentMembership]
  );

  const methods = useForm({
    mode: 'onSubmit',
    resolver: zodResolver(isEdit ? MembershipSchema : MembershipCreateSchema),
    defaultValues,
    values: defaultValues,
  });

  const {
    watch,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const role = watch('role');
  const selectedPermissions = watch('permissions') || [];
  const hideJobTitle = role !== 'staff';
  const hideDepartment = role !== 'staff';
  const hideStartDate = role === 'siteManager' || role === 'lineManager';
  const hideReportedBy = role !== 'staff';
  const showAccess = role === 'lineManager';
  const showPhoneCheckIn = role === 'staff' || role === 'lineManager';
  const watchedBranch = watch('branchId');
  const selectedBranchId = lookupId(watchedBranch);
  const prevBranchIdRef = useRef(selectedBranchId);
  const isInitialMountRef = useRef(true);

  const jobTitleQueryArgs = useMemo(
    () => ({
      organizationId: resolvedOrganizationId,
      status: 'active',
      ...(selectedBranchId ? { branchId: selectedBranchId } : {}),
    }),
    [resolvedOrganizationId, selectedBranchId]
  );

  const mapJobTitleOption = useCallback(
    (item) => {
      if (item?.active === false || item?.status === 'inactive') {
        return null;
      }
      if (item?.siteScope === 'none') {
        return null;
      }
      const jobTitleBranchId = getJobTitleBranchId(item);
      if (
        selectedBranchId &&
        jobTitleBranchId &&
        item?.siteScope !== 'all' &&
        jobTitleBranchId !== selectedBranchId
      ) {
        return null;
      }
      return {
        value: item._id,
        label: item.name,
      };
    },
    [selectedBranchId]
  );

  const lineManagerQueryArgs = useMemo(
    () => ({
      organizationId: resolvedOrganizationId,
      role: 'lineManager',
      branchId: selectedBranchId,
    }),
    [resolvedOrganizationId, selectedBranchId]
  );
  const staffDepartmentOptions = useMemo(() => {
    const departments = Array.isArray(departmentsData?.data) ? departmentsData.data : [];

    return departments
      .filter((department) => {
        if (department.active === false) return false;

        const departmentBranchId = getDepartmentBranchId(department);
        return !departmentBranchId || departmentBranchId === selectedBranchId;
      })
      .map(mapLookupOption);
  }, [departmentsData?.data, selectedBranchId]);

  const eligibleStaffDepartmentIds = useMemo(
    () => new Set(staffDepartmentOptions.map((option) => option.value)),
    [staffDepartmentOptions]
  );

  const permissionOptions = useMemo(() => {
    if (!allPermissionIds.length) return [];
    return ['all', ...allPermissionIds];
  }, [allPermissionIds]);

  useEffect(() => {
    if (isEdit) return;
    if (role === 'lineManager') {
      methods.setValue('jobTitleId', null);
      methods.setValue('departmentIds', []);
      methods.setValue('startDate', null);
      methods.setValue('reportsToStaffId', null);
    } else if (role === 'siteManager') {
      methods.setValue('jobTitleId', null);
      methods.setValue('departmentIds', []);
      methods.setValue('startDate', null);
      methods.setValue('permissions', []);
      methods.setValue('reportsToStaffId', null);
    } else if (role === 'staff') {
      methods.setValue('permissions', []);
    }
  }, [role, isEdit, methods]);

  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      prevBranchIdRef.current = selectedBranchId;
      return;
    }

    if (prevBranchIdRef.current !== selectedBranchId) {
      prevBranchIdRef.current = selectedBranchId;
      methods.setValue('reportsToStaffId', null);
      methods.setValue('jobTitleId', null);
      methods.setValue('departmentIds', []);
    }
  }, [selectedBranchId, methods]);

  useEffect(() => {
    if (role !== 'staff' || !departmentsData || isLoadingDepartments) return;

    const selectedDepartments = methods.getValues('departmentIds') || [];
    if (!selectedDepartments.length) return;

    const validDepartments = selectedDepartments.filter((department) =>
      eligibleStaffDepartmentIds.has(department.value)
    );

    if (validDepartments.length !== selectedDepartments.length) {
      methods.setValue('departmentIds', validDepartments, { shouldValidate: true });
    }
  }, [eligibleStaffDepartmentIds, departmentsData, isLoadingDepartments, methods, role]);

  const isAllSelected = useMemo(
    () =>
      allPermissionIds.length > 0 &&
      allPermissionIds.every((id) => selectedPermissions.includes(id)),
    [allPermissionIds, selectedPermissions]
  );

  const handleToggleSelectAll = useCallback(() => {
    if (isAllSelected) {
      methods.setValue('permissions', [], { shouldValidate: true });
    } else {
      methods.setValue('permissions', allPermissionIds, { shouldValidate: true });
    }
  }, [isAllSelected, allPermissionIds, methods]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      if (!resolvedOrganizationId) {
        toast.error('Unable to determine your organization. Please refresh and try again.');
        return;
      }

      const departmentIds = (data.departmentIds || [])
        .map((item) => item.value)
        .filter(Boolean);

      let invitationId = currentMembership?._id;

      if (isEdit) {
        const editPayload = {
          invitationId: currentMembership._id,
          organizationId: resolvedOrganizationId,
          branchId: data.branchId?.value,
        };

        if (data.role === 'staff') {
          editPayload.jobTitleId = data.jobTitleId?.value || null;
          editPayload.departmentIds = departmentIds;
          editPayload.reportsToStaffId = data.reportsToStaffId?.value || null;
          if (data.startDate) {
            editPayload.startDate = dayjs(data.startDate).toISOString();
          }
        } else if (data.role === 'lineManager') {
          editPayload.permissions = data.permissions;
        }
        if (data.role !== 'siteManager') {
          editPayload.allowDeviceCheckIn = data.allowDeviceCheckIn;
        }

        const res = await updateInvitation(editPayload).unwrap();
        invitationId = res?.data?._id || res?._id || invitationId;
      } else {
        const payload = {
          email: data.email,
          name: data.name,
          role: data.role,
          branchId: data.branchId?.value,
          permissions: data.permissions,
          jobTitleId: data.jobTitleId?.value,
          departmentIds,
          startDate: data.startDate ? dayjs(data.startDate).toISOString() : undefined,
          ...(data.role === 'staff' && data.reportsToStaffId?.value
            ? { reportsToStaffId: data.reportsToStaffId.value }
            : {}),
          allowDeviceCheckIn: data.allowDeviceCheckIn,
        };

        if (data.role === 'siteManager') {
          delete payload.jobTitleId;
          delete payload.departmentIds;
          delete payload.startDate;
          delete payload.permissions;
          delete payload.allowDeviceCheckIn;
        }
        if (data.role === 'lineManager') {
          delete payload.jobTitleId;
          delete payload.departmentIds;
          delete payload.startDate;
        }
        if (data.role === 'staff') {
          delete payload.permissions;
        }

        const res = await createInvitation({
          organizationId: resolvedOrganizationId,
          ...payload,
        }).unwrap();
        invitationId = res?.data?._id || res?._id;
      }

      toast.success(isEdit ? 'Invitation updated successfully!' : 'Invitation sent successfully!');
      router.push(paths.owner.memberships.invitations.detail(invitationId));
    } catch (error) {
      toast.error(error?.data?.message || error?.message || 'Something went wrong. Please try again.');
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Stack spacing={3}>
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Member details
          </Typography>

          <Box
            rowGap={3}
            columnGap={2}
            display="grid"
            gridTemplateColumns={{ xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)' }}
          >
            <Field.Text
              name="name"
              label="Name"
              onKeyDown={blockLeadingDigits}
              disabled={isEdit}
              sx={{ textTransform: 'capitalize' }}
            />
            <Field.Text name="email" label="Email" disabled={isEdit} />

            <Field.Select name="role" label="Role" disabled={isEdit}>
              {MEMBERSHIP_ROLE_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={{ textTransform: 'capitalize' }}>
                  {option.label}
                </MenuItem>
              ))}
            </Field.Select>

            <Field.InfiniteAutocomplete
              name="branchId"
              label="Site"
              placeholder="Search sites"
              useQuery={useGetBranchesQuery}
              queryArgs={lookupQueryArgs}
              mapOption={mapLookupOption}
              enabled={!!resolvedOrganizationId}
            />

            {!hideJobTitle && (
              <Field.InfiniteAutocomplete
                key={`job-title-${resolvedOrganizationId || 'no-org'}-${selectedBranchId || 'no-branch'}`}
                name="jobTitleId"
                label="Job title"
                placeholder={selectedBranchId ? 'Search job titles' : 'Select a site first'}
                useQuery={useGetJobTitlesQuery}
                queryArgs={jobTitleQueryArgs}
                mapOption={mapJobTitleOption}
                enabled={Boolean(resolvedOrganizationId && selectedBranchId)}
                disabled={!resolvedOrganizationId || !selectedBranchId}
              />
            )}

            {!hideStartDate && (
              <Field.DatePicker name="startDate" label="Start date" />
            )}

            {!hideDepartment && (
              <Field.Autocomplete
                multiple
                disableCloseOnSelect
                name="departmentIds"
                label="Departments"
                placeholder={selectedBranchId ? 'Search departments' : 'Select a site first'}
                loading={isLoadingDepartments}
                options={staffDepartmentOptions}
                disabled={!resolvedOrganizationId || !selectedBranchId || isLoadingDepartments}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                getOptionLabel={(option) => option.label || ''}
                renderTags={(selected, getTagProps) =>
                  selected.map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option.value}
                      size="small"
                      variant="soft"
                      label={option.label}
                    />
                  ))
                }
              />
            )}

            {!hideReportedBy && (
              <Field.InfiniteAutocomplete
                key={`${resolvedOrganizationId || 'no-org'}-${selectedBranchId || 'no-branch'}`}
                name="reportsToStaffId"
                label="Reported by"
                placeholder={selectedBranchId ? 'Search line manager' : 'Select a site first'}
                useQuery={useGetStaffProfilesQuery}
                queryArgs={lineManagerQueryArgs}
                mapOption={mapLineManagerOption}
                enabled={Boolean(resolvedOrganizationId && selectedBranchId)}
                disabled={!resolvedOrganizationId || !selectedBranchId}
                renderOption={(props, option) => (
                  <li {...props} key={option.value}>
                    <Typography variant="body2">
                      <Box component="span" sx={{ textTransform: 'capitalize' }}>
                        {option.name || option.label}
                      </Box>
                      {option.email ? (
                        <>
                          {' ('}
                          <Box component="span" sx={{ textTransform: 'none' }}>
                            {option.email}
                          </Box>
                          {')'}
                        </>
                      ) : null}
                    </Typography>
                  </li>
                )}
              />
            )}

            {showPhoneCheckIn && <PhoneCheckInField />}
          </Box>
        </Card>

        {showAccess && (
          <Card sx={{ p: 3 }}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ mb: 2 }}
            >
              <Typography variant="h6">Access</Typography>
              {allPermissionIds.length > 0 && (
                <Button
                  size="small"
                  variant="text"
                  color={isAllSelected ? 'error' : 'primary'}
                  onClick={handleToggleSelectAll}
                  startIcon={
                    <Iconify
                      icon={isAllSelected ? 'solar:close-circle-bold' : 'solar:check-read-linear'}
                      width={18}
                    />
                  }
                >
                  {isAllSelected ? 'Deselect all' : 'Select all'}
                </Button>
              )}
            </Stack>

            <Field.Autocomplete
              multiple
              disableCloseOnSelect
              name="permissions"
              label="Permissions"
              placeholder="Search permissions"
              loading={isFetchingPermissions}
              options={permissionOptions}
              groupBy={(option) =>
                option === 'all' ? 'All' : permissionTokens.moduleByKey[option] || 'Other'
              }
              slotProps={{
                popper: {
                  placement: 'bottom-start',
                  modifiers: [{ name: 'flip', enabled: false }],
                },
              }}
              ListboxProps={{ style: { maxHeight: 320 } }}
              getOptionLabel={getPermissionLabel}
              isOptionEqualToValue={(option, value) => option === value}
              onChange={(event, newValue) => {
                if (newValue.some((item) => item === 'all')) {
                  if (isAllSelected) {
                    methods.setValue('permissions', [], { shouldValidate: true });
                  } else {
                    methods.setValue('permissions', allPermissionIds, { shouldValidate: true });
                  }
                } else {
                  methods.setValue(
                    'permissions',
                    newValue.filter((item) => item !== 'all'),
                    { shouldValidate: true }
                  );
                }
              }}
              renderOption={(props, option) => (
                <li
                  {...props}
                  key={option}
                  aria-selected={option === 'all' ? isAllSelected : props['aria-selected']}
                >
                  {getPermissionLabel(option)}
                </li>
              )}
              renderTags={(selected, getTagProps) =>
                selected
                  .filter((option) => option !== 'all')
                  .map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option}
                      size="small"
                      variant="soft"
                      label={getPermissionLabel(option)}
                    />
                  ))
              }
            />
          </Card>
        )}

        <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
          <Button
            color="inherit"
            onClick={() =>
              router.push(
                isEdit
                  ? paths.owner.memberships.invitations.detail(currentMembership._id)
                  : paths.owner.memberships.invitations.root
              )
            }
          >
            Cancel
          </Button>

          <LoadingButton
            type="submit"
            variant="contained"
            color="primary"
            loading={isSubmitting || isCreating || isUpdating}
          >
            {isEdit ? 'Save changes' : 'Send invitation'}
          </LoadingButton>
        </Stack>
      </Stack>
    </Form>
  );
}
