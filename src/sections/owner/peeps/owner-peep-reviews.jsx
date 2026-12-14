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
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { CONFIG } from 'src/config-global';

import { Label } from 'src/components/label';

import { getPeepLevelMeta } from 'src/sections/peep-records/mocks/data';
import { CourseWidgetSummary } from 'src/sections/overview/course/course-widget-summary';

import { PEEP_REVIEW_ROWS, PEEP_REVIEW_STATUS } from './peeps-mock-data';

// ----------------------------------------------------------------------
// Owner dashboard → "PEEPs" workspace tab.
// MOCK DATA ONLY (see ./peeps-mock-data.js). The site filter and Collapse work locally.
// ----------------------------------------------------------------------

const ALL_SITES = 'all';

export function OwnerPeepReviews({ sx }) {
  const [open, setOpen] = useState(true);
  const [site, setSite] = useState(ALL_SITES);

  const sites = useMemo(() => [...new Set(PEEP_REVIEW_ROWS.map((row) => row.site))], []);

  const rows = useMemo(
    () => (site === ALL_SITES ? PEEP_REVIEW_ROWS : PEEP_REVIEW_ROWS.filter((r) => r.site === site)),
    [site]
  );

  const summary = useMemo(() => {
    const inDate = rows.filter((row) => row.status === 'inDate').length;
    return [
      { label: 'Residents with PEEP', value: rows.length, icon: 'ic-users', color: 'primary' },
      { label: 'In date', value: inDate, icon: 'ic-check', color: 'success' },
      { label: 'Out of date / due', value: rows.length - inDate, icon: 'ic-clock', color: 'error' },
    ];
  }, [rows]);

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

        <Stack direction="row" spacing={1} alignItems="center">
          <MockTag />
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            onClick={() => setOpen((prev) => !prev)}
          >
            {open ? 'Collapse' : 'Expand'}
          </Button>
        </Stack>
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
                sx={{ width: 1 }}
              />
            ))}
          </Box>

          <TextField
            select
            size="small"
            label="Site"
            value={site}
            onChange={(event) => setSite(event.target.value)}
            sx={{ maxWidth: { md: 280 } }}
          >
            <MenuItem value={ALL_SITES}>All sites</MenuItem>
            {sites.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>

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
                {rows.map((row) => {
                  const level = getPeepLevelMeta(row.peepLevel);
                  const status = PEEP_REVIEW_STATUS[row.status];

                  return (
                    <TableRow key={row.id} hover>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                        {row.resident}
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{row.site}</TableCell>
                      <TableCell>
                        <Label variant="soft" color={level.color}>
                          {level.label}
                        </Label>
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.lastReviewed}</TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.reviewDue}</TableCell>
                      <TableCell>
                        <Label variant="soft" color={status.color}>
                          {status.label}
                        </Label>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {!rows.length && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No residents match this site.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      </Collapse>
    </Card>
  );
}

// ----------------------------------------------------------------------

function MockTag() {
  return (
    <Label variant="soft" color="warning" sx={{ height: 20, px: 0.75, fontSize: 10, flexShrink: 0 }}>
      Mock data
    </Label>
  );
}
