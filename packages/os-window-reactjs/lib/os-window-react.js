const EVENT_MAP = [
  ['hoverChange', 'onHoverChange'],
  ['interactiveChange', 'onInteractiveChange'],
  ['osThemeChange', 'onOsThemeChange'],
  ['themeChange', 'onThemeChange'],
  ['windowStateChange', 'onWindowStateChange'],
  ['windowTitleChange', 'onWindowTitleChange'],
];

const noop = () => {};

export default function createOsWindowReact(React) {
  const useIsomorphicLayoutEffect = typeof window !== 'undefined'
    ? React.useLayoutEffect
    : React.useEffect;

  function OsWindowReact({
    hover = false,
    interactive = false,
    osTheme = 'mac',
    theme = 'light',
    windowState = 'maximized',
    windowTitle = '',
    onHoverChange = noop,
    onInteractiveChange = noop,
    onOsThemeChange = noop,
    onThemeChange = noop,
    onWindowStateChange = noop,
    onWindowTitleChange = noop,
    children,
  } = {}) {
    const osWindowRef = React.useRef(null);
    const handlersRef = React.useRef({
      onHoverChange,
      onInteractiveChange,
      onOsThemeChange,
      onThemeChange,
      onWindowStateChange,
      onWindowTitleChange,
    });

    handlersRef.current = {
      onHoverChange,
      onInteractiveChange,
      onOsThemeChange,
      onThemeChange,
      onWindowStateChange,
      onWindowTitleChange,
    };

    useIsomorphicLayoutEffect(() => {
      const element = osWindowRef.current;
      if (!element) {
        return undefined;
      }

      const listeners = EVENT_MAP.map(([eventName, propName]) => {
        const listener = (event) => {
          const handler = handlersRef.current[propName];
          if (typeof handler === 'function') {
            handler(event);
          }
        };
        element.addEventListener(eventName, listener);
        return [eventName, listener];
      });

      return () => {
        listeners.forEach(([eventName, listener]) => {
          element.removeEventListener(eventName, listener);
        });
      };
    }, []);

    return React.createElement(
      'os-window',
      {
        hover: hover ? 'hover' : null,
        interactive: interactive ? 'interactive' : null,
        'os-theme': osTheme ?? 'mac',
        theme: theme ?? 'light',
        'window-state': windowState ?? 'maximized',
        'window-title': windowTitle ?? '',
        ref: osWindowRef,
      },
      children,
    );
  }

  OsWindowReact.displayName = 'OsWindowReact';

  return OsWindowReact;
}
