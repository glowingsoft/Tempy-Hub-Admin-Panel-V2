// Beta bar (40px) + navbar (70px + 1px border) from 900px; the hero uses it to fill exactly one screen.
export const LANDING_HEADER_HEIGHT = 111;

// Brand Tokens & Configuration for Tempy Hub Marketing Website
export const TOKENS = {
  colors: {
    // Colours match www.tempy.co.uk (token names kept so imports don't change).
    indigo: '#1D72BD',
    indigo2: '#74D4FF',
    indigoGlow: 'rgba(29, 114, 189, 0.35)',
    lav: '#EFF8FD',
    paper: '#FFFFFF',
    ink: '#1B1F2E',
    night: '#072A52',
    mut: '#5B6075',
    line: '#E2E8F0',
    lineDark: 'rgba(255, 255, 255, 0.1)',
    // Safety semantic UI colors
    red: '#FF4842',
    amber: '#FFAB00',
    green: '#22C55E',
    // Fills & translucent
    ghostIndigo: 'rgba(29, 114, 189, 0.08)',
    ghostWhite: 'rgba(255, 255, 255, 0.08)',
  },
  fonts: {
    // Fonts match www.tempy.co.uk
    display: '"Barlow", -apple-system, BlinkMacSystemFont, sans-serif',
    body: '"Public Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    mono: '"Public Sans", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  radii: {
    card: '14px',
    pill: '9999px',
    btn: '9999px',
    badge: '6px',
  },
  shadows: {
    card: '0 8px 24px rgba(0, 0, 0, 0.08)',
    cardDark: '0 12px 32px rgba(0, 0, 0, 0.4)',
    glow: '0 0 30px rgba(29, 114, 189, 0.4)',
  },
  motion: {
    easeExpo: 'expo.out',
    easePower2: 'power2.out',
    easePower3: 'power3.out',
  },
};
