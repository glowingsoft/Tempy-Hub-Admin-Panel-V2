import Box from '@mui/material/Box';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { fDateTime } from 'src/utils/format-time';

import { useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { Label } from 'src/components/label';

import { getFloorStatusMeta } from './mocks/data';
import { getZipActionState } from './peep-export-dialog';

// ----------------------------------------------------------------------

export function FloorPlanTableRow({
  row,
  serialNumber,
  onUpload,
  onExportZip,
  exportingZip = false,
  zipBlocked = false,
  zipStatus = null,
  siteZipStatus = null,
  ownerDashboard = true,
  clickable = false,
}) {
  const router = useRouter();
  const base = ownerDashboard ? paths.owner : paths.siteManager;
  const statusMeta = getFloorStatusMeta(row.status);
  const isUploaded = row.status === 'uploaded';
  // Same flow as the site rows: this floor's tracked export first, then its own `peepExport`
  // (when the backend sends it), else the site ZIP's state (e.g. the green icon when it's ready).
  const zip = getZipActionState({
    status: zipStatus || row.peepExport?.status || siteZipStatus,
    blocked: zipBlocked,
    busy: exportingZip,
    target: 'floor',
  });

  const openFloorPlan = () => {
    const floorPlanId = row.id || row._id;
    const branchId = row.branchId || row.branch?._id;
    if (!floorPlanId || !branchId) return;

    const mapPath = base.peepAndFloorPlans.map(branchId);
    router.push(`${mapPath}?floorPlanId=${encodeURIComponent(floorPlanId)}`);
  };

  const actions = [
    {
      key: 'open',
      icon: 'solar:eye-bold',
      tooltip: 'Open plan',
      hidden: !isUploaded,
      onClick: openFloorPlan,
    },
    {
      key: 'download-zip',
      icon: zip.icon,
      color: zip.color,
      sx: zip.sx,
      tooltip: zip.tooltip,
      hidden: !onExportZip,
      loading: zip.loading,
      disabled: zip.disabled,
      onClick: () => onExportZip?.(row),
    },
    {
      key: 'upload',
      icon: 'solar:pen-bold',
      tooltip: isUploaded ? 'Replace plan' : 'Upload plan',
      hidden: !onUpload,
      onClick: () => onUpload(row),
    },
  ];

  return (
    <TableRow
      hover
      onClick={(event) => {
        if (clickable && !event.target.closest('button')) openFloorPlan();
      }}
      onKeyDown={(event) => {
        if (clickable && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          openFloorPlan();
        }
      }}
      tabIndex={clickable ? 0 : undefined}
      sx={clickable ? { cursor: 'pointer' } : undefined}
    >
      <TableCell>{serialNumber}</TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
          {row.name}
        </Typography>
      </TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>{row.branch || '—'}</TableCell>

      <TableCell>
        <Label color={statusMeta.color}>{statusMeta.label}</Label>
      </TableCell>

      <TableCell align="center">{isUploaded ? `v${row.version}` : '—'}</TableCell>

      <TableCell align="center">{row.pinsCount || 0}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>
        {row.uploadedAt ? fDateTime(row.uploadedAt) : '—'}
      </TableCell>

      <TableCell align="center">
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <GenericTableRowActions actions={actions} />
        </Box>
      </TableCell>
    </TableRow>
  );
}