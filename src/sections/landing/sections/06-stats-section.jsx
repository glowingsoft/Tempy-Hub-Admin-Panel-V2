import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { LANDING_CONTENT } from '../config/landing-content';

/**
 * 6. WHAT THE PLATFORM DOES in MUI (feature statements, no counters)
 */
export function StatsSection() {
  const stats = LANDING_CONTENT.stats;

  return (
    <Box
      component="section"
      id="stats"
      className="tempy-section theme-paper"
      sx={{
        py: { xs: 6, md: 8.5 },
        position: 'relative',
        bgcolor: '#FFFFFF',
        borderTop: '1px solid #E2E8F0',
        borderBottom: '1px solid #E2E8F0',
      }}
    >
      <Container>
        <Box sx={{ textAlign: 'center', mb: { xs: 4, md: 6 } }}>
          <Typography className="tempy-mono" sx={{ fontSize: 10.5, color: 'var(--indigo)', letterSpacing: '0.12em' }}>
            SIGN-IN, STAFFING AND COMPLIANCE IN ONE PLATFORM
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
            WHAT THE PLATFORM DOES
          </Typography>
        </Box>

        {/* Feature Statements Grid */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 3.5,
          }}
        >
          {stats.map((stat, idx) => (
            <Box
              key={idx}
              sx={{
                minWidth: 0,
                p: { xs: 3, md: 4 },
                borderRadius: 2,
                bgcolor: 'rgba(241, 241, 252, 0.45)',
                border: '1px solid #E2E8F0',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
              }}
            >
              <Typography
                component="h3"
                className="tempy-display"
                sx={{
                  fontSize: { xs: 18, md: 20 },
                  fontWeight: 700,
                  color: 'var(--indigo)',
                  letterSpacing: '-0.01em',
                  lineHeight: 1.3,
                }}
              >
                {stat.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
