import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useSelector } from 'react-redux';

import { varAlpha, hideScrollY } from 'src/theme/styles';

import { Logo } from 'src/components/logo';
import { Scrollbar } from 'src/components/scrollbar';
import { NavSectionMini, NavSectionVertical } from 'src/components/nav-section';
import { getDashboardPath } from 'src/auth/utils/get-dashboard-path';

import { NavUpgrade } from '../components/nav-upgrade';
import { NavToggleButton } from '../components/nav-toggle-button';
import { Searchbar } from '../components/searchbar';

// ----------------------------------------------------------------------

const AUTH_LOGO = { width: 64, height: 52 };

export function NavVertical({ sx, data, slots, isNavMini, layoutQuery, onToggleNav, ...other }) {
  const theme = useTheme();
  const user = useSelector((state) => state.user?.user);
  const logoHref = getDashboardPath(user);

  const renderNavVertical = (
    <>
      {slots?.topArea ?? (
        <Box sx={{ pl: 3.5, pt: 2.5, pb: 2.5 }}>
          <Logo href={logoHref} width={AUTH_LOGO.width} height={AUTH_LOGO.height} />
        </Box>
      )}

      <Box sx={{ px: 2, pb: 1.5 }}>
        <Searchbar
          data={data}
          showLabel
          sx={{
            width: 1,
            height: 40,
            px: 1.25,
            borderRadius: 1,
            cursor: 'pointer',
            justifyContent: 'space-between',
            border: `1px solid ${theme.vars.palette.divider}`,
            bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.04),
            '&:hover': {
              bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
            },
          }}
        />
      </Box>

      <Scrollbar fillContent>
        <NavSectionVertical data={data} sx={{ px: 2, flex: '1 1 auto' }} {...other} />

        {/* {slots?.bottomArea ?? <NavUpgrade />} */}
      </Scrollbar>
    </>
  );

  const renderNavMini = (
    <>
      {slots?.topArea ?? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2.5 }}>
          <Logo href={logoHref} width={AUTH_LOGO.width} height={AUTH_LOGO.height} />
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'center', pb: 1.5 }}>
        <Searchbar
          data={data}
          showShortcut={false}
          showLabel={false}
          sx={{
            width: 44,
            height: 44,
            p: 0,
            justifyContent: 'center',
            borderRadius: 1,
            cursor: 'pointer',
            border: `1px solid ${theme.vars.palette.divider}`,
            bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.04),
            '&:hover': {
              bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
            },
          }}
        />
      </Box>

      <NavSectionMini
        data={data}
        sx={{ pb: 2, px: 0.5, ...hideScrollY, flex: '1 1 auto', overflowY: 'auto' }}
        {...other}
      />

      {slots?.bottomArea}
    </>
  );

  return (
    <Box
      sx={{
        top: 0,
        left: 0,
        height: 1,
        display: 'none',
        // border:"2px solid red",
        position: 'fixed',
        flexDirection: 'column',
        bgcolor: 'var(--layout-nav-bg)',
        zIndex: 'var(--layout-nav-zIndex)',
        width: isNavMini ? 'var(--layout-nav-mini-width)' : 'var(--layout-nav-vertical-width)',
        borderRight: `1px solid var(--layout-nav-border-color, ${varAlpha(theme.vars.palette.grey['500Channel'], 0.12)})`,
        transition: theme.transitions.create(['width'], {
          easing: 'var(--layout-transition-easing)',
          duration: 'var(--layout-transition-duration)',
        }),
        [theme.breakpoints.up(layoutQuery)]: {
          display: 'flex',
        },
        ...sx,
      }}
    >
      <NavToggleButton
        isNavMini={isNavMini}
        onClick={onToggleNav}
        sx={{
          display: 'none',
          [theme.breakpoints.up(layoutQuery)]: {
            display: 'inline-flex',
          },
        }}
      />
      {isNavMini ? renderNavMini : renderNavVertical}
    </Box>
  );
}
