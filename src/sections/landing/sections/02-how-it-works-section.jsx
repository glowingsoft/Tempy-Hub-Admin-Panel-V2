import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Iconify } from 'src/components/iconify';
import { SectionHeading } from '../components/section-heading';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

export function HowItWorksSection() {
  const content = LANDING_PAGE_DATA.howItWorks;

  return (
    <Box component="section" id="how-it-works" className="tempy-section theme-lav" sx={{ py: { xs: 7, md: 10 } }}>
      <Container>
        <SectionHeading center kicker={content.kicker} title={content.title} intro={content.intro} />

        <Box
          component="ol"
          sx={{
            m: 0,
            p: 0,
            mt: { xs: 4, md: 6 },
            display: 'grid',
            listStyle: 'none',
            gap: { xs: 2, lg: 3 },
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' },
          }}
        >
          {content.steps.map((step, idx) => (
            <Box
              component="li"
              key={step.title}
              sx={{
                // Icon beside the text on phones and tablets, above it from 900px.
                display: 'flex',
                flexDirection: { xs: 'row', md: 'column' },
                gap: { xs: 2.5, md: 2.5 },
                p: { xs: 2.5, sm: 3, lg: 3.75 },
                bgcolor: '#FFFFFF',
                borderRadius: '20px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 12px 36px rgba(7, 42, 82, 0.1)',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  flexShrink: 0,
                  width: { xs: 48, md: 56 },
                  height: { xs: 48, md: 56 },
                  display: 'grid',
                  placeItems: 'center',
                  color: '#1D72BD',
                  bgcolor: '#EFF8FD',
                  borderRadius: '16px',
                }}
              >
                <Iconify icon={step.icon} width={28} />
                <Box
                  component="span"
                  sx={{
                    position: 'absolute',
                    top: -8,
                    right: -8,
                    width: 24,
                    height: 24,
                    display: 'grid',
                    placeItems: 'center',
                    color: '#FFFFFF',
                    bgcolor: '#1D72BD',
                    borderRadius: '50%',
                    fontFamily: 'var(--font-display)',
                    fontSize: 14,
                    fontWeight: 800,
                    lineHeight: 1,
                  }}
                >
                  {idx + 1}
                </Box>
              </Box>

              <Box sx={{ minWidth: 0 }}>
                <Typography
                  component="h3"
                  className="tempy-display"
                  sx={{
                    color: '#0B3D70',
                    fontWeight: 700,
                    fontSize: { xs: 18, sm: 20, lg: 22 },
                    '&.tempy-display': { lineHeight: 1.2 },
                  }}
                >
                  {step.title}
                </Typography>
                <Typography className="tempy-body" sx={{ mt: 1, color: '#5B6075', fontSize: { xs: 15, lg: 16 } }}>
                  {step.desc}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
