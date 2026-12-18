import React, { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { LANDING_PAGE_DATA } from '../data/landing-page-data';

// The current module is the one crossing this line, just under the navbar and this bar.
const ACTIVE_LINE = 220;

/** Row of module links that stays under the navbar while the module sections are on screen. */
export function ModuleChips() {
  const { items } = LANDING_PAGE_DATA.modules;
  const listRef = useRef(null);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const update = () => {
      const current = items.find(({ id }) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top <= ACTIVE_LINE && rect.bottom > ACTIVE_LINE;
      });
      setActiveId(current?.id ?? null);
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
    return () => window.removeEventListener('scroll', update);
  }, [items]);

  // On phones and tablets the row scrolls sideways: keep the current module in view.
  useEffect(() => {
    const list = listRef.current;
    const chip = activeId && list?.querySelector(`[href="#${activeId}"]`);
    if (!chip || list.scrollWidth <= list.clientWidth) return;
    const offset = chip.getBoundingClientRect().left - list.getBoundingClientRect().left;
    list.scrollTo({ left: list.scrollLeft + offset - 24, behavior: 'smooth' });
  }, [activeId]);

  return (
    <Box
      component="nav"
      aria-label="Jump to a module"
      sx={{
        position: 'sticky',
        // Navbar heights, including its 1px border.
        top: { xs: 65, sm: 69, md: 71 },
        zIndex: 40,
        bgcolor: '#EFF8FD',
        borderBottom: '1px solid #E2E8F0',
        boxShadow: '0 6px 18px rgba(7, 42, 82, 0.06)',
      }}
    >
      <Container disableGutters>
        <Box
          component="ul"
          ref={listRef}
          sx={{
            m: 0,
            px: { xs: 2, sm: 3 },
            py: 1.25,
            gap: 1,
            display: 'flex',
            listStyle: 'none',
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            // Auto margins centre the row when it fits and still let it scroll from the start.
            '& > li': { flexShrink: 0 },
            '& > li:first-of-type': { ml: 'auto' },
            '& > li:last-of-type': { mr: 'auto' },
          }}
        >
          {items.map((item) => {
            const active = item.id === activeId;

            return (
              <li key={item.id}>
                <Box
                  component="a"
                  href={`#${item.id}`}
                  aria-current={active ? 'true' : undefined}
                  className="tempy-body"
                  sx={{
                    px: { xs: 2, lg: 2.25 },
                    minHeight: 40,
                    display: 'flex',
                    alignItems: 'center',
                    whiteSpace: 'nowrap',
                    textDecoration: 'none',
                    fontSize: { xs: 13, lg: 14 },
                    fontWeight: 600,
                    borderRadius: '9999px',
                    border: '1px solid',
                    color: active ? '#FFFFFF' : '#0B3D70',
                    bgcolor: active ? '#1D72BD' : '#FFFFFF',
                    borderColor: active ? '#1D72BD' : '#E2E8F0',
                    transition: 'background-color 0.2s, color 0.2s, border-color 0.2s',
                    '&:hover': { borderColor: '#1D72BD', color: active ? '#FFFFFF' : '#1D72BD' },
                    '&:focus-visible': { outline: '3px solid #74D4FF', outlineOffset: '-1px' },
                  }}
                >
                  {item.chip}
                </Box>
              </li>
            );
          })}
        </Box>
      </Container>
    </Box>
  );
}
