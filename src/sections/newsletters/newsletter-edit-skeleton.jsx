import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Unstable_Grid2';

import { DashboardContent } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

// Loading state for the newsletter editor, shaped like the page:
// heading, delivery bar, Content card (left) and preview (right).
export function NewsletterEditSkeleton() {
  return (
    <DashboardContent maxWidth="xl">
      {/* Heading + breadcrumbs + Back button */}
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: { xs: 3, md: 4 } }}
      >
        <Stack spacing={1}>
          <Skeleton variant="rounded" width={280} height={36} />
          <Skeleton variant="text" width={360} height={20} />
        </Stack>
        <Skeleton variant="rounded" width={128} height={36} />
      </Stack>

      <Stack spacing={3}>
        {/* Delivery bar */}
        <Card sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems={{ md: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={2} alignItems="center">
              <Skeleton variant="rounded" width={72} height={24} />
              {[...Array(3)].map((_, index) => (
                <Stack key={index} direction="row" spacing={1} alignItems="center">
                  <Skeleton variant="rounded" width={34} height={20} sx={{ borderRadius: 2 }} />
                  <Skeleton variant="text" width={56} height={20} />
                </Stack>
              ))}
            </Stack>
            <Stack direction="row" spacing={1.5}>
              {[96, 104, 88, 120].map((width, index) => (
                <Skeleton key={index} variant="rounded" width={width} height={36} />
              ))}
            </Stack>
          </Stack>
        </Card>

        <Grid container spacing={3} alignItems="flex-start">
          {/* Content card */}
          <Grid xs={12} lg={7}>
            <Card sx={{ p: 2.5 }}>
              <Skeleton variant="text" width={100} height={32} sx={{ mb: 2 }} />
              <Stack spacing={2}>
                <Skeleton variant="rounded" height={40} />

                <Grid container spacing={1.5}>
                  {[...Array(6)].map((_, index) => (
                    <Grid key={index} xs={12} sm={6} md={4}>
                      <Skeleton variant="rounded" height={58} />
                    </Grid>
                  ))}
                </Grid>

                {[...Array(5)].map((_, index) => (
                  <Box
                    key={index}
                    sx={{
                      px: 2.25,
                      py: 2,
                      borderRadius: 2,
                      border: (theme) => `1px solid ${theme.palette.divider}`,
                    }}
                  >
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Skeleton variant="text" width={160} height={24} />
                      <Skeleton variant="circular" width={20} height={20} />
                    </Stack>
                    {index === 0 && (
                      <Stack spacing={1.5} sx={{ mt: 2 }}>
                        <Stack direction="row" spacing={2.5} alignItems="center">
                          <Skeleton variant="circular" width={112} height={112} />
                          <Box sx={{ flexGrow: 1 }}>
                            <Skeleton variant="text" width="70%" height={20} />
                            <Skeleton variant="text" width="50%" height={16} />
                            <Skeleton variant="rounded" width={120} height={30} sx={{ mt: 1 }} />
                          </Box>
                        </Stack>
                        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(3, 1fr)' }}>
                          {[...Array(3)].map((__, colorIndex) => (
                            <Skeleton key={colorIndex} variant="rounded" height={40} />
                          ))}
                        </Box>
                      </Stack>
                    )}
                  </Box>
                ))}
              </Stack>
            </Card>
          </Grid>

          {/* Preview */}
          <Grid xs={12} lg={5}>
            <Card sx={{ overflow: 'hidden' }}>
              <Skeleton variant="rounded" height={104} sx={{ m: 1.5, borderRadius: 1.5 }} />
              <Stack spacing={2} sx={{ p: 2.5, pt: 1 }}>
                <Skeleton variant="text" width={120} height={18} />
                <Skeleton variant="rounded" height={88} />
                <Skeleton variant="text" width={100} height={18} />
                {[...Array(3)].map((_, index) => (
                  <Stack key={index} direction="row" spacing={1.5} alignItems="center">
                    <Skeleton variant="rounded" width={48} height={48} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Skeleton variant="text" width="60%" height={18} />
                      <Skeleton variant="text" width="40%" height={14} />
                    </Box>
                  </Stack>
                ))}
                <Skeleton variant="text" width={110} height={18} />
                <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: 'repeat(4, 1fr)' }}>
                  {[...Array(4)].map((_, index) => (
                    <Stack key={index} alignItems="center" spacing={0.75}>
                      <Skeleton variant="circular" width={44} height={44} />
                      <Skeleton variant="text" width="70%" height={14} />
                    </Stack>
                  ))}
                </Box>
                <Skeleton variant="rounded" height={56} />
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Stack>
    </DashboardContent>
  );
}
