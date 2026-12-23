import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { fDate } from 'src/utils/format-time';

import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

import { getRoleLabel } from 'src/sections/membership/mocks/data';

// ----------------------------------------------------------------------

// The backend fills empty image fields with this placeholder ("No image available").
const isPlaceholderImage = (url) => !url || /\/noimage\.png(\?|$)/i.test(String(url));

/**
 * The staff member's photo: the one uploaded in the staff profile edit form (`photoUrl`), else the
 * user's own image. Placeholders are skipped, so a real photo is never hidden behind one.
 * Returns '' when there is none (the avatar then shows initials).
 * Also used by the staff profile detail page and edit form.
 */
export function getStaffPhoto(profile) {
  return (
    [profile?.photoUrl, profile?.user?.image, profile?.user?.profileIcon].find(
      (url) => !isPlaceholderImage(url)
    ) || ''
  );
}

// ----------------------------------------------------------------------

function getStaffRole(row) {
  return row.role || row.membership?.role || row.user?.role || '';
}

// ----------------------------------------------------------------------

export function StaffProfileTableRow({
  row,
  serialNumber,
  detailPath: customDetailPath,
  editPath: customEditPath,
}) {
  const router = useRouter();

  const detailPath = customDetailPath || paths.owner.staffProfiles.detail(row._id);
  const editPath = customEditPath || paths.owner.staffProfiles.edit(row._id);

  const staffName = row.user?.name || row.userId?.name || row.name || '—';
  const staffEmail = row.user?.email || row.userId?.email || row.email || '—';
  // Uploaded photo first, then the user's own image; the backend's "noimage" placeholder is skipped.
  const staffImage = getStaffPhoto(row) || undefined;
  const branchName = row.branch?.name || (typeof row.branchId === 'object' && row.branchId?.name) || '—';
  const jobTitleName = row.jobTitle?.name || (typeof row.jobTitleId === 'object' && row.jobTitleId?.name) || '—';

  const actions = [
    {
      key: 'view',
      icon: 'solar:eye-bold',
      tooltip: 'View',
      onClick: (event) => {
        event.stopPropagation();
        router.push(detailPath);
      },
    },
    {
      key: 'edit',
      icon: 'solar:pen-bold',
      tooltip: 'Edit',
      onClick: (event) => {
        event.stopPropagation();
        router.push(editPath);
      },
    },
  ];

  return (
    <TableRow hover tabIndex={-1} sx={{ cursor: 'pointer' }} onClick={() => router.push(detailPath)}>
      <TableCell sx={{ width: 56, whiteSpace: 'nowrap' }}>{serialNumber}</TableCell>

      <TableCell>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar
            alt={staffName}
            src={staffImage}
            sx={{
              width: 36,
              height: 36,
              // A photo sits on white (same as the detail page); the tint is only for the initial.
              bgcolor: staffImage ? 'common.white' : 'primary.lighter',
              ...(staffImage && { border: (theme) => `1px solid ${theme.vars.palette.divider}` }),
              color: 'primary.darker',
              fontWeight: 700,
              fontSize: 16,
            }}
          >
            {staffName?.charAt(0)?.toUpperCase()}
          </Avatar>

          <Stack sx={{ typography: 'body2', minWidth: 0 }}>
            <Link color="inherit" sx={{ cursor: 'pointer', fontWeight: 600, textTransform: 'capitalize' }}>
              {staffName}
            </Link>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {staffEmail}
            </Typography>
          </Stack>
        </Stack>
      </TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
        {getRoleLabel(getStaffRole(row))}
      </TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>{branchName}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>{jobTitleName}</TableCell>

      {/* <TableCellWithTooltip maxWidth={200} sx={{ textTransform: 'capitalize' }}>
        {getDepartmentNames(row)}
      </TableCellWithTooltip> */}

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.startDate ? fDate(row.startDate) : '—'}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.createdAt ? fDate(row.createdAt) : '—'}</TableCell>

      <TableCell align="center">
        <Box onClick={(event) => event.stopPropagation()}>
          <GenericTableRowActions actions={actions} />
        </Box>
      </TableCell>
    </TableRow>
  );
}
