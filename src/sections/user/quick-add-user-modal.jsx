import { zodResolver } from '@hookform/resolvers/zod';
import { LoadingButton } from '@mui/lab';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem } from '@mui/material';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useOrganizationLookups } from 'src/hooks/use-organization-lookups';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';
import { useCreateExternalPersonMutation } from 'src/store/Reducer/general-directory-api';
import { useUploadImageMutation } from 'src/store/Reducer/upload-api';
import { z as zod } from 'zod';
import { uploadPersonImage } from './person-image';
import { PersonPhotoField } from './person-photo-field';

const TYPE_OPTIONS = [
    { value: "visitor", label: "Visitor" },
    { value: "contractor", label: "Contractor" },
    { value: "professional", label: "Professional" },
];

const mapBranchOption = (item) => ({
    value: item._id || item.id,
    label: item.name || '',
});

const QuickAddUserModal = ({ open, onClose, currentUser }) => {

    const { organizationId } = useCurrentOrganization();

    const { departmentOptions } = useOrganizationLookups({
        organizationId,
        branches: false,
        departments: open,
        jobTitles: false,
        limit: 100,
    });

    const [createExternalPerson] = useCreateExternalPersonMutation();
    const [uploadImage] = useUploadImageMutation();

    const defaultValues = useMemo(() => ({
        image: currentUser?.image || '',
        name: currentUser?.name || '',
        email: currentUser?.email || '',
        phone: currentUser?.phone || '',
        carRegistration: currentUser?.carRegistration || '',
        type: currentUser?.type || 'visitor',
        branchId: currentUser?.branchId
            ? { value: currentUser.branchId, label: currentUser?.branch?.name || '' }
            : null,
        departmentId: currentUser?.departmentId || '',
    }), [currentUser]);

    const schema = zod.object({
        image: zod.any().optional(),
        name: zod.string().min(1, 'Name is required').regex(/^[^0-9]*$/, 'Name cannot contain numbers'),
        email: zod.string().min(1, 'Email is required').email('Email must be a valid email address'),
        phone: zod.string().min(1, 'Phone is required'),
        // Same rule as the Edit People Details dialog.
        carRegistration: zod.string().trim().min(1, 'Car registration is required'),
        type: zod.enum(['visitor', 'contractor', 'professional'], { message: 'Type is required' }),
        branchId: zod
            .object({ value: zod.string(), label: zod.string() })
            .nullable()
            .refine((option) => Boolean(option?.value), { message: 'Site is required' }),
        departmentId: zod.string().min(1, 'Department is required'),
    });

    const methods = useForm({
        resolver: zodResolver(schema),
        defaultValues,
    });

    const handleClose = () => {
        onClose();
        methods.reset();
    };

    const onSubmit = async (data) => {
        // Upload a newly picked image first (POST /upload/s3) and send its S3 key as photoUrl.
        let photoKey;
        try {
            photoKey = await uploadPersonImage(data.image, uploadImage);
        } catch (error) {
            toast.error(error?.data?.message || error?.error || error?.message || 'Image upload failed.');
            return;
        }

        try {
            await createExternalPerson({
                organizationId,
                branchId: data.branchId.value,
                type: data.type,
                name: data.name,
                email: data.email,
                phone: data.phone,
                carRegistration: data.carRegistration.trim(),
                departmentId: data.departmentId,
                // No photo picked → omitted, so the backend applies its default image.
                ...(photoKey ? { photoUrl: photoKey } : {}),
            }).unwrap();

            toast.success("User created successfully");
            handleClose();
        } catch (error) {
            // Error toast is shown by the base query.
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
            <Form methods={methods} onSubmit={methods.handleSubmit(onSubmit)}>
                <DialogTitle sx={{ pb: 0 }}>Create User </DialogTitle>

                <DialogContent>
                    <PersonPhotoField name="image" />

                    <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { md: "repeat(1,1fr)", xs: "repeat(1,1fr)" }, mt: 3 }}>
                        <Field.Text name="name" label="Name" allowNumbers={false} />

                        <Field.Text name="email" label="Email" />

                        <Field.Phone name="phone" label="Phone" />

                        <Field.Text name="carRegistration" label="Car Registration" />

                        <Field.Select name="type" label="Type">
                            {TYPE_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                            ))}
                        </Field.Select>

                        <Field.InfiniteAutocomplete
                            key={organizationId || 'no-organization'}
                            name="branchId"
                            label="Site"
                            placeholder="Search site..."
                            useQuery={useGetBranchesQuery}
                            queryArgs={{ organizationId }}
                            mapOption={mapBranchOption}
                            enabled={open && Boolean(organizationId)}
                            disabled={!organizationId}
                        />

                        <Field.Select name="departmentId" label="Department">
                            {departmentOptions.map((option) => (
                                <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                            ))}
                        </Field.Select>
                    </Box>
                </DialogContent>

                <DialogActions>
                    <Button variant="outlined" color="primary" onClick={handleClose}>
                        Cancel
                    </Button>
                    <LoadingButton type="submit" variant="contained" color="primary" loading={methods.formState.isSubmitting}>
                        Add User
                    </LoadingButton>
                </DialogActions>
            </Form>
        </Dialog>
    );
};

export default QuickAddUserModal;
