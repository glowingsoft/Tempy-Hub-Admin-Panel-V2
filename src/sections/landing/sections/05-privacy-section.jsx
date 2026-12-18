import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Iconify } from 'src/components/iconify';
import { LANDING_IMAGES } from '../assets';
import { SectionHeading } from '../components/section-heading';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

export function PrivacySection() {
  const content = LANDING_PAGE_DATA.privacy;

  return (
    <Box component="section" id="privacy" className="tempy-section theme-night" sx={{ py: { xs: 7, md: 10 } }}>
      <Container
        sx={{
          display: 'grid',
          alignItems: 'center',
          gap: { xs: 4, md: 5, lg: 7 },
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 0.9fr) minmax(0, 1.1fr)' },
        }}
      >
        <div>
          <SectionHeading dark kicker={content.kicker} title={content.title} />

          <Box component="ul" sx={{ m: 0, mt: 3.25, p: 0, gap: 2, display: 'grid', listStyle: 'none' }}>
            {content.items.map((item) => (
              <Box
                component="li"
                key={item.title}
                sx={{
                  px: { xs: 2.25, sm: 3 },
                  py: 2.5,
                  gap: 2,
                  display: 'flex',
                  borderRadius: '16px',
                  bgcolor: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                }}
              >
                <Iconify icon={item.icon} width={28} sx={{ flexShrink: 0, color: '#74D4FF' }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    component="h3"
                    className="tempy-display"
                    sx={{
                      color: '#74D4FF',
                      fontSize: { xs: 18, lg: 20 },
                      fontWeight: 700,
                      '&.tempy-display': { lineHeight: 1.3 },
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography className="tempy-body" sx={{ mt: 0.5, color: '#CFE4F7', fontSize: { xs: 15, lg: 16 } }}>
                    {item.desc}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </div>

        <Box
          component="img"
          src={LANDING_IMAGES[content.image.key]}
          alt={content.image.alt}
          loading="lazy"
          sx={{
            width: '100%',
            display: 'block',
            objectFit: 'cover',
            aspectRatio: { xs: '16 / 9', md: '1 / 1', lg: '1200 / 670' },
            borderRadius: '20px',
            bgcolor: '#0B3D70',
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.4)',
          }}
        />
      </Container>
    </Box>
  );
}
