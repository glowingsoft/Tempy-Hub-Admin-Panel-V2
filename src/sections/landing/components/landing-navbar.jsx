import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import IconButton from '@mui/material/IconButton';
import { RouterLink } from 'src/routes/components';
import { paths } from 'src/routes/paths';
import { Iconify } from 'src/components/iconify';
import { AnnouncementBar } from './announcement-bar';
import { LANDING_CONTENT } from '../config/landing-content';

const linkStyles = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 44,
  fontFamily: 'var(--font-body)',
  fontSize: 15,
  fontWeight: 600,
  color: '#1B1F2E',
  transition: 'color 0.2s ease',
  '&:hover': { color: '#1D72BD' },
  '&:focus-visible': { outline: '2px solid #1D72BD', outlineOffset: 4, borderRadius: '4px' },
};

const ctaStyles = { padding: '11px 22px', fontSize: 14, fontWeight: 700, whiteSpace: 'nowrap' };

/**
 * Landing header: the beta announcement bar scrolls away, the white navbar stays at the top.
 */
export function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { betaBar, navLinks, navCta } = LANDING_CONTENT.global;

  const scrollToTop = (e) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (window.__tempyLenis) {
      window.__tempyLenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const closeMenu = () => setMobileMenuOpen(false);

  const renderLinks = (sx) => (
    <>
      {navLinks.map((link) => (
        <Link
          key={link.label}
          href={link.href}
          underline="none"
          onClick={closeMenu}
          sx={{ ...linkStyles, ...sx }}
        >
          {link.label}
        </Link>
      ))}
      <Link component={RouterLink} href={paths.auth.jwt.signIn} underline="none" sx={{ ...linkStyles, ...sx }}>
        Log in
      </Link>
      <a
        href={navCta.href}
        className="tempy-btn-primary"
        style={ctaStyles}
        onClick={closeMenu}
      >
        {navCta.label}
      </a>
    </>
  );

  return (
    <>
      <AnnouncementBar label={betaBar.label} text={betaBar.text} />

      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          width: '100%',
          bgcolor: '#FFFFFF',
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <Container
          sx={{
            height: { xs: 64, sm: 68, md: 70 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo + "HUB" */}
          <Link
            href="/"
            underline="none"
            aria-label="Tempy Hub home"
            onClick={scrollToTop}
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexShrink: 0, minHeight: 44 }}
          >
            <Box
              component="img"
              src="/logo/tempy-logo-horizontal.png"
              alt="Tempy"
              width={989}
              height={362}
              sx={{ height: { xs: 38, md: 44 }, width: 'auto', display: 'block' }}
            />
            <Box
              component="span"
              sx={{
                pl: 1.5,
                py: 0.25,
                borderLeft: '2px solid #E2E8F0',
                color: '#0B3D70',
                fontFamily: 'var(--font-display)',
                fontSize: { xs: 18, md: 21 },
                // Heaviest Barlow weight, to match the "Tempy" lettering in the logo.
                fontWeight: 800,
                lineHeight: 1.2,
                letterSpacing: '0.06em',
              }}
            >
              HUB
            </Box>
          </Link>

          {/* Desktop menu */}
          <Stack
            component="nav"
            aria-label="Main"
            direction="row"
            alignItems="center"
            sx={{ display: { xs: 'none', md: 'flex' }, gap: { md: 2.75, lg: 3.5 } }}
          >
            {renderLinks()}
          </Stack>

          {/* Mobile menu button */}
          <IconButton
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
            sx={{
              display: { xs: 'flex', md: 'none' },
              width: 44,
              height: 44,
              mr: -1.25,
              color: '#0B3D70',
            }}
          >
            <Iconify icon={mobileMenuOpen ? 'lucide:x' : 'lucide:menu'} width={24} />
          </IconButton>
        </Container>

        {/* Mobile menu: drops over the page instead of pushing it down */}
        <Box
          component="nav"
          id="landing-mobile-menu"
          aria-label="Mobile"
          sx={{
            display: { xs: mobileMenuOpen ? 'block' : 'none', md: 'none' },
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            bgcolor: '#FFFFFF',
            borderBottom: '1px solid #E2E8F0',
            boxShadow: '0 18px 36px rgba(7, 42, 82, 0.16)',
          }}
        >
          <Container sx={{ py: 1.5, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {renderLinks({ display: 'flex' })}
          </Container>
        </Box>
      </Box>
    </>
  );
}
