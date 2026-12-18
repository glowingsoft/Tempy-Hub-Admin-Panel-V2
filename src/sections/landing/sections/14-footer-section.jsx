import React from 'react';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

const linkStyles = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 44,
  fontFamily: 'var(--font-body)',
  fontSize: 15,
  color: '#DCEFFF',
  '&:hover': { color: '#FFFFFF' },
  '&:focus-visible': { outline: '2px solid #74D4FF', outlineOffset: 2, borderRadius: '4px' },
};

export function FooterSection() {
  const content = LANDING_PAGE_DATA.footer;

  return (
    <Box component="footer" className="tempy-section theme-night" sx={{ pt: { xs: 5, md: 7 }, pb: { xs: 4, md: 5 } }}>
      <Container
        sx={{ gap: 3, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <div>
          <Box sx={{ mb: 1.5, px: 2, py: 1.25, display: 'inline-block', bgcolor: '#FFFFFF', borderRadius: '14px' }}>
            <Box
              component="img"
              src="/logo/tempy-logo-horizontal.png"
              alt="Tempy"
              width={989}
              height={362}
              sx={{ width: 'auto', height: 40, display: 'block' }}
            />
          </Box>
          <Typography className="tempy-body" sx={{ color: '#A9C7E4', fontSize: 15 }}>
            {content.tagline}
          </Typography>
        </div>

        <Box component="nav" aria-label="Footer" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3 }}>
          {content.links.map((link) => (
            <Link key={link.label} href={link.href} underline="hover" sx={linkStyles}>
              {link.label}
            </Link>
          ))}
          <Link component={RouterLink} href={paths.auth.jwt.signIn} underline="hover" sx={linkStyles}>
            Log in
          </Link>
        </Box>
      </Container>
    </Box>
  );
}
