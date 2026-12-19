# OS-Window Reactjs Component
[![push-trigger](https://github.com/benjaminsattler/os-window-mono/actions/workflows/trigger-push.yml/badge.svg)](https://github.com/benjaminsattler/os-window-mono/actions/workflows/trigger-push.yml)
![MIT License](https://img.shields.io/github/license/benjaminsattler/os-window-mono)
![npm Bundle Size](https://img.shields.io/bundlephobia/min/os-window-reactjs)
![npm Version](https://img.shields.io/npm/v/os-window-reactjs)

> A React (18 & 19) wrapper around [os-window] which provides support for React events and properties.

## Getting started

Choose any of the following methods to get started. You also need to install the actual [os-window] library alongside `react` and `react-dom`.

### Install via node package manager

Run the following command in your command line to add both `os-window` and `os-window-reactjs` to your project:
```shell
# for pnpm
> pnpm add os-window os-window-reactjs

# for npm
> npm install os-window os-window-reactjs

# for Yarn
> yarn add os-window os-window-reactjs
```

#### Including the base library

In your application entrypoint you need to include the library `os-window`. Afterwards you can use the React component as shown in the example section:

```jsx
import { createRoot } from 'react-dom/client';
import 'os-window';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

### Inclusion in the Browser

You can also directly include the JavaScript module in the browser using an import map (for React 18 or 19 ESM builds) and the `browser.js` entrypoint:

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <script type="importmap">
      {
        "imports": {
          "react": "https://esm.sh/react@19",
          "react-dom/client": "https://esm.sh/react-dom@19/client"
        }
      }
    </script>
    <script type="module" src="node_modules/os-window/main.js"></script>
    <script type="module" src="node_modules/os-window-reactjs/browser.js"></script>
  </head>
  <body>
    <div id="app"></div>
    <script type="module">
      import React from 'react';
      import { createRoot } from 'react-dom/client';

      const root = createRoot(document.querySelector('#app'));
      root.render(
        React.createElement(
          window.OsWindowReact,
          { windowTitle: 'Random Cat Pic' },
          React.createElement('img', {
            src: 'https://placekitten.com/250/250',
          }),
        ),
      );
    </script>
  </body>
</html>
```

### Use the CDN
This project is also published to the CDN unpkg, which enables you to skip any local module installation when including this module in your webpage. Don't forget to also include `os-window` and map `react` / `react-dom/client` via an import map:

```html
<script type="importmap">
  {
    "imports": {
      "react": "https://esm.sh/react@19",
      "react-dom/client": "https://esm.sh/react-dom@19/client"
    }
  }
</script>

<!-- Include specific version (recommended) -->
<script type="module" src="https://unpkg.com/os-window@0.4.1"></script>
<script type="module" src="https://unpkg.com/os-window-reactjs@0.4.1/browser.js"></script>

<!-- Include latest version (not recommended) -->
<script type="module" src="https://unpkg.com/os-window"></script>
<script type="module" src="https://unpkg.com/os-window-reactjs/browser.js"></script>
```

For more information have a look at the [Installation Guide](./doc/installation.md) or the detailed [documentation](./doc/index.md).

## Demo
Try the latest version of os-window-reactjs online at <a href="https://bit.ly/3eYBYkU" target="_blank">https://bit.ly/3eYBYkU</a>!

## Examples

This example creates a non-interactive window with light macos theme
```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  return (
    <OsWindowReactjs
      windowTitle="Random Cat Pic"
    >
      <img src="https://placekitten.com/250/250" />
    </OsWindowReactjs>
  );
}

export default App;
```

![mac light theme](./doc/img/macos-light.png)
![mac dark theme](./doc/img/macos-dark.png)

The next example creates a fully interactive window with dark macos theme
```jsx
import 'os-window';
import OsWindowReactjs from 'os-window-reactjs';

function App() {
  return (
    <OsWindowReactjs
      hover
      interactive
      osTheme="mac"
      theme="dark"
      windowState="maximized"
      windowTitle="Random Cat Pic"
    >
      <img src="https://placekitten.com/250/250" />
    </OsWindowReactjs>
  );
}

export default App;
```
## Requirements

  - os-window: Ver. >= 0.4.1
  - React & ReactDOM: Ver. ^18.0.0 || ^19.0.0
  - Browsers:
    - IE: not supported
    - Edge: Ver. >= 89
    - Firefox: Ver. >= 108
    - Chrome: Ver. >= 89
    - Safari: Ver. >= 16.4
    - Opera: Ver. >= 75

## Documentation

Find more detailed information in the [documentation](./doc/index.md).

## Contributing
If you have any ideas, just [open an issue][issues] and tell me what you think.

If you find any bugs, just [open an issue][issues] and let me know. Or go right ahead and create a [pull request][pulls].

If you'd like to contribute, please fork the repository and make changes as
you'd like. Pull requests are warmly welcome.

## Licensing

This project is licensed under MIT license. You'll find a copy of the MIT license in the file [LICENSE](./LICENSE).

[issues]:https://github.com/benjaminsattler/os-window-mono/issues/new
[pulls]:https://github.com/benjaminsattler/os-window-mono/pulls
[os-window]:https://github.com/benjaminsattler/os-window-mono/
