import { m } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Badge from '@mui/material/Badge';
import Drawer from '@mui/material/Drawer';
import Portal from '@mui/material/Portal';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ClickAwayListener from '@mui/material/ClickAwayListener';

import { useRouter } from 'src/routes/hooks';
import { useBoolean } from 'src/hooks/use-boolean';
import { paper, varAlpha, stylesMode } from 'src/theme/styles';
import { selectUser } from 'src/store/slices/userSlice';
import { enablePushNotifications, getPushStatus } from 'src/lib/firebase-messaging';
import {
  useGetNotificationsInfiniteQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} from 'src/store/Reducer/notifications-api';

import { Iconify } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { varHover } from 'src/components/animate';
import { Scrollbar } from 'src/components/scrollbar';

import { NotificationItem } from './notification-item';
import { openNotificationTarget } from './notification-click-handler';

// ----------------------------------------------------------------------

// Same look as the theme's modal drawers, which it doesn't apply to persistent ones.
const panelStyles = (theme) => ({
  ...paper({ theme }),
  width: 1,
  maxWidth: 420,
  borderLeft: 'none',
  boxShadow: `-40px 40px 80px -8px ${varAlpha(theme.vars.palette.grey['500Channel'], 0.24)}`,
  [stylesMode.dark]: {
    boxShadow: `-40px 40px 80px -8px ${varAlpha(theme.vars.palette.common.blackChannel, 0.24)}`,
  },
});

// While push isn't active, the bell checks for new notifications this often (tab focused only).
const FALLBACK_POLL_MS = 60000;

// ----------------------------------------------------------------------

export function NotificationsDrawer({ sx, ...other }) {
  const drawer = useBoolean();
  const bellRef = useRef(null);
  const router = useRouter();
  const user = useSelector(selectUser);
  const signedIn = Boolean(user?.token);
  const scrollRef = useRef(null);
  const loadMoreRef = useRef(null);
  // 'unconfigured' | 'unsupported' | 'default' | 'denied' | 'granted' (see getPushStatus)
  const [pushStatus, setPushStatus] = useState(getPushStatus);
  const [isEnablingPush, setIsEnablingPush] = useState(false);
  const pushActive = pushStatus === 'granted';
  const {
    data,
    isFetching,
    isError,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    refetch,
  } = useGetNotificationsInfiniteQuery(undefined, {
    skip: !signedIn,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    // Push refreshes the count in real time; without it, check every minute instead.
    pollingInterval: pushActive ? 0 : FALLBACK_POLL_MS,
    skipPollingIfUnfocused: true,
  });
  const [markRead, { isLoading: isMarkingRead }] = useMarkNotificationReadMutation();
  const [markAllRead, { isLoading: isMarkingAllRead }] = useMarkAllNotificationsReadMutation();

  const notifications = Array.from(
    new Map(data?.pages.flatMap((page) => page.data.map((item) => [item._id, item]))).values()
  );
  const totalUnread = data?.pages[0]?.meta?.unread ?? 0;
  const isUpdating = isMarkingRead || isMarkingAllRead;

  useEffect(() => {
    const root = scrollRef.current;
    const target = loadMoreRef.current;
    if (!drawer.value || !root || !target || !hasNextPage || isFetching || isUpdating || isError) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { root, rootMargin: '0px 0px 160px 0px' }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [drawer.value, fetchNextPage, hasNextPage, isError, isFetching, isUpdating]);

  const { value: isOpen, onFalse: closeDrawer } = drawer;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      closeDrawer();
      bellRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeDrawer]);

  const handleToggle = () => {
    if (!isOpen && signedIn) {
      refetch();
      // The permission may have changed in the browser's site settings.
      setPushStatus(getPushStatus());
    }
    drawer.onToggle();
  };

  const handleEnablePush = async () => {
    setIsEnablingPush(true);
    try {
      const enabled = await enablePushNotifications();
      setPushStatus(getPushStatus());
      if (enabled) {
        // The backend only receives the push token at login.
        toast.success('Notifications on. Log in again to finish setting up push notifications.');
      }
    } finally {
      setIsEnablingPush(false);
    }
  };

  // Shown when push can be turned on.
  const renderPushBanner = () => {
    if (pushStatus === 'default') {
      return (
        <Alert
          severity="info"
          sx={{ mx: 2, mb: 1.5 }}
          action={
            <Button color="inherit" size="small" disabled={isEnablingPush} onClick={handleEnablePush}>
              {isEnablingPush ? <CircularProgress size={16} color="inherit" /> : 'Enable'}
            </Button>
          }
        >
          Turn on notifications to get updates in real time.
        </Alert>
      );
    }
    return null;
  };

  const handleClickAway = (event) => {
    // The bell toggles the drawer itself
    if (!bellRef.current?.contains(event.target)) closeDrawer();
  };

  const handleNotificationClick = (notification) => {
    if (!notification.isRead) markRead(notification._id);

    // Same as a push click: its page for the user's role, or the PEEP ZIP dialog.
    if (openNotificationTarget(notification, { user, router })) drawer.onFalse();
  };

  const renderHead = (
    <Stack direction="row" alignItems="center" sx={{ py: 2, pl: 2.5, pr: 1, minHeight: 68 }}>
      <Typography variant="h6" sx={{ flexGrow: 1 }}>
        Notifications
      </Typography>

      <Tooltip title="Mark all as read">
        <span>
          <IconButton
            size="small"
            color="primary"
            aria-label="Mark all as read"
            disabled={!totalUnread || isUpdating || isFetching}
            onClick={() => markAllRead()}
          >
            <Iconify icon="eva:done-all-fill" />
          </IconButton>
        </span>
      </Tooltip>

      <IconButton size="small" aria-label="Close notifications" onClick={drawer.onFalse}>
        <Iconify icon="mingcute:close-line" />
      </IconButton>
    </Stack>
  );

  const renderList = () => {
    if (isError && !data) {
      return (
        <Alert severity="error" action={<Button onClick={refetch}>Retry</Button>}>
          Could not load notifications.
        </Alert>
      );
    }

    if (!data && isFetching) {
      return <CircularProgress aria-label="Loading notifications" size={24} sx={{ m: 3 }} />;
    }

    if (!notifications.length && !hasNextPage) {
      return (
        <Typography variant="body2" color="text.secondary" sx={{ p: 3 }}>
          No notifications yet.
        </Typography>
      );
    }

    return (
      <Scrollbar ref={scrollRef}>
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
          {notifications.map((notification) => (
            <Box component="li" key={notification._id}>
              <NotificationItem
                notification={notification}
                onClick={() => handleNotificationClick(notification)}
              />
            </Box>
          ))}
        </Box>
        {isError && (
          <Alert
            severity="error"
            action={
              <Button onClick={isFetchNextPageError ? () => fetchNextPage() : refetch}>
                Retry
              </Button>
            }
          >
            {isFetchNextPageError
              ? 'Could not load more notifications.'
              : 'Could not refresh notifications.'}
          </Alert>
        )}
        {isFetchingNextPage && (
          <CircularProgress aria-label="Loading more notifications" size={20} sx={{ m: 2 }} />
        )}
        {hasNextPage && <Box ref={loadMoreRef} aria-hidden sx={{ height: 1 }} />}
      </Scrollbar>
    );
  };

  return (
    <>
      <IconButton
        ref={bellRef}
        component={m.button}
        whileTap="tap"
        whileHover="hover"
        variants={varHover(1.05)}
        onClick={handleToggle}
        aria-label="Notifications"
        aria-expanded={isOpen}
        sx={sx}
        {...other}
      >
        <Badge badgeContent={totalUnread} color="error">
          <SvgIcon>
            {/* https://icon-sets.iconify.design/solar/bell-bing-bold-duotone/ */}
            <path
              fill="currentColor"
              d="M18.75 9v.704c0 .845.24 1.671.692 2.374l1.108 1.723c1.011 1.574.239 3.713-1.52 4.21a25.794 25.794 0 0 1-14.06 0c-1.759-.497-2.531-2.636-1.52-4.21l1.108-1.723a4.393 4.393 0 0 0 .693-2.374V9c0-3.866 3.022-7 6.749-7s6.75 3.134 6.75 7"
              opacity="0.5"
            />
            <path
              fill="currentColor"
              d="M12.75 6a.75.75 0 0 0-1.5 0v4a.75.75 0 0 0 1.5 0zM7.243 18.545a5.002 5.002 0 0 0 9.513 0c-3.145.59-6.367.59-9.513 0"
            />
          </SvgIcon>
        </Badge>
      </IconButton>

      {/* Not a modal: its backdrop would block the header and page. The portal is needed because
          the header's backdrop-filter would otherwise position the panel inside the header. */}
      <Portal>
        <ClickAwayListener
          mouseEvent={isOpen ? 'onClick' : false}
          touchEvent={isOpen ? 'onTouchEnd' : false}
          onClickAway={handleClickAway}
        >
          <Drawer
            variant="persistent"
            open={isOpen}
            anchor="right"
            SlideProps={{
              mountOnEnter: true,
              unmountOnExit: true,
              onEnter: (node) => node.focus({ preventScroll: true }),
            }}
            PaperProps={{
              role: 'dialog',
              'aria-label': 'Notifications',
              tabIndex: -1,
              sx: panelStyles,
            }}
          >
            {renderHead}

            {renderPushBanner()}

            {renderList()}
          </Drawer>
        </ClickAwayListener>
      </Portal>
    </>
  );
}
