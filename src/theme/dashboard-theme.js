import { setFont, pxToRem, stylesMode, createPaletteChannel, responsiveFontSizes } from './styles';

// ----------------------------------------------------------------------
// Dashboard-only visual layer ("Business & Group Admin" look).
//
// Applied only while the dashboard layout is mounted (see
// dashboard-theme-provider.jsx), so the landing page and auth pages keep the
// global theme. Light mode only: every literal value is exposed as a CSS
// variable that exists only in light mode, with the global theme value as
// the fallback, so dark mode is unchanged.
// ----------------------------------------------------------------------

export const DASHBOARD_THEME_CLASS = 'tempy-dashboard-theme';

export const dashboardFont = setFont('Inter');

export const DASHBOARD_PALETTE = {
  primary: createPaletteChannel({
    lighter: '#EEEDFF',
    light: '#8F8CE8',
    main: '#5551DC',
    dark: '#4947C6',
    darker: '#2C2A86',
    contrastText: '#FFFFFF',
  }),
  success: createPaletteChannel({
    lighter: '#E8F7F1',
    light: '#5CC09E',
    main: '#14936C',
    dark: '#0F7254',
    darker: '#0A4F3A',
    contrastText: '#FFFFFF',
  }),
  warning: createPaletteChannel({
    lighter: '#FFF4DF',
    light: '#F8CD7A',
    main: '#F4B544',
    dark: '#A96909',
    darker: '#6E4406',
    contrastText: '#1C252E',
  }),
  // Concept's 4th KPI tint (#E9F8FA); main/dark tuned to sit with the green/amber mains.
  info: createPaletteChannel({
    lighter: '#E9F8FA',
    light: '#6CC8D8',
    main: '#1A9DB5',
    dark: '#127A8C',
    darker: '#0B5563',
    contrastText: '#FFFFFF',
  }),
  error: createPaletteChannel({
    lighter: '#FFF0F1',
    light: '#DE7D88',
    main: '#BB3E4B',
    dark: '#9A2F3B',
    darker: '#6B1F28',
    contrastText: '#FFFFFF',
  }),
  text: createPaletteChannel({
    primary: '#233246',
    secondary: '#6D7B8B',
    disabled: '#98A3B1',
  }),
  background: createPaletteChannel({
    paper: '#FFFFFF',
    default: '#F3F6FA',
    neutral: '#F5F7FA',
  }),
};

// Extra tokens that have no MUI palette slot.
const DASHBOARD_TOKENS = {
  '--dashboard-heading-color': '#182C42',
  '--dashboard-border-color': '#E8EDF2',
  '--dashboard-control-border-color': '#E1E7ED',
  '--dashboard-card-shadow': '0 8px 28px rgba(30, 49, 73, 0.045)',
  '--dashboard-primary-gradient': 'linear-gradient(135deg, #5D59DC 0%, #4947C6 100%)',
  // Same as the page background (#F3F6FA) so the header blends into the page.
  '--dashboard-header-bg': 'rgba(243, 246, 250, 0.9)',
  // sidebar
  '--dashboard-nav-bg': '#FFFFFF',
  '--dashboard-nav-item-color': '#566577',
  '--dashboard-nav-item-active-bg': '#EEEDFF',
  '--dashboard-nav-item-active-color': '#5551DC',
  '--dashboard-nav-subheader-color': '#98A3B1',
  '--dashboard-nav-icon-color': '#8996A4',
  // headings
  '--dashboard-page-title-color': '#182C42',
  '--dashboard-section-title-color': '#203147',
  '--dashboard-subtext-color': '#8491A0',
  '--dashboard-breadcrumb-color': '#718096',
  '--dashboard-breadcrumb-current-color': '#304359',
  // metric cards
  '--dashboard-metric-label-color': '#69798B',
  '--dashboard-metric-value-color': '#1D2D40',
  '--dashboard-metric-bg': 'linear-gradient(155deg, #FFFFFF 0%, #FBFCFF 100%)',
  // tables
  '--dashboard-table-head-color': '#798696',
  '--dashboard-table-head-bg': '#F6F8FA',
  '--dashboard-table-row-border': '#EEF1F4',
  // buttons
  '--dashboard-primary-border': '#5551D5',
};

/**
 * CSS variables for the light colour scheme: MUI palette vars (same names the
 * global CssVarsProvider generates, prefix '') plus the dashboard tokens.
 */
export const dashboardCssVars = {
  ...Object.entries(DASHBOARD_PALETTE).reduce((acc, [group, values]) => {
    Object.entries(values).forEach(([key, value]) => {
      acc[`--palette-${group}-${key}`] = value;
    });
    return acc;
  }, {}),
  ...DASHBOARD_TOKENS,
};

// ----------------------------------------------------------------------

const TYPOGRAPHY_VARIANTS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'subtitle1',
  'subtitle2',
  'body1',
  'body2',
  'caption',
  'overline',
  'button',
];

function dashboardTypography(outer) {
  const base = TYPOGRAPHY_VARIANTS.reduce(
    (acc, variant) => ({
      ...acc,
      [variant]: { ...outer[variant], fontFamily: dashboardFont },
    }),
    {}
  );

  return {
    ...outer,
    ...base,
    fontFamily: dashboardFont,
    fontSecondaryFamily: dashboardFont,
    h3: { ...base.h3, fontWeight: 800, letterSpacing: '-0.04em' },
    // Page titles (e.g. "Hi, Owner"): spec h1 30px / 700 / -.04em
    h4: {
      ...base.h4,
      fontWeight: 700,
      letterSpacing: '-0.04em',
      lineHeight: 1.15,
      fontSize: pxToRem(24),
      ...responsiveFontSizes({ sm: 26, md: 30, lg: 30 }),
    },
    h5: { ...base.h5, fontWeight: 800, letterSpacing: '-0.02em' },
    // Card / section titles
    h6: {
      ...base.h6,
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.4,
      fontSize: pxToRem(16),
      ...responsiveFontSizes({ sm: 16, md: 16, lg: 16 }),
    },
    button: { ...base.button, fontWeight: 600, fontSize: pxToRem(13) },
  };
}

// Variants with `props: {}` match every instance and are applied after the
// existing styleOverrides, so these layer on top of the global component theme.
const ALWAYS = {};

function withVariants(outerComponents, name, variants) {
  const current = outerComponents?.[name] || {};
  return {
    ...current,
    variants: [...(current.variants || []), ...variants],
  };
}

function dashboardComponents(outer) {
  const components = outer.components || {};

  return {
    ...components,
    MuiCard: withVariants(components, 'MuiCard', [
      {
        props: ALWAYS,
        style: ({ theme }) => ({
          border: '1px solid var(--dashboard-border-color, transparent)',
          boxShadow: `var(--dashboard-card-shadow, ${theme.customShadows.card})`,
        }),
      },
    ]),
    MuiCardHeader: withVariants(components, 'MuiCardHeader', [
      {
        props: ALWAYS,
        style: ({ theme }) => ({
          // Section title: spec h2 #203147; subtext 10px #8491A0
          '& .MuiCardHeader-title': {
            color: `var(--dashboard-section-title-color, ${theme.vars.palette.text.primary})`,
          },
          '& .MuiCardHeader-subheader': {
            fontSize: pxToRem(10),
            color: `var(--dashboard-subtext-color, ${theme.vars.palette.text.secondary})`,
          },
        }),
      },
    ]),
    MuiButton: withVariants(components, 'MuiButton', [
      { props: ALWAYS, style: { borderRadius: 10 } },
      {
        props: { variant: 'contained', color: 'primary' },
        style: ({ theme }) => ({
          background: `var(--dashboard-primary-gradient, ${theme.vars.palette.primary.main})`,
          border: '1px solid var(--dashboard-primary-border, transparent)',
          '&:hover': {
            background: `var(--dashboard-primary-gradient, ${theme.vars.palette.primary.dark})`,
            filter: 'brightness(0.95)',
          },
        }),
      },
      {
        props: { variant: 'outlined', color: 'inherit' },
        style: ({ theme }) => ({
          borderColor: `var(--dashboard-control-border-color, ${theme.vars.palette.divider})`,
          backgroundColor: theme.vars.palette.background.paper,
        }),
      },
    ]),
    // Page titles (h4): spec #182C42. An explicit `sx` color still wins.
    MuiTypography: withVariants(components, 'MuiTypography', [
      {
        props: { variant: 'h4' },
        style: ({ theme }) => ({
          color: `var(--dashboard-page-title-color, ${theme.vars.palette.text.primary})`,
        }),
      },
    ]),
    // Breadcrumbs: 12px #718096, current page #304359 bold. Descendant selectors so they beat
    // the `sx` styles set inside CustomBreadcrumbs' links.
    // Light mode only, so dark mode keeps the original breadcrumb styles.
    MuiBreadcrumbs: withVariants(components, 'MuiBreadcrumbs', [
      {
        props: ALWAYS,
        style: {
          [stylesMode.light]: {
            '& .MuiBreadcrumbs-li > *': {
              fontSize: pxToRem(12),
              color: 'var(--dashboard-breadcrumb-color)',
            },
            '& .MuiBreadcrumbs-li:last-of-type > *': {
              fontWeight: 700,
              color: 'var(--dashboard-breadcrumb-current-color)',
            },
          },
        },
      },
    ]),
    // Tables: header #798696 on #F6F8FA, row border #EEF1F4 (light mode only).
    // TableCell's head/body variant comes from context, so match it by class.
    MuiTableCell: withVariants(components, 'MuiTableCell', [
      {
        props: ALWAYS,
        style: {
          [stylesMode.light]: {
            '--palette-TableCell-border': 'var(--dashboard-table-row-border)',
            '&.MuiTableCell-head': {
              color: 'var(--dashboard-table-head-color)',
              backgroundColor: 'var(--dashboard-table-head-bg)',
            },
          },
        },
      },
    ]),
  };
}

/**
 * Nested-theme function for MUI's ThemeProvider: keeps everything from the
 * global theme and replaces only typography, palette hex values (used by
 * charts that read theme.palette) and a few component styles.
 */
export function dashboardThemeOverrides(outer) {
  const isDark = outer.palette?.mode === 'dark';

  return {
    ...outer,
    typography: dashboardTypography(outer.typography),
    components: dashboardComponents(outer),
    ...(!isDark && {
      palette: {
        ...outer.palette,
        primary: { ...outer.palette.primary, ...DASHBOARD_PALETTE.primary },
        success: { ...outer.palette.success, ...DASHBOARD_PALETTE.success },
        warning: { ...outer.palette.warning, ...DASHBOARD_PALETTE.warning },
        info: { ...outer.palette.info, ...DASHBOARD_PALETTE.info },
        error: { ...outer.palette.error, ...DASHBOARD_PALETTE.error },
        text: { ...outer.palette.text, ...DASHBOARD_PALETTE.text },
        background: { ...outer.palette.background, ...DASHBOARD_PALETTE.background },
      },
    }),
  };
}
