import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';

import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

function DetailRows({ count }) {
  return [...Array(count)].map((_, index) => (
    <Box key={index}>
      <Skeleton variant="text" width={90} height={16} />
      <Skeleton variant="text" width={160} height={22} />
    </Box>
  ));
}

export function ResidentDetailSkeleton() {
  return (
    <DashboardContent>
      <Skeleton variant="text" width={64} height={28} sx={{ mb: 2 }} />

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', md: 'center' }}
        sx={{ mb: 3 }}
      >
        <Stack spacing={1}>
          <Skeleton variant="rounded" width={220} height={32} />
          <Skeleton variant="text" width={260} height={20} />
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          {[150, 110, 130, 140].map((width) => (
            <Skeleton key={width} variant="rounded" width={width} height={36} />
          ))}
        </Stack>
      </Stack>

      <Card sx={{ p: 3, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={3}
          alignItems={{ xs: 'flex-start', md: 'center' }}
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Skeleton variant="circular" width={56} height={56} />
            <Box>
              <Skeleton variant="text" width={160} height={26} />
              <Skeleton variant="text" width={200} height={20} />
            </Box>
          </Stack>

          <Stack direction="row" spacing={4} flexWrap="wrap" useFlexGap>
            {[...Array(5)].map((_, index) => (
              <Box key={index}>
                <Skeleton variant="text" width={56} height={16} />
                <Skeleton variant="rounded" width={64} height={22} />
              </Box>
            ))}
          </Stack>
        </Stack>
      </Card>

      <Skeleton variant="text" width={130} height={30} sx={{ mb: 1.5 }} />

      <Card sx={{ p: 3 }}>
        <Box
          sx={{
            display: 'grid',
            rowGap: 2.5,
            columnGap: 3,
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
          }}
        >
          <DetailRows count={10} />

          <Divider sx={{ gridColumn: { sm: 'span 2' }, borderStyle: 'dashed' }} />
          <Skeleton variant="text" width={140} height={26} sx={{ gridColumn: { sm: 'span 2' } }} />

          <DetailRows count={4} />
        </Box>
      </Card>
    </DashboardContent>
  );
}
