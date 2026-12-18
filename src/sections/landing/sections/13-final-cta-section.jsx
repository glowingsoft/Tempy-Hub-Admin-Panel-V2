import React from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Iconify } from 'src/components/iconify';
import { LANDING_IMAGES } from '../assets';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

export function FinalCtaSection({ selected }) {
  const content = LANDING_PAGE_DATA.interest;

  // The email lists the modules ticked in the pricing estimate.
  const modules = LANDING_PAGE_DATA.pricing.options.filter(({ id }) => selected.includes(id)).map(({ label }) => label);
  const body = `I am interested in:\r\n${modules.map((label) => `- ${label}`).join('\r\n')}`;
  const mailto = `mailto:${content.email}?subject=${encodeURIComponent(content.subject)}&body=${encodeURIComponent(body)}`;

  return (
    <Box component="section" id="interest" className="tempy-section theme-paper" sx={{ pt: { xs: 3, md: 4 }, pb: { xs: 7, md: 10 } }}>
      <Container>
        <Box
          sx={{
            px: { xs: 2.5, sm: 4 },
            py: { xs: 7, md: 10.5 },
            color: '#FFFFFF',
            bgcolor: '#072A52',
            textAlign: 'center',
            borderRadius: { xs: '20px', md: '30px' },
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundImage: `linear-gradient(rgba(7, 42, 82, 0.84), rgba(7, 42, 82, 0.9)), url(${LANDING_IMAGES[content.imageKey]})`,
          }}
        >
          <Typography
            component="h2"
            className="tempy-display"
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.03em',
              textWrap: 'balance',
              '&.tempy-display': { lineHeight: 1.14 },
              fontSize: { xs: 'clamp(26px, 8vw, 34px)', sm: '38px', md: 'clamp(38px, 3.3vw, 52px)' },
            }}
          >
            {content.title}
          </Typography>
          <Typography
            className="tempy-body"
            sx={{ mt: 1.75, mb: 3.5, mx: 'auto', maxWidth: 560, color: '#D4E7F8', fontSize: { xs: 15, sm: 16, md: 18 } }}
          >
            {content.text}
          </Typography>
          <a href={mailto} className="tempy-btn-primary">
            <Iconify icon="solar:letter-bold" width={18} />
            {content.button}
          </a>
        </Box>
      </Container>
    </Box>
  );
}
