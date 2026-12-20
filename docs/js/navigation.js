import { syncBodyScrollLock } from './scroll-lock.js';

const TOP_NAV_TRACK_CONFIG = JSON.stringify({
  mouseover: ['interaction', 'top-nav-interaction'],
  mouseout: ['interaction', 'top-nav-interaction'],
  focus: ['interaction', 'top-nav-interaction'],
  focusout: ['interaction', 'top-nav-interaction'],
  click: ['interaction', 'top-nav-interaction'],
});

const SCROLLED_NAV_TRACK_CONFIG = JSON.stringify({
  mouseover: ['interaction', 'scrolled-nav-interaction'],
  mouseout: ['interaction', 'scrolled-nav-interaction'],
  focus: ['interaction', 'scrolled-nav-interaction'],
  focusout: ['interaction', 'scrolled-nav-interaction'],
  click: ['interaction', 'scrolled-nav-interaction'],
});

export function initNavigation() {
  const header = document.getElementById('site-header');
  const brandLink = header ? header.querySelector('.brand-title') : null;
  const toggleBtn = document.getElementById('nav-drawer-toggle');
  const closeBtn = document.getElementById('nav-drawer-close');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const navTrackElements = header ? header.querySelectorAll('[data-nav-track="true"]') : [];

  let isScrolled = false;

  const updateScrollState = () => {
    const nextScrolled = window.scrollY > 16;
    if (nextScrolled === isScrolled) {
      return;
    }
    isScrolled = nextScrolled;
    if (header) {
      header.classList.toggle('is-scrolled', isScrolled);
    }
    const trackConfig = isScrolled ? SCROLLED_NAV_TRACK_CONFIG : TOP_NAV_TRACK_CONFIG;
    for (const el of navTrackElements) {
      el.dataset.trackConfig = trackConfig;
    }
  };

  window.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();

  const setDrawerOpen = (open) => {
    if (!toggleBtn || !drawer || !backdrop) {
      return;
    }
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.inert = !open;
    toggleBtn.setAttribute('aria-expanded', String(open));
    backdrop.hidden = !open;
    syncBodyScrollLock();
  };

  if (brandLink) {
    brandLink.addEventListener('click', (event) => {
      event.preventDefault();
      if (drawer && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      if (window.location.hash) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      }
    });
  }

  if (!toggleBtn || !drawer || !backdrop) {
    return;
  }

  drawer.inert = !drawer.classList.contains('is-open');
  syncBodyScrollLock();

  toggleBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const isCurrentlyOpen = drawer.classList.contains('is-open');
    setDrawerOpen(!isCurrentlyOpen);
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => setDrawerOpen(false));
  }

  backdrop.addEventListener('click', () => setDrawerOpen(false));

  const drawerLinks = drawer.querySelectorAll('[data-drawer-link="true"]');
  for (const link of drawerLinks) {
    link.addEventListener('click', () => setDrawerOpen(false));
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  });

  const desktopMediaQuery = window.matchMedia('(min-width: 961px)');
  const onViewportChange = (event) => {
    if (event.matches && drawer.classList.contains('is-open')) {
      setDrawerOpen(false);
    }
  };
  if (typeof desktopMediaQuery.addEventListener === 'function') {
    desktopMediaQuery.addEventListener('change', onViewportChange);
  }
}
