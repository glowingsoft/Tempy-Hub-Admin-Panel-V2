import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';

import { messagingAppName, messagingConfig } from './firebase-messaging-config';

self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));

const messaging = getMessaging(initializeApp(messagingConfig, messagingAppName));

onBackgroundMessage(messaging, ({ messageId }) => {
  console.info('[FCM] Background message received', { messageId });
});
