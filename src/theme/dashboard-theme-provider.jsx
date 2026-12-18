import { useEffect } from 'react';

import GlobalStyles from '@mui/material/GlobalStyles';
import { ThemeProvider } from '@mui/material/styles';

import {
  dashboardFont,
  dashboardCssVars,
  DASHBOARD_THEME_CLASS,
  dashboardThemeOverrides,
} from './dashboard-theme';

// ----------------------------------------------------------------------

// Light scheme only: the global CssVarsProvider marks dark mode on <html>.
const LIGHT_SCOPE = `html:not([data-mui-color-scheme="dark"]) body.${DASHBOARD_THEME_CLASS}`;

const globalStyles = (
  <GlobalStyles
    styles={{
      [`body.${DASHBOARD_THEME_CLASS}`]: { fontFamily: dashboardFont },
      [LIGHT_SCOPE]: dashboardCssVars,
    }}
  />
);

/**
 * Applies the dashboard look while mounted.
 * - Colours: CSS variables on <body> (so dialogs/menus rendered in portals match).
 * - Fonts & component styles: a nested ThemeProvider.
 * The class is removed on unmount, so the landing page keeps the global theme.
 */
export function DashboardThemeProvider({ children }) {
  useEffect(() => {
    document.body.classList.add(DASHBOARD_THEME_CLASS);
    return () => {
      document.body.classList.remove(DASHBOARD_THEME_CLASS);
    };
  }, []);

  return (
    <ThemeProvider theme={dashboardThemeOverrides}>
      {globalStyles}
      {children}
    </ThemeProvider>
  );
}
