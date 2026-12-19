import { h } from 'vue';

const OsWindowVue = {
  name: 'OsWindowVue',
  props: {
    windowTitle: {
      type: String,
      default: '',
    },
    hover: {
      type: Boolean,
      default: false,
    },
    interactive: {
      type: Boolean,
      default: false,
    },
    theme: {
      type: String,
      default: 'light',
    },
    osTheme: {
      type: String,
      default: 'mac',
    },
    windowState: {
      type: String,
      default: 'maximized',
    },
  },
  emits: [
    'window-title-change',
    'window-state-change',
    'hover-change',
    'interactive-change',
    'theme-change',
    'os-theme-change',
  ],
  render() {
    return h(
      'os-window',
      {
        'window-title': this.windowTitle,
        'window-state': this.windowState,
        hover: this.hover ? 'hover' : null,
        interactive: this.interactive ? 'interactive' : null,
        theme: this.theme,
        'os-theme': this.osTheme,
        'on:windowTitleChange': ($event) => this.$emit('window-title-change', $event.detail),
        'on:windowStateChange': ($event) => this.$emit('window-state-change', $event.detail),
        'on:hoverChange': ($event) => this.$emit('hover-change', $event.detail),
        'on:interactiveChange': ($event) => this.$emit('interactive-change', $event.detail),
        'on:themeChange': ($event) => this.$emit('theme-change', $event.detail),
        'on:osThemeChange': ($event) => this.$emit('os-theme-change', $event.detail),
      },
      this.$slots.default?.(),
    );
  },
};

export default OsWindowVue;
