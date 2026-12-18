import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

// Form row for `allowDeviceCheckIn`. Spans the full width of the two-column form grids.
export function PhoneCheckInField() {
  return (
    <Stack
      direction="row"
      spacing={2}
      alignItems="center"
      justifyContent="space-between"
      sx={{ gridColumn: '1 / -1' }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="subtitle2">Phone check-in</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          Allow this staff member to check in via the mobile app. When off, they check in at the
          kiosk only.
        </Typography>
      </Box>
      <Field.Switch
        name="allowDeviceCheckIn"
        label=""
        sx={{ m: 0 }}
        slotProps={{ switch: { inputProps: { 'aria-label': 'Phone check-in' } } }}
      />
    </Stack>
  );
}
