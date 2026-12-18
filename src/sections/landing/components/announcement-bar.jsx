import React from 'react';
import Box from '@mui/material/Box';

// Copies in one half of the track: enough to fill a very wide screen, so no gap shows.
const COPIES = [0, 1, 2, 3];

const reducedMotion = '@media (prefers-reduced-motion: reduce)';

/**
 * Announcement that moves from right to left without a break. It pauses on hover, and stands still
 * for visitors whose device is set to reduce motion.
 */
export function AnnouncementBar({ label, text }) {
  const message = (
    <>
      <Box
        component="strong"
        sx={{ mr: 1, color: '#74D4FF', fontSize: '0.9em', letterSpacing: '0.08em', textTransform: 'uppercase' }}
      >
        {label}
      </Box>
      {text}
    </>
  );

  return (
    <Box
      role="note"
      sx={{
        position: 'relative',
        minHeight: 40,
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        bgcolor: '#072A52',
        color: '#DCEFFF',
        fontFamily: 'var(--font-body)',
        fontSize: { xs: 13, md: 14 },
        lineHeight: 1.45,
      }}
    >
      {/* Read once by screen readers; also the version shown when motion is reduced */}
      <Box
        sx={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clipPath: 'inset(50%)',
          [reducedMotion]: {
            position: 'static',
            width: '100%',
            height: 'auto',
            px: 2,
            py: 0.75,
            clipPath: 'none',
            textAlign: 'center',
          },
        }}
      >
        {message}
      </Box>

      {/* Two identical halves: the track moves by exactly one half, then starts again unnoticed */}
      <Box
        aria-hidden="true"
        className="tempy-marquee-track"
        sx={{ '&.tempy-marquee-track': { animationDuration: '60s', [reducedMotion]: { display: 'none' } } }}
      >
        {['first', 'second'].map((half) => (
          <Box key={half} sx={{ flexShrink: 0, display: 'flex' }}>
            {COPIES.map((copy) => (
              <Box component="span" key={copy} sx={{ pr: { xs: 8, md: 14 }, whiteSpace: 'nowrap' }}>
                {message}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}
