import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';

import LoadingButton from '@mui/lab/LoadingButton';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';
import { InfiniteAutocomplete } from 'src/components/infinite-autocomplete';
import { useGetBranchesQuery } from 'src/store/Reducer/branches-api';

import {
  SiteBrandingColorsField,
  SiteBrandingHeadingField,
  SiteBrandingLogoField,
  SiteBrandingValuesField,
} from './site-branding-fields';
import { useSiteBrandingForm } from './use-site-branding-form';

// ----------------------------------------------------------------------

const mapBranchOption = (branch) => ({
  value: branch._id,
  label: branch.name,
});

export function NewsletterSiteBrandingDialog({
  open,
  onClose,
  organizationId,
  isOwner,
  defaultBranchId,
  defaultBranchName,
  onSaved,
}) {
  const [selectedBranch, setSelectedBranch] = useState(null);
  const branchQueryArgs = useMemo(() => ({ organizationId }), [organizationId]);
  const branchId = selectedBranch?.value || '';

  // Load / edit / save for the selected site (resets each time the modal opens).
  const branding = useSiteBrandingForm({ organizationId, branchId, enabled: open });
  const { saving, loading, errors, setErrors } = branding;

  // Site follows the page's site filter; kept apart from the form reset so a
  // late branch-name update doesn't wipe what the user has typed.
  useEffect(() => {
    if (!open) return;
    setSelectedBranch(
      defaultBranchId ? { value: defaultBranchId, label: defaultBranchName || 'Selected site' } : null
    );
  }, [open, defaultBranchId, defaultBranchName]);

  // Fields wait for a site and for its saved branding, so a load never overwrites typing.
  const fieldsDisabled = saving || loading || !branchId;

  const handleClose = () => {
    if (saving) return;
    onClose?.();
  };

  const handleSave = async () => {
    // Stay busy after success while the modal closes, so nothing flickers.
    const result = await branding.save({ keepBusy: true });
    if (!result) return;
    onSaved?.(result?.data ?? result);
    onClose?.();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm" scroll="paper">
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h6" fontWeight={700}>
            Newsletter branding
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            Set the logo and values shown on this site&apos;s newsletters. Only Site is required.
          </Typography>
        </Box>
        <IconButton onClick={handleClose} size="small" disabled={saving}>
          <Iconify icon="eva:close-fill" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        <Stack spacing={3}>
          <SiteBrandingLogoField branding={branding} disabled={fieldsDisabled} />

          <Divider sx={{ borderStyle: 'dashed' }} />

          {/* Site + heading */}
          <Stack spacing={2.5}>
            <Box>
              <InfiniteAutocomplete
                value={selectedBranch}
                onChange={(option) => {
                  setSelectedBranch(option);
                  if (option?.value) setErrors((current) => ({ ...current, site: false }));
                }}
                useQuery={useGetBranchesQuery}
                queryArgs={branchQueryArgs}
                mapOption={mapBranchOption}
                enabled={open && isOwner && Boolean(organizationId)}
                disabled={!isOwner || saving}
                label="Site *"
                placeholder="Select site"
              />
              {errors.site && (
                <Typography variant="caption" sx={{ color: 'error.main', display: 'block', mt: 0.5, mx: 1.75 }}>
                  Please select a site
                </Typography>
              )}
              {!errors.site && !branchId && (
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5, mx: 1.75 }}>
                  Select a site to load its branding.
                </Typography>
              )}
              {branchId && loading && (
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.75, mx: 1.75 }}>
                  <CircularProgress size={14} />
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Loading newsletter branding…
                  </Typography>
                </Stack>
              )}
            </Box>

            <SiteBrandingHeadingField branding={branding} disabled={fieldsDisabled} />
          </Stack>

          <SiteBrandingColorsField
            branding={branding}
            disabled={fieldsDisabled}
            preview={{ title: selectedBranch?.label }}
          />

          <SiteBrandingValuesField branding={branding} disabled={fieldsDisabled} />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button variant="outlined" color="inherit" onClick={handleClose} disabled={saving}>
          Cancel
        </Button>
        {/* LoadingButton keeps its width and label slot while busy, so it doesn't jump. */}
        <LoadingButton
          variant="contained"
          color="primary"
          onClick={handleSave}
          loading={saving}
          disabled={loading || !branchId}
        >
          Save branding
        </LoadingButton>
      </DialogActions>
    </Dialog>
  );
}

NewsletterSiteBrandingDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  organizationId: PropTypes.string,
  isOwner: PropTypes.bool,
  defaultBranchId: PropTypes.string,
  defaultBranchName: PropTypes.string,
  onSaved: PropTypes.func,
};
