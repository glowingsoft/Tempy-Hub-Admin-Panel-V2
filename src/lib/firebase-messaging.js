import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';

import { toast } from 'src/components/snackbar';
import { notificationsApi } from 'src/store/Reducer/notifications-api';
import { selectUser } from 'src/store/slices/userSlice';
import { store } from 'src/store/store';

import { messagingAppName, messagingConfig } from './firebase-messaging-config';
// eslint-disable-next-line import/no-unresolved -- Vite resolves the bundled worker URL.
import workerUrl from './firebase-messaging.worker.js?worker&url';

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
const browserIdKey = 'tempy-hub-browser-id';
const messagingConfigured = Boolean(vapidKey) && Object.values(messagingConfig).every(Boolean);
let foregroundListenerAttached = false;

function getBrowserMessaging() {
  const messaging = getMessaging(initializeApp(messagingConfig, messagingAppName));

  if (!foregroundListenerAttached) {
    onMessage(messaging, ({ messageId, notification, data }) => {
      const title = notification?.title?.trim() || data?.title?.trim();
      const body = notification?.body?.trim() || data?.body?.trim();
      const visible = document.visibilityState === 'visible';
      const signedIn = Boolean(selectUser(store.getState())?.token);
      const hasContent = Boolean(title || body);
      const showAlert = visible && signedIn && hasContent;

      console.info('[FCM] Foreground message received', {
        messageId,
        notificationFields: Object.keys(notification ?? {}),
        dataFields: Object.keys(data ?? {}),
        hasTitle: Boolean(title),
        hasBody: Boolean(body),
        visible,
        signedIn,
        showAlert,
      });

      if (signedIn) {
        store.dispatch(notificationsApi.util.invalidateTags(['Notifications']));
      }

      if (showAlert) {
        toast.info(title || 'Notification', { description: body, id: messageId });
      }
    });
    foregroundListenerAttached = true;
  }

  return messaging;
}

export async function listenForForegroundMessages() {
  if (!messagingConfigured || window.Notification?.permission !== 'granted') return;

  try {
    if (await isSupported()) getBrowserMessaging();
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

export async function getLoginDeviceId() {
  if (!messagingConfigured) {
    return getFallbackDeviceId();
  }

  try {
    if (
      window.isSecureContext &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window
    ) {
      const permission =
        Notification.permission === 'default'
          ? await Notification.requestPermission()
          : Notification.permission;

      if (permission === 'granted' && (await isSupported())) {
        const messaging = getBrowserMessaging();
        const registration = await navigator.serviceWorker.register(workerUrl, { type: 'module' });
        await waitForActivation(registration);

        const token = await getToken(messaging, {
          vapidKey,
          serviceWorkerRegistration: registration,
        });

        if (token) {
          console.info('FCM device ID:', token);
          return token;
        }
      }
    }
  } catch (error) {
    console.warn('Unable to get an FCM device ID:', error);
  }

  return getFallbackDeviceId();
}
