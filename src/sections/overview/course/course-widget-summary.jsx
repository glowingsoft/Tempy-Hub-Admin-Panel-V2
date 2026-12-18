import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { fNumber } from 'src/utils/format-number';

import { pxToRem, varAlpha, responsiveFontSizes } from 'src/theme/styles';

import { Label } from 'src/components/label';
import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

// `tag` (optional) renders a small label in the bottom-right corner, e.g. "Mock data".
export function CourseWidgetSummary({ sx, icon, title, total, tag, color = 'warning', loading = false, ...other }) {
  const theme = useTheme();

  return (
    <Card
      sx={{
        py: 2.5,
        pl: 3,
        pr: 2.5,
        height: 124,
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        // Spec metric card: subtle white gradient (light mode only).
        background: `var(--dashboard-metric-bg, ${theme.vars.palette.background.paper})`,
        ...sx,
      }}
      {...other}
    >
      <Box sx={{ flexGrow: 1 }}>
        <Box
          sx={{
            typography: 'h3',
            // Spec metric number: 29px at every breakpoint (overrides h3's responsive sizes).
            fontSize: pxToRem(29),
            ...responsiveFontSizes({ sm: 29, md: 29, lg: 29 }),
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.2,
            minHeight: 36,
            display: 'flex',
            alignItems: 'center',
            color: 'var(--dashboard-metric-value-color, var(--dashboard-heading-color, inherit))',
          }}
        >
          {loading ? (
            <CircularProgress size={28} thickness={5} color={color} />
          ) : typeof total === 'number' ? (
            fNumber(total)
          ) : (
            total
          )}
        </Box>
        <Typography
          variant="subtitle2"
          component="div"
          sx={{
            fontSize: pxToRem(11),
            fontWeight: 700,
            lineHeight: 1.3,
            mt: 0.5,
            color: `var(--dashboard-metric-label-color, ${theme.vars.palette.text.secondary})`,
          }}
        >
          {title}
        </Typography>
      </Box>

      <SvgColor
        src={icon}
        sx={{
          top: 24,
          right: 20,
          width: 36,
          height: 36,
          position: 'absolute',
          background: `linear-gradient(135deg, ${theme.vars.palette[color].main} 0%, ${theme.vars.palette[color].dark} 100%)`,
        }}
      />

      {tag && (
        <Label variant="soft" color="warning" sx={{ position: 'absolute', right: 16, bottom: 14 }}>
          {tag}
        </Label>
      )}

      <Box
        sx={{
          top: -44,
          width: 160,
          zIndex: -1,
          height: 160,
          right: -104,
          opacity: 0.12,
          borderRadius: 3,
          position: 'absolute',
          transform: 'rotate(40deg)',
          background: `linear-gradient(to right, ${theme.vars.palette[color].main} 0%, ${varAlpha(theme.vars.palette[color].mainChannel, 0)} 100%)`,
        }}
      />
    </Card>
  );
}
