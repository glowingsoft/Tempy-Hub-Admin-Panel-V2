import { useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import { z as zod } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import LoadingButton from '@mui/lab/LoadingButton';

import { Field, Form } from 'src/components/hook-form';
import { toast } from 'src/components/snackbar';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useUploadFileMutation } from 'src/store/Reducer/upload-api';
import { useSubmitAssignmentEvidenceMutation } from 'src/store/Reducer/assignments-api';

// ----------------------------------------------------------------------
// Staff → Training: upload evidence (PDF + notes) for an in-progress assignment.
// File goes to S3 first, then POST /app/assignments/:assignmentId/evidence.
// ----------------------------------------------------------------------

const UploadEvidenceSchema = zod.object({
  notes: zod.string().optional(),
  file: zod.any().refine((val) => !!val, { message: 'Evidence file is required!' }),
});

const DEFAULT_VALUES = { notes: '', file: null };

export function UploadEvidenceDialog({ open, onClose, assignment }) {
  const { organizationId: currentOrgId } = useCurrentOrganization();
  const assignmentId = assignment?.assignmentId || assignment?._id;
  const organizationId = assignment?.organizationId || currentOrgId;

  const [uploadFile, { isLoading: isUploadingFile }] = useUploadFileMutation();
  const [submitEvidence, { isLoading: isSubmittingEvidence }] =
    useSubmitAssignmentEvidenceMutation();

  const methods = useForm({
    mode: 'all',
    resolver: zodResolver(UploadEvidenceSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const {
    reset,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    if (open) reset(DEFAULT_VALUES);
  }, [open, reset]);

  const handleDrop = useCallback(
    (acceptedFiles) => {
      const newFile = acceptedFiles[0];
      if (newFile) setValue('file', newFile, { shouldValidate: true });
    },
    [setValue]
  );

  const handleRemoveFile = useCallback(() => {
    setValue('file', null, { shouldValidate: true });
  }, [setValue]);

  const onSubmit = handleSubmit(async (data) => {
    if (!assignmentId) {
      toast.error('Assignment ID not found!');
      return;
    }

    try {
      const uploadResult = await uploadFile(data.file).unwrap();
      const s3Key = uploadResult?.key || uploadResult?.fileKey || uploadResult?.path || '';

      if (!s3Key) {
        throw new Error('Upload succeeded but no S3 key was returned.');
      }

      const res = await submitEvidence({
        assignmentId,
        organizationId,
        notes: data.notes?.trim() || '',
        documents: [
          {
            key: s3Key,
            originalName: data.file.name,
            mimeType: data.file.type || 'application/pdf',
            sizeBytes: data.file.size,
          },
        ],
      }).unwrap();

      toast.success(res?.message || 'Evidence submitted for review');
      reset(DEFAULT_VALUES);
      onClose();
    } catch (error) {
      toast.error(error?.data?.message || error?.message || 'Failed to upload evidence!');
    }
  });

  const isBusy = isSubmitting || isUploadingFile || isSubmittingEvidence;

  return (
    <Dialog
      fullWidth
      maxWidth={false}
      open={open}
      onClose={isBusy ? undefined : onClose}
      PaperProps={{ sx: { maxWidth: 580 } }}
    >
      <Form methods={methods} onSubmit={onSubmit}>
        <DialogTitle>
          Upload evidence
          {assignment?.requirement?.name && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontWeight: 400 }}>
              {assignment.requirement.name}
            </Typography>
          )}
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={3} sx={{ pt: 1 }}>
            <Field.Upload
              name="file"
              accept={{ 'application/pdf': ['.pdf'] }}
              onDrop={handleDrop}
              onDelete={handleRemoveFile}
              helperText="Upload your certificate or completion evidence in PDF format"
            />

            <Field.Text
              name="notes"
              label="Notes"
              multiline
              rows={3}
              placeholder="e.g. Medication competency certificate"
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button variant="outlined" disabled={isBusy} onClick={onClose}>
            Cancel
          </Button>

          <LoadingButton type="submit" variant="contained" loading={isBusy}>
            Submit for review
          </LoadingButton>
        </DialogActions>
      </Form>
    </Dialog>
  );
}

UploadEvidenceDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  assignment: PropTypes.object,
};
