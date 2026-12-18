import PropTypes from 'prop-types';

import Stack from '@mui/material/Stack';
import TableRow from '@mui/material/TableRow';
import Skeleton from '@mui/material/Skeleton';
import TableCell from '@mui/material/TableCell';

// ----------------------------------------------------------------------

// Owner dashboard tables: skeleton rows shaped like the real rows. The first cell is a
// person (avatar + name + email); each following cell is 'text' or 'chip' (a Label).
export function OwnerTableRowSkeleton({ rowCount = 10, cells = [] }) {
  return [...Array(rowCount)].map((_, rowIndex) => (
    <TableRow key={`owner-row-skeleton-${rowIndex}`}>
      <TableCell>
        <Stack direction="row" spacing={2} alignItems="center">
          <Skeleton variant="circular" width={36} height={36} sx={{ flexShrink: 0 }} />
          <Stack spacing={0.5} sx={{ flexGrow: 1 }}>
            <Skeleton variant="text" width={120} sx={{ fontSize: '0.875rem' }} />
            <Skeleton variant="text" width={160} sx={{ fontSize: '0.75rem' }} />
          </Stack>
        </Stack>
      </TableCell>

      {cells.map((type, cellIndex) => (
        <TableCell key={cellIndex}>
          {type === 'chip' ? (
            <Skeleton variant="rounded" width={72} height={22} sx={{ borderRadius: 0.75 }} />
          ) : (
            <Skeleton variant="text" width={type === 'short' ? 48 : 96} sx={{ fontSize: '0.875rem' }} />
          )}
        </TableCell>
      ))}
    </TableRow>
  ));
}

OwnerTableRowSkeleton.propTypes = {
  rowCount: PropTypes.number,
  cells: PropTypes.arrayOf(PropTypes.oneOf(['text', 'short', 'chip'])),
};
