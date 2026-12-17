import React, { useLayoutEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Link from '@mui/material/Link';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { RouterLink } from 'src/routes/components';
import { paths } from 'src/routes/paths';
import { Iconify } from 'src/components/iconify';
import { stylesMode } from 'src/theme/styles';
import { LANDING_CONTENT } from '../config/landing-content';

/**
 * Adaptive Navbar in MUI:
 * Wordmark TEMPY HUB (left), mono menu links, white/indigo pill button "LOGIN" (right)
 * Inverts color automatically when over a light band
 */
export function LandingNavbar() {
  // The page opens on the light hero, so start in the light style.
  const [isLightSection, setIsLightSection] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Colour fades are switched off until after the first paint; otherwise the initial style
  // check animates the navbar from one style to the other and it visibly blinks on load.
  const [enableTransitions, setEnableTransitions] = useState(false);

  // Layout effect (not useEffect): the first check runs before the browser paints.
  useLayoutEffect(() => {
    const handleScroll = () => {
      const lightElements = document.querySelectorAll('.theme-paper, .theme-lav');
      let inLight = false;

      lightElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 80 && rect.bottom >= 80) {
          inLight = true;
        }
      });

      setIsLightSection(inLight);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Two frames: the first paint happens with the correct style and no fades, then fades are enabled.
    let raf2 = null;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setEnableTransitions(true));
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, []);

  const textColor = isLightSection ? '#1B1F2E' : '#FFFFFF';
  const navBg = isLightSection ? 'rgba(255, 255, 255, 0.88)' : 'rgba(7, 42, 82, 0.82)';
  const borderColor = isLightSection ? 'rgba(27, 31, 46, 0.08)' : 'rgba(255, 255, 255, 0.1)';

  // Login button colours. The theme's dark-mode rule for contained buttons
  // (white background, grey text/hover) is more specific than `sx`, so the same
  // colours are repeated under the dark-mode selector to keep the landing button
  // identical whether or not the dashboard was left in dark mode.
  const loginColors = {
    bgcolor: isLightSection ? 'var(--indigo)' : '#FFFFFF',
    color: isLightSection ? '#FFFFFF' : '#1B1F2E',
    boxShadow: isLightSection
      ? '0 4px 14px rgba(29, 114, 189, 0.35)'
      : '0 4px 14px rgba(0, 0, 0, 0.15)',
    '&:hover': {
      bgcolor: isLightSection ? '#0B3D70' : 'var(--indigo)',
      color: '#FFFFFF',
      boxShadow: isLightSection
        ? '0 6px 20px rgba(63, 67, 194, 0.4)'
        : '0 6px 20px rgba(29, 114, 189, 0.45)',
    },
  };
  const loginButtonColors = { ...loginColors, [stylesMode.dark]: loginColors };

  const handleNavLinkClick = (e, href) => {
    if (!href?.startsWith('#')) return;

    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();
    setMobileMenuOpen(false);

    const headerHeight = e.currentTarget.closest('header')?.offsetHeight || 72;

    if (window.__tempyLenis) {
      window.__tempyLenis.scrollTo(target, { offset: -headerHeight });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Box
      component="header"
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        width: '100%',
        bgcolor: navBg,
        borderBottom: `1px solid ${borderColor}`,
        backdropFilter: 'blur(16px)',
        transition: 'background-color 0.4s ease, border-color 0.4s ease',
        // No fades (navbar, wordmark, links, Login) until the first paint is done.
        ...(!enableTransitions && {
          '&, & *': { transition: 'none !important' },
        }),
      }}
    >
      <Container
        sx={{
          py: { xs: 1.25, sm: 1.5, md: 2 },
          px: { xs: 2, sm: 3 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Logo & Wordmark */}
        <Link
          href="#"
          underline="none"
          onClick={(e) => {
            e.preventDefault();
            if (window.scrollY > 10) {
              if (window.__tempyLenis) {
                window.__tempyLenis.scrollTo(0);
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            cursor: 'pointer',
          }}
        >
          {/* The logo file is the heart with "Tempy" underneath; show only the heart (crop) so the
              name isn't repeated next to the wordmark and stays crisp at navbar size. */}
          <Box
            sx={{
              width: { xs: 35, md: 41 },
              height: { xs: 32, md: 38 },
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src="/logo/new%20logo.png"
              alt="Tempy Hub Logo"
              sx={{
                height: { xs: 56, md: 66 },
                width: 'auto',
                maxWidth: 'none',
                ml: { xs: '-17px', md: '-20px' },
                display: 'block',
              }}
            />
          </Box>
          <Typography
            className="tempy-display"
            sx={{
              fontSize: { xs: 18, md: 22 },
              fontWeight: 800,
              color: isLightSection ? '#0D3F70' : '#FFFFFF',
              letterSpacing: '-0.03em',
              transition: 'color 0.4s ease',
            }}
          >
            TEMPY{' '}
            <Box
              component="span"
              sx={{ color: isLightSection ? '#5BAFEA' : '#74D4FF', transition: 'color 0.4s ease' }}
            >
              HUB
            </Box>
          </Typography>
        </Link>

        {/* Desktop Menu */}
        <Stack
          direction="row"
          spacing={{ md: 4.5, lg: 6 }}
          alignItems="center"
          sx={{
            display: { xs: 'none', md: 'flex' },
          }}
        >
          {LANDING_CONTENT.navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              underline="none"
              className="tempy-mono"
              onClick={(e) => handleNavLinkClick(e, link.href)}
              sx={{
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.06em',
                color: textColor,
                opacity: 0.8,
                transition: 'opacity 0.2s ease, color 0.4s ease',
                '&:hover': { opacity: 1, color: 'var(--indigo)' },
              }}
            >
              {link.label}
            </Link>
          ))}
        </Stack>

        {/* CTA Button */}
        <Stack direction="row" spacing={{ xs: 1, sm: 2 }} alignItems="center">
          <Button
            component={RouterLink}
            href={paths.auth.jwt.signIn}
            variant="contained"
            data-cursor="button"
            className="tempy-mono"
            sx={{
              display: { xs: 'none', md: 'inline-flex' },
              px: { xs: 1.5, sm: 3 },
              py: { xs: 0.75, sm: 1 },
              borderRadius: '9999px',
              fontSize: { xs: 10, sm: 11 },
              fontWeight: 700,
              letterSpacing: '0.04em',
              minWidth: { xs: 56, sm: 64 },
              transition: 'background-color 0.25s ease, color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease',
              ...loginButtonColors,
              '&:hover': {
                ...loginColors['&:hover'],
                transform: 'translateY(-1px)',
              },
            }}
          >
            LOGIN
          </Button>

          {/* Mobile hamburger */}
          <IconButton
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
            sx={{
              display: { xs: 'flex', md: 'none' },
              width: 44,
              height: 44,
              bgcolor: 'transparent',
              color: textColor,
              transition: 'color 0.4s ease',
              '&:hover': {
                bgcolor: 'transparent',
              },
            }}
          >
            <Iconify icon={mobileMenuOpen ? 'lucide:x' : 'lucide:menu'} width={24} />
          </IconButton>
        </Stack>
      </Container>

      <Container
        component="nav"
        id="landing-mobile-menu"
        sx={{
          display: { xs: mobileMenuOpen ? 'block' : 'none', md: 'none' },
          px: { xs: 2, sm: 3 },
          pb: 1,
          borderTop: `1px solid ${borderColor}`,
        }}
      >
        <Stack spacing={0.5} sx={{ pt: 1 }}>
          {LANDING_CONTENT.navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              underline="none"
              className="tempy-mono"
              onClick={(e) => handleNavLinkClick(e, link.href)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                minHeight: 44,
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.06em',
                color: textColor,
                '&:hover': { color: 'var(--indigo)' },
                '&:focus-visible': {
                  outline: `2px solid ${isLightSection ? '#1D72BD' : '#74D4FF'}`,
                  outlineOffset: 2,
                },
              }}
            >
              {link.label}
            </Link>
          ))}
          <Button
            component={RouterLink}
            href={paths.auth.jwt.signIn}
            variant="contained"
            className="tempy-mono"
            onClick={() => setMobileMenuOpen(false)}
            fullWidth
            sx={{
              mt: 1,
              minHeight: 44,
              borderRadius: '9999px',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
              transition: 'background-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease',
              ...loginButtonColors,
            }}
          >
            LOGIN
          </Button>
        </Stack>
      </Container>
    </Box>
  );
}
