import { bootstrapGtag } from './gtag.js';
import { syncBodyScrollLock } from './scroll-lock.js';

const CONSENT_COOKIE_KEY = 'consent';
const TWENTY_YEARS_SECONDS = 20 * 365 * 24 * 60 * 60;
const RIPPLE_DURATION_MS = 1500;

export function getCookie(name) {
  const prefix = `${encodeURIComponent(name)}=`;
  const cookies = document.cookie ? document.cookie.split(';') : [];
  for (const rawCookie of cookies) {
    const cookie = rawCookie.trim();
    if (cookie.startsWith(prefix)) {
      return decodeURIComponent(cookie.slice(prefix.length));
    }
  }
  return null;
}

export function setConsentCookie(hasConsented) {
  const parts = [
    `${CONSENT_COOKIE_KEY}=${hasConsented ? '1' : '0'}`,
    `Max-Age=${TWENTY_YEARS_SECONDS}`,
    'Path=/',
    'SameSite=Strict',
  ];

  if (window.location.protocol === 'https:') {
    parts.push('Secure');
  }

  document.cookie = parts.join('; ');
}

export function hasConsent() {
  return getCookie(CONSENT_COOKIE_KEY) === '1';
}

export function initCookieBanner() {
  const overlay = document.getElementById('cookie-banner-overlay');
  const alertBox = document.getElementById('cookie-banner-alert');
  const agreeButton = document.getElementById('cookie-banner-agree');

  if (hasConsent()) {
    if (overlay) {
      overlay.hidden = true;
    }
    syncBodyScrollLock();
    bootstrapGtag();
    return;
  }

  if (!overlay || !alertBox || !agreeButton) {
    syncBodyScrollLock();
    return;
  }

  overlay.hidden = false;
  syncBodyScrollLock();

  let animationTimer = null;

  const triggerRipple = () => {
    window.clearTimeout(animationTimer);
    alertBox.classList.add('animate');
    animationTimer = window.setTimeout(() => {
      alertBox.classList.remove('animate');
    }, RIPPLE_DURATION_MS);
  };

  const onDocumentClickCapture = (event) => {
    if (!alertBox.contains(event.target)) {
      triggerRipple();
    }
  };

  const onAgreeClick = () => {
    window.clearTimeout(animationTimer);
    alertBox.classList.remove('animate');
    document.removeEventListener('click', onDocumentClickCapture, { capture: true });
    setConsentCookie(true);
    overlay.hidden = true;
    syncBodyScrollLock();
    bootstrapGtag();
  };

  document.addEventListener('click', onDocumentClickCapture, { capture: true });
  agreeButton.addEventListener('click', onAgreeClick);
}
