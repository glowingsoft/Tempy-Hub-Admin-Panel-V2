// ----------------------------------------------------------------------
// A clicked push notification, on its way to the page that opens it.
//
// The service worker (firebase-messaging.worker.js) either posts NOTIFICATION_CLICK_TYPE to an
// open tab, or opens the app with the target in the URL (LAUNCH_PARAMS). Kept free of React and
// app imports, so main.jsx can capture the URL before the router redirects (e.g. to login).
// ----------------------------------------------------------------------

// Same values as in firebase-messaging.worker.js.
export const NOTIFICATION_CLICK_TYPE = 'tempy:notification-click';
const LAUNCH_PARAMS = {
  objectType: 'pushObjectType',
  objectId: 'pushObjectId',
  type: 'pushType',
  organizationId: 'pushOrgId',
  notificationId: 'pushNotificationId',
};

const PENDING_KEY = 'tempy:pending-notification';

/** Saves a target until a signed-in dashboard can open it. */
export function savePendingNotification(target) {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(target));
  } catch {
    // Storage unavailable: the click only brings the app forward.
  }
}

/** Returns the saved target, if any, and forgets it. */
export function takePendingNotification() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(PENDING_KEY));
    sessionStorage.removeItem(PENDING_KEY);
    return stored?.objectType || stored?.type ? stored : null;
  } catch {
    return null;
  }
}

/**
 * The app was opened by a notification click: keep its target and clean the URL.
 * Call once, before the app renders.
 */
export function captureNotificationLaunch() {
  try {
    const url = new URL(window.location.href);
    const target = {};
    Object.entries(LAUNCH_PARAMS).forEach(([key, param]) => {
      const value = url.searchParams.get(param);
      if (value) target[key] = value;
      url.searchParams.delete(param);
    });
    if (!Object.keys(target).length) return;
    savePendingNotification(target);
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    // Unreadable URL: nothing to open.
  }
}
