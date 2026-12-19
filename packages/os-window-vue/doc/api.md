# API

This Vue 3 component integrates the [os-window] web component. In this document you'll find how to talk to os-window through Vue.

## Plugin Registration

You can register `os-window-vue` globally on your Vue 3 app instance using `app.use(...)`:

```javascript
import { createApp } from 'vue';
import 'os-window';
import OsWindowVue from 'os-window-vue';
import App from './App.vue';

const app = createApp(App);
app.use(OsWindowVue);
app.mount('#app');
```

## Properties of os-window-vue

All properties of os-window directly translate to a set of properties to pass to os-window-vue as well as an event that allows you to react to changes in the properties of the underlying os-window component. Any additional fallthrough attributes (such as `class`, `style`, or `id`) are forwarded directly to the underlying `<os-window>` element.

### Mouse hover

You can enable mouse hover support by setting the `hover` property to `true`, as shown in the code example below:

```vue
<template>
  <os-window-vue
      :hover="true"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
};
</script>
```

If you want to listen to changes to the `hover` property of the underlying `os-window` component, then you can listen to the `hover-change` event, as shown in the code example below. The event listener function will receive the `e.detail`-object like it is documented in the `os-window` documentation for the `hoverChange` event.

```vue
<template>
  <os-window-vue
      @hover-change="onHoverChange"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
    methods: {
        onHoverChange(e) {
            console.log(`old value was: ${e.oldValue} new value is: ${e.newValue}`);
        },
    },
};
</script>
```

### Interactive

You can enable interaction support by setting the `interactive` property to `true`, as shown in the code example below:

```vue
<template>
  <os-window-vue
      :interactive="true"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
};
</script>
```

If you want to listen to changes to the `interactive` property of the underlying `os-window` component, then you can listen to the `interactive-change` event, as shown in the code example below. The event listener function will receive the `e.detail`-object like it is documented in the `os-window` documentation for the `interactiveChange` event.

```vue
<template>
  <os-window-vue
      @interactive-change="onInteractiveChange"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
    methods: {
        onInteractiveChange(e) {
            console.log(`old value was: ${e.oldValue} new value is: ${e.newValue}`);
        },
    },
};
</script>
```

### Window State

You can change the window state by setting the `window-state` property to all values supported by your version of `os-window`, as shown in the code example below:

```vue
<template>
  <os-window-vue
      :window-state="'maximized'"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
};
</script>
```

If you want to listen to changes to the `window-state` property of the underlying `os-window` component, then you can listen to the `window-state-change` event, as shown in the code example below. The event listener function will receive the `e.detail`-object like it is documented in the `os-window` documentation for the `windowStateChange` event.

```vue
<template>
  <os-window-vue
      @window-state-change="onWindowStateChange"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
    methods: {
        onWindowStateChange(e) {
            console.log(`old window state was: ${e.oldWindowState} new window state is: ${e.newWindowState}`);
        },
    },
};
</script>
```

### Window Title

You can change the window title by setting the `window-title` property, as shown in the code example below:

```vue
<template>
  <os-window-vue
      :window-title="'My window title'"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
};
</script>
```

If you want to listen to changes to the `window-title` property of the underlying `os-window` component, then you can listen to the `window-title-change` event, as shown in the code example below. The event listener function will receive the `e.detail`-object like it is documented in the `os-window` documentation for the `windowTitleChange` event.

```vue
<template>
  <os-window-vue
      @window-title-change="onWindowTitleChange"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
    methods: {
        onWindowTitleChange(e) {
            console.log(`old window title was: ${e.oldWindowTitle} new window title is: ${e.newWindowTitle}`);
        },
    },
};
</script>
```

### Operating System Theme

You can change the operating system theme of the window, as shown in the code example below:

```vue
<template>
  <os-window-vue
      :os-theme="'mac'"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
};
</script>
```

If you want to listen to changes to the `os-theme` property of the underlying `os-window` component, then you can listen to the `os-theme-change` event, as shown in the code example below. The event listener function will receive the `e.detail`-object like it is documented in the `os-window` documentation for the `osThemeChange` event.

```vue
<template>
  <os-window-vue
      @os-theme-change="onOsThemeChange"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
    methods: {
        onOsThemeChange(e) {
            console.log(`old os theme was: ${e.oldOsTheme} new os theme is: ${e.newOsTheme}`);
        },
    },
};
</script>
```

### Theme

You can change the theme of the window, as shown in the code example below:

```vue
<template>
  <os-window-vue
      :theme="'dark'"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
};
</script>
```

If you want to listen to changes to the `theme` property of the underlying `os-window` component, then you can listen to the `theme-change` event, as shown in the code example below. The event listener function will receive the `e.detail`-object like it is documented in the `os-window` documentation for the `themeChange` event.

```vue
<template>
  <os-window-vue
      @theme-change="onThemeChange"
  ></os-window-vue>
</template>

<script>
import OsWindowVue from 'os-window-vue';

export default {
    name: 'App',
    components: {
        OsWindowVue,
    },
    methods: {
        onThemeChange(e) {
            console.log(`old theme was: ${e.oldTheme} new theme is: ${e.newTheme}`);
        },
    },
};
</script>
```

[os-window]:https://github.com/benjaminsattler/os-window-mono/
