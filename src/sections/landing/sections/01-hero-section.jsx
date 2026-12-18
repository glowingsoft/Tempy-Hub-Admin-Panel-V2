import React from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Iconify } from 'src/components/iconify';
import { LANDING_IMAGES } from '../assets';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';
import { LANDING_HEADER_HEIGHT } from '../config/tokens';

const TAG_COLORS = {
  in: { bgcolor: 'rgba(34, 197, 94, 0.14)', color: '#15803D' },
  visitor: { bgcolor: 'rgba(255, 171, 0, 0.16)', color: '#8A5700' },
  out: { bgcolor: '#EEF1F5', color: '#5B6075' },
};

// Short laptop windows: show fewer example rows so the panel and image still fit on one screen.
const SHORT_SCREEN = '@media (min-width: 900px) and (max-height: 700px)';

// Large tablets held upright: a full-screen hero would be mostly empty there.
const TALL_TABLET = '@media (min-width: 900px) and (orientation: portrait)';

/** Example "Who is in the building" register shown next to the building image. */
function RegisterPanel({ register }) {
  return (
    <Box
      component="aside"
      aria-label="Example of the live register"
      sx={{
        // Sits above the image so the image's shadow doesn't fall across the panel.
        position: 'relative',
        zIndex: 1,
        flexShrink: 0,
        minWidth: 0,
        width: '100%',
        bgcolor: '#FFFFFF',
        color: '#1B1F2E',
        textAlign: 'left',
        borderRadius: '18px',
        px: { xs: 2, lg: 2.5 },
        py: { xs: 2, md: 1.5, lg: 2 },
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)',
      }}
    >
      <Typography component="h2" className="tempy-body" sx={{ mb: 1.25, fontSize: { xs: 14, lg: 15 }, fontWeight: 700 }}>
        {register.title}
      </Typography>

      {/* Five counts: one row from 900px, 3 + 2 on phones and tablets where the panel is narrow */}
      <Box
        sx={{
          display: 'grid',
          gap: 1,
          mb: 1.25,
          gridTemplateColumns: { xs: 'repeat(6, minmax(0, 1fr))', md: 'repeat(5, minmax(0, 1fr))' },
          '& > *': { gridColumn: { xs: 'span 2', md: 'auto' } },
          '& > *:nth-of-type(n + 4)': { gridColumn: { xs: 'span 3', md: 'auto' } },
        }}
      >
        {register.counts.map((item) => (
          <Box key={item.label} sx={{ py: 0.75, px: 0.25, textAlign: 'center', borderRadius: '10px', bgcolor: '#EFF8FD' }}>
            <Stack direction="row" alignItems="center" justifyContent="center" spacing={0.5}>
              <Iconify icon={item.icon} width={16} sx={{ color: item.highlight ? '#FFAB00' : '#1D72BD' }} />
              <Box
                component="span"
                sx={{
                  fontFamily: 'var(--font-display)',
                  fontSize: { xs: 20, lg: 22 },
                  fontWeight: 700,
                  lineHeight: 1.1,
                  color: item.highlight ? '#B26A00' : '#0B3D70',
                }}
              >
                {item.value}
              </Box>
            </Stack>
            <Box component="span" sx={{ display: 'block', mt: 0.25, fontSize: { xs: 12, sm: 11, md: 'clamp(10px, 1.1vw, 11px)' }, lineHeight: 1.2, color: '#5B6075' }}>
              {item.label}
            </Box>
          </Box>
        ))}
      </Box>

      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {register.rows.map((row, idx) => (
          <Box
            component="li"
            key={row.label}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              py: 0.7,
              fontSize: 13,
              lineHeight: 1.35,
              borderTop: '1px solid #E2E8F0',
              ...(idx > 1 && { [SHORT_SCREEN]: { display: 'none' } }),
            }}
          >
            <span>{row.label}</span>
            <Box
              component="span"
              sx={{
                px: 1.1,
                py: 0.3,
                fontSize: { xs: 12, md: 11 },
                fontWeight: 700,
                whiteSpace: 'nowrap',
                borderRadius: '9999px',
                ...TAG_COLORS[row.type],
              }}
            >
              {row.tag}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function HeroSection() {
  const content = LANDING_PAGE_DATA.hero;

  return (
    <Box
      component="section"
      id="hero"
      className="hero tempy-section theme-night"
      sx={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        backgroundImage:
          'radial-gradient(1200px 600px at 85% 20%, rgba(116, 212, 255, 0.22), transparent 60%)',
        pt: { xs: 4, md: 3 },
        pb: { xs: 5, md: 3 },
        // Header + hero fill one screen from tablet up; from 900px the height is fixed so the image
        // shrinks to fit.
        minHeight: { sm: `calc(100vh - ${LANDING_HEADER_HEIGHT}px)`, md: 0 },
        height: { md: `max(calc(100vh - ${LANDING_HEADER_HEIGHT}px), 500px)` },
        '@supports (height: 100svh)': {
          minHeight: { sm: `calc(100svh - ${LANDING_HEADER_HEIGHT}px)`, md: 0 },
          height: { md: `max(calc(100svh - ${LANDING_HEADER_HEIGHT}px), 500px)` },
        },
        [TALL_TABLET]: { maxHeight: 820 },
      }}
    >
      <Container
        sx={{
          height: { md: '100%' },
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.02fr) minmax(0, 0.98fr)' },
          gridTemplateRows: { md: 'minmax(0, 1fr)' },
          columnGap: { md: 4, lg: 6 },
          rowGap: 4,
          alignItems: 'center',
        }}
      >
        {/* Left: headline and buttons (centred above the visuals on tablets) */}
        <Stack
          sx={{
            minWidth: 0,
            gap: { xs: 2.75, md: 'clamp(16px, 3.4vh, 34px)' },
            alignItems: { xs: 'flex-start', sm: 'center', md: 'flex-start' },
            textAlign: { xs: 'left', sm: 'center', md: 'left' },
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{
              px: { xs: 1.5, sm: 2 },
              py: 0.75,
              color: '#74D4FF',
              borderRadius: '9999px',
              border: '1px solid rgba(116, 212, 255, 0.4)',
            }}
          >
            <Iconify icon="solar:widget-5-bold" width={16} />
            <Typography className="tempy-mono" sx={{ fontSize: 'clamp(10px, 3vw, 11px)', fontWeight: 700, lineHeight: 1.4 }}>
              {content.kicker}
            </Typography>
          </Stack>

          <Typography
            component="h1"
            className="tempy-display"
            sx={{
              m: 0,
              maxWidth: { sm: 760, md: 'none' },
              color: '#FFFFFF',
              fontWeight: 800,
              letterSpacing: '-0.035em',
              textWrap: { sm: 'balance', md: 'wrap' },
              // Doubled selector: the shared .tempy-display / .tempy-body line heights win otherwise.
              '&.tempy-display': { lineHeight: 1.14 },
              fontSize: {
                xs: 'clamp(27px, 8.4vw, 36px)',
                // Grows on tall tablets, shrinks on phones held sideways.
                sm: 'clamp(34px, min(6vw, 5vh), 54px)',
                md: 'clamp(32px, min(3.7vw, 6.2vh), 60px)',
              },
            }}
          >
            {content.h1}{' '}
            <Box component="span" sx={{ color: '#74D4FF' }}>
              {content.h1Highlight}
            </Box>
          </Typography>

          <Typography
            className="tempy-body"
            sx={{
              maxWidth: 560,
              color: '#CFE4F7',
              '&.tempy-body': { lineHeight: 1.7 },
              fontSize: { xs: 15, sm: 16, md: 'clamp(15px, min(1.25vw, 2.2vh), 19px)' },
            }}
          >
            {content.body}
          </Typography>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{
              width: { xs: '100%', sm: 'auto' },
              '& > a': { whiteSpace: 'nowrap', px: { md: '18px', lg: '28px' } },
            }}
          >
            <a href="#interest" className="tempy-btn-primary">
              {content.primaryCta}
              <Iconify icon="solar:arrow-right-linear" width={17} />
            </a>
            <a href="#pricing" className="tempy-btn-ghost">
              <Iconify icon="solar:tag-price-bold" width={17} />
              {content.secondaryCta}
            </a>
          </Stack>
        </Stack>

        {/* Right: building image and register (stacked, or side by side on tablets) */}
        <Box
          className="hero-visual-entrance"
          sx={{
            minWidth: 0,
            width: { xs: '100%', lg: '86%' },
            justifySelf: 'end',
            height: { md: '100%' },
            display: { xs: 'flex', sm: 'grid', md: 'flex' },
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 2,
          }}
        >
          {/* From 900px this box gives up height first, so the panel always stays on screen. */}
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              minHeight: 0,
              flexShrink: 1,
              overflow: 'hidden',
              alignSelf: 'center',
              aspectRatio: '1585 / 992',
              borderRadius: { xs: '20px', lg: '28px' },
              bgcolor: '#EBF6FE',
              boxShadow: '0 30px 70px rgba(0, 0, 0, 0.45)',
            }}
          >
            <Box
              component="img"
              src={LANDING_IMAGES.heroCareHome3d}
              alt="Illustrated residential care home with gardens and car park"
              fetchpriority="high"
              decoding="async"
              width={1585}
              height={992}
              sx={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                display: 'block',
                objectFit: 'cover',
              }}
            />
          </Box>

          <RegisterPanel register={content.register} />
        </Box>
      </Container>

      <style>{`
        .hero-visual-entrance {
          animation: heroVisualEntrance 0.8s ease-out forwards;
        }

        @keyframes heroVisualEntrance {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-visual-entrance { animation: none !important; }
        }
      `}</style>
    </Box>
  );
}
