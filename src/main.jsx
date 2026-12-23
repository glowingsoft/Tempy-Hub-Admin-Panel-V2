import ReactDOM from 'react-dom/client';
import { Suspense, StrictMode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import { Provider } from 'react-redux';

import App from './app';
import { CONFIG } from './config-global';

import { store } from './store/store';
import { captureNotificationLaunch } from './lib/notification-launch';

// ----------------------------------------------------------------------

// Opened by clicking a push notification: keep its target before the router redirects.
captureNotificationLaunch();

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter
        basename={CONFIG.site.basePath}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Suspense>
          <Provider store={store}>
            <App />
          </Provider>
        </Suspense>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);
