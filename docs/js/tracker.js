import { OSW_PAGE_VERSION } from './config.js';
import { sendGtagEvent } from './gtag.js';

const TRACKED_EVENTS = [
  ['click', 'click'],
  ['mouseover', 'mouseover'],
  ['mouseout', 'mouseout'],
  ['focus', 'focus'],
  ['focusout', 'focusout'],
  ['hoverChange', 'hover-change'],
  ['interactiveChange', 'interactive-change'],
  ['osThemeChange', 'os-theme-change'],
  ['themeChange', 'theme-change'],
  ['windowTitleChange', 'window-title-change'],
  ['windowStateChange', 'window-state-change'],
];

function findNearestTrackableAncestor(event) {
  const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
  return path.find(
    (node) => node instanceof HTMLElement
      && node.dataset
      && node.dataset.trackLabel
      && node.dataset.trackConfig,
  );
}

function trackEvent({ trackConfig, eventName, label, value }) {
  let parsedConfig;
  try {
    parsedConfig = JSON.parse(trackConfig);
  } catch {
    return Promise.resolve();
  }

  const actions = parsedConfig[eventName];
  if (!Array.isArray(actions)) {
    return Promise.resolve();
  }

  return Promise.all(
    actions.map(
      (action) => new Promise((resolve) => {
        sendGtagEvent(action, {
          event_category: eventName,
          event_label: label,
          event_value: value,
          transport_type: 'beacon',
          event_callback: resolve,
          osw_page_version: OSW_PAGE_VERSION,
        });
      }),
    ),
  );
}

export function initTracker() {
  const listeners = [];

  for (const [domEvent, trackedName] of TRACKED_EVENTS) {
    const handler = (event) => {
      const target = findNearestTrackableAncestor(event);
      if (!target) {
        return;
      }
      const {
        trackConfig,
        trackLabel: label,
        trackValue: value,
      } = target.dataset;

      trackEvent({
        trackConfig,
        eventName: trackedName,
        label,
        value,
      });
    };

    document.addEventListener(domEvent, handler, { capture: true });
    listeners.push([domEvent, handler]);
  }

  return function destroyTracker() {
    for (const [domEvent, handler] of listeners) {
      document.removeEventListener(domEvent, handler, { capture: true });
    }
  };
}
