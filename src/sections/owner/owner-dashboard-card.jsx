import PropTypes from 'prop-types';
import { useState } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';

import { Iconify } from 'src/components/iconify';
import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

const LINK_BUTTON_SIZE = 30;
// Room for the outlined "Collapse" / "Expand" button (same style as Leave breakdown's).
const COLLAPSE_BUTTON_WIDTH = 84;

// Owner dashboard: wraps an existing dashboard card (any card with a MUI CardHeader)
// and adds "open page" + Collapse / Expand controls in its top-right corner, without
// changing the shared card components. Collapsed = the card keeps its space, only the
// header stays visible.
// `collapsible={false}` for cards that already have their own Collapse button.
export function OwnerDashboardCard({
  href,
  linkLabel = 'Open page',
  collapsible = true,
  hideControls = false,
  children,
}) {
  const [collapsed, setCollapsed] = useState(false);

  const reservedWidth =
    (href ? LINK_BUTTON_SIZE + 4 : 0) + (collapsible ? COLLAPSE_BUTTON_WIDTH + 4 : 0);

  const handleToggle = () => setCollapsed((prev) => !prev);

  if (hideControls || (!href && !collapsible)) return children;

  return (
    <Box
      sx={{
        position: 'relative',
        height: 1,
        // Reserve room in the card header so its own action never sits under these controls.
        '& .MuiCardHeader-root': { pr: `${24 + reservedWidth + 8}px` },
        // Collapsed: like Leave breakdown, the card keeps its size and only the content
        // below the header is hidden.
        '& > .MuiCard-root > :not(.MuiCardHeader-root)': {
          transition: (theme) => theme.transitions.create(['opacity', 'visibility']),
          ...(collapsed && { opacity: 0, visibility: 'hidden' }),
        },
      }}
    >
      <Stack
        direction="row"
        spacing={0.5}
        alignItems="center"
        sx={{ position: 'absolute', top: 20, right: 16, zIndex: 2 }}
      >
        {href && (
          <Tooltip title={linkLabel}>
            <IconButton
              component={RouterLink}
              href={href}
              size="small"
              aria-label={linkLabel}
              sx={{ width: LINK_BUTTON_SIZE, height: LINK_BUTTON_SIZE }}
            >
              <Iconify icon="solar:arrow-right-up-linear" width={18} />
            </IconButton>
          </Tooltip>
        )}

        {collapsible && (
          <Button
            variant="outlined"
            color="inherit"
            size="small"
            onClick={handleToggle}
            aria-expanded={!collapsed}
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </Button>
        )}
      </Stack>

      {children}
    </Box>
  );
}

OwnerDashboardCard.propTypes = {
  href: PropTypes.string,
  linkLabel: PropTypes.string,
  collapsible: PropTypes.bool,
  hideControls: PropTypes.bool,
  children: PropTypes.node,
};
