import { initAnchors } from './anchors.js';
import { initCookieBanner } from './cookie-banner.js';
import { initDemoPanel } from './demo-panel.js';
import { initNavigation } from './navigation.js';
import { initTooltips } from './tooltips.js';
import { initTracker } from './tracker.js';

function bootstrap() {
  initAnchors();
  initNavigation();
  initDemoPanel();
  initTooltips();
  initTracker();
  initCookieBanner();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
