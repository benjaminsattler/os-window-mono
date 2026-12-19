## Installation

Choose any of the following methods to get started. You also need to install the actual [os-window] library alongside `react` and `react-dom` (React 18 or 19).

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

In your application entrypoint you need to include the library `os-window`. Afterwards you can render your React application using `createRoot`:

```jsx
import { createRoot } from 'react-dom/client';
import 'os-window';
import App from './App';

createRoot(document.getElementById('root')).render(<App />);
```

### Inclusion in the Browser

You can also directly include the JavaScript module in the browser using an import map and the `browser.js` entrypoint:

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

## Basic Usage

This example creates a non-interactive window with light macos theme:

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

[os-window]:https://github.com/benjaminsattler/os-window-mono/
