import React from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Iconify } from 'src/components/iconify';
import { LANDING_IMAGES } from '../assets';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

export function HeroSection() {
  const content = LANDING_PAGE_DATA.hero;

  // The end of the headline ("EVERY SHIFT, EVERY VISIT.") is shown in Tempy blue.
  const headline = content.h1 || 'KNOW WHO IS IN THE BUILDING. EVERY SHIFT, EVERY VISIT.';
  const highlight = content.h1Highlight || '';
  const hasHighlight = Boolean(highlight) && headline.endsWith(highlight);
  const headlineLead = hasHighlight ? headline.slice(0, -highlight.length) : headline;
  const headlineHighlight = hasHighlight ? highlight : '';

  return (
    <Box
      component="section"
      id="hero"
      // theme-lav: light white-blue section, so the navbar switches to its light style over the hero.
      className="hero tempy-section theme-lav"
      sx={{
        minHeight: { xs: 'auto', lg: '100vh' },
        width: '100%',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: 'linear-gradient(180deg, #F8FBFE 0%, #EFF8FD 100%)',
        overflow: 'hidden',
        color: '#1B1F2E',
        pt: { xs: 12, md: 13 },
        pb: { xs: 6, md: 8 },
      }}
    >
      {/* Background ambient lighting */}
      <Box
        sx={{
          position: 'absolute',
          top: '15%',
          right: '5%',
          width: { xs: 320, md: 720 },
          height: { xs: 320, md: 720 },
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(29, 114, 189, 0.22) 0%, rgba(7, 42, 82, 0) 70%)',
          filter: 'blur(70px)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Main Grid Content aligned with Navbar via Container */}
      <Container
        sx={{
          position: 'relative',
          zIndex: 5,
          width: '100%',
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            md: 'minmax(0, 1fr) minmax(0, 1.1fr)',
            lg: 'minmax(0, 1.05fr) minmax(0, 1.15fr)',
          },
          columnGap: { md: 4, lg: 6, xl: 7 },
          rowGap: 4,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Left Column: Typography & CTAs (centred above the image on portrait tablets) */}
        <Stack
          spacing={2}
          sx={{
            zIndex: 6,
            position: 'relative',
            alignItems: { xs: 'stretch', sm: 'center', md: 'stretch' },
            justifySelf: { sm: 'center', md: 'start' },
            textAlign: { sm: 'center', md: 'left' },
            maxWidth: { xs: '100%', sm: 640, md: 540, lg: 580, xl: 640 },
            py: { xs: 1.5, lg: 2 },
          }}
        >
          {/* Mono Kicker with Shield Icon */}
          <Stack direction="row" spacing={1.25} alignItems="center" className="hero-kicker">
            <Iconify icon="solar:shield-check-bold" width={18} sx={{ color: '#1D72BD' }} />
            <Typography
              className="tempy-mono"
              sx={{
                fontSize: { xs: 10, sm: 10.5 },
                color: '#1D72BD',
                letterSpacing: '0.08em',
                fontWeight: 700,
                textWrap: 'balance',
              }}
            >
              {content.kicker}
            </Typography>
          </Stack>

          {/* Headline with text-wrap balance and responsive clamp */}
          <Typography
            component="h1"
            className="hero-h1-balanced tempy-display"
            sx={{
              fontSize: { xs: '28px', sm: '38px', lg: '48px', xl: '52px' },
              fontWeight: 800,
              letterSpacing: '-0.035em',
              color: '#1B1F2E',
              lineHeight: 1.08,
              textWrap: 'balance',
              m: 0,
            }}
          >
            {headlineLead}
            {headlineHighlight && (
              <Box component="span" sx={{ color: '#1D72BD' }}>
                {headlineHighlight}
              </Box>
            )}
          </Typography>

          {/* Body Paragraph */}
          <Typography
            className="hero-body tempy-body"
            sx={{
              fontSize: { xs: 14.5, md: 16 },
              color: '#5B6075',
              maxWidth: { xs: 490, sm: 560, md: 490 },
              lineHeight: 1.55,
              mt: 0.25,
            }}
          >
            {content.body}
          </Typography>

          {/* CTA */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.75} sx={{ pt: 1 }} className="hero-ctas">
            <Button
              href="#platform"
              variant="contained"
              className="tempy-btn-primary"
              data-cursor="button"
              endIcon={<Iconify icon="solar:arrow-right-linear" width={17} />}
              sx={{
                bgcolor: 'var(--indigo) !important',
                color: '#FFFFFF !important',
                borderRadius: '9999px',
                py: 1.25,
                px: 3,
                fontFamily: 'var(--font-mono)',
                fontSize: 12.5,
                fontWeight: 600,
                boxShadow: '0 4px 18px rgba(29, 114, 189, 0.35)',
                '&:hover': {
                  bgcolor: '#0B3D70 !important',
                  color: '#FFFFFF !important',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              {content.primaryCta}
            </Button>
          </Stack>
        </Stack>

        {/* Right Column: Hero Visual Container (Borderless, Floating, Masked) */}
        <Box
          className="hero-visual-entrance"
          sx={{
            justifySelf: { xs: 'center', md: 'center' },
            width: '100%',
            maxWidth: { xs: 500, sm: 680, md: 580, lg: 660, xl: 720 },
            minWidth: 0,
            mt: { xs: 2, md: 0 },
            position: 'relative',
            zIndex: 5,
          }}
        >
          <Box
            className="hero-visual-float"
            sx={{
              width: '100%',
              aspectRatio: '16 / 10',
              position: 'relative',
              borderRadius: '28px',
            }}
          >
            {/* Behind the image: soft blue ambient glow */}
            <Box
              sx={{
                position: 'absolute',
                inset: '-12%',
                background: 'radial-gradient(closest-side, rgba(29,114,189, 0.22), transparent 70%)',
                filter: 'blur(30px)',
                pointerEvents: 'none',
                zIndex: 0,
              }}
            />

            {/* Building image as a borderless rounded card; bgcolor matches the image's light blue
                so no edge line shows at the corners. */}
            <Box
              component="img"
              src={LANDING_IMAGES.heroCareHome3d}
              alt="Tempy Hub Care Home 3D Digital Twin"
              fetchpriority="high"
              width={1585}
              height={992}
              decoding="async"
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '28px',
                display: 'block',
                position: 'relative',
                zIndex: 1,
                bgcolor: '#EBF6FE',
                boxShadow: '0 30px 60px rgba(7, 42, 82, 0.22), 0 10px 24px rgba(7, 42, 82, 0.12)',
              }}
            />

            {/* Building view label (Top-Left inside visual): names the feature, not a live state */}
            <Box
              sx={{
                position: 'absolute',
                top: { xs: 12, sm: 18 },
                left: { xs: 12, sm: 18 },
                zIndex: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                bgcolor: 'rgba(7, 42, 82, 0.85)',
                border: '1px solid rgba(29, 114, 189, 0.45)',
                backdropFilter: 'blur(8px)',
                px: 1.5,
                py: 0.6,
                borderRadius: '9999px',
                boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
                pointerEvents: 'none',
              }}
            >
              <Typography
                className="tempy-mono"
                sx={{ fontSize: 10, fontWeight: 700, color: '#FFFFFF', letterSpacing: '0.06em' }}
              >
                {content.chips?.badge || '3D BUILDING VIEW · ISOMETRIC'}
              </Typography>
            </Box>

          </Box>
        </Box>
      </Container>

      {/* Pure CSS Keyframe Animations & Reduced Motion Overrides */}
      <style>{`
        /* Hero image stays still: a simple fade-in, no slide or idle float. */
        .hero-visual-entrance {
          animation: heroVisualEntrance 0.8s ease-out forwards;
        }

        @keyframes heroVisualEntrance {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        /* Chips entrance: fade up from 16px */
        .hero-chip-entrance {
          opacity: 0;
          animation-name: heroChipEntrance;
          animation-duration: 0.8s;
          animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
          animation-fill-mode: forwards;
        }

        @keyframes heroChipEntrance {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .hero-chip-1 {
          animation: heroChipEntrance 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.8s forwards,
                     heroChipFloat1 6s ease-in-out 1.6s infinite;
        }

        .hero-chip-2 {
          animation: heroChipEntrance 0.8s cubic-bezier(0.16, 1, 0.3, 1) 1.0s forwards,
                     heroChipFloat2 6s ease-in-out 3.1s infinite;
        }

        @keyframes heroChipFloat1 {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-6px);
          }
        }

        @keyframes heroChipFloat2 {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(6px);
          }
        }

        /* Accessibility: Remove motion when reduced motion is preferred */
        @media (prefers-reduced-motion: reduce) {
          .hero-visual-entrance,
          .hero-visual-float,
          .hero-chip-entrance,
          .hero-chip-1,
          .hero-chip-2 {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>
    </Box>
  );
}
