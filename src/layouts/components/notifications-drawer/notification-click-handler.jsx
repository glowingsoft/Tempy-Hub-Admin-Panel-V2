import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';

import { CONFIG } from 'src/config-global';
import { useRouter } from 'src/routes/hooks';
import { selectUser } from 'src/store/slices/userSlice';
import { useMarkNotificationReadMutation } from 'src/store/Reducer/notifications-api';
import { NOTIFICATION_CLICK_TYPE, takePendingNotification } from 'src/lib/notification-launch';
import { openPeepExportDialog } from 'src/sections/floor-plans/peep-export-dialog';

import { getNotificationPath } from './get-notification-path';

// ----------------------------------------------------------------------

/**
 * Opens what a notification points to, the same way for the bell and for a push click:
 * a PEEP ZIP export shows its download dialog on the current page; anything else goes to its
 * page for the user's role (getNotificationPath).
 * @param {boolean} reload - load the page with a full browser reload, so every API call on it
 *   fetches fresh data (only the signed-in user is kept across a reload)
 * @returns {boolean} false when the user's role has no page for it
 */
export function openNotificationTarget(notification, { user, router, reload = false }) {
  const path = getNotificationPath(notification, user);
  if (!path) return false;

  if (notification.objectType === 'peepExport' && notification.objectId) {
    openPeepExportDialog({
      exportId: notification.objectId,
      organizationId: notification.organizationId,
      title: notification.title || 'PEEP export',
    });
    return true;
  }

  if (reload) {
    window.location.assign(`${CONFIG.site.basePath}${path}`);
  } else {
    router.push(path);
  }
  return true;
}

// ----------------------------------------------------------------------

/**
 * Opens the page of a clicked push notification. No UI.
 * Mounted in DashboardLayout inside PeepExportProvider, so it works for every role and the PEEP
 * dialog can open. A target that arrived before sign-in waits in sessionStorage until then.
 */
export function NotificationClickHandler() {
  const user = useSelector(selectUser);
  const signedIn = Boolean(user?.token);
  const router = useRouter();
  const [markRead] = useMarkNotificationReadMutation();

  // Latest values for the listener, which is attached once.
  const latest = useRef({ user, router, markRead });
  latest.current = { user, router, markRead };

  // Deferred: the parent PeepExportProvider attaches its listener after this child's effects run.
  // With `reload` the page opens with a full reload, so its data is fresh; marking as read
  // finishes first, as the reload would cancel it.
  const open = (target, { reload }) =>
    setTimeout(async () => {
      const { user: currentUser, router: currentRouter, markRead: markAsRead } = latest.current;
      if (target.notificationId) {
        await markAsRead(target.notificationId)
          .unwrap()
          .catch(() => {});
      }
      openNotificationTarget(target, { user: currentUser, router: currentRouter, reload });
    }, 0);
  const openRef = useRef(open);
  openRef.current = open;

  // The app was opened (or the user logged in) after a notification click. The target is taken
  // from storage here, so the timer is not cancelled (StrictMode would otherwise lose it).
  useEffect(() => {
    if (!signedIn) return;
    const pending = takePendingNotification();
    // The app has just loaded, so its data is already fresh: no second reload.
    if (pending) openRef.current(pending, { reload: false });
  }, [signedIn]);

  // A notification was clicked while this tab was open.
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return undefined;
    const handleMessage = (event) => {
      if (event.data?.type !== NOTIFICATION_CLICK_TYPE || !event.data.data) return;
      openRef.current(event.data.data, { reload: true });
    };
    navigator.serviceWorker.addEventListener('message', handleMessage);
    return () => navigator.serviceWorker.removeEventListener('message', handleMessage);
  }, []);

  return null;
}
