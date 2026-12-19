# API

This React component integrates the [os-window] web component in React 18 and React 19. In this document you'll find how to talk to os-window through React.

## Properties of os-window-reactjs

All properties of os-window directly translate to a set of properties to pass to os-window-reactjs as well as an event callback prop that allows you to react to changes in the properties of the underlying os-window component.

### Mouse hover

You can enable mouse hover support by setting the `hover` prop as shown in the code example below:

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  return (
    <OsWindowReactjs
      hover
    />
  );
}

export default App;
```

If you want to listen to changes to the `hover` property of the underlying `os-window` component, then you can pass an `onHoverChange` callback prop, as shown in the code example below. The event listener function receives the `CustomEvent` whose `e.detail` object matches the `os-window` documentation for the `hoverChange` event.

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  const onHoverChange = (e) => {
    console.log(`old value was: ${e.detail.oldValue} new value is: ${e.detail.newValue}`);
  };
  return (
    <OsWindowReactjs
      onHoverChange={onHoverChange}
    />
  );
}

export default App;
```

### Interactive

You can enable interaction support by setting the `interactive` property as shown in the code example below:

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  return (
    <OsWindowReactjs
      interactive
    />
  );
}

export default App;
```

If you want to listen to changes to the `interactive` property of the underlying `os-window` component, then you can pass an `onInteractiveChange` callback prop, as shown in the code example below. The event listener function receives the `CustomEvent` whose `e.detail` object matches the `os-window` documentation for the `interactiveChange` event.

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  const onInteractiveChange = (e) => {
    console.log(`old value was: ${e.detail.oldValue} new value is: ${e.detail.newValue}`);
  };
  return (
    <OsWindowReactjs
      onInteractiveChange={onInteractiveChange}
    />
  );
}

export default App;
```

### Window State

You can change the window state by setting the `windowState` property to all values supported by your version of `os-window`, as shown in the code example below:

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  return (
    <OsWindowReactjs
      windowState="maximized"
    />
  );
}

export default App;
```

If you want to listen to changes to the `window-state` property of the underlying `os-window` component, then you can pass an `onWindowStateChange` callback prop, as shown in the code example below. The event listener function receives the `CustomEvent` whose `e.detail` object matches the `os-window` documentation for the `windowStateChange` event.

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  const onWindowStateChange = (e) => {
    console.log(`old window state was: ${e.detail.oldWindowState} new window state is: ${e.detail.newWindowState}`);
  };
  return (
    <OsWindowReactjs
      onWindowStateChange={onWindowStateChange}
    />
  );
}

export default App;
```

### Window Title

You can change the window title by setting the `windowTitle` property, as shown in the code example below:

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  return (
    <OsWindowReactjs
      windowTitle="any window title"
    />
  );
}

export default App;
```

If you want to listen to changes to the `window-title` property of the underlying `os-window` component, then you can pass an `onWindowTitleChange` callback prop, as shown in the code example below. The event listener function receives the `CustomEvent` whose `e.detail` object matches the `os-window` documentation for the `windowTitleChange` event.

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  const onWindowTitleChange = (e) => {
    console.log(`old window title was: ${e.detail.oldWindowTitle} new window title is: ${e.detail.newWindowTitle}`);
  };
  return (
    <OsWindowReactjs
      onWindowTitleChange={onWindowTitleChange}
    />
  );
}

export default App;
```

### Operating System Theme

You can change the operating system theme of the window, as shown in the code example below:

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  return (
    <OsWindowReactjs
      osTheme="mac"
    />
  );
}

export default App;
```

If you want to listen to changes to the `os-theme` property of the underlying `os-window` component, then you can pass an `onOsThemeChange` callback prop, as shown in the code example below. The event listener function receives the `CustomEvent` whose `e.detail` object matches the `os-window` documentation for the `osThemeChange` event.

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  const onOsThemeChange = (e) => {
    console.log(`old os theme was: ${e.detail.oldOsTheme} new value is: ${e.detail.newOsTheme}`);
  };
  return (
    <OsWindowReactjs
      onOsThemeChange={onOsThemeChange}
    />
  );
}

export default App;
```

### Theme

You can change the theme of the window, as shown in the code example below:

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  return (
    <OsWindowReactjs
      theme="dark"
    />
  );
}

export default App;
```

If you want to listen to changes to the `theme` property of the underlying `os-window` component, then you can pass an `onThemeChange` callback prop, as shown in the code example below. The event listener function receives the `CustomEvent` whose `e.detail` object matches the `os-window` documentation for the `themeChange` event.

```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  const onThemeChange = (e) => {
    console.log(`old theme was: ${e.detail.oldTheme} new theme is: ${e.detail.newTheme}`);
  };
  return (
    <OsWindowReactjs
      onThemeChange={onThemeChange}
    />
  );
}

export default App;
```

[os-window]:https://github.com/benjaminsattler/os-window-mono/
