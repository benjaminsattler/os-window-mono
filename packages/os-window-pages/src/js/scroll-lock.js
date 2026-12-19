export function syncBodyScrollLock() {
  const cookieOverlay = document.getElementById('cookie-banner-overlay');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const isCookieBannerVisible = Boolean(cookieOverlay && !cookieOverlay.hidden);
  const isDrawerOpen = Boolean(mobileDrawer && mobileDrawer.classList.contains('is-open'));
  const shouldLock = isCookieBannerVisible || isDrawerOpen;

  document.documentElement.classList.toggle('has-modal-open', shouldLock);
  document.body.classList.toggle('has-modal-open', shouldLock);
}
