import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { fNumber } from 'src/utils/format-number';

import { Label } from 'src/components/label';
import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

// Used per field when the dashboard API does not return it; that tile gets a "Mock data" tag.
const MOCK_VALUES = { high: 5, medium: 11, low: 6, notSet: 6, totalResidents: 28 };

const LEVEL_TILES = [
  { key: 'high', label: 'High PEEP', color: 'error.main' },
  { key: 'medium', label: 'Medium PEEP', color: 'warning.dark' },
  { key: 'low', label: 'Low PEEP', color: 'success.main' },
  { key: 'notSet', label: 'Not set', color: 'text.primary' },
];

const isNumber = (value) => value != null && value !== '' && Number.isFinite(Number(value));

/** Real value when the API sent one, otherwise the mock value (flagged). */
function resolveValue(raw, key) {
  if (isNumber(raw)) return { value: Number(raw), isMock: false };
  return { value: MOCK_VALUES[key], isMock: true };
}

function MockTag() {
  return (
    <Label variant="soft" color="warning" sx={{ height: 20, px: 0.75, fontSize: 10, flexShrink: 0 }}>
      Mock data
    </Label>
  );
}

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
export function OwnerResidentEvacuation({ evacuation, totalResidents, summaryHref, sx, ...other }) {
  const levels = Object.fromEntries(
    LEVEL_TILES.map((tile) => [tile.key, resolveValue(evacuation?.[tile.key], tile.key)])
  );
  const total = resolveValue(totalResidents, 'totalResidents');

  const assessed = levels.high.value + levels.medium.value + levels.low.value;
  const totalRecords = Math.max(total.value, assessed + levels.notSet.value);
  const assessedPercent = totalRecords ? Math.round((assessed / totalRecords) * 100) : 0;
  // One tag on the card whenever any figure falls back to mock data.
  const hasMock = total.isMock || Object.values(levels).some((level) => level.isMock);

  return (
    <Card sx={{ height: 1, display: 'flex', flexDirection: 'column', ...sx }} {...other}>
      <CardHeader
        title={
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap" useFlexGap>
            <span>Resident evacuation overview</span>
            {hasMock && <MockTag />}
          </Stack>
        }
        subheader="PEEP status across the organisation"
        action={
          summaryHref ? (
            <Button
              component={RouterLink}
              href={summaryHref}
              size="small"
              variant="outlined"
              color="inherit"
              sx={{ whiteSpace: 'nowrap' }}
            >
              Open PEEP summary
            </Button>
          ) : null
        }
        sx={{ '& .MuiCardHeader-action': { alignSelf: 'center', m: 0, ml: 1.5 } }}
      />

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
                {fNumber(levels[tile.key].value)}
              </Typography>
            </Tile>
          ))}

          <Tile
            label="Residents accounted for"
            sx={{ gridColumn: { xs: 'span 2', sm: 'span 2' } }}
          >
            <Typography variant="h5" sx={valueSx}>
              {fNumber(totalRecords)} total records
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
