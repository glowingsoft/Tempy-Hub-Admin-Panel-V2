import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import Skeleton from '@mui/material/Skeleton';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { Iconify } from 'src/components/iconify';

import { useGetResidentQuery } from 'src/store/Reducer/residents-api';
import { ResidentDetailContent } from 'src/sections/resident/view/resident-detail-view';

// ----------------------------------------------------------------------
// PEEP Floor Map → details of the resident whose pin was clicked, shown under
// the map. Same content as the resident detail page (ResidentDetailContent):
// summary, PEEP record (with answers) and PEEP history. Data comes from
// GET /admin/residents/:residentId (useGetResidentQuery).
// ----------------------------------------------------------------------

export function PinnedResidentDetails({ residentId, organizationId, profileHref, onClose }) {
  const {
    data: resident,
    isFetching,
    isError,
    error,
  } = useGetResidentQuery(
    { residentId, organizationId },
    { skip: !residentId || !organizationId }
  );

  return (
    <Box>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Resident details
        </Typography>

        {profileHref && (
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            component={RouterLink}
            href={profileHref}
            startIcon={<Iconify icon="solar:user-id-bold" />}
          >
            View full profile
          </Button>
        )}

        <Tooltip title="Close">
          <IconButton onClick={onClose}>
            <Iconify icon="mingcute:close-line" />
          </IconButton>
        </Tooltip>
      </Stack>

      {isFetching && (
        <Stack spacing={3}>
          <Skeleton variant="rounded" height={104} />
          <Skeleton variant="rounded" height={280} />
        </Stack>
      )}

      {!isFetching && isError && (
        <Alert severity="error">
          {error?.data?.message || error?.message || 'Unable to load this resident.'}
        </Alert>
      )}

      {!isFetching && !isError && resident && (
        <ResidentDetailContent
          key={residentId}
          resident={resident}
          residentId={residentId}
          organizationId={organizationId}
          showHistory
        />
      )}
    </Box>
  );
}
