import { initializeApp } from 'firebase/app';
import { deleteToken, getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';

import { toast } from 'src/components/snackbar';
import { notificationsApi } from 'src/store/Reducer/notifications-api';
import { selectUser } from 'src/store/slices/userSlice';
import { store } from 'src/store/store';
import { NOTIFICATION_CLICK_TYPE, savePendingNotification } from 'src/lib/notification-launch';

import { messagingAppName, messagingConfig } from './firebase-messaging-config';
// eslint-disable-next-line import/no-unresolved -- Vite resolves the bundled worker URL.
import workerUrl from './firebase-messaging.worker.js?worker&url';

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
const browserIdKey = 'tempy-hub-browser-id';
const messagingConfigured = Boolean(vapidKey) && Object.values(messagingConfig).every(Boolean);
// Sent by the service worker to open tabs when a push arrives while the tab is in the background.
export const BACKGROUND_MESSAGE_TYPE = 'tempy:notification';
let foregroundListenerAttached = false;
let backgroundRelayAttached = false;

// The app's push service worker registration, if it is installed.
async function getPushRegistration() {
  const registrations = await navigator.serviceWorker.getRegistrations();
  return registrations.find((item) => item.active?.scriptURL?.includes('firebase-messaging.worker')) || null;
}

// Shows a system notification through the push service worker. `data` (objectType, objectId…)
// lets the worker's click handler open the notification's page.
async function showSystemNotification(title, body, tag, data) {
  try {
    const registration = await getPushRegistration();
    if (!registration) return;
    await registration.showNotification(title, {
      body,
      tag,
      icon: '/logo/logo-single.png',
      data: { ...data },
    });
  } catch (error) {
    console.warn('[FCM] Unable to show a system notification:', error);
  }
}

// Reload the bell's list (and its unread count) for the signed-in user.
function refreshNotifications() {
  if (selectUser(store.getState())?.token) {
    store.dispatch(notificationsApi.util.invalidateTags(['Notifications']));
  }
}

// A push that arrived while this tab was in the background reaches the service worker, not
// onMessage; the worker posts BACKGROUND_MESSAGE_TYPE so the bell count still updates.
function listenForBackgroundRelay() {
  if (backgroundRelayAttached || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('message', (event) => {
    // A notification was clicked while this tab is signed out (e.g. on the login page): keep its
    // target, so it opens after login. Signed in, NotificationClickHandler opens it.
    if (event.data?.type === NOTIFICATION_CLICK_TYPE && event.data.data && !selectUser(store.getState())?.token) {
      savePendingNotification(event.data.data);
      return;
    }
    if (event.data?.type !== BACKGROUND_MESSAGE_TYPE) return;
    refreshNotifications();
  });
  backgroundRelayAttached = true;
}

function getBrowserMessaging() {
  const messaging = getMessaging(initializeApp(messagingConfig, messagingAppName));

  listenForBackgroundRelay();

  if (!foregroundListenerAttached) {
    onMessage(messaging, ({ messageId, notification, data }) => {
      const title = notification?.title?.trim() || data?.title?.trim();
      const body = notification?.body?.trim() || data?.body?.trim();
      const visible = document.visibilityState === 'visible';
      const signedIn = Boolean(selectUser(store.getState())?.token);
      const hasContent = Boolean(title || body);
      const showAlert = visible && signedIn && hasContent;

      refreshNotifications();

      if (showAlert) {
        toast.info(title || 'Notification', { description: body, id: messageId });
      }

      // The tab is open but the user is in another window: Firebase counts that as foreground
      // and shows nothing, so also show a system notification they can see.
      if (signedIn && hasContent && !document.hasFocus()) {
        showSystemNotification(title || 'Notification', body, messageId, data);
      }
    });
    foregroundListenerAttached = true;
  }

  return messaging;
}

// The push worker's scope doesn't cover the app's pages, so the browser never checks it for a new
// version by itself, and a changed worker (e.g. its notification click handling) would not run
// until the next login. Each app load registers it (a new build has a new URL) and checks for an
// update (same URL, e.g. in development).
async function updatePushWorker() {
  try {
    const registration = await navigator.serviceWorker.register(workerUrl, { type: 'module' });
    await registration.update();
  } catch (error) {
    console.warn('[FCM] Unable to update the push service worker:', error);
  }
}

export async function listenForForegroundMessages() {
  if (!messagingConfigured || window.Notification?.permission !== 'granted') return;

  try {
    if (await isSupported()) {
      getBrowserMessaging();
      updatePushWorker();
    }
  } catch (error) {
    console.warn('[FCM] Unable to listen for foreground messages:', error);
  }
}

function waitForActivation(registration) {
  if (registration.active) return Promise.resolve();

  const worker = registration.installing || registration.waiting;

  if (!worker) return Promise.reject(new Error('The push service worker failed to install.'));

  return new Promise((resolve, reject) => {
    const onStateChange = () => {
      if (worker.state === 'activated' || worker.state === 'redundant') {
        worker.removeEventListener('statechange', onStateChange);

        if (worker.state === 'activated') resolve();
        else reject(new Error('The push service worker failed to activate.'));
      }
    };

    worker.addEventListener('statechange', onStateChange);
    onStateChange();
  });
}

let fallbackId;

function getFallbackDeviceId() {
  if (fallbackId) return fallbackId;

  const newId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');

  try {
    fallbackId = localStorage.getItem(browserIdKey) || newId;
    localStorage.setItem(browserIdKey, fallbackId);
  } catch {
    fallbackId = newId;
  }

  return fallbackId;
}

/**
 * Push status for this browser: 'unconfigured' (Firebase keys missing), 'unsupported',
 * or the notification permission: 'default' (not asked yet), 'denied' or 'granted'.
 */
export function getPushStatus() {
  if (!messagingConfigured) return 'unconfigured';
  if (
    !window.isSecureContext ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window) ||
    !('Notification' in window)
  ) {
    return 'unsupported';
  }
  return Notification.permission;
}

// Asks for permission if needed, registers the service worker and returns the FCM token, or null.
// Also attaches the real-time listeners, so the bell updates right away.
async function createPushToken() {
  try {
    if (getPushStatus() === 'unsupported') return null;

    const permission =
      Notification.permission === 'default'
        ? await Notification.requestPermission()
        : Notification.permission;

    if (permission !== 'granted' || !(await isSupported())) return null;

    const messaging = getBrowserMessaging();
    const registration = await navigator.serviceWorker.register(workerUrl, { type: 'module' });
    await waitForActivation(registration);

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });

    if (token) return token;
  } catch (error) {
    console.warn('Unable to get an FCM device ID:', error);
  }
  return null;
}

// Logging out removes this browser's push token, so the signed-out user's pushes stop showing
// (the service worker can't tell who is signed in). The next login creates a new token.
// Watches the store, so every way of logging out is covered.
async function removePushToken() {
  try {
    if (getPushStatus() !== 'granted' || !(await isSupported())) return;
    const registration = await getPushRegistration();
    if (!registration) return;
    const messaging = getMessaging(initializeApp(messagingConfig, messagingAppName));
    // getToken ties Firebase to the app's worker; without it deleteToken looks for the default
    // /firebase-messaging-sw.js, which this app doesn't have.
    await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
    await deleteToken(messaging);
  } catch (error) {
    console.warn('[FCM] Unable to remove the push token on logout:', error);
  }
}

let wasSignedIn = Boolean(selectUser(store.getState())?.token);
store.subscribe(() => {
  const signedIn = Boolean(selectUser(store.getState())?.token);
  if (wasSignedIn && !signedIn) removePushToken();
  wasSignedIn = signedIn;
});

// Sent as `deviceId` with the login request.
export async function getLoginDeviceId() {
  if (!messagingConfigured) return getFallbackDeviceId();
  return (await createPushToken()) || getFallbackDeviceId();
}

/**
 * For users already logged in: asks for permission (call it from a click) and starts listening.
 * The backend only receives the token at login, so push to this browser starts after the next login.
 * @returns {Promise<boolean>} whether a push token was created
 */
export async function enablePushNotifications() {
  if (!messagingConfigured) return false;
  return Boolean(await createPushToken());
}
