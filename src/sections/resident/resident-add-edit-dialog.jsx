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
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';

import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';
import { useUploadImageMutation } from 'src/store/Reducer/upload-api';
import { uploadPersonImage } from 'src/sections/user/person-image';
import { PersonPhotoField } from 'src/sections/user/person-photo-field';
import {
    useCreateResidentMutation,
    useGetResidentQuery,
    useUpdateResidentMutation,
} from 'src/store/Reducer/residents-api';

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

// PEEP question 13 "Select the level of dependency" — its answer is sent as peep.peepLevel.
const PEEP_LEVEL_QUESTION_ID = '6b12a0e41460a12b0107fc19';
const PEEP_LEVEL_QUESTION_KEY = 'dependencyLevel';
const PEEP_LEVEL_VALUES = ['low', 'medium', 'high'];

const isPeepLevelQuestion = (question) =>
    String(question?._id ?? question?.questionId) === PEEP_LEVEL_QUESTION_ID ||
    question?.key === PEEP_LEVEL_QUESTION_KEY;

const toPeepLevel = (value) => (PEEP_LEVEL_VALUES.includes(value) ? value : null);

const digitsOnly =(value) => String(value || '').replace(/\D/g, '').slice(0, 32);

const getResidentSchema = (isEdit, ownerDashboard = true) =>
    zod.object({
        // Saved photo URL (string) or a newly picked File.
        photo: zod.any().optional(),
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
        branchId: isEdit || !ownerDashboard
            ? zod.any().optional()
            : lookupOptionSchema.nullable().refine((value) => Boolean(value?.value), {
                message: 'Site is required',
            }),
        visitorPinEnabled: zod.boolean().optional(),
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
        // Next PEEP evaluation → sent as peep.reviewDueAt.
        peepReviewDueAt: zod.union([zod.string(), zod.null()]).optional(),
        [PEEP_ANSWERS_FIELD]: zod.record(zod.any()).optional(),
    }).superRefine((data, ctx) => {
        // The passcode is only asked for (and required) when the Visitor PIN toggle is on.
        if (!isEdit && data.visitorPinEnabled && !data.visitorPasscode?.trim()) {
            ctx.addIssue({
                code: zod.ZodIssueCode.custom,
                path: ['visitorPasscode'],
                message: 'Visitor passcode is required',
            });
        }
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

function buildPeepAnswers(questions, formAnswers) {
    const answers = [];
    let zone;
    let peepLevel = null;

    questions.forEach((question) => {
        const answer = getPeepAnswer(formAnswers, question._id) || {};
        const value = typeof answer.value === 'string' ? answer.value.trim() : answer.value;
        const hasValue = Array.isArray(value) ? value.length > 0 : Boolean(value);

        if (!hasValue) return;

        if (question.key === 'zone' && typeof value === 'string') zone = value;
        if (isPeepLevelQuestion(question)) peepLevel = toPeepLevel(value);

        answers.push({
            questionId: question._id,
            value,
            ...(question.allowOther && { otherText: (answer.otherText || '').trim() }),
        });
    });

    return { answers, zone, peepLevel };
}

function formatAdmittedAt(value) {
    return value && dayjs(value).isValid() ? dayjs(value).format('YYYY-MM-DD') : null;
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
            photo: currentResident?.photoUrl || currentResident?.image || '',
            name: currentResident?.name || '',
            email: currentResident?.email || '',
            phone: currentResident?.phone || '',
            roomNumber: currentResident?.roomNumber || '',
            branchId: resolveBranchOption(currentResident) || (
                !ownerDashboard && defaultBranchId
                    ? { value: defaultBranchId, label: defaultBranchName || defaultBranchId }
                    : null
            ),
            visitorPinEnabled: false,
            visitorPasscode: digitsOnly(
                currentResident?.visitorPasscode ||
                currentResident?.securityPassword ||
                ''
            ),
            admissionStatus:
                currentResident?.admissionStatus ||
                (currentResident?.status === 'inactive' ? 'discharged' : 'admitted'),
            admissionDate: currentResident?.admittedAt || currentResident?.admissionDate || null,
            peepReviewDueAt: currentResident?.peep?.reviewDueAt || null,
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
    const [uploadImage, { isLoading: isUploadingPhoto }] = useUploadImageMutation();
    const isSaving = methods.formState.isSubmitting || isCreating || isUpdating || isUploadingPhoto;
    const visitorPinEnabled = methods.watch('visitorPinEnabled');

    const [peepQuestions, setPeepQuestions] = useState([]);

    // The residents list only returns a PEEP summary, so load the full resident (cached on the
    // detail page) to get the saved answers and questions for the edit form.
    const hasFullPeep = Array.isArray(currentResident?.peep?.questions);
    const { data: fullResident, isFetching: isLoadingPeep } = useGetResidentQuery(
        { residentId: currentResident?._id, organizationId },
        { skip: !open || !isEdit || hasFullPeep || !currentResident?._id || !organizationId }
    );
    const editPeep = hasFullPeep ? currentResident.peep : fullResident?.peep;

    useEffect(() => {
        if (open) {
            methods.reset(defaultValues);
            setPeepQuestions([]);
        }
    }, [open, defaultValues, methods]);

    // Edit: the list row may not carry the full PEEP — fill the next evaluation date from the
    // fetched resident once it arrives, unless the user already changed the field.
    const editReviewDueAt = editPeep?.reviewDueAt;
    useEffect(() => {
        if (!open || !isEdit || !editReviewDueAt) return;
        if (methods.getFieldState('peepReviewDueAt').isDirty) return;
        methods.setValue('peepReviewDueAt', editReviewDueAt);
    }, [open, isEdit, editReviewDueAt, methods]);

    const peepReviewDueAt = methods.watch('peepReviewDueAt');
    const isPeepReviewOverdue =
        Boolean(peepReviewDueAt) &&
        dayjs(peepReviewDueAt).isValid() &&
        dayjs(peepReviewDueAt).isBefore(dayjs(), 'day');

    // Turning the Visitor PIN toggle off discards any passcode that was typed.
    useEffect(() => {
        if (!visitorPinEnabled) {
            methods.setValue('visitorPasscode', '');
            methods.clearErrors('visitorPasscode');
        }
    }, [visitorPinEnabled, methods]);

    const handleClose = () => {
        onClose();
        methods.reset(defaultValues);
    };

    const onSubmit = methods.handleSubmit(async (data) => {
        // A newly picked photo is uploaded first (POST /upload/s3); only its S3 key is sent as photoUrl.
        // No new photo → photoUrl is not sent (create: backend default; edit: saved photo kept).
        let photoKey;
        try {
            photoKey = await uploadPersonImage(data.photo, uploadImage);
        } catch (error) {
            toast.error(error?.data?.message || error?.error || error?.message || 'Photo upload failed.');
            return;
        }

        try {
            const { answers, zone, peepLevel } = buildPeepAnswers(peepQuestions, data[PEEP_ANSWERS_FIELD]);
            const admittedAt = formatAdmittedAt(data.admissionDate);
            // Next PEEP evaluation (YYYY-MM-DD) — only sent when a date is picked.
            const reviewDueAt = formatAdmittedAt(data.peepReviewDueAt);

            if (isEdit) {
                const peepSectionOpened = peepQuestions.length > 0;
                // PEEP section not opened → keep the saved level (from the saved Q13 answer, else the record).
                const savedPeepLevel =
                    toPeepLevel(editPeep?.answers?.find(isPeepLevelQuestion)?.value) ||
                    toPeepLevel(editPeep?.peepLevel ?? editPeep?.level ?? currentResident?.peep?.level);

                const payload = {
                    residentId: currentResident._id,
                    organizationId,
                    name: data.name.trim(),
                    email: data.email.trim().toLowerCase(),
                    phone: (data.phone || '').trim(),
                    roomNumber: data.roomNumber.trim(),
                    admissionStatus: data.admissionStatus,
                    ...(admittedAt && { admittedAt }),
                    ...(photoKey && { photoUrl: photoKey }),
                    peep: {
                        status: editPeep?.status || currentResident?.peep?.status || 'draft',
                        peepLevel: peepSectionOpened ? peepLevel : savedPeepLevel,
                        ...(reviewDueAt && { reviewDueAt }),
                        // Only send answers when the PEEP section was opened, so other edits keep them.
                        ...(peepSectionOpened && { answers, ...(zone && { zone }) }),
                    },
                };

                const result = await updateResident(payload).unwrap();
                toast.success('Resident updated successfully!');
                onSave?.({
                    ...currentResident,
                    ...result,
                    name: payload.name,
                    email: payload.email,
                    phone: payload.phone,
                    roomNumber: payload.roomNumber,
                    admissionStatus: payload.admissionStatus,
                    ...(admittedAt && { admittedAt }),
                });
                handleClose();
                return;
            }

            const result = await createResident({
                organizationId,
                branchId:
                    data.branchId?.value ||
                    (typeof data.branchId === 'string' ? data.branchId : defaultBranchId),
                name: data.name.trim(),
                email: data.email.trim().toLowerCase(),
                phone: (data.phone || '').trim(),
                roomNumber: data.roomNumber.trim(),
                admissionStatus: data.admissionStatus || 'admitted',
                ...(photoKey && { photoUrl: photoKey }),
                ...(data.visitorPinEnabled &&
                    data.visitorPasscode?.trim() && { visitorPasscode: data.visitorPasscode.trim() }),
                ...(admittedAt && { admittedAt }),
                peep: {
                    status: 'draft',
                    peepLevel,
                    ...(reviewDueAt && { reviewDueAt }),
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
                        <Grid xs={12}>
                            <PersonPhotoField name="photo" />
                        </Grid>

                        <Grid xs={12}>
                            <Field.Text
                                name="name"
                                label="Full Name"
                                required
                                placeholder="e.g. James Taylor"
                                allowNumbers={false}
                            />
                        </Grid>

                        <Grid xs={12}>
                            <Field.Text
                                name="email"
                                label="Email Address (optional)"
                                type="email"
                                placeholder="e.g. james.taylor@example.com"
                            />
                        </Grid>

                        <Grid xs={12} sm={6}>
                            <Field.Phone
                                name="phone"
                                label="Phone number (optional)"
                            />
                        </Grid>

                        <Grid xs={12} sm={6}>
                            <Field.Text
                                name="roomNumber"
                                label="Room Number"
                                required
                                placeholder="e.g. 106"
                            />
                        </Grid>

                        <Grid xs={12}>
                                {ownerDashboard && !isEdit ? (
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
                                        value={
                                            (isEdit
                                                ? resolveBranchOption(currentResident)?.label
                                                : defaultBranchName) || '—'
                                        }
                                        helperText={isEdit ? 'The site cannot be changed.' : undefined}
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

                        <Grid xs={12}>
                            <Field.Select name="admissionStatus" label="Admission Status" required>
                                {RESIDENT_ADMISSION_STATUS_OPTIONS.map((option) => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {option.label}
                                    </MenuItem>
                                ))}
                            </Field.Select>
                        </Grid>

                        <Grid xs={12}>
                            <Field.DatePicker
                                name="admissionDate"
                                label="Date of admission (optional)"
                                disablePast={false}
                            />
                        </Grid>

                        <Grid xs={12}>
                            <Field.DatePicker
                                name="peepReviewDueAt"
                                label="Next PEEP evaluation review due at (optional)"
                                disablePast={false}
                            />
                            {isPeepReviewOverdue && (
                                <Typography
                                    variant="caption"
                                    component="div"
                                    sx={{ color: 'error.main', mt: 0.75, ml: 1.5 }}
                                >
                                    PEEP overdue — this evaluation date has passed.
                                </Typography>
                            )}
                        </Grid>

                        {!isEdit && (
                            <Grid xs={12}>
                                <Field.Switch
                                    name="visitorPinEnabled"
                                    label="Visitor PIN"
                                    helperText="Turn on to set a visitor passcode for this resident"
                                />
                            </Grid>
                        )}

                        {!isEdit && visitorPinEnabled && (
                            <Grid xs={12}>
                                <Field.Text
                                    name="visitorPasscode"
                                    label="Visitor Passcode"
                                    required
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
                        )}

                        <Grid xs={12}>
                            {isEdit && isLoadingPeep ? (
                                <Skeleton variant="rounded" height={72} />
                            ) : (
                                <ResidentPeepQuestions
                                    organizationId={organizationId}
                                    onQuestionsChange={setPeepQuestions}
                                    initialQuestions={isEdit ? editPeep?.questions : undefined}
                                    initialAnswers={isEdit ? editPeep?.answers : undefined}
                                />
                            )}
                        </Grid>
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
