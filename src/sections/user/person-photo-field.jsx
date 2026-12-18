import Typography from '@mui/material/Typography';

import { Field } from 'src/components/hook-form';

import { PERSON_IMAGE_MAX_SIZE } from './person-image';

// ----------------------------------------------------------------------

const ACCEPTED_IMAGES = {
  'image/jpeg': ['.jpg', '.jpeg', '.jfif'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

const ACCEPTED_LABEL = 'JPG, JPEG, JFIF, PNG, WebP';

const REJECTION_MESSAGES = {
  'file-invalid-type': `This file type is not supported. Use ${ACCEPTED_LABEL}.`,
  'file-too-large': 'This image is larger than 3 MB.',
};

/** Photo upload for a person (visitor, user, resident), with the allowed formats shown under it. */
export function PersonPhotoField({ name, sx }) {
  return (
    <Field.UploadAvatar
      name={name}
      accept={ACCEPTED_IMAGES}
      maxSize={PERSON_IMAGE_MAX_SIZE}
      rejectionMessages={REJECTION_MESSAGES}
      sx={sx}
      helperText={
        <Typography
          variant="caption"
          sx={{ mt: 1.5, display: 'block', textAlign: 'center', color: 'text.secondary' }}
        >
          Allowed: {ACCEPTED_LABEL}
          <br /> Maximum size 3 MB
        </Typography>
      }
    />
  );
}
