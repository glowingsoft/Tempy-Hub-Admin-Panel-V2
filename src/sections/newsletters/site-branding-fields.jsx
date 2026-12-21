import { useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { HexColorField } from 'src/components/color-utils';
import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { UploadAvatar, UploadBox } from 'src/components/upload';

import {
  NEWSLETTER_IMAGE_ACCEPT,
  NEWSLETTER_IMAGE_MAX_SIZE,
  SITE_BRANDING_COLOR_FIELDS,
  SITE_BRANDING_HEADING_MAX,
  SITE_BRANDING_MAX_VALUES,
  SITE_BRANDING_VALUE_TITLE_MAX,
} from './utils';

// ----------------------------------------------------------------------
// Newsletter branding form fields, shared by the Newsletter branding modal and the
// branding panel in the newsletter editor. Each takes the object returned by
// `useSiteBrandingForm` as `branding`.
// ----------------------------------------------------------------------

const IMAGE_REJECTION_MESSAGES = {
  'file-too-large': 'Image must be 5MB or smaller',
  'file-invalid-type': 'Please select a PNG, JPG or WebP image',
};

function getRejectionMessage(rejections) {
  const code = rejections?.[0]?.errors?.[0]?.code;
  return IMAGE_REJECTION_MESSAGES[code] || 'This file cannot be used';
}

// Small square image picker for a value row's icon: local preview and remove.
// The file is only uploaded to S3 when the branding is saved.
export function ValueIconUpload({ value, error, disabled, onDrop, onRemove }) {
  const filePreview = useMemo(() => (value?.file ? URL.createObjectURL(value.file) : ''), [value?.file]);
  useEffect(
    () => () => {
      if (filePreview) URL.revokeObjectURL(filePreview);
    },
    [filePreview]
  );

  const src = filePreview || value?.url || '';
  // Saved on the server as a key, but the API sent no link to preview it.
  const savedWithoutPreview = !src && Boolean(value?.key);

  return (
    <Stack alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
      <Box sx={{ position: 'relative' }}>
        <UploadBox
          multiple={false}
          accept={NEWSLETTER_IMAGE_ACCEPT}
          maxSize={NEWSLETTER_IMAGE_MAX_SIZE}
          disabled={disabled}
          error={error}
          onDrop={(files) => files?.[0] && onDrop?.(files[0])}
          onDropRejected={(rejections) => toast.error(getRejectionMessage(rejections))}
          placeholder={
            src ? (
              <Box component="img" src={src} alt="Value icon" sx={{ width: 1, height: 1, objectFit: 'cover' }} />
            ) : (
              <Stack alignItems="center" spacing={0.25}>
                <Iconify
                  icon={savedWithoutPreview ? 'solar:gallery-check-bold' : 'solar:gallery-add-bold'}
                  width={22}
                />
                <Typography variant="caption" sx={{ fontSize: 10, fontWeight: 600 }}>
                  {savedWithoutPreview ? 'Saved' : 'Icon'}
                </Typography>
              </Stack>
            )
          }
          sx={{ width: 64, height: 64, overflow: 'hidden', ...(src && { borderStyle: 'solid' }) }}
        />

        {(src || savedWithoutPreview) && !disabled && (
          <IconButton
            size="small"
            aria-label="Remove icon"
            onClick={onRemove}
            sx={{
              p: 0.25,
              top: -8,
              right: -8,
              zIndex: 9,
              position: 'absolute',
              color: 'common.white',
              bgcolor: 'grey.800',
              '&:hover': { bgcolor: 'grey.700' },
            }}
          >
            <Iconify icon="mingcute:close-line" width={14} />
          </IconButton>
        )}
      </Box>

      {error && (
        <Typography variant="caption" sx={{ color: 'error.main', fontSize: 11 }}>
          Required
        </Typography>
      )}
    </Stack>
  );
}

ValueIconUpload.propTypes = {
  value: PropTypes.object,
  error: PropTypes.bool,
  disabled: PropTypes.bool,
  onDrop: PropTypes.func,
  onRemove: PropTypes.func,
};

// ----------------------------------------------------------------------

/** Round logo upload. `layout="center"` (modal) or `"row"` (editor panel: logo left, help right). */
export function SiteBrandingLogoField({ branding, disabled = false, layout = 'center' }) {
  const { logo, selectLogo, removeLogo } = branding;
  const hasLogo = Boolean(logo.file || logo.key || logo.url);
  const isRow = layout === 'row';

  const removeButton = hasLogo && (
    <Button
      size="small"
      color="error"
      variant="soft"
      disabled={disabled}
      startIcon={<Iconify icon="solar:trash-bin-trash-bold" width={16} />}
      onClick={removeLogo}
      sx={{ alignSelf: isRow ? 'flex-start' : 'center' }}
    >
      Remove logo
    </Button>
  );

  const help = (
    <>
      {logo.key && !logo.url && !logo.file && (
        <Typography variant="caption" sx={{ color: 'text.secondary', textAlign: isRow ? 'left' : 'center' }}>
          A logo is saved for this site (preview not available).
        </Typography>
      )}
      <Typography variant="caption" sx={{ color: 'text.disabled', textAlign: isRow ? 'left' : 'center' }}>
        Site logo (optional) · Allowed *.jpeg, *.jpg, *.png, *.webp
        <br /> max size of 5MB
      </Typography>
    </>
  );

  const avatar = (
    <UploadAvatar
      value={logo.file || logo.url || null}
      accept={NEWSLETTER_IMAGE_ACCEPT}
      maxSize={NEWSLETTER_IMAGE_MAX_SIZE}
      disabled={disabled}
      rejectionMessages={IMAGE_REJECTION_MESSAGES}
      onDrop={(files) => selectLogo(files?.[0])}
      sx={isRow ? { m: 0, width: 112, height: 112 } : undefined}
    />
  );

  if (isRow) {
    return (
      <Stack direction="row" spacing={2.5} alignItems="center">
        <Box sx={{ flexShrink: 0 }}>{avatar}</Box>
        <Stack spacing={1}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Shown in the newsletter header. Click the circle to choose a new logo.
          </Typography>
          {help}
          {removeButton}
        </Stack>
      </Stack>
    );
  }

  return (
    <Stack alignItems="center" spacing={1.5}>
      {avatar}
      {help}
      {removeButton}
    </Stack>
  );
}

SiteBrandingLogoField.propTypes = {
  branding: PropTypes.object.isRequired,
  disabled: PropTypes.bool,
  layout: PropTypes.oneOf(['center', 'row']),
};

// ----------------------------------------------------------------------

export function SiteBrandingHeadingField({ branding, disabled = false }) {
  return (
    <TextField
      fullWidth
      label="Heading"
      value={branding.form.heading}
      disabled={disabled}
      inputProps={{ maxLength: SITE_BRANDING_HEADING_MAX }}
      onChange={(event) => branding.updateForm({ heading: event.target.value })}
    />
  );
}

SiteBrandingHeadingField.propTypes = {
  branding: PropTypes.object.isRequired,
  disabled: PropTypes.bool,
};

// ----------------------------------------------------------------------

/** The three brand colours. `preview` adds a small strip showing them together (the modal has no live newsletter). */
export function SiteBrandingColorsField({ branding, disabled = false, preview = null, columns = 3 }) {
  const { colors, setColor, resetColors } = branding;

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1" fontWeight={700}>
          Brand colours
        </Typography>
        <Button
          size="small"
          color="inherit"
          disabled={disabled}
          startIcon={<Iconify icon="solar:restart-bold" width={16} />}
          onClick={resetColors}
        >
          Reset colours
        </Button>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: `repeat(${columns}, 1fr)` },
        }}
      >
        {SITE_BRANDING_COLOR_FIELDS.map((field) => (
          <HexColorField
            key={field.key}
            label={field.label}
            helperText={field.helper}
            value={colors[field.key]}
            disabled={disabled}
            onChange={(hex) => setColor(field.key, hex)}
          />
        ))}
      </Box>

      {preview && (
        <Stack spacing={0.75}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
            Preview
          </Typography>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={2}
            sx={{
              px: 2,
              py: 1.5,
              borderRadius: 1.5,
              bgcolor: colors.primary,
              borderBottom: `4px solid ${colors.accent}`,
              transition: (theme) => theme.transitions.create(['background-color', 'border-color']),
            }}
          >
            <Typography variant="subtitle1" fontWeight={800} noWrap sx={{ color: colors.headerText }}>
              {preview.title || 'Site name'}
            </Typography>
            <Box
              sx={{
                px: 1.25,
                py: 0.25,
                flexShrink: 0,
                borderRadius: 1,
                typography: 'caption',
                fontWeight: 700,
                bgcolor: colors.accent,
                color: colors.headerText,
              }}
            >
              {branding.form.heading?.trim() || 'Core values'}
            </Box>
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}

SiteBrandingColorsField.propTypes = {
  branding: PropTypes.object.isRequired,
  disabled: PropTypes.bool,
  preview: PropTypes.shape({ title: PropTypes.string }),
  columns: PropTypes.number,
};

// ----------------------------------------------------------------------

/** Core values rows: icon image + title, up to SITE_BRANDING_MAX_VALUES. */
export function SiteBrandingValuesField({ branding, disabled = false, showHeading = false }) {
  const { values, errors, addValue, updateValue, removeValue, selectValueIcon, removeValueIcon } = branding;

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ flexGrow: 1 }}>
          Core values
        </Typography>
        <Chip size="small" variant="soft" label={`${values.length} / ${SITE_BRANDING_MAX_VALUES}`} sx={{ height: 22 }} />
        {values.length < SITE_BRANDING_MAX_VALUES && (
          <Button
            size="small"
            disabled={disabled}
            startIcon={<Iconify icon="solar:add-circle-bold" />}
            onClick={addValue}
          >
            Add value
          </Button>
        )}
      </Stack>

      {showHeading && <SiteBrandingHeadingField branding={branding} disabled={disabled} />}

      {!values.length && (
        <Box
          sx={{
            py: 2.5,
            px: 2,
            borderRadius: 1.5,
            textAlign: 'center',
            border: (theme) => `1px dashed ${theme.palette.divider}`,
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Add up to {SITE_BRANDING_MAX_VALUES} core values (optional).
          </Typography>
        </Box>
      )}

      {values.map((value, index) => {
        const titleError = Boolean(errors.values?.[value.id]?.title);
        // Clears as soon as an icon is added, without waiting for the next save.
        const iconError =
          Boolean(errors.values?.[value.id]?.icon) && !(value.icon?.key || value.icon?.url || value.icon?.file);
        return (
          <Stack
            key={value.id}
            direction="row"
            spacing={1.5}
            alignItems="flex-start"
            sx={{ p: 1.5, borderRadius: 1.5, border: (theme) => `1px solid ${theme.palette.divider}` }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={700}
              sx={{ minWidth: 64, pt: 1, color: 'text.secondary', display: { xs: 'none', sm: 'block' } }}
            >
              Value {index + 1}
            </Typography>
            <ValueIconUpload
              value={value.icon}
              error={iconError}
              disabled={disabled}
              onDrop={(file) => selectValueIcon(value.id, file)}
              onRemove={() => removeValueIcon(value.id)}
            />
            <TextField
              fullWidth
              size="small"
              label="Title"
              placeholder="e.g. Together"
              value={value.title}
              disabled={disabled}
              error={titleError}
              helperText={titleError ? 'Title is required' : undefined}
              inputProps={{ maxLength: SITE_BRANDING_VALUE_TITLE_MAX }}
              onChange={(event) => updateValue(value.id, { title: event.target.value })}
            />
            <IconButton
              size="small"
              disabled={disabled}
              aria-label={`Remove value ${index + 1}`}
              onClick={() => removeValue(value.id)}
              sx={{ mt: 0.5 }}
            >
              <Iconify icon="solar:trash-bin-trash-bold" width={18} />
            </IconButton>
          </Stack>
        );
      })}
    </Stack>
  );
}

SiteBrandingValuesField.propTypes = {
  branding: PropTypes.object.isRequired,
  disabled: PropTypes.bool,
  showHeading: PropTypes.bool,
};
