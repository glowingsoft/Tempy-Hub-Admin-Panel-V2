import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { fNumber } from 'src/utils/format-number';

// ----------------------------------------------------------------------

const LEVEL_TILES = [
  { key: 'high', label: 'High PEEP', color: 'error.main' },
  { key: 'medium', label: 'Medium PEEP', color: 'warning.dark' },
  { key: 'low', label: 'Low PEEP', color: 'success.main' },
  { key: 'notSet', label: 'Not set', color: 'text.primary' },
];

const isNumber = (value) => value != null && value !== '' && Number.isFinite(Number(value));

/** The API value as a number, or null when the API did not send it. */
const toNumber = (raw) => (isNumber(raw) ? Number(raw) : null);

/** Shows "—" for a value the API did not send. */
const formatValue = (value) => (value == null ? '—' : fNumber(value));

function Tile({ label, children, sx }) {
  return (
    <Box
      sx={{
        p: 2,
        minWidth: 0,
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: 'var(--dashboard-border-color, divider)',
        bgcolor: 'background.neutral',
        ...sx,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={0.75} sx={{ minWidth: 0, minHeight: 20 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }} noWrap>
          {label}
        </Typography>
      </Stack>
      {children}
    </Box>
  );
}

const valueSx = { fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2 };

// ----------------------------------------------------------------------

/**
 * @param {object} evacuation - raw `evacuationRisk` from the dashboard API ({ high, medium, low, notSet })
 * @param {number} [totalResidents] - raw `summary.totalResidents` from the dashboard API
 */
export function OwnerResidentEvacuation({ evacuation, totalResidents, sx, ...other }) {
  const levels = Object.fromEntries(LEVEL_TILES.map((tile) => [tile.key, toNumber(evacuation?.[tile.key])]));
  const total = toNumber(totalResidents);

  const assessed = (levels.high ?? 0) + (levels.medium ?? 0) + (levels.low ?? 0);
  const counted = assessed + (levels.notSet ?? 0);
  const hasAnyData = total != null || Object.values(levels).some((value) => value != null);
  const totalRecords = hasAnyData ? Math.max(total ?? 0, counted) : null;
  const assessedPercent = totalRecords ? Math.round((assessed / totalRecords) * 100) : 0;

  return (
    <Card sx={{ height: 1, display: 'flex', flexDirection: 'column', ...sx }} {...other}>
      <CardHeader title="Resident evacuation overview" subheader="PEEP status across the organisation" />

      <Box sx={{ p: 3, pt: 2.5, display: 'flex', flexDirection: 'column', gap: 2, flexGrow: 1 }}>
        <Box
          sx={{
            display: 'grid',
            gap: 1.5,
            gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', sm: 'repeat(3, minmax(0, 1fr))' },
          }}
        >
          {LEVEL_TILES.map((tile) => (
            <Tile key={tile.key} label={tile.label}>
              <Typography variant="h4" sx={{ ...valueSx, color: tile.color }}>
                {formatValue(levels[tile.key])}
              </Typography>
            </Tile>
          ))}

          <Tile
            label="Residents accounted for"
            sx={{ gridColumn: { xs: 'span 2', sm: 'span 2' } }}
          >
            <Typography variant="h5" sx={valueSx}>
              {totalRecords == null ? '—' : `${fNumber(totalRecords)} total records`}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={assessedPercent}
              sx={{ mt: 'auto', height: 8, borderRadius: 1 }}
            />
          </Tile>
        </Box>
      </Box>
    </Card>
  );
}
