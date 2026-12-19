## Installation

Choose any of the following methods to get started. You also need to install the actual [os-window][os-window] library.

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

In your application entrypoint you need to include the library `os-window`. You can register `os-window-vue` globally via Vue 3's `app.use(...)` plugin API or import it locally in your components:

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

## Basic Usage

This example creates a non-interactive window with light macos theme:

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

[os-window]:https://github.com/benjaminsattler/os-window-mono/
