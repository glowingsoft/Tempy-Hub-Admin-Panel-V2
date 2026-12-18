import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Collapse from '@mui/material/Collapse';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { useBoolean } from 'src/hooks/use-boolean';

// ----------------------------------------------------------------------

// Formats a percentage with one decimal, e.g. 25 -> "25.0%".
const formatPercent = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? `${number.toFixed(1)}%` : '—';
};

export function AnalyticsLeaveBreakdownList({ title, subheader, list = [], sx, ...other }) {
  const open = useBoolean(true);

  return (
    <Card sx={sx} {...other}>
      <CardHeader
        title={title}
        subheader={subheader}
        action={
          <Button variant="outlined" color="inherit" size="small" onClick={open.onToggle}>
            {open.value ? 'Collapse' : 'Expand'}
          </Button>
        }
      />

      <Collapse in={open.value}>
        <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />} sx={{ px: 3, pt: 1.5, pb: 2 }}>
          {list.map((item) => (
            <Stack
              key={item.label}
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={2}
              sx={{ py: 1.5 }}
            >
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {item.label}
              </Typography>
              <Typography variant="subtitle2">{formatPercent(item.value)}</Typography>
            </Stack>
          ))}
        </Stack>
      </Collapse>
    </Card>
  );
}
