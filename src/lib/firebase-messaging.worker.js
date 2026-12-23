import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';

import { messagingAppName, messagingConfig } from './firebase-messaging-config';

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));

// Same values as in notification-launch.js.
const NOTIFICATION_CLICK_TYPE = 'tempy:notification-click';
const LAUNCH_PARAMS = {
  objectType: 'pushObjectType',
  objectId: 'pushObjectId',
  type: 'pushType',
  organizationId: 'pushOrgId',
  notificationId: 'pushNotificationId',
};
// Firebase keeps the push it showed under this key of notification.data.
const FCM_MSG = 'FCM_MSG';

// What the app needs to open the page for a clicked notification.
function getClickTarget(notification) {
  const stored = notification.data || {};
  const data = stored[FCM_MSG]?.data || stored;
  const target = {};
  Object.keys(LAUNCH_PARAMS).forEach((key) => {
    if (data[key]) target[key] = String(data[key]);
  });
  if (notification.title) target.title = notification.title;
  return target;
}

// Clicking any notification (Firebase's or this worker's) opens its page in the app: an open tab
// is focused and told where to go; with no tab open, the app opens with the target in the URL.
// Registered before getMessaging(), so it runs before Firebase's own click handler, which would
// otherwise stop it (Firebase only opens a `fcm_options.link`, and none is sent).
self.addEventListener('notificationclick', (event) => {
  event.stopImmediatePropagation();
  event.notification.close();
  const target = getClickTarget(event.notification);

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const appClient = clients.find((client) => client.focused) || clients.find((client) => 'focus' in client);
      if (appClient) {
        appClient.postMessage({ type: NOTIFICATION_CLICK_TYPE, data: target });
        return appClient.focus();
      }
      const url = new URL('/', self.location.origin);
      Object.entries(LAUNCH_PARAMS).forEach(([key, param]) => {
        if (target[key]) url.searchParams.set(param, target[key]);
      });
      return self.clients.openWindow(url.href);
    })
  );
});

const messaging = getMessaging(initializeApp(messagingConfig, messagingAppName));

// Same value as BACKGROUND_MESSAGE_TYPE in firebase-messaging.js.
const BACKGROUND_MESSAGE_TYPE = 'tempy:notification';
const NOTIFICATION_ICON = '/logo/logo-single.png';

onBackgroundMessage(messaging, ({ messageId, notification, data }) => {
  // Tell every open tab of the app, so the bell count updates even though the tab was in the background.
  self.clients
    .matchAll({ type: 'window', includeUncontrolled: true })
    .then((clients) => clients.forEach((client) => client.postMessage({ type: BACKGROUND_MESSAGE_TYPE })));

  // Firebase shows a system notification by itself only when the push has a `notification`
  // block. A data-only push (title/body inside `data`) would show nothing, so show it here.
  if (!notification) {
    const title = data?.title || 'Tempy Hub';
    const body = data?.body || data?.message || '';
    self.registration.showNotification(title, {
      body,
      icon: NOTIFICATION_ICON,
      tag: messageId,
      data: { ...data },
    });
  }
});
