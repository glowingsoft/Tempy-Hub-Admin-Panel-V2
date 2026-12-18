import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import '../styles/landing.css';
import { loadAllLandingLibraries } from '../hooks/use-script-loader';
import { useLenisScroll } from '../hooks/use-lenis-scroll';
import { useSectionLinks } from '../hooks/use-section-links';

import { LandingNavbar } from '../components/landing-navbar';
import { ModuleChips } from '../components/module-chips';

// Sections
import { SplashScreen } from 'src/components/loading-screen';
import { HeroSection } from '../sections/01-hero-section';
import { HowItWorksSection } from '../sections/02-how-it-works-section';
import { ModulesSection } from '../sections/03-modules-section';
import { PricingSection } from '../sections/04-pricing-section';
import { PrivacySection } from '../sections/05-privacy-section';
import { FaqSection } from '../sections/12-faq-section';
import { FinalCtaSection } from '../sections/13-final-cta-section';
import { FooterSection } from '../sections/14-footer-section';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

export function LandingView() {
  const [loading, setLoading] = useState(true);
  // Shared by the pricing estimate and the "Register interest" email.
  const [selectedModules, setSelectedModules] = useState(LANDING_PAGE_DATA.pricing.defaultModules);

  // Initialize smooth scroll & libraries once loaded
  useLenisScroll(!loading);
  useSectionLinks(!loading);

  useEffect(() => {
    let isMounted = true;
    let timer = null;

    loadAllLandingLibraries().then(() => {
      timer = setTimeout(() => {
        if (isMounted) {
          setLoading(false);
        }
      }, 500);
    });

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (loading) {
    return <SplashScreen />;
  }

  return (
    <Box
      className="tempy-landing-root"
      sx={{
        width: '100%',
        minHeight: '100vh',
        position: 'relative',
      }}
    >
      {/* Adaptive Inverting Navbar */}
      <LandingNavbar />

      {/* Main Content Sections */}
      <Box component="main">
        {/* 01. Hero Section */}
        <HeroSection />

        {/* 02-03. The module bar sticks to the top only while this wrapper is on screen */}
        <Box sx={{ position: 'relative' }}>
          <ModuleChips />
          <HowItWorksSection />
          <ModulesSection />
        </Box>

        <PricingSection selected={selectedModules} onChange={setSelectedModules} />
        <PrivacySection />
        <FaqSection />
        <FinalCtaSection selected={selectedModules} />
      </Box>

      <FooterSection />
    </Box>
  );
}
