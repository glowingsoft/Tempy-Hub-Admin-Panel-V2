import dayjs from 'dayjs';
import { z as zod } from 'zod';
import { useMemo, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';

import { useCreateShiftMutation, useUpdateShiftMutation } from 'src/store/Reducer/shifts-api';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';
import { useGetStaffProfilesQuery } from 'src/store/Reducer/staff-profiles-api';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';

// ----------------------------------------------------------------------

const mapBranchOption = (item) => ({
  value: item._id || item.id,
  label: item.name || item.branchName || 'Unnamed Site',
});

const mapStaffOption = (item) => {
  const email = item.userId?.email || item.user?.email || '';
  return {
    value: item._id,
    label: item.userId?.name || item.user?.name || item.employeeCode || item._id,
    email: email ? String(email).toLowerCase() : '',
  };
};

// ----------------------------------------------------------------------

export const createShiftSchema = (isEdit = false) =>
  zod
    .object({
      // Site / staff are { value, label } options from the infinite autocompletes.
      branch: zod
        .object({ value: zod.string(), label: zod.string() })
        .nullable()
        .refine((val) => Boolean(val?.value), { message: 'Site is required!' }),
      staff: zod.object({ value: zod.string(), label: zod.string() }).nullable().optional(),
      startsAt: zod
        .any()
        .refine((value) => !!value && dayjs(value).isValid(), {
          message: 'Start date and time is required!',
        })
        .refine(
          (value) => isEdit || !value || !dayjs(value).isValid() || !dayjs(value).isBefore(dayjs().startOf('day')),
          { message: 'Previous days shifts cannot be created!' }
        ),
      endsAt: zod
        .any()
        .refine((value) => !!value && dayjs(value).isValid(), {
          message: 'End date and time is required!',
        }),
    })
    .refine(
      (values) =>
        !values.startsAt ||
        !values.endsAt ||
        dayjs(values.endsAt).isAfter(dayjs(values.startsAt)),
      { path: ['endsAt'], message: 'End date and time must be after the start!' }
    );

export const ShiftSchema = createShiftSchema(false);

// ----------------------------------------------------------------------

export function ShiftNewEditForm({ organizationId: propOrgId, currentShift }) {
  const router = useRouter();
  const pathname = usePathname();

  const isLineManager = pathname.startsWith(paths.lineManager.root);
  const isSiteManager = pathname.startsWith(paths.siteManager.root);
  const shiftBase = isLineManager
    ? paths.lineManager.shifts
    : isSiteManager
      ? paths.siteManager.shifts
      : paths.owner.shifts;

  const curBranchId =
    currentShift?.branch?._id ||
    currentShift?.branchId?._id ||
    (typeof currentShift?.branchId === 'string' ? currentShift.branchId : '') ||
    (typeof currentShift?.branch === 'string' ? currentShift.branch : '') ||
    '';

  const curBranchName =
    currentShift?.branch?.name ||
    currentShift?.branchId?.name ||
    '';

  const curStaffId =
    currentShift?.staff?._id ||
    currentShift?.staffId?._id ||
    (typeof currentShift?.staffId === 'string' ? currentShift.staffId : '') ||
    (typeof currentShift?.staff === 'string' ? currentShift.staff : '') ||
    '';

  const curStaffName =
    currentShift?.staff?.name ||
    currentShift?.staff?.user?.name ||
    currentShift?.staff?.userId?.name ||
    currentShift?.staffId?.name ||
    currentShift?.staffId?.user?.name ||
    '';

  const shiftOrgId =
    currentShift?.organizationId?._id ||
    currentShift?.organizationId ||
    currentShift?.organization?._id ||
    currentShift?.organization ||
    undefined;

  const { organizationId: resolvedOrgId } = useCurrentOrganization(propOrgId || shiftOrgId);
  const targetOrgId = propOrgId || shiftOrgId || resolvedOrgId;

  const [createShift, { isLoading: isCreating }] = useCreateShiftMutation();
  const [updateShift, { isLoading: isUpdating }] = useUpdateShiftMutation();

  const isEdit = !!currentShift;

  const defaultValues = useMemo(
    () => ({
      branch: curBranchId ? { value: curBranchId, label: curBranchName || curBranchId } : null,
      staff: curStaffId ? { value: curStaffId, label: curStaffName || 'Assigned Staff' } : null,
      startsAt: currentShift?.startsAt || null,
      endsAt: currentShift?.endsAt || null,
    }),
    [curBranchId, curBranchName, curStaffId, curStaffName, currentShift]
  );

  const schema = useMemo(() => createShiftSchema(isEdit), [isEdit]);

  const methods = useForm({
    mode: 'onSubmit',
    resolver: zodResolver(schema),
    defaultValues,
  });

  const {
    watch,
    reset,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const startsAtValue = watch('startsAt');
  const selectedBranchId = watch('branch')?.value || '';
  const staffQueryArgs = useMemo(
    () => ({ organizationId: targetOrgId, branchId: selectedBranchId }),
    [targetOrgId, selectedBranchId]
  );

  useEffect(() => {
    if (currentShift) {
      reset(defaultValues);
    }
  }, [currentShift, reset, defaultValues]);

  // Reset staff selection only when user actively changes the branch
  const prevBranchIdRef = useRef(selectedBranchId);
  useEffect(() => {
    if (prevBranchIdRef.current && prevBranchIdRef.current !== selectedBranchId) {
      setValue('staff', null);
    }
    prevBranchIdRef.current = selectedBranchId;
  }, [selectedBranchId, setValue]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      const payload = {
        branchId: data.branch.value,
        startsAt: dayjs(data.startsAt).toISOString(),
        endsAt: dayjs(data.endsAt).toISOString(),
        ...(data.staff?.value ? { staffId: data.staff.value } : (isEdit ? { staffId: null } : {})),
      };

      let shiftId = currentShift?._id;

      if (isEdit) {
        await updateShift({
          shiftId: currentShift._id,
          organizationId: targetOrgId,
          ...payload,
        }).unwrap();
      } else {
        const res = await createShift({ organizationId: targetOrgId, ...payload }).unwrap();
        shiftId = res?.data?._id || res?._id;
      }

      toast.success(isEdit ? 'Shift updated successfully!' : 'Shift created successfully!');
      const targetShiftId = shiftId || currentShift?._id;
      if (targetShiftId) {
        router.push(shiftBase.detail(targetShiftId));
      } else {
        router.push(shiftBase.root);
      }
    } catch (error) {
      console.error('Failed to save shift:', error);
      const message =
        error?.data?.message ||
        error?.message ||
        'Something went wrong. Please try again.';
      toast.error(message);
    }
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Stack spacing={3}>
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            {isEdit ? 'Edit shift' : 'Shift details'}
          </Typography>

          <Box
            rowGap={3}
            columnGap={2}
            display="grid"
            gridTemplateColumns={{ xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)' }}
          >
            <Field.InfiniteAutocomplete
              name="branch"
              label="Site"
              placeholder="Search site..."
              useQuery={useGetBranchesQuery}
              queryArgs={{ organizationId: targetOrgId }}
              mapOption={mapBranchOption}
              enabled={Boolean(targetOrgId)}
              disabled={!targetOrgId}
              noOptionsText="No sites available"
              fullWidth
            />

            {/* Remounted per site so the staff list reloads for the newly selected site. */}
            <Field.InfiniteAutocomplete
              key={selectedBranchId || 'no-site'}
              name="staff"
              label="Staff (optional)"
              placeholder={selectedBranchId ? 'Search staff...' : undefined}
              useQuery={useGetStaffProfilesQuery}
              queryArgs={staffQueryArgs}
              mapOption={mapStaffOption}
              enabled={Boolean(targetOrgId && selectedBranchId)}
              disabled={!selectedBranchId}
              helperText={
                !selectedBranchId
                  ? 'Select a site to load staff'
                  : isEdit
                    ? 'Clear to leave the shift open / unassigned'
                    : undefined
              }
              noOptionsText="No staff available"
              renderOption={(props, option) => (
                <li {...props} key={option.value}>
                  <Stack sx={{ typography: 'body2' }}>
                    <Box component="span" sx={{ textTransform: 'capitalize', fontWeight: 500 }}>
                      {option.label}
                    </Box>
                    {option.email ? (
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {option.email}
                      </Typography>
                    ) : null}
                  </Stack>
                </li>
              )}
              fullWidth
            />

            <Field.MobileDateTimePicker
              name="startsAt"
              label="Start date & time"
              minDate={!isEdit ? dayjs().startOf('day') : undefined}
            />
            <Field.MobileDateTimePicker
              name="endsAt"
              label="End date & time"
              minDate={(() => {
                const todayStart = dayjs().startOf('day');
                if (startsAtValue && dayjs(startsAtValue).isValid()) {
                  const startDay = dayjs(startsAtValue).startOf('day');
                  return !isEdit && startDay.isBefore(todayStart) ? todayStart : startDay;
                }
                return !isEdit ? todayStart : undefined;
              })()}
            />
          </Box>
        </Card>

        <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
          <Button
            variant="outlined"
            color="primary"
            onClick={() =>
              router.push(
                isEdit
                ? shiftBase.detail(currentShift._id)
                : shiftBase.root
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
            {isEdit ? 'Save changes' : 'Create shift'}
          </LoadingButton>
        </Stack>
      </Stack>
    </Form>
  );
}
