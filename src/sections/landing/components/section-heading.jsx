import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

/** Kicker, headline and optional intro, in the same type style as the hero. `dark` is for navy backgrounds. */
export function SectionHeading({ kicker, title, intro, center = false, dark = false }) {
  return (
    <Box sx={{ maxWidth: 820, mx: center ? 'auto' : 0, textAlign: center ? 'center' : 'left' }}>
      <Typography
        className="tempy-mono"
        sx={{ mb: 1.25, fontSize: 12, fontWeight: 700, color: dark ? '#74D4FF' : '#1D72BD' }}
      >
        {kicker}
      </Typography>
      <Typography
        component="h2"
        className="tempy-display"
        sx={{
          m: 0,
          color: dark ? '#FFFFFF' : '#0B3D70',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          textWrap: 'balance',
          // Doubled selector: the shared .tempy-display line height wins otherwise.
          '&.tempy-display': { lineHeight: 1.14 },
          fontSize: { xs: 'clamp(26px, 8vw, 34px)', sm: '38px', md: 'clamp(38px, 3.3vw, 52px)' },
        }}
      >
        {title}
      </Typography>
      {intro && (
        <Typography className="tempy-body" sx={{ mt: 1.75, textWrap: 'pretty', color: '#5B6075', fontSize: { xs: 15, sm: 16, md: 18 } }}>
          {intro}
        </Typography>
      )}
    </Box>
  );
}
