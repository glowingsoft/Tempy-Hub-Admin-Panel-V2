import { useEffect, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Skeleton from '@mui/material/Skeleton';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { CONFIG } from 'src/config-global';
import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { useDebounce } from 'src/hooks/use-debounce';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';
import { useGetOrganizationComplianceTrackersQuery } from 'src/store/Reducer/organizations-api';

import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';
import { createFilterField } from 'src/components/generic-table/table-filter-fields';
import { FlexibleTableToolbar } from 'src/components/generic-table/table-toolbar';
import {
  useTable,
  TableNoData,
  TableHeadCustom,
  TableBodySkeleton,
  TablePaginationCustom,
} from 'src/components/table';

import { CourseWidgetSummary } from 'src/sections/overview/course/course-widget-summary';

import {
  TRACKER_CARDS,
  TRACKER_STATUS,
  REQUIREMENT_ROLES,
  TRACKER_VIEW_OPTIONS,
  REQUIREMENT_DEPARTMENTS,
} from './compliance-mock-data';

// ----------------------------------------------------------------------
// Owner dashboard → "Compliance trackers" workspace tab.
// Data: GET /admin/organizations/:id/dashboard/compliance-trackers (see organizations-api.js).
// Print / Bulk upload buttons are static (no endpoint yet).
// ----------------------------------------------------------------------

const TRACKER_COLUMNS = [
  { key: 'supervision', label: 'Supervision' },
  { key: 'appraisal', label: 'Appraisal' },
  { key: 'competency', label: 'Competencies' },
  { key: 'training', label: 'Training record' },
];

// Owner page for each tracker card's "Open … tracker" link.
const TRACKER_LINKS = {
  supervision: paths.owner.supervision,
  appraisal: paths.owner.appraisal,
  competency: paths.owner.teamCompliance,
  training: paths.owner.training,
};

const ALL_DEPARTMENTS = 'all';

const tileSx = {
  p: 2,
  height: 1,
  borderRadius: 2,
  border: (theme) => `1px solid ${theme.vars.palette.divider}`,
  bgcolor: 'background.paper',
};

// The table card sits inside the workspace card, so it uses a border instead of a shadow.
const tableCardSx = {
  mt: 2.5,
  boxShadow: 'none',
  border: (theme) => `1px solid ${theme.vars.palette.divider}`,
};

const formatPercent = (value) => `${Number.isFinite(Number(value)) ? Number(value) : 0}%`;

// ----------------------------------------------------------------------

// `period`: thisWeek | thisMonth | thisQuarter. `branchId`: dashboard Site filter ('all' = no filter).
export function OwnerComplianceTrackers({ period = 'thisWeek', branchId, sx }) {
  const { organizationId } = useCurrentOrganization();
  const table = useTable({ defaultDense: true, defaultRowsPerPage: 10 });

  const [open, setOpen] = useState({
    workspace: true,
    byTracker: true,
    byDepartment: true,
    staff: true,
    requirement: true,
  });
  const toggle = (key) => () => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));

  const [department, setDepartment] = useState(ALL_DEPARTMENTS);
  const [search, setSearch] = useState('');
  const keyword = useDebounce(search, 400).trim();

  // A department belongs to the previous site's breakdown: reset it when the site changes.
  useEffect(() => {
    setDepartment(ALL_DEPARTMENTS);
  }, [branchId]);

  // Any scope change starts the staff table again from page 1.
  const { onResetPage } = table;
  useEffect(() => {
    onResetPage();
  }, [period, branchId, department, keyword, onResetPage]);

  // currentData: only the response for the current site/period/filters, never stale data.
  const {
    currentData: data,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetOrganizationComplianceTrackersQuery(
    {
      organizationId,
      period,
      branchId,
      ...(department !== ALL_DEPARTMENTS ? { departmentId: department } : {}),
      ...(keyword ? { keyword } : {}),
      page: table.page + 1,
      limit: table.rowsPerPage,
    },
    { skip: !organizationId }
  );

  const loading = !organizationId || isLoading || isFetching;
  const result = data?.data ?? {};
  const meta = data?.meta ?? {};
  const summary = result.summary ?? {};
  const trackers = result.trackers ?? {};

  // Department filter options: taken from the unfiltered department breakdown, so the
  // list stays complete while one department is selected.
  const [departmentOptions, setDepartmentOptions] = useState([]);
  useEffect(() => {
    if (department !== ALL_DEPARTMENTS || !Array.isArray(result.completionByDepartment)) return;
    setDepartmentOptions(result.completionByDepartment.filter((item) => item.departmentId));
  }, [department, result.completionByDepartment]);

  const summaryCards = [
    { label: 'Staff in tracker', value: summary.staffInTracker ?? 0, icon: 'ic-users', color: 'primary' },
    { label: 'Overall due-item completion', value: formatPercent(summary.overallPercent), icon: 'ic-compliance', color: 'success' },
    { label: 'Overdue staff items', value: summary.overdueItems ?? 0, icon: 'ic-clock', color: 'error' },
    { label: 'Not yet due', value: summary.notYetDue ?? 0, icon: 'ic-calendar', color: 'info' },
  ];

  return (
    <Card sx={{ p: { xs: 2, md: 3 }, ...sx }}>
      <SectionHeader
        overline="Compliance workspace"
        title="Trackers, scores & management options"
        subtitle="Keep Supervision, Appraisal, Competencies and Training as separate workflows, with an organisation-wide staff tracker and department reporting."
        open={open.workspace}
        onToggle={toggle('workspace')}
        actions={
          <Button variant="outlined" color="inherit">
            Print tracker / Save as PDF
          </Button>
        }
      />

      <Collapse in={open.workspace} unmountOnExit>
        <Stack spacing={2.5} sx={{ mt: 2.5 }}>
          {isError && (
            <Alert severity="error">
              {error?.data?.message || error?.error || 'Unable to load compliance trackers.'}
            </Alert>
          )}

          {/* Summary cards: same shared card as the rest of the dashboards */}
          <Box sx={gridSx}>
            {summaryCards.map((item) => (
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

          {/* One card per separately managed tracker */}
          <Box sx={gridSx}>
            {TRACKER_CARDS.map((tracker) => (
              <Stack key={tracker.key} spacing={0.5} sx={tileSx}>
                <Typography variant="subtitle2">
                  {trackers[tracker.key]?.label || tracker.title}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {tracker.description}
                </Typography>
                <Typography variant="h4" component="div" sx={{ ...metricSx, pt: 1 }}>
                  {loading ? <Skeleton width={80} /> : formatPercent(trackers[tracker.key]?.percent)}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Staff current in this period
                </Typography>
                <Link
                  component={RouterLink}
                  href={TRACKER_LINKS[tracker.key]}
                  variant="caption"
                  underline="hover"
                  sx={{ fontWeight: 700, pt: 0.5 }}
                >
                  {tracker.linkLabel} →
                </Link>
              </Stack>
            ))}
          </Box>

          {/* Completion bars */}
          <Box
            sx={{
              gap: 2.5,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
            }}
          >
            <Box sx={{ ...tileSx, p: 2.5 }}>
              <SectionHeader
                title="Completion by tracker"
                subtitle="Share of requirements due that are complete"
                open={open.byTracker}
                onToggle={toggle('byTracker')}
              />
              <Collapse in={open.byTracker}>
                <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                  {loading ? (
                    <ProgressSkeleton rows={4} />
                  ) : (
                    (result.completionByTracker ?? []).map((item) => (
                      <ProgressRow key={item.key} label={item.label} value={item.percent} />
                    ))
                  )}
                </Stack>
              </Collapse>
            </Box>

            <Box sx={{ ...tileSx, p: 2.5 }}>
              <SectionHeader
                title="Completion by department"
                subtitle="Department rate and number of staff in scope"
                open={open.byDepartment}
                onToggle={toggle('byDepartment')}
              />
              <Collapse in={open.byDepartment}>
                <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                  {loading ? (
                    <ProgressSkeleton rows={4} />
                  ) : (result.completionByDepartment ?? []).length ? (
                    result.completionByDepartment.map((item) => (
                      <ProgressRow
                        key={item.departmentId || item.name}
                        label={item.name || '—'}
                        caption={`${item.staffCount ?? 0} staff`}
                        value={item.percent}
                      />
                    ))
                  ) : (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      No departments in scope.
                    </Typography>
                  )}
                  <Typography variant="caption" sx={{ color: 'text.secondary', pt: 0.5 }}>
                    Small departments should be interpreted carefully.
                  </Typography>
                </Stack>
              </Collapse>
            </Box>
          </Box>

          <StaffTracker
            open={open.staff}
            onToggle={toggle('staff')}
            rows={result.staff ?? []}
            departmentOptions={departmentOptions}
            department={department}
            onDepartmentChange={setDepartment}
            search={search}
            onSearchChange={setSearch}
            loading={loading}
            table={table}
            totalRecords={meta.totalRecords ?? 0}
          />

          <RequirementSetup open={open.requirement} onToggle={toggle('requirement')} />
        </Stack>
      </Collapse>
    </Card>
  );
}

// ----------------------------------------------------------------------

function StaffTracker({
  open,
  onToggle,
  rows,
  departmentOptions,
  department,
  onDepartmentChange,
  search,
  onSearchChange,
  loading,
  table,
  totalRecords,
}) {
  const [trackerView, setTrackerView] = useState('all');

  const columns =
    trackerView === 'all'
      ? TRACKER_COLUMNS
      : TRACKER_COLUMNS.filter((column) => column.key === trackerView);

  const tableHead = [
    { id: 'sr', label: 'Sr#', width: 50 },
    { id: 'staff', label: 'Staff member', minWidth: 220 },
    { id: 'department', label: 'Department / role', minWidth: 180 },
    ...columns.map((column) => ({
      id: column.key,
      label: column.label,
      minWidth: 130,
      align: 'center',
    })),
    { id: 'individualPercent', label: 'Individual %', minWidth: 120, align: 'center' },
  ];

  const filterFields = [
    createFilterField.search({ placeholder: 'Search staff by name or email...' }),
    createFilterField.select({
      key: 'department',
      label: 'Department',
      options: [
        { value: ALL_DEPARTMENTS, label: 'All departments' },
        ...departmentOptions.map((item) => ({ value: item.departmentId, label: item.name })),
      ],
    }),
    createFilterField.select({
      key: 'trackerView',
      label: 'Tracker view',
      options: TRACKER_VIEW_OPTIONS,
    }),
  ];

  // Search and department go to the API; tracker view only picks the visible columns.
  const handleFilterChange = (key, value) => {
    if (key === 'search') onSearchChange(value);
    if (key === 'department') onDepartmentChange(value);
    if (key === 'trackerView') setTrackerView(value);
  };

  return (
    <Box>
      <SectionHeader
        title="All-staff tracker"
        subtitle="Individual completion percentage plus due status for each of the separately managed areas."
        open={open}
        onToggle={onToggle}
        actions={
          <>
            <Button variant="outlined" color="inherit">
              Print tracker / PDF
            </Button>
            <Button variant="outlined" color="inherit">
              Bulk upload staff
            </Button>
          </>
        }
      />

      <Collapse in={open}>
        {/* Same toolbar, table and pagination as the project's list pages */}
        <Card sx={tableCardSx}>
          <FlexibleTableToolbar
            filterFields={filterFields}
            filterValues={{ search, department, trackerView }}
            onFilterChange={handleFilterChange}
          />

          <Box sx={{ position: 'relative' }}>
            <Scrollbar>
              <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 980 }}>
                <TableHeadCustom headLabel={tableHead} />

                <TableBody>
                  {loading ? (
                    <TableBodySkeleton
                      rowCount={table.rowsPerPage}
                      cellCount={tableHead.length}
                      dense={table.dense}
                    />
                  ) : (
                    <>
                      {rows.map((row, index) => (
                        <TableRow key={row.staffId} hover>
                          <TableCell>{table.page * table.rowsPerPage + index + 1}</TableCell>
                          {/* Staff member: photo, name and email, as in the residents table */}
                          <TableCell>
                            <Stack direction="row" spacing={2} alignItems="center">
                              <Avatar
                                alt={row.name}
                                src={row.photoUrl}
                                sx={{ width: 36, height: 36, fontSize: 16, textTransform: 'capitalize' }}
                              >
                                {row.name?.charAt(0)}
                              </Avatar>
                              <Stack sx={{ typography: 'body2', minWidth: 0 }}>
                                <Box sx={{ fontWeight: 600, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                                  {row.name?.trim() || '—'}
                                </Box>
                                <Box sx={{ color: 'text.secondary', typography: 'caption' }}>
                                  {row.email || '—'}
                                </Box>
                              </Stack>
                            </Stack>
                          </TableCell>
                          <TableCell sx={{ textTransform: 'capitalize' }}>
                            {[row.department, row.jobTitle].filter(Boolean).join(' · ') || '—'}
                          </TableCell>
                          {columns.map((column) => (
                            <TableCell key={column.key} align="center">
                              <StatusLabel status={row[column.key]?.label} />
                            </TableCell>
                          ))}
                          <TableCell align="center" sx={{ fontWeight: 700 }}>
                            {formatPercent(row.individualPercent)}
                          </TableCell>
                        </TableRow>
                      ))}

                      <TableNoData notFound={!rows.length} />
                    </>
                  )}
                </TableBody>
              </Table>
            </Scrollbar>
          </Box>

          <TablePaginationCustom
            page={table.page}
            dense={table.dense}
            count={totalRecords}
            rowsPerPage={table.rowsPerPage}
            onPageChange={table.onChangePage}
            onChangeDense={table.onChangeDense}
            onRowsPerPageChange={table.onChangeRowsPerPage}
          />
        </Card>
      </Collapse>
    </Box>
  );
}

// ----------------------------------------------------------------------

function RequirementSetup({ open, onToggle }) {
  const [roles, setRoles] = useState(['Care assistant']);
  const [departments, setDepartments] = useState(['Care assistants']);

  return (
    <Box sx={{ ...tileSx, p: 2.5 }}>
      <SectionHeader
        title="Requirement setup"
        open={open}
        onToggle={onToggle}
        actions={
          <Button variant="outlined" color="inherit">
            Preview requirement
          </Button>
        }
      />

      {/* Simple form (visual only, nothing is saved yet). */}
      <Collapse in={open}>
        <Box
          sx={{
            mt: 2.5,
            gap: 2.5,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
          }}
        >
          <TextField label="Requirement name" placeholder="e.g. Fire safety refresher" />
          <TextField label="Repeat frequency" defaultValue="12 months" />
          <TextField
            type="number"
            label="First completion due after start (days)"
            defaultValue={60}
          />
          <TextField type="number" label="Amber reminder starts (days before)" defaultValue={14} />
          <MultiSelect
            label="Applies to roles"
            options={REQUIREMENT_ROLES}
            value={roles}
            onChange={setRoles}
          />
          <MultiSelect
            label="Applies to departments"
            options={REQUIREMENT_DEPARTMENTS}
            value={departments}
            onChange={setDepartments}
          />
        </Box>
      </Collapse>
    </Box>
  );
}

// ----------------------------------------------------------------------

function MultiSelect({ label, options, value, onChange }) {
  return (
    <TextField
      select
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      SelectProps={{
        multiple: true,
        renderValue: (selected) => selected.join(', '),
      }}
    >
      {options.map((option) => (
        <MenuItem key={option} value={option}>
          <Checkbox size="small" disableRipple checked={value.includes(option)} />
          {option}
        </MenuItem>
      ))}
    </TextField>
  );
}

// ----------------------------------------------------------------------

function SectionHeader({ overline, title, subtitle, actions, open, onToggle }) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      spacing={1.5}
      alignItems={{ xs: 'flex-start', md: 'flex-start' }}
      justifyContent="space-between"
    >
      <Box sx={{ minWidth: 0 }}>
        {overline && (
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', letterSpacing: '0.06em', fontWeight: 600 }}
          >
            {overline}
          </Typography>
        )}
        <Typography variant="h6">{title}</Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
        {actions}
        <Button size="small" variant="outlined" color="inherit" onClick={onToggle}>
          {open ? 'Collapse' : 'Expand'}
        </Button>
      </Stack>
    </Stack>
  );
}

function ProgressRow({ label, caption, value }) {
  const percent = Math.max(0, Math.min(100, Number(value) || 0));

  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Box sx={{ width: 160, flexShrink: 0, minWidth: 0 }}>
        <Typography
          variant="caption"
          noWrap
          component="div"
          sx={{ color: 'text.secondary', textTransform: 'capitalize' }}
        >
          {label}
        </Typography>
        {caption && (
          <Typography variant="caption" component="div" sx={{ color: 'text.disabled', fontSize: 11 }}>
            {caption}
          </Typography>
        )}
      </Box>
      <LinearProgress
        variant="determinate"
        value={percent}
        sx={{ flexGrow: 1, height: 8, borderRadius: 1 }}
      />
      <Typography variant="caption" sx={{ width: 36, textAlign: 'right', fontWeight: 700 }}>
        {percent}%
      </Typography>
    </Stack>
  );
}

// Shaped like ProgressRow: label, bar, percentage.
function ProgressSkeleton({ rows }) {
  return [...Array(rows)].map((_, index) => (
    <Stack key={index} direction="row" spacing={2} alignItems="center">
      <Skeleton variant="text" width={160} sx={{ flexShrink: 0, fontSize: '0.75rem' }} />
      <Skeleton variant="rounded" height={8} sx={{ flexGrow: 1, borderRadius: 1 }} />
      <Skeleton variant="text" width={36} sx={{ fontSize: '0.75rem' }} />
    </Stack>
  ));
}

function StatusLabel({ status }) {
  if (!status) return '—';
  const config = TRACKER_STATUS[status] ?? {
    label: status.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
    color: 'default',
  };
  return (
    <Label variant="soft" color={config.color}>
      {config.label}
    </Label>
  );
}

const gridSx = {
  gap: 2.5,
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
};

const metricSx = { fontWeight: 800, letterSpacing: '-0.04em', my: 0.5 };
