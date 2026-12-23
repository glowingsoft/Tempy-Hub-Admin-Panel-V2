import { useMemo } from 'react';

import Alert from '@mui/material/Alert';
import { useTheme } from '@mui/material/styles';
import { iconButtonClasses } from '@mui/material/IconButton';

import { useBoolean } from 'src/hooks/use-boolean';

import { allLangs } from 'src/locales';
import { _contacts } from 'src/_mock';
import { varAlpha, stylesMode, pxToRem } from 'src/theme/styles';
import { DashboardThemeProvider } from 'src/theme/dashboard-theme-provider';

import { bulletColor, navSectionClasses } from 'src/components/nav-section';
import { useSettingsContext } from 'src/components/settings';

import { useSelector } from 'react-redux';

import { filterNavByModules } from 'src/auth/permissions';
import { PeepExportProvider } from 'src/sections/floor-plans/peep-export-dialog';
import { NotificationClickHandler } from 'src/layouts/components/notifications-drawer/notification-click-handler';

import { Main } from './main';
import { NavMobile } from './nav-mobile';
import { layoutClasses } from '../classes';
import { NavVertical } from './nav-vertical';
import { NavHorizontal } from './nav-horizontal';
import { _account } from '../config-nav-account';
import { HeaderBase } from '../core/header-base';
import { _workspaces } from '../config-nav-workspace';
import { LayoutSection } from '../core/layout-section';
import { navData as dashboardNavData } from '../config-nav-dashboard';
import { navDataAdmin as dashboardNavDataAdmin } from '../config-nav-admin-dashboard';
import { navDataSiteManager as dashboardNavDataSiteManager } from '../config-nav-site-manager';
import { navDataLineManager as dashboardNavDataLineManager } from '../config-nav-line-manager';
import { navDataOwner as dashboardNavDataOwner } from '../config-nav-owner-dashboard';
import { navDataStaff as dashboardNavDataStaff } from '../config-nav-staff-dashboard';
// ----------------------------------------------------------------------

// Sidebar typography (dashboard look, per design spec): 9px group headings, 12px items, 10px sub-items.
// Inactive icons use the muted nav icon colour (light mode only; falls back to the item colour).
const NAV_SLOT_PROPS = {
  subheader: {
    fontSize: pxToRem(9),
    fontWeight: 800,
    letterSpacing: '0.12em',
  },
  rootItem: {
    sx: {
      [`&:not(.${navSectionClasses.state.active}) .${navSectionClasses.item.icon}`]: {
        color: 'var(--dashboard-nav-icon-color, currentColor)',
      },
    },
    title: { fontSize: pxToRem(12), fontWeight: 600 },
  },
  subItem: {
    title: { fontSize: pxToRem(10), fontWeight: 600 },
  },
};

export function DashboardLayout({ sx, children, data }) {
  const theme = useTheme();

  const mobileNavOpen = useBoolean();

  const { user } = useSelector((state) => state.user);

  const settings = useSettingsContext();

  const navColorVars = useNavColorVars(theme, settings);

  const layoutQuery = 'lg';

  // const navData = data?.nav ?? dashboardNavDataAdmin;

  const navData = useMemo(() => {
    let nextNav;
    if (user?.permission === 1) {
      nextNav = dashboardNavData;
    } else if (user?.permission === 2) {
      nextNav = dashboardNavDataSiteManager;
    } else if (user?.permission === 3) {
      nextNav = dashboardNavDataLineManager;
    } else if (user?.permission === 4) {
      nextNav = dashboardNavDataOwner;
    } else if (user?.permission === 5) {
      nextNav = dashboardNavDataStaff;
    } else {
      nextNav = dashboardNavData;
    }

    return filterNavByModules(data?.nav ?? nextNav, user);
  }, [user, data?.nav]);

  const isNavMini = settings.navLayout === 'mini';

  const isNavHorizontal = settings.navLayout === 'horizontal';

  const isNavVertical = isNavMini || settings.navLayout === 'vertical';

  return (
    <DashboardThemeProvider>
      <NavMobile
        data={navData}
        open={mobileNavOpen.value}
        onClose={mobileNavOpen.onFalse}
        cssVars={navColorVars.section}
        slotProps={NAV_SLOT_PROPS}
      />

      <LayoutSection
        /** **************************************
         * Header
         *************************************** */
        headerSection={
          <HeaderBase
            layoutQuery={layoutQuery}
            disableElevation={isNavVertical}
            onOpenNav={mobileNavOpen.onTrue}
            data={{
              nav: navData,
              langs: allLangs,
              account: _account,
              contacts: _contacts,
              workspaces: _workspaces,
            }}
            slotsDisplay={{
              notifications: true,
              signIn: false,
              purchase: false,
              helpLink: false,
              searchbar: false,
            }}
            slots={{
              topArea: (
                <Alert severity="info" sx={{ display: 'none', borderRadius: 0 }}>
                  This is an info Alert.
                </Alert>
              ),
              bottomArea: isNavHorizontal ? (
                <NavHorizontal
                  data={navData}
                  layoutQuery={layoutQuery}
                  cssVars={navColorVars.section}
                />
              ) : null,
            }}
            slotProps={{
              toolbar: {
                sx: {
                  [`& [data-slot="logo"]`]: {
                    display: 'none',
                  },
                  [`& [data-area="right"]`]: {
                    gap: { xs: 0, sm: 0.75 },
                  },
                  // Dashboard look: header uses the page background, blurred over scrolled content.
                  backgroundColor: `var(--dashboard-header-bg, ${varAlpha(theme.vars.palette.background.defaultChannel, 0.8)})`,
                  backdropFilter: 'blur(10px)',
                  ...(isNavHorizontal && {
                    bgcolor: 'var(--layout-nav-bg)',
                    [`& .${iconButtonClasses.root}`]: {
                      color: 'var(--layout-nav-text-secondary-color)',
                    },
                    [theme.breakpoints.up(layoutQuery)]: {
                      height: 'var(--layout-nav-horizontal-height)',
                    },
                    [`& [data-slot="workspaces"]`]: {
                      color: 'var(--layout-nav-text-primary-color)',
                    },
                    [`& [data-slot="logo"]`]: {
                      display: 'none',
                      [theme.breakpoints.up(layoutQuery)]: {
                        display: 'inline-flex',
                      },
                    },
                    [`& [data-slot="divider"]`]: {
                      [theme.breakpoints.up(layoutQuery)]: {
                        display: 'flex',
                      },
                    },
                  }),
                },
              },
              container: {
                maxWidth: false,
                sx: {
                  ...(isNavVertical && { px: { [layoutQuery]: 5 } }),
                },
              },
            }}
          />
        }
        /** **************************************
         * Sidebar
         *************************************** */
        sidebarSection={
          isNavHorizontal ? null : (
            <NavVertical
              data={navData}
              isNavMini={isNavMini}
              layoutQuery={layoutQuery}
              cssVars={navColorVars.section}
              slotProps={NAV_SLOT_PROPS}
              onToggleNav={() =>
                settings.onUpdateField(
                  'navLayout',
                  settings.navLayout === 'vertical' ? 'mini' : 'vertical'
                )
              }
            />
          )
        }
        /** **************************************
         * Footer
         *************************************** */
        footerSection={null}
        /** **************************************
         * Style
         *************************************** */
        cssVars={{
          ...navColorVars.layout,
          '--layout-transition-easing': 'linear',
          '--layout-transition-duration': '120ms',
          '--layout-nav-mini-width': '88px',
          '--layout-nav-vertical-width': '246px',
          '--layout-header-desktop-height': '68px',
          '--layout-nav-horizontal-height': '64px',
          '--layout-dashboard-content-pt': theme.spacing(1),
          '--layout-dashboard-content-pb': theme.spacing(8),
          '--layout-dashboard-content-px': theme.spacing(5),
        }}
        sx={{
          [`& .${layoutClasses.hasSidebar}`]: {
            [theme.breakpoints.up(layoutQuery)]: {
              transition: theme.transitions.create(['padding-left'], {
                easing: 'var(--layout-transition-easing)',
                duration: 'var(--layout-transition-duration)',
              }),
              pl: isNavMini ? 'var(--layout-nav-mini-width)' : 'var(--layout-nav-vertical-width)',
            },
          },
          ...sx,
        }}
      >
        <Main isNavHorizontal={isNavHorizontal}>
          {/* Keeps a PEEP ZIP export tracked across pages; its ready dialog shows wherever the user is. */}
          <PeepExportProvider>
            {children}
            {/* Clicking a push notification opens its page (same pages as the bell). */}
            <NotificationClickHandler />
          </PeepExportProvider>
        </Main>
      </LayoutSection>
    </DashboardThemeProvider>
  );
}

export default DashboardLayout;

// ----------------------------------------------------------------------

function useNavColorVars(theme, settings) {
  const {
    vars: { palette },
  } = theme;

  return useMemo(() => {
    switch (settings.navColor) {
      case 'integrate':
        return {
          layout: {
            // Dashboard look keeps the sidebar white while the page background is tinted.
            '--layout-nav-bg': `var(--dashboard-nav-bg, ${palette.background.default})`,
            '--layout-nav-horizontal-bg': varAlpha(palette.background.defaultChannel, 0.8),
            '--layout-nav-border-color': varAlpha(palette.grey['500Channel'], 0.12),
            '--layout-nav-text-primary-color': palette.text.primary,
            '--layout-nav-text-secondary-color': palette.text.secondary,
            '--layout-nav-text-disabled-color': palette.text.disabled,
            [stylesMode.dark]: {
              '--layout-nav-border-color': varAlpha(palette.grey['500Channel'], 0.08),
              '--layout-nav-horizontal-bg': varAlpha(palette.background.defaultChannel, 0.96),
            },
          },
          // Dashboard look (light mode); falls back to the default nav colours in dark mode.
          section: {
            '--nav-item-radius': '9px',
            // Spec: links padded 10px 12px with an 18px icon and a 12px gap.
            '--nav-item-pt': '10px',
            '--nav-item-pb': '10px',
            '--nav-item-pl': '12px',
            '--nav-item-pr': '12px',
            '--nav-item-root-height': '36px',
            '--nav-icon-size': '18px',
            '--nav-icon-margin': '0 12px 0 0',
            '--nav-item-color': `var(--dashboard-nav-item-color, ${palette.text.secondary})`,
            '--nav-item-root-active-color': `var(--dashboard-nav-item-active-color, ${palette.primary.main})`,
            '--nav-item-root-active-bg': `var(--dashboard-nav-item-active-bg, ${varAlpha(palette.primary.mainChannel, 0.08)})`,
            '--nav-item-root-active-hover-bg': `var(--dashboard-nav-item-active-bg, ${varAlpha(palette.primary.mainChannel, 0.16)})`,
            '--nav-subheader-color': `var(--dashboard-nav-subheader-color, ${palette.text.disabled})`,
          },
        };
      case 'apparent':
        return {
          layout: {
            '--layout-nav-bg': palette.grey[900],
            '--layout-nav-horizontal-bg': varAlpha(palette.grey['900Channel'], 0.96),
            '--layout-nav-border-color': 'transparent',
            '--layout-nav-text-primary-color': palette.common.white,
            '--layout-nav-text-secondary-color': palette.grey[500],
            '--layout-nav-text-disabled-color': palette.grey[600],
            [stylesMode.dark]: {
              '--layout-nav-bg': palette.grey[800],
              '--layout-nav-horizontal-bg': varAlpha(palette.grey['800Channel'], 0.8),
            },
          },
          section: {
            // caption
            '--nav-item-caption-color': palette.grey[600],
            // subheader
            '--nav-subheader-color': palette.grey[600],
            '--nav-subheader-hover-color': palette.common.white,
            // item
            '--nav-item-color': palette.grey[500],
            '--nav-item-root-active-color': palette.primary.light,
            '--nav-item-root-open-color': palette.common.white,
            // bullet
            '--nav-bullet-light-color': bulletColor.dark,
            // sub
            ...(settings.navLayout === 'vertical' && {
              '--nav-item-sub-active-color': palette.common.white,
              '--nav-item-sub-open-color': palette.common.white,
            }),
          },
        };
      default:
        throw new Error(`Invalid color: ${settings.navColor}`);
    }
  }, [
    palette.background.default,
    palette.background.defaultChannel,
    palette.common.white,
    palette.grey,
    palette.primary.light,
    palette.text.disabled,
    palette.text.primary,
    palette.text.secondary,
    settings.navColor,
    settings.navLayout,
  ]);
}
