import { useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import Collapse from '@mui/material/Collapse';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import TableContainer from '@mui/material/TableContainer';

import { CONFIG } from 'src/config-global';

import { Label } from 'src/components/label';

import { CourseWidgetSummary } from 'src/sections/overview/course/course-widget-summary';

import {
  TRACKER_STATUS,
  REQUIREMENT_ROLES,
  COMPLIANCE_SUMMARY,
  STAFF_TRACKER_ROWS,
  COMPLIANCE_TRACKERS,
  TRACKER_VIEW_OPTIONS,
  REQUIREMENT_DEPARTMENTS,
  COMPLETION_BY_DEPARTMENT,
} from './compliance-mock-data';

// ----------------------------------------------------------------------
// Owner dashboard → "Compliance trackers" workspace tab.
// MOCK DATA ONLY (see ./compliance-mock-data.js). Filters and Collapse work locally;
// Print / Bulk upload / Preview / "Open … tracker" are static until the API exists.
// ----------------------------------------------------------------------

const TRACKER_COLUMNS = [
  { key: 'supervision', label: 'Supervision' },
  { key: 'appraisal', label: 'Appraisal' },
  { key: 'competencies', label: 'Competencies' },
  { key: 'training', label: 'Training record' },
];

const ALL_DEPARTMENTS = 'all';

const tileSx = {
  p: 2,
  height: 1,
  borderRadius: 2,
  border: (theme) => `1px solid ${theme.vars.palette.divider}`,
  bgcolor: 'background.paper',
};

// ----------------------------------------------------------------------

export function OwnerComplianceTrackers({ sx }) {
  const [open, setOpen] = useState({
    workspace: true,
    byTracker: true,
    byDepartment: true,
    staff: true,
    requirement: true,
  });

  const toggle = (key) => () => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <Card sx={{ p: { xs: 2, md: 3 }, ...sx }}>
      <SectionHeader
        overline="Compliance workspace"
        title="Trackers, scores & management options"
        subtitle="Keep Supervision, Appraisal, Competencies and Training as separate workflows, with an organisation-wide staff tracker and department reporting."
        open={open.workspace}
        onToggle={toggle('workspace')}
        actions={
          <>
            <Button variant="outlined" color="inherit">
              Print tracker / Save as PDF
            </Button>
            <MockTag />
          </>
        }
      />

      <Collapse in={open.workspace} unmountOnExit>
        <Stack spacing={2.5} sx={{ mt: 2.5 }}>
          {/* Summary cards: same shared card as the rest of the dashboards */}
          <Box sx={gridSx}>
            {COMPLIANCE_SUMMARY.map((item) => (
              <CourseWidgetSummary
                key={item.label}
                title={item.label}
                total={item.value}
                color={item.color}
                icon={`${CONFIG.site.basePath}/assets/icons/navbar/${item.icon}.svg`}
                sx={{ width: 1 }}
              />
            ))}
          </Box>

          {/* One card per separately managed tracker */}
          <Box sx={gridSx}>
            {COMPLIANCE_TRACKERS.map((tracker) => (
              <Stack key={tracker.key} spacing={0.5} sx={tileSx}>
                <Typography variant="subtitle2">{tracker.title}</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {tracker.description}
                </Typography>
                <Typography variant="h4" component="div" sx={{ ...metricSx, pt: 1 }}>
                  {tracker.value}%
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {tracker.caption}
                </Typography>
                {/* Static for now: tracker pages to be linked later. */}
                <Typography
                  variant="caption"
                  sx={{ color: 'primary.main', fontWeight: 700, pt: 0.5 }}
                >
                  {tracker.linkLabel} →
                </Typography>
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
                subtitle="Share of requirements due that are complete · sample percentages"
                open={open.byTracker}
                onToggle={toggle('byTracker')}
              />
              <Collapse in={open.byTracker}>
                <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                  {COMPLIANCE_TRACKERS.map((tracker) => (
                    <ProgressRow
                      key={tracker.key}
                      label={tracker.title === 'Training record' ? 'Training' : tracker.title}
                      value={tracker.value}
                    />
                  ))}
                </Stack>
              </Collapse>
            </Box>

            <Box sx={{ ...tileSx, p: 2.5 }}>
              <SectionHeader
                title="Completion by department"
                subtitle="Department rate and number of staff in scope · sample"
                open={open.byDepartment}
                onToggle={toggle('byDepartment')}
              />
              <Collapse in={open.byDepartment}>
                <Stack spacing={1.5} sx={{ mt: 2.5 }}>
                  {COMPLETION_BY_DEPARTMENT.map((item) => (
                    <ProgressRow key={item.label} label={item.label} value={item.value} />
                  ))}
                  <Typography variant="caption" sx={{ color: 'text.secondary', pt: 0.5 }}>
                    Show the eligible staff count next to each rate in live reporting. Small
                    departments should be displayed with a count and interpreted carefully.
                  </Typography>
                </Stack>
              </Collapse>
            </Box>
          </Box>

          <StaffTracker open={open.staff} onToggle={toggle('staff')} />

          <Note>
            <strong>Score definition:</strong> completed requirements due ÷ total requirements due
            for that staff member or department. &quot;Not yet due&quot; is reported separately and
            excluded. Display the denominator (for example, 6 of 8 due) and allow managers to drill
            into the underlying record; do not make a blended score hide an overdue mandatory item.
          </Note>

          <RequirementSetup open={open.requirement} onToggle={toggle('requirement')} />
        </Stack>
      </Collapse>
    </Card>
  );
}

// ----------------------------------------------------------------------

function StaffTracker({ open, onToggle }) {
  const [department, setDepartment] = useState(ALL_DEPARTMENTS);
  const [search, setSearch] = useState('');
  const [trackerView, setTrackerView] = useState('all');

  const departments = useMemo(
    () => [...new Set(STAFF_TRACKER_ROWS.map((row) => row.department))],
    []
  );

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return STAFF_TRACKER_ROWS.filter((row) => {
      if (department !== ALL_DEPARTMENTS && row.department !== department) return false;
      if (!query) return true;
      return [row.name, row.role, row.department].some((text) =>
        text.toLowerCase().includes(query)
      );
    });
  }, [department, search]);

  const columns =
    trackerView === 'all'
      ? TRACKER_COLUMNS
      : TRACKER_COLUMNS.filter((column) => column.key === trackerView);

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
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
          sx={{ mt: 2.5, mb: 2 }}
        >
          <TextField
            select
            size="small"
            label="Department"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            sx={{ minWidth: { md: 200 } }}
          >
            <MenuItem value={ALL_DEPARTMENTS}>All departments</MenuItem>
            {departments.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            size="small"
            label="Search staff"
            placeholder="Name or role"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            sx={{ minWidth: { md: 200 } }}
          />

          <TextField
            select
            size="small"
            label="Tracker view"
            value={trackerView}
            onChange={(event) => setTrackerView(event.target.value)}
            sx={{ minWidth: { md: 200 } }}
          >
            {TRACKER_VIEW_OPTIONS.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Illustrative 22-person tracker · {STAFF_TRACKER_ROWS.length} anonymised example rows
            shown here.
          </Typography>
        </Stack>

        <TableContainer
          sx={{
            borderRadius: 2,
            border: (theme) => `1px solid ${theme.vars.palette.divider}`,
          }}
        >
          <Table size="small" sx={{ minWidth: 760 }}>
            <TableHead>
              <TableRow>
                <TableCell>Staff member</TableCell>
                <TableCell>Department / role</TableCell>
                {columns.map((column) => (
                  <TableCell key={column.key}>{column.label}</TableCell>
                ))}
                <TableCell>Individual %</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{row.name}</TableCell>
                  <TableCell sx={{ color: 'text.secondary' }}>
                    {row.department} · {row.role}
                  </TableCell>
                  {columns.map((column) => (
                    <TableCell key={column.key}>
                      <StatusLabel status={row[column.key]} />
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontWeight: 700 }}>{row.individual}%</TableCell>
                </TableRow>
              ))}

              {!rows.length && (
                <TableRow>
                  <TableCell
                    colSpan={columns.length + 3}
                    align="center"
                    sx={{ py: 4, color: 'text.secondary' }}
                  >
                    No staff match these filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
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

function ProgressRow({ label, value }) {
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      <Typography variant="caption" noWrap sx={{ width: 140, flexShrink: 0, color: 'text.secondary' }}>
        {label}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={value}
        sx={{ flexGrow: 1, height: 8, borderRadius: 1 }}
      />
      <Typography variant="caption" sx={{ width: 36, textAlign: 'right', fontWeight: 700 }}>
        {value}%
      </Typography>
    </Stack>
  );
}

function StatusLabel({ status }) {
  const config = TRACKER_STATUS[status] ?? TRACKER_STATUS.notYetDue;
  return (
    <Label variant="soft" color={config.color}>
      {config.label}
    </Label>
  );
}

function Note({ children }) {
  return (
    <Typography
      variant="caption"
      component="div"
      sx={{
        px: 2,
        py: 1.5,
        borderRadius: 1,
        color: 'text.secondary',
        bgcolor: 'background.neutral',
        borderLeft: (theme) => `3px solid ${theme.vars.palette.primary.main}`,
        '& strong': { color: 'text.primary' },
      }}
    >
      {children}
    </Typography>
  );
}

function MockTag() {
  return (
    <Label variant="soft" color="warning" sx={{ height: 20, px: 0.75, fontSize: 10, flexShrink: 0 }}>
      Mock data
    </Label>
  );
}

const gridSx = {
  gap: 2.5,
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
};

const metricSx = { fontWeight: 800, letterSpacing: '-0.04em', my: 0.5 };
