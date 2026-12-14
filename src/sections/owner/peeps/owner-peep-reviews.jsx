import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { CONFIG } from 'src/config-global';
import { fDate } from 'src/utils/format-time';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useGetResidentsQuery } from 'src/store/Reducer/residents-api';

import { Label } from 'src/components/label';
import { TableNoData, TablePaginationCustom, useTable } from 'src/components/table';

import { getPeepLevelMeta } from 'src/sections/peep-records/mocks/data';
import { CourseWidgetSummary } from 'src/sections/overview/course/course-widget-summary';
import { ALL_BRANCHES_VALUE } from 'src/sections/branch/owner-branch-select';

import { OwnerTableRowSkeleton } from '../owner-table-row-skeleton';

// ----------------------------------------------------------------------
// Owner dashboard → "PEEPs" workspace tab.
// Data: GET /admin/residents (rows) + meta.peepCounts (cards). See residents-api.js.
// Site: follows the dashboard header's Site filter.
// ----------------------------------------------------------------------

// `peep.reviewStatus` from the API: "inDate" seen; anything else counts as due / out of date
// (matches meta.peepCounts { inDate, due }).
function getReviewStatus(reviewStatus) {
  if (!reviewStatus) return null;
  if (reviewStatus === 'inDate') return { label: 'In date', color: 'success' };
  return { label: 'Review due / out of date', color: 'error' };
}

// `branchId`: the dashboard header's Site filter ('all' = every site).
export function OwnerPeepReviews({ branchId = ALL_BRANCHES_VALUE, sx }) {
  const [open, setOpen] = useState(true);
  const { organizationId } = useCurrentOrganization();
  const table = useTable({ defaultDense: true, defaultRowsPerPage: 10 });

  // A new site starts again from page 1.
  const { onResetPage } = table;
  useEffect(() => {
    onResetPage();
  }, [branchId, onResetPage]);

  // currentData: only the response for the current site/page, never the previous site's.
  const { currentData: data, isLoading, isFetching, isError, error } = useGetResidentsQuery(
    {
      organizationId,
      page: table.page + 1,
      limit: table.rowsPerPage,
      ...(branchId && branchId !== ALL_BRANCHES_VALUE ? { branchId } : {}),
    },
    { skip: !organizationId }
  );

  const rows = data?.data ?? [];
  const meta = data?.meta ?? {};
  const peepCounts = meta.peepCounts ?? {};
  const loading = !organizationId || isLoading || isFetching;

  const summary = [
    { label: 'Residents with PEEP', value: peepCounts.withPeep ?? 0, icon: 'ic-users', color: 'primary' },
    { label: 'In date', value: peepCounts.inDate ?? 0, icon: 'ic-check', color: 'success' },
    { label: 'Out of date / due', value: peepCounts.due ?? 0, icon: 'ic-clock', color: 'error' },
  ];

  return (
    <Card sx={{ p: { xs: 2, md: 3 }, ...sx }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1.5}
        alignItems="flex-start"
        justifyContent="space-between"
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', letterSpacing: '0.06em', fontWeight: 600 }}
          >
            Residents · PEEPs
          </Typography>
          <Typography variant="h6">PEEP reviews</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            PEEP level and review status for each resident.
          </Typography>
        </Box>

        <Button
          size="small"
          variant="outlined"
          color="inherit"
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? 'Collapse' : 'Expand'}
        </Button>
      </Stack>

      <Collapse in={open} unmountOnExit>
        <Stack spacing={2.5} sx={{ mt: 2.5 }}>
          {/* Summary cards: same shared card as the rest of the dashboards */}
          <Box
            sx={{
              gap: 2.5,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            }}
          >
            {summary.map((item) => (
              <CourseWidgetSummary
                key={item.label}
                title={item.label}
                total={item.value}
                color={item.color}
                icon={`${CONFIG.site.basePath}/assets/icons/navbar/${item.icon}.svg`}
                loading={loading}
                sx={{ width: 1 }}
              />
            ))}
          </Box>

          {isError && (
            <Alert severity="error">
              {error?.data?.message || error?.error || 'Unable to load residents.'}
            </Alert>
          )}

          <TableContainer
            sx={{
              borderRadius: 2,
              border: (theme) => `1px solid ${theme.vars.palette.divider}`,
            }}
          >
            <Table size="small" sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Resident</TableCell>
                  <TableCell>Site</TableCell>
                  <TableCell>PEEP level</TableCell>
                  <TableCell>Last reviewed</TableCell>
                  <TableCell>Review due</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loading ? (
                  <OwnerTableRowSkeleton
                    rowCount={table.rowsPerPage}
                    cells={['text', 'chip', 'text', 'text', 'chip']}
                  />
                ) : (
                  <>
                    {rows.map((row) => {
                      const peep = row.peep || {};
                      const level = peep.level ? getPeepLevelMeta(peep.level) : null;
                      const status = getReviewStatus(peep.reviewStatus);

                      return (
                        <TableRow key={row._id} hover>
                          {/* Resident: photo, name and email, as in the residents table */}
                          <TableCell>
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar
                                alt={row.name}
                                src={row.photoUrl || row.image}
                                sx={{ width: 36, height: 36, fontSize: 16, textTransform: 'capitalize' }}
                              >
                                {row.name?.charAt(0)}
                              </Avatar>
                              <Stack sx={{ typography: 'body2', minWidth: 0 }}>
                                <Box sx={{ fontWeight: 600, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                                  {row.name || '—'}
                                </Box>
                                <Box sx={{ color: 'text.secondary', typography: 'caption' }}>
                                  {row.email || '—'}
                                </Box>
                              </Stack>
                            </Stack>
                          </TableCell>
                          <TableCell sx={{ color: 'text.secondary', textTransform: 'capitalize' }}>
                            {row.branch?.name || '—'}
                          </TableCell>
                          <TableCell>
                            {level ? (
                              <Label variant="soft" color={level.color}>
                                {level.label}
                              </Label>
                            ) : (
                              '—'
                            )}
                          </TableCell>
                          {/* Not in the list response yet (only on GET /admin/residents/:id). */}
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {peep.lastReviewedAt ? fDate(peep.lastReviewedAt) : '—'}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: 'nowrap' }}>
                            {peep.reviewDueAt ? fDate(peep.reviewDueAt) : '—'}
                          </TableCell>
                          <TableCell>
                            {status ? (
                              <Label variant="soft" color={status.color}>
                                {status.label}
                              </Label>
                            ) : (
                              '—'
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}

                    <TableNoData notFound={!rows.length} />
                  </>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePaginationCustom
            page={table.page}
            count={meta.totalRecords ?? 0}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        </Stack>
      </Collapse>
    </Card>
  );
}
