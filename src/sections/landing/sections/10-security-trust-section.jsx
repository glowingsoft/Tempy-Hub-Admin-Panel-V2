import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Iconify } from 'src/components/iconify';
import { LANDING_CONTENT } from '../config/landing-content';

/**
 * 10. GOVERNANCE & TRUST in MUI
 */
export function SecurityTrustSection() {
  const securityItems = LANDING_CONTENT.security;
  const sectors = LANDING_CONTENT.sectorsMarquee;

  return (
    <Box
      component="section"
      id="governance"
      className="tempy-section theme-lav"
      sx={{
        py: { xs: 6, md: 8.5 },
        bgcolor: '#EFF8FD',
      }}
    >
      <Container>
        {/* Header */}
        <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
          <Typography className="tempy-mono" sx={{ fontSize: 10.5, color: 'var(--indigo)', letterSpacing: '0.12em' }}>
            ENTERPRISE GOVERNANCE & SOVEREIGNTY
          </Typography>
          <Typography
            className="tempy-display"
            sx={{
              fontSize: { xs: '26px', sm: '36px', md: '44px' },
              fontWeight: 800,
              color: '#1B1F2E',
              mt: 1.25,
            }}
          >
            TRUSTED COMPLIANCE AT SCALE.
          </Typography>
          <Typography className="tempy-body" sx={{ fontSize: 17, color: '#5B6075', maxWidth: 640, mx: 'auto', mt: 1.75 }}>
            Designed to support CQC inspections, local authority commissioning and UK GDPR obligations.
          </Typography>
        </Box>

        {/* 4 Security Cards */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 3,
            mb: { xs: 6, md: 10 },
          }}
        >
          {securityItems.map((item, idx) => (
            <Box
              key={idx}
              sx={{
                bgcolor: '#FFFFFF',
                borderRadius: 2,
                p: { xs: 3, md: 4 },
                border: '1px solid #E2E8F0',
                boxShadow: '0 4px 16px rgba(29, 114, 189, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 1.5,
                    bgcolor: 'rgba(29, 114, 189, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--indigo)',
                    mb: 2.5,
                  }}
                >
                  <Iconify icon={item.icon} width={24} />
                </Box>
                <Typography
                  component="h3"
                  className="tempy-display"
                  sx={{
                    fontSize: 17,
                    fontWeight: 700,
                    color: '#1B1F2E',
                    mb: 1.5,
                  }}
                >
                  {item.title}
                </Typography>
                <Typography className="tempy-body" sx={{ fontSize: 14, color: '#5B6075', lineHeight: 1.6 }}>
                  {item.desc}
                </Typography>
              </Box>

              <Typography className="tempy-mono" sx={{ mt: 3, fontSize: 10, color: 'var(--indigo)', fontWeight: 600 }}>
                FEATURE
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>

      {/* Marquee Strip */}
      <Box
        sx={{
          width: '100%',
          overflow: 'hidden',
          borderTop: '1px solid rgba(29, 114, 189, 0.15)',
          pt: 3.5,
        }}
      >
        <Box className="tempy-marquee-track">
          {/* Two copies, each at least one screen wide: the track scrolls by half its width, so a
              narrower copy would leave a gap on wide screens. */}
          {[0, 1].map((copy) => (
            <Box
              key={copy}
              aria-hidden={copy === 1}
              sx={{ display: 'flex', flexShrink: 0, minWidth: '100vw', justifyContent: 'space-around' }}
            >
              {sectors.map((sec) => (
                <Box
                  key={sec}
                  className="tempy-mono"
                  sx={{
                    fontSize: 13,
                    color: '#5B6075',
                    px: 4,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Typography component="span" className="tempy-mono" sx={{ fontSize: 13, color: 'inherit' }}>
                    {sec}
                  </Typography>
                  <Box component="span" sx={{ color: 'var(--indigo)' }}>·</Box>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
