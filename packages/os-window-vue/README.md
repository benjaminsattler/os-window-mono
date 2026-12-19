# OS-Window Vue Component
[![push-trigger](https://github.com/benjaminsattler/os-window-mono/actions/workflows/trigger-push.yml/badge.svg)](https://github.com/benjaminsattler/os-window-mono/actions/workflows/trigger-push.yml)
![MIT License](https://img.shields.io/github/license/benjaminsattler/os-window-mono)
![npm Bundle Size](https://img.shields.io/bundlephobia/min/os-window-vue)
![npm Version](https://img.shields.io/npm/v/os-window-vue)

> A Vue 3 wrapper around [os-window] which provides support for Vue events and properties.

## Getting started

Choose any of the following methods to get started. You also need to install the actual [os-window] library.

### Install via node package manager

Run the following command in your command line to add both os-window and os-window-vue to your project:
```shell
# for pnpm
> pnpm add os-window os-window-vue

# for npm
> npm install os-window os-window-vue

# for Yarn
> yarn add os-window os-window-vue
```

#### Including the base library and registering the plugin

In your application entrypoint you need to include the library `os-window`. You can register `os-window-vue` globally via `app.use(...)` or import it locally in your components:

```javascript
import { createApp } from 'vue';
import 'os-window';
import OsWindowVue from 'os-window-vue';
import App from './App.vue';

const app = createApp(App);
app.use(OsWindowVue);
app.mount('#app');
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
          "vue": "./node_modules/vue/dist/vue.esm-browser.js"
        }
      }
    </script>
    <script type="module" src="node_modules/os-window/main.js"></script>
    <script type="module" src="node_modules/os-window-vue/browser.js"></script>
  </head>
  <body>
    <div id="app">
      <os-window-vue
        window-title="Random Cat Pic"
      >
        <img src="https://placekitten.com/250/250">
      </os-window-vue>
    </div>
    <script type="module">
      import { createApp } from 'vue';

      const app = createApp({});
      app.use(window.OsWindowVue);
      app.mount('#app');
    </script>
  </body>
</html>
```

### Use the CDN
This project is also published to the CDN unpkg, which enables you to skip any local module installation when including this module in your webpage. Don't forget to also include `os-window` and map `vue` via an import map:

```html
<script type="importmap">
  {
    "imports": {
      "vue": "https://unpkg.com/vue@3/dist/vue.esm-browser.js"
    }
  }
</script>

<!-- Include specific version (recommended) -->
<script type="module" src="https://unpkg.com/os-window@0.4.1"></script>
<script type="module" src="https://unpkg.com/os-window-vue@0.4.1/browser.js"></script>

<!-- Include latest version (not recommended) -->
<script type="module" src="https://unpkg.com/os-window"></script>
<script type="module" src="https://unpkg.com/os-window-vue/browser.js"></script>
```

For more information have a look at the [Installation Guide](./doc/installation.md) or the detailed [documentation](./doc/index.md).

## Demo
Try the latest version of os-window-vue online at [https://bit.ly/2xXWUYg](https://bit.ly/2xXWUYg)!

## Examples

This example creates a non-interactive window with light macos theme
```html
<template>
  <os-window-vue
    :window-title="'Random Cat Pic'"
  >
    <img src="https://placekitten.com/250/250">
  </os-window-vue>
</template>

<script>
  import OsWindowVue from 'os-window-vue';

  export default {
    components: {
      OsWindowVue,
    },
  };
</script>
```

![mac light theme](./doc/img/macos-light.png)
![mac dark theme](./doc/img/macos-dark.png)

The next example creates a fully interactive window with dark macos theme
```html
<template>
  <os-window-vue
      :hover="true"
      :interactive="true"
      :os-theme="'mac'"
      :theme="'dark'"
      :window-state="'maximized'"
      :window-title="'Random Cat Pic'"
  >
    <img src="https://placekitten.com/250/250">
  </os-window-vue>
</template>

<script>
  import OsWindowVue from 'os-window-vue';

  export default {
    components: {
      OsWindowVue,
    },
  };
</script>
```
## Requirements

  - os-window: Ver. >= 0.4.1
  - Vue: Ver. >= 3.0.0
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
