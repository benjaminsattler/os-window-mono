export const GTM_MEASUREMENT_ID = 'G-B0ZYPFV01T';

const INJECTED_VERSION = '__OSW_PAGE_VERSION__';

export const OSW_PAGE_VERSION = INJECTED_VERSION === '__OSW_PAGE_' + 'VERSION__'
  ? 'dev'
  : INJECTED_VERSION;

export function isDebugMode() {
  const { hostname } = window.location;
  return (
    hostname === 'localhost'
    || hostname === '127.0.0.1'
    || hostname === '[::1]'
    || OSW_PAGE_VERSION === 'dev'
  );
}
