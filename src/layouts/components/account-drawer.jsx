import { useCallback, useState } from 'react';

import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { usePathname, useRouter } from 'src/routes/hooks';
import { paths } from 'src/routes/paths';

import { _mock } from 'src/_mock';
import { varAlpha } from 'src/theme/styles';

import { AnimateAvatar } from 'src/components/animate';
import { Iconify } from 'src/components/iconify';
import { Label } from 'src/components/label';
import { Scrollbar } from 'src/components/scrollbar';

import { useMockedUser } from 'src/auth/hooks';
import { useCurrentOrganization } from 'src/hooks/use-current-organization';

import { AccountButton } from './account-button';
import { UpgradeBlock } from './nav-upgrade';
import { SignOutButton } from './sign-out-button';

// ----------------------------------------------------------------------

export function AccountDrawer({ data = [], sx, ...other }) {
  const theme = useTheme();

  const router = useRouter();

  const pathname = usePathname();

  const { user } = useMockedUser();
  const { organizationId, organizationName: currentOrgName } = useCurrentOrganization();
  const [open, setOpen] = useState(false);

  // Login / me response: access.memberships[].organizationName (prefer the active org),
  // then staffProfile.organization.name, then the shared organization hook.
  const memberships = user?.access?.memberships ?? [];
  const membershipOrgName =
    memberships.find(
      (m) =>
        m.organizationName &&
        (typeof m.organizationId === 'object' ? m.organizationId?._id : m.organizationId) ===
          organizationId
    )?.organizationName || memberships.find((m) => m.organizationName)?.organizationName;
  const organizationName =
    membershipOrgName || user?.staffProfile?.organization?.name || currentOrgName || '';

  const displayName = user?.basicInfo?.name || user?.name || user?.displayName || '';
  const email = user?.basicInfo?.email || user?.email || '';
  const profileIcon = user?.basicInfo?.profileIcon || user?.photoURL || '';

  const handleOpenDrawer = useCallback(() => {
    setOpen(true);
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setOpen(false);
  }, []);

  const handleClickItem = useCallback(
    (path) => {
      handleCloseDrawer();
      router.push(path);
    },
    [handleCloseDrawer, router]
  );

  const handleClickProfile = useCallback(() => {
    handleCloseDrawer();

    let targetPath = paths.dashboard.user.account || '/dashboard/user/account';

    if (pathname.startsWith('/owner-dashboard')) {
      targetPath = paths.owner?.account || '/owner-dashboard/account';
    } else if (pathname.startsWith('/site-manager')) {
      targetPath = paths.siteManager?.account || '/site-manager/account';
    } else if (pathname.startsWith('/line-manager')) {
      targetPath = paths.lineManager?.account || '/line-manager/account';
    } else if (pathname.startsWith('/admin-dashboard')) {
      targetPath = paths.adminDashboard?.account || '/admin-dashboard/account';
    } else if (pathname.startsWith('/staff')) {
      targetPath = paths.staff?.account || '/staff/account';
    }

    router.push(targetPath);
  }, [handleCloseDrawer, pathname, router]);

  const renderAvatar = (
    <AnimateAvatar
      width={96}
      slotProps={{
        avatar: { src: profileIcon, alt: displayName },
        overlay: {
          border: 2,
          spacing: 3,
          color: `linear-gradient(135deg, ${varAlpha(theme.vars.palette.primary.mainChannel, 0)} 25%, ${theme.vars.palette.primary.main} 100%)`,
        },
      }}
    >
      {displayName.charAt(0).toUpperCase()}
    </AnimateAvatar>
  );

  return (
    <>
      <AccountButton
        open={open}
        onClick={handleOpenDrawer}
        photoURL={profileIcon}
        displayName={displayName}
        sx={sx}
        {...other}
      />

      <Drawer
        open={open}
        onClose={handleCloseDrawer}
        anchor="right"
        slotProps={{ backdrop: { invisible: true } }}
        PaperProps={{ sx: { width: 320 } }}
      >
        <IconButton
          onClick={handleCloseDrawer}
          sx={{ top: 12, left: 12, zIndex: 9, position: 'absolute' }}
        >
          <Iconify icon="mingcute:close-line" />
        </IconButton>

        <Scrollbar>
          <Stack alignItems="center" sx={{ pt: 8, pb: 2 }}>
            {renderAvatar}

            <Typography variant="subtitle1" noWrap sx={{ mt: 2, textTransform: 'capitalize' }}>
              {displayName}
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }} noWrap>
              {email}
            </Typography>

            {organizationName && (
              <Label
                variant="soft"
                color="primary"
                startIcon={<Iconify icon="solar:buildings-2-bold" width={16} />}
                sx={{ mt: 1, maxWidth: 260, textTransform: 'capitalize' }}
              >
                <Box
                  component="span"
                  sx={{
                    lineHeight: 1.5,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {organizationName}
                </Box>
              </Label>
            )}
          </Stack>

          {/* <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="center" sx={{ p: 3 }}>
            {[...Array(3)].map((_, index) => (
              <Tooltip
                key={_mock.fullName(index + 1)}
                title={`Switch to: ${_mock.fullName(index + 1)}`}
              >
                <Avatar
                  alt={_mock.fullName(index + 1)}
                  src={_mock.image.avatar(index + 1)}
                  onClick={() => {}}
                />
              </Tooltip>
            ))}

            <Tooltip title="Add account">
              <IconButton
                sx={{
                  bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
                  border: `dashed 1px ${varAlpha(theme.vars.palette.grey['500Channel'], 0.32)}`,
                }}
              >
                <Iconify icon="mingcute:add-line" />
              </IconButton>
            </Tooltip>
          </Stack> */}

          {/* <Stack
            sx={{
              py: 3,
              px: 2.5,
              borderTop: `dashed 1px ${theme.vars.palette.divider}`,
              borderBottom: `dashed 1px ${theme.vars.palette.divider}`,
            }}
          >
            {data.map((option) => {
              const rootLabel = pathname.includes('/dashboard') ? 'Home' : 'Dashboard';

              const rootHref = pathname.includes('/dashboard') ? '/' : paths.dashboard.root;

              return (
                <MenuItem
                  key={option.label}
                  onClick={() => handleClickItem(option.label === 'Home' ? rootHref : option.href)}
                  sx={{
                    py: 1,
                    color: 'text.secondary',
                    '& svg': { width: 24, height: 24 },
                    '&:hover': { color: 'text.primary' },
                  }}
                >
                  {option.icon}

                  <Box component="span" sx={{ ml: 2 }}>
                    {option.label === 'Home' ? rootLabel : option.label}
                  </Box>

                  {option.info && (
                    <Label color="error" sx={{ ml: 1 }}>
                      {option.info}
                    </Label>
                  )}
                </MenuItem>
              );
            })}
          </Stack> */}

          {/* <Box sx={{ px: 2.5, py: 3 }}>
            <UpgradeBlock />
          </Box> */}

          <Box sx={{ p: 2.5 }}>
            <Button
              fullWidth
              variant="outlined"
              color="inherit"
              size="large"
              startIcon={<Iconify icon="solar:user-id-bold" width={22} />}
              onClick={handleClickProfile}
              sx={{
                mb: 1.5,
                justifyContent: 'center',
                fontWeight: 600,
                borderColor: 'divider',
                '&:hover': {
                  borderColor: 'text.primary',
                  bgcolor: 'action.hover',
                },
              }}
            >
              Profile
            </Button>

            <SignOutButton onClose={handleCloseDrawer} />
          </Box>

        </Scrollbar>
      </Drawer>
    </>
  );
}