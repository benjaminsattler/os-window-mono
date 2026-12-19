import { GTM_MEASUREMENT_ID, isDebugMode } from './config.js';

let initialized = false;

export function isGtagInitialized() {
  return initialized;
}

export function bootstrapGtag() {
  if (initialized) {
    return;
  }
  initialized = true;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // Google Analytics gtag.js specifically expects an Arguments object in dataLayer.
      window.dataLayer.push(arguments);
    };
  }

  window.gtag('js', new Date());
  window.gtag('config', GTM_MEASUREMENT_ID, {
    debug_mode: isDebugMode(),
    custom_map: { dimension0: 'osw_version' },
  });

  const scriptSrc = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GTM_MEASUREMENT_ID)}`;
  if (!document.querySelector(`script[src="${scriptSrc}"]`)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = scriptSrc;
    document.head.appendChild(script);
  }
}

export function sendGtagEvent(action, params) {
  if (!initialized || typeof window.gtag !== 'function') {
    if (typeof params?.event_callback === 'function') {
      params.event_callback();
    }
    return;
  }

  window.gtag('event', action, params);
}
