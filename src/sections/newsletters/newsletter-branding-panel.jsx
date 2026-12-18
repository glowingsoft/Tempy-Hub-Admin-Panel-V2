import { useState } from 'react';
import PropTypes from 'prop-types';

import LoadingButton from '@mui/lab/LoadingButton';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { AccordionSection } from './newsletter-template-config';
import { SiteBrandingColorsField, SiteBrandingLogoField, SiteBrandingValuesField } from './site-branding-fields';

// ----------------------------------------------------------------------

/**
 * Newsletter branding (logo, colours, core values) edited inside the newsletter editor.
 * Changes show in the preview straight away; "Save branding" applies them to the
 * site, so every newsletter for that site uses them.
 */
export function NewsletterBrandingPanel({ branding, siteName = '', disabled = false }) {
  // Open by default so the logo, colours and core values are visible straight away.
  const [expanded, setExpanded] = useState(true);
  const { saving, loading, dirty } = branding;
  const fieldsDisabled = disabled || saving || loading;

  return (
    <AccordionSection
      title="Newsletter branding"
      expanded={expanded}
      onChange={() => setExpanded((current) => !current)}
      action={
        <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mr: 1 }}>
          {dirty && !disabled && (
            <Chip size="small" color="warning" variant="soft" label="Unsaved" sx={{ height: 22, fontWeight: 700 }} />
          )}
          <Chip
            size="small"
            variant="soft"
            label={siteName ? `Applies to all ${siteName} newsletters` : 'Applies to all newsletters for this site'}
            sx={{ height: 22, display: { xs: 'none', sm: 'inline-flex' } }}
          />
        </Stack>
      }
    >
      <Stack spacing={2.5}>
        {loading && (
          <Stack direction="row" spacing={1} alignItems="center">
            <CircularProgress size={14} />
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Loading newsletter branding…
            </Typography>
          </Stack>
        )}

        <SiteBrandingLogoField branding={branding} disabled={fieldsDisabled} layout="row" />

        <Divider sx={{ borderStyle: 'dashed' }} />

        <SiteBrandingColorsField branding={branding} disabled={fieldsDisabled} />

        <Divider sx={{ borderStyle: 'dashed' }} />

        <SiteBrandingValuesField branding={branding} disabled={fieldsDisabled} showHeading />

        {!disabled && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems={{ sm: 'center' }}
            justifyContent="space-between"
            sx={{ pt: 2, borderTop: (theme) => `1px dashed ${theme.palette.divider}` }}
          >
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Changes show in the preview straight away. Save to apply them to every newsletter for this site.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                disabled={!dirty || saving}
                onClick={branding.discard}
              >
                Discard
              </Button>
              <LoadingButton
                size="small"
                variant="contained"
                color="primary"
                loading={saving}
                disabled={!dirty || loading}
                onClick={() => branding.save()}
              >
                Save branding
              </LoadingButton>
            </Stack>
          </Stack>
        )}
      </Stack>
    </AccordionSection>
  );
}

NewsletterBrandingPanel.propTypes = {
  branding: PropTypes.object.isRequired,
  siteName: PropTypes.string,
  disabled: PropTypes.bool,
};
