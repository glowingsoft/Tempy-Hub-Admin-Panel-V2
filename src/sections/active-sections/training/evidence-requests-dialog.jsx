import PropTypes from 'prop-types';

import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import {
  TableBodySkeleton,
  TableHeadCustom,
  TableNoData,
  TablePaginationCustom,
  useTable,
} from 'src/components/table';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { fDateTime } from 'src/utils/format-time';
import { useGetEvidenceRequestsQuery } from 'src/store/Reducer/assignments-api';

// ----------------------------------------------------------------------
// Training Records → "Evidence": evidence staff submitted for review
// (GET /admin/organizations/:organizationId/evidence-requests).
// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'staff', label: 'Staff Member', minWidth: 220 },
  { id: 'requirement', label: 'Requirement / Training', minWidth: 180 },
  { id: 'documents', label: 'Documents', minWidth: 200 },
  { id: 'notes', label: 'Notes', minWidth: 160 },
  { id: 'submittedAt', label: 'Submitted', width: 170 },
  { id: 'status', label: 'Status', align: 'center', width: 110 },
];

const STATUS_COLOR = { pending: 'warning', approved: 'success', rejected: 'error' };

// Only open http(s) document links returned by the API.
const safeUrl = (url) => (typeof url === 'string' && /^https?:\/\//i.test(url) ? url : '');

function formatSize(bytes) {
  const size = Number(bytes);
  if (!size) return '';
  return size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${Math.ceil(size / 1024)} KB`;
}

export function EvidenceRequestsDialog({ open, onClose }) {
  const { organizationId } = useCurrentOrganization();
  const table = useTable({ defaultRowsPerPage: 10 });

  const { currentData, isFetching, isError, error } = useGetEvidenceRequestsQuery(
    { organizationId, page: table.page + 1, limit: table.rowsPerPage },
    { skip: !open || !organizationId, refetchOnMountOrArgChange: true }
  );

  const rows = currentData?.data ?? [];
  const totalRecords = currentData?.meta?.totalRecords ?? rows.length;
  const loading = isFetching && !currentData;

  return (
    <Dialog fullWidth maxWidth="lg" open={open} onClose={onClose}>
      <DialogTitle>
        Evidence submitted
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, fontWeight: 400 }}>
          Certificates and completion evidence uploaded by staff for review.
        </Typography>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 0 }}>
        {isError && (
          <Alert severity="error" sx={{ m: 2 }}>
            {error?.data?.message || 'Failed to load evidence.'}
          </Alert>
        )}

        <Scrollbar>
          <Table size="small" sx={{ minWidth: 1000 }}>
            <TableHeadCustom headLabel={TABLE_HEAD} />

            <TableBody>
              {loading ? (
                <TableBodySkeleton rowCount={5} cellCount={TABLE_HEAD.length} dense />
              ) : (
                <>
                  {rows.map((row) => (
                    <EvidenceRow key={row._id} row={row} />
                  ))}

                  <TableNoData notFound={!rows.length && !isError} title="No evidence submitted" />
                </>
              )}
            </TableBody>
          </Table>
        </Scrollbar>

        <TablePaginationCustom
          count={totalRecords}
          page={table.page}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
        />
      </DialogContent>

      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

EvidenceRequestsDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
};

// ----------------------------------------------------------------------

function EvidenceRow({ row }) {
  const staff = row.staff || {};
  const requirement = row.requirement || {};
  const documents = Array.isArray(row.documents) ? row.documents : [];
  const status = row.status || '';

  return (
    <TableRow hover>
      <TableCell>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar alt={staff.name} src={safeUrl(staff.photoUrl) || undefined} sx={{ width: 36, height: 36 }}>
            {staff.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <Stack sx={{ minWidth: 0 }}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
              {staff.name || '—'}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {staff.email || '—'}
            </Typography>
          </Stack>
        </Stack>
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {requirement.name || '—'}
        </Typography>
        {requirement.type && (
          <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
            {requirement.type}
          </Typography>
        )}
      </TableCell>

      <TableCell>
        {documents.length ? (
          <Stack spacing={0.5}>
            {documents.map((doc) => {
              const href = safeUrl(doc.url);
              const label = doc.originalName || doc.key || 'Document';
              const size = formatSize(doc.sizeBytes);
              return (
                <Stack key={doc.key || label} direction="row" spacing={0.75} alignItems="center">
                  <Iconify icon="solar:file-text-bold" width={16} sx={{ color: 'error.main', flexShrink: 0 }} />
                  {href ? (
                    <Link href={href} target="_blank" rel="noopener noreferrer" variant="body2" noWrap sx={{ maxWidth: 220 }}>
                      {label}
                    </Link>
                  ) : (
                    <Typography variant="body2" noWrap sx={{ maxWidth: 220 }}>
                      {label}
                    </Typography>
                  )}
                  {size && (
                    <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                      {size}
                    </Typography>
                  )}
                </Stack>
              );
            })}
          </Stack>
        ) : (
          '—'
        )}
      </TableCell>

      <TableCell>
        <Typography variant="body2" sx={{ color: row.notes ? 'text.primary' : 'text.disabled' }}>
          {row.notes || '—'}
        </Typography>
      </TableCell>

      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.submittedAt ? fDateTime(row.submittedAt) : '—'}</TableCell>

      <TableCell align="center">
        <Label variant="soft" color={STATUS_COLOR[status] || 'default'} sx={{ textTransform: 'capitalize' }}>
          {status || '—'}
        </Label>
      </TableCell>
    </TableRow>
  );
}

EvidenceRow.propTypes = {
  row: PropTypes.object.isRequired,
};
