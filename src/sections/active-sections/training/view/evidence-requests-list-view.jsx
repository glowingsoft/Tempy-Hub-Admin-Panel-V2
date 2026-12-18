import { useCallback } from 'react';
import PropTypes from 'prop-types';

import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

import { CustomBreadcrumbs } from 'src/components/custom-breadcrumbs';
import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { GenericTableRowActions } from 'src/components/generic-table/table-row-actions';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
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
import { useDebounce } from 'src/hooks/use-debounce';
import { useSetState } from 'src/hooks/use-set-state';
import { DashboardContent } from 'src/layouts/dashboard';
import { paths } from 'src/routes/paths';
import { usePathname } from 'src/routes/hooks';
import { fDateTime } from 'src/utils/format-time';
import { useGetEvidenceRequestsQuery } from 'src/store/Reducer/assignments-api';

import { EvidenceReviewDialog } from '../evidence-review-dialog';
import { useEvidenceReviewActions } from '../use-evidence-review-actions';

// ----------------------------------------------------------------------
// Training → Evidence: evidence staff submitted for review
// (GET /admin/organizations/:organizationId/evidence-requests), with accept /
// send back on pending rows (POST …/evidence-requests/:id/review).
// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'sr', label: 'Sr#', width: 60 },
  { id: 'staff', label: 'Staff Member', minWidth: 220 },
  { id: 'requirement', label: 'Requirement / Training', minWidth: 180 },
  { id: 'documents', label: 'Documents', minWidth: 220 },
  { id: 'notes', label: 'Notes', minWidth: 160 },
  { id: 'submittedAt', label: 'Submitted', width: 170 },
  { id: 'status', label: 'Status', align: 'center', width: 130 },
  { id: 'actions', label: 'Actions', align: 'center', width: 110 },
];

const FILTER_FIELDS = [createFilterField.search({ placeholder: 'Search staff or training...' })];

const STATUS_COLOR = { pending: 'warning' };

// Only open http(s) links returned by the API.
const safeUrl = (url) => (typeof url === 'string' && /^https?:\/\//i.test(url) ? url : '');

function formatSize(bytes) {
  const size = Number(bytes);
  if (!size) return '';
  return size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${Math.ceil(size / 1024)} KB`;
}

// "sendBack" / "sent_back" → "Send back" style label.
function formatStatus(status) {
  if (!status) return '—';
  return status
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/^\w/, (char) => char.toUpperCase());
}

// Dashboard / Training links for the role whose routes we are on.
function useRolePaths() {
  const pathname = usePathname();
  if (pathname.startsWith(paths.owner.root)) {
    return { dashboard: paths.owner.root, training: paths.owner.training };
  }
  if (pathname.startsWith(paths.siteManager.root)) {
    return { dashboard: paths.siteManager.root, training: paths.siteManager.training };
  }
  return { dashboard: paths.lineManager.root, training: paths.lineManager.training };
}

// ----------------------------------------------------------------------

export function EvidenceRequestsListView() {
  const rolePaths = useRolePaths();
  const { organizationId } = useCurrentOrganization();
  const table = useTable({ defaultDense: true, defaultRowsPerPage: 10 });

  const filters = useSetState({ search: '' });
  const keyword = useDebounce(filters.state.search, 400).trim();

  const { currentData, isFetching, isError, error } = useGetEvidenceRequestsQuery(
    {
      organizationId,
      page: table.page + 1,
      limit: table.rowsPerPage,
      ...(keyword ? { keyword } : {}),
    },
    { skip: !organizationId, refetchOnMountOrArgChange: true }
  );

  const rows = currentData?.data ?? [];
  const totalRecords = currentData?.meta?.totalRecords ?? rows.length;
  const loading = !organizationId || (isFetching && !currentData);

  const { askAccept, askSendBack, dialogProps } = useEvidenceReviewActions({ organizationId });

  const { onResetPage } = table;
  const handleFilterChange = useCallback(
    (key, value) => {
      onResetPage();
      filters.setState({ [key]: value });
    },
    [filters, onResetPage]
  );

  const handleSearchChange = useCallback(
    (event) => {
      onResetPage();
      filters.setState({ search: event.target.value });
    },
    [filters, onResetPage]
  );

  return (
    <DashboardContent>
      <CustomBreadcrumbs
        heading="Training Evidence"
        links={[
          { name: 'Dashboard', href: rolePaths.dashboard },
          { name: 'Training', href: rolePaths.training },
          { name: 'Evidence' },
        ]}
        sx={{ mb: { xs: 3, md: 5 } }}
      />

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error?.data?.message || 'Failed to load evidence.'}
        </Alert>
      )}

      <Card>
        <FlexibleTableToolbar
          filterFields={FILTER_FIELDS}
          filterValues={filters.state}
          onFilterChange={handleFilterChange}
          onSearchChange={handleSearchChange}
        />

        <Box sx={{ position: 'relative' }}>
          <Scrollbar>
            <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 1160 }}>
              <TableHeadCustom headLabel={TABLE_HEAD} />

              <TableBody>
                {loading ? (
                  <TableBodySkeleton
                    rowCount={table.rowsPerPage}
                    cellCount={TABLE_HEAD.length}
                    dense={table.dense}
                  />
                ) : (
                  <>
                    {rows.map((row, index) => (
                      <EvidenceRow
                        key={row._id}
                        row={row}
                        serialNumber={table.page * table.rowsPerPage + index + 1}
                        onAccept={askAccept}
                        onSendBack={askSendBack}
                      />
                    ))}

                    <TableNoData
                      notFound={!rows.length && !isError}
                      title={keyword ? 'No evidence matches your search' : 'No evidence found'}
                    />
                  </>
                )}
              </TableBody>
            </Table>
          </Scrollbar>
        </Box>

        <TablePaginationCustom
          count={totalRecords}
          page={table.page}
          rowsPerPage={table.rowsPerPage}
          onPageChange={table.onChangePage}
          onRowsPerPageChange={table.onChangeRowsPerPage}
          dense={table.dense}
          onChangeDense={table.onChangeDense}
        />
      </Card>

      <EvidenceReviewDialog {...dialogProps} />
    </DashboardContent>
  );
}

// ----------------------------------------------------------------------

function EvidenceRow({ row, serialNumber, onAccept, onSendBack }) {
  const staff = row.staff || {};
  const requirement = row.requirement || {};
  const documents = Array.isArray(row.documents) ? row.documents : [];
  const status = row.status || '';
  const isPending = status === 'pending';

  const actions = [
    {
      key: 'accept',
      icon: 'solar:check-circle-bold',
      tooltip: 'Accept',
      color: 'success',
      hidden: !isPending,
      onClick: () => onAccept(row),
    },
    {
      key: 'sendBack',
      icon: 'solar:close-circle-bold',
      tooltip: 'Send back',
      color: 'error',
      hidden: !isPending,
      onClick: () => onSendBack(row),
    },
  ];

  return (
    <TableRow hover>
      <TableCell>{serialNumber}</TableCell>

      <TableCell>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar alt={staff.name} src={safeUrl(staff.photoUrl) || undefined} sx={{ width: 36, height: 36 }}>
            {staff.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <Stack sx={{ minWidth: 0 }}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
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
                    <Link
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="body2"
                      noWrap
                      sx={{ maxWidth: 240 }}
                    >
                      {label}
                    </Link>
                  ) : (
                    <Typography variant="body2" noWrap sx={{ maxWidth: 240 }}>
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

      <TableCell sx={{ whiteSpace: 'nowrap' }}>
        {row.submittedAt ? fDateTime(row.submittedAt) : '—'}
      </TableCell>

      <TableCell align="center">
        <Stack spacing={0.5} alignItems="center">
          <Label variant="soft" color={STATUS_COLOR[status] || 'default'}>
            {formatStatus(status)}
          </Label>
          {row.reviewNotes && (
            <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 160 }}>
              {row.reviewNotes}
            </Typography>
          )}
        </Stack>
      </TableCell>

      <TableCell align="center">
        {isPending ? <GenericTableRowActions actions={actions} /> : '—'}
      </TableCell>
    </TableRow>
  );
}

EvidenceRow.propTypes = {
  row: PropTypes.object.isRequired,
  serialNumber: PropTypes.number.isRequired,
  onAccept: PropTypes.func.isRequired,
  onSendBack: PropTypes.func.isRequired,
};
