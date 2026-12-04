import dayjs from 'dayjs';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z as zod } from 'zod';
import { isValidPhoneNumber, isPossiblePhoneNumber } from 'react-phone-number-input/input';

import { LoadingButton } from '@mui/lab';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Unstable_Grid2';

import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';
import { useCreateResidentMutation, useUpdateResidentMutation } from 'src/store/Reducer/residents-api';
import { PEEP_LEVELS } from 'src/sections/active-sections/peen-floor-plan/mocks/data';

import { RESIDENT_ADMISSION_STATUS_OPTIONS } from './mocks/data';
import {
    PEEP_ANSWERS_FIELD,
    ResidentPeepQuestions,
    getPeepAnswer,
} from './resident-peep-questions';

// ----------------------------------------------------------------------

const lookupOptionSchema = zod.object({
    value: zod.string().min(1),
    label: zod.string(),
});

const RESIDENT_PEEP_LEVELS = {
    ...PEEP_LEVELS,
    incomplete: { label: 'Incomplete PEEP' },
};

const digitsOnly =(value) => String(value || '').replace(/\D/g, '').slice(0, 32);

const getResidentSchema = (isEdit, ownerDashboard = true) =>
    zod.object({
        name: zod
            .string()
            .trim()
            .min(1, { message: 'Full name is required' })
            .regex(/^[^0-9]*$/, { message: 'Name cannot contain numbers' }),
        email: zod
            .string()
            .trim()
            .refine((value) => !value || zod.string().email().safeParse(value).success, {
                message: 'Email must be a valid email address',
            }),
        phone: zod
            .string()
            .optional()
            .refine(
                (value) =>
                    !value ||
                    isValidPhoneNumber(value, 'GB') ||
                    isPossiblePhoneNumber(value, 'GB') ||
                    isValidPhoneNumber(value) ||
                    isPossiblePhoneNumber(value),
                {
                    message: 'Invalid phone number',
                }
            ),
        roomNumber: zod.string().trim().min(1, { message: 'Room number is required' }),
        careLevel: zod.string().min(1, { message: 'PEEP level is required' }),
        branchId: isEdit || !ownerDashboard
            ? zod.any().optional()
            : lookupOptionSchema.nullable().refine((value) => Boolean(value?.value), {
                message: 'Site is required',
            }),
        visitorPasscode: isEdit
            ? zod.string().optional()
            : zod
                .string()
                .trim()
                .refine((value) => !value || /^\d+$/.test(value), {
                    message: 'Passcode must contain numbers only',
                })
                .refine((value) => !value || value.length >= 4, {
                    message: 'Passcode must be at least 4 digits',
                })
                .refine((value) => !value || value.length <= 32, {
                    message: 'Passcode cannot exceed 32 digits',
                }),
        admissionStatus: zod.string().min(1, { message: 'Admission status is required' }),
        admissionDate: zod.union([zod.string(), zod.null()]).optional(),
        [PEEP_ANSWERS_FIELD]: zod.record(zod.any()).optional(),
    });

const mapLookupOption = (item) => ({
    value: item._id,
    label: item.name,
});

const getErrorMessage = (error, fallback) =>
    error?.data?.message ||
    error?.data?.msg ||
    error?.data?.error ||
    error?.error ||
    error?.message ||
    fallback;

function resolveBranchOption(resident) {
    const branchId =
        resident?.branchId ||
        (typeof resident?.branch === 'object' ? resident?.branch?._id : resident?.branch) ||
        '';

    if (!branchId) return null;

    const branchName =
        (typeof resident?.branch === 'object' ? resident?.branch?.name : null) ||
        resident?.branchName ||
        branchId;

    return { value: branchId, label: branchName };
}

function generateRandom4Digits() {
    return String(Math.floor(1000 + Math.random() * 9000));
}

// ----------------------------------------------------------------------

export function ResidentAddEditDialog({
    open,
    currentResident,
    onClose,
    onSave,
    organizationId = null,
    ownerDashboard = true,
    defaultBranchId = '',
    defaultBranchName = '',
}) {
    const isEdit = !!currentResident;

    const lookupQueryArgs = useMemo(() => ({ organizationId }), [organizationId]);

    const randomPlaceholder = useMemo(
        () => generateRandom4Digits(),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [open]
    );

    const schema = useMemo(() => getResidentSchema(isEdit, ownerDashboard), [isEdit, ownerDashboard]);

    const defaultValues = useMemo(
        () => ({
            name: currentResident?.name || '',
            email: currentResident?.email || '',
            phone: currentResident?.phone || '',
            roomNumber: currentResident?.roomNumber || '',
            careLevel: currentResident?.careLevel || 'low',
            branchId: resolveBranchOption(currentResident) || (
                !ownerDashboard && defaultBranchId
                    ? { value: defaultBranchId, label: defaultBranchName || defaultBranchId }
                    : null
            ),
            visitorPasscode: digitsOnly(
                currentResident?.visitorPasscode ||
                currentResident?.securityPassword ||
                ''
            ),
            admissionStatus:
                currentResident?.admissionStatus ||
                (currentResident?.status === 'inactive' ? 'discharged' : 'admitted'),
            admissionDate: currentResident?.admissionDate || null,
            [PEEP_ANSWERS_FIELD]: {},
        }),
        [currentResident, defaultBranchId, defaultBranchName, ownerDashboard]
    );

    const methods = useForm({
        mode: 'onSubmit',
        reValidateMode: 'onChange',
        resolver: zodResolver(schema),
        defaultValues,
    });

    const [createResident, { isLoading: isCreating }] = useCreateResidentMutation();
    const [updateResident, { isLoading: isUpdating }] = useUpdateResidentMutation();
    const isSaving = methods.formState.isSubmitting || isCreating || isUpdating;

    const [peepQuestions, setPeepQuestions] = useState([]);

    useEffect(() => {
        if (open) {
            methods.reset(defaultValues);
            setPeepQuestions([]);
        }
    }, [open, defaultValues, methods]);

    const handleClose = () => {
        onClose();
        methods.reset(defaultValues);
    };

    const onSubmit = methods.handleSubmit(async (data) => {
        try {
            if (isEdit) {
                const payload = {
                    residentId: currentResident._id,
                    organizationId,
                    careLevel: data.careLevel,
                    roomNumber: data.roomNumber.trim(),
                    admissionStatus: data.admissionStatus,
                };

                const result = await updateResident(payload).unwrap();
                toast.success('Resident updated successfully!');
                onSave?.({
                    ...currentResident,
                    ...result,
                    careLevel: payload.careLevel,
                    roomNumber: payload.roomNumber,
                    admissionStatus: payload.admissionStatus,
                });
                handleClose();
                return;
            }

            const answers = [];
            let zone;

            peepQuestions.forEach((question) => {
                const answer = getPeepAnswer(data[PEEP_ANSWERS_FIELD], question._id) || {};
                const value = typeof answer.value === 'string' ? answer.value.trim() : answer.value;
                const hasValue = Array.isArray(value) ? value.length > 0 : Boolean(value);

                if (!hasValue) return;

                if (question.key === 'zone' && typeof value === 'string') zone = value;

                answers.push({
                    questionId: question._id,
                    value,
                    ...(question.allowOther && { otherText: (answer.otherText || '').trim() }),
                });
            });

            const result = await createResident({
                organizationId,
                branchId:
                    data.branchId?.value ||
                    (typeof data.branchId === 'string' ? data.branchId : defaultBranchId),
                name: data.name.trim(),
                email: data.email.trim().toLowerCase(),
                phone: (data.phone || '').trim(),
                roomNumber: data.roomNumber.trim(),
                careLevel: data.careLevel,
                admissionStatus: data.admissionStatus || 'admitted',
                ...(data.visitorPasscode?.trim() && { visitorPasscode: data.visitorPasscode.trim() }),
                ...(data.admissionDate &&
                    dayjs(data.admissionDate).isValid() && {
                        admittedAt: dayjs(data.admissionDate).format('YYYY-MM-DD'),
                    }),
                peep: {
                    peepLevel: data.careLevel,
                    status: 'draft',
                    ...(zone && { zone }),
                    ...(answers.length && { answers }),
                },
            }).unwrap();

            toast.success('Resident created successfully!');
            onSave?.(result?.data || result);
            handleClose();
        } catch (error) {
            toast.error(
                getErrorMessage(error, isEdit ? 'Failed to update resident.' : 'Failed to create resident.')
            );
        }
    });

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="md"
            fullWidth
            scroll="paper"
            PaperProps={{
                sx: {
                    '& > form': {
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: 0,
                        overflow: 'hidden',
                    },
                },
            }}
        >
            <Form methods={methods} onSubmit={onSubmit}>
                <DialogTitle>
                    {isEdit
                        ? `Edit Resident Details (${currentResident.name || 'Resident'})`
                        : 'Add New Resident'}
                </DialogTitle>

                <DialogContent dividers>
                    <Grid container spacing={2} sx={{ pt: 1 }}>
                        {!isEdit && (
                            <Grid xs={12}>
                                <Field.Text
                                    name="name"
                                    label="Full Name"
                                    required
                                    placeholder="e.g. James Taylor"
                                    allowNumbers={false}
                                />
                            </Grid>
                        )}

                        {!isEdit && (
                            <Grid xs={12}>
                                <Field.Text
                                    name="email"
                                    label="Email Address (optional)"
                                    type="email"
                                    placeholder="e.g. james.taylor@example.com"
                                />
                            </Grid>
                        )}

                        {!isEdit && (
                            <Grid xs={12} sm={6}>
                                <Field.Phone
                                    name="phone"
                                    label="Phone number (optional)"
                                />
                            </Grid>
                        )}

                        <Grid xs={12} sm={isEdit ? 12 : 6}>
                            <Field.Text
                                name="roomNumber"
                                label="Room Number"
                                required
                                placeholder="e.g. 106"
                            />
                        </Grid>

                        {!isEdit && (
                            <Grid xs={12}>
                                {ownerDashboard ? (
                                    <Field.InfiniteAutocomplete
                                        name="branchId"
                                        label="Site *"
                                        placeholder="Search sites"
                                        useQuery={useGetBranchesQuery}
                                        queryArgs={lookupQueryArgs}
                                        mapOption={mapLookupOption}
                                        enabled={open && !!organizationId}
                                    />
                                ) : (
                                    <TextField
                                        fullWidth
                                        label="Site"
                                        value={defaultBranchName || '—'}
                                        disabled
                                        InputProps={{
                                            readOnly: true,
                                        }}
                                        sx={{
                                            pointerEvents: 'none',
                                            '& .MuiInputBase-root.Mui-disabled': {
                                                cursor: 'not-allowed',
                                                bgcolor: (theme) =>
                                                    theme.palette.mode === 'light' ? 'action.hover' : 'action.selected',
                                            },
                                        }}
                                    />
                                )}
                            </Grid>
                        )}

                        <Grid xs={12} sm={6}>
                            <Field.Select name="careLevel" label="PEEP Level" required>
                                {Object.entries(RESIDENT_PEEP_LEVELS).map(([value, level]) => (
                                    <MenuItem key={value} value={value}>
                                        {level.description ? `${level.label} - ${level.description}` : level.label}
                                    </MenuItem>
                                ))}
                            </Field.Select>
                        </Grid>

                        <Grid xs={12} sm={6}>
                            <Field.Select name="admissionStatus" label="Admission Status" required>
                                {RESIDENT_ADMISSION_STATUS_OPTIONS.map((option) => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </Field.Select>
                        </Grid>

                        {!isEdit && (
                            <>
                                <Grid xs={12} sm={6}>
                                    <Field.Text
                                        name="visitorPasscode"
                                        label="Visitor Passcode / Security PIN (optional)"
                                        placeholder={randomPlaceholder}
                                        helperText="Numbers only (4–32 digits). Used for visitor verification"
                                        inputProps={{
                                            inputMode: 'numeric',
                                            pattern: '[0-9]*',
                                            maxLength: 32,
                                            autoComplete: 'off',
                                        }}
                                        onChange={(event) => {
                                            methods.setValue('visitorPasscode', digitsOnly(event.target.value), {
                                                shouldDirty: true,
                                                shouldValidate: methods.formState.isSubmitted,
                                            });
                                        }}
                                        onKeyDown={(event) => {
                                            if (
                                                event.key.length === 1 &&
                                                !/[0-9]/.test(event.key) &&
                                                !event.ctrlKey &&
                                                !event.metaKey
                                            ) {
                                                event.preventDefault();
                                            }
                                        }}
                                    />
                                </Grid>

                                <Grid xs={12} sm={6}>
                                    <Field.DatePicker
                                        name="admissionDate"
                                        label="Date of admission (optional)"
                                        disablePast={false}
                                    />
                                </Grid>

                                <Grid xs={12}>
                                    <ResidentPeepQuestions
                                        organizationId={organizationId}
                                        onQuestionsChange={setPeepQuestions}
                                    />
                                </Grid>
                            </>
                        )}
                    </Grid>
                </DialogContent>

                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button variant="outlined" color="primary" onClick={handleClose} disabled={isSaving}>
                        Cancel
                    </Button>
                    <LoadingButton
                        type="submit"
                        variant="contained"
                        color="primary"
                        loading={isSaving}
                    >
                        {isEdit ? 'Save Changes' : 'Add Resident'}
                    </LoadingButton>
                </DialogActions>
            </Form>
        </Dialog>
    );
}
