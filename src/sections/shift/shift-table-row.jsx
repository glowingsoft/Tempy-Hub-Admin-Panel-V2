import Box from '@mui/material/Box';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';

import { useCanManage } from 'src/auth/hooks';
import { ModuleSlug } from 'src/auth/permissions';
import { useRouter, usePathname } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { fDate, fDateTime } from 'src/utils/format-time';

import { Label } from 'src/components/label';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';

import { getShiftStaffName } from './utils';
import { getShiftStatusMeta, getShiftVisibilityLabel } from './mocks/data';

// ----------------------------------------------------------------------

export function ShiftTableRow({ row, serialNumber }) {
  const router = useRouter();
  const pathname = usePathname();
  const canManageShifts = useCanManage(ModuleSlug.ROTA_SCHEDULING);

  const isLineManager = pathname.startsWith(paths.lineManager.root);
  const isSiteManager = pathname.startsWith(paths.siteManager.root);
  const shiftBase = isLineManager
    ? paths.lineManager.shifts
    : isSiteManager
      ? paths.siteManager.shifts
      : paths.owner.shifts;

  const detailPath = shiftBase.detail(row._id);
  const editPath = shiftBase.edit(row._id);

  const status = getShiftStatusMeta(row.status);

  const actions = [
    {
      key: 'view',
      icon: 'solar:eye-bold',
      tooltip: 'View',
      onClick: () => router.push(detailPath),
    },
    {
      key: 'edit',
      icon: 'solar:pen-bold',
      tooltip: 'Edit',
      hidden: !canManageShifts || row.status === 'cancelled' || isLineManager,
      onClick: (event) => {
        event.stopPropagation();
        router.push(editPath);
      },
    },
  ];

  return (
    <TableRow hover tabIndex={-1} sx={{ cursor: 'pointer' }} onClick={() => router.push(detailPath)}>
      <TableCell>{serialNumber}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
        {row.branch?.name || (typeof row.branchId === 'object' && row.branchId?.name) || '—'}
      </TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
        {getShiftStaffName(row)}
      </TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDateTime(row.startsAt)}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDateTime(row.endsAt)}</TableCell>

      <TableCell align="center">
        <Label variant="soft" color={status.color}>
          {status.label}
        </Label>
      </TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{getShiftVisibilityLabel(row.visibility)}</TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{fDate(row.createdAt)}</TableCell>

      <TableCell align="center">
        <Box onClick={(event) => event.stopPropagation()}>
          <GenericTableRowActions actions={actions} />
        </Box>
      </TableCell>
    </TableRow>
  );
}
