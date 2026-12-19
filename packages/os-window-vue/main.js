import * as lib from './lib/index.js';

const {
  OsWindowVue,
} = lib;

export function install(app) {
  app.component('os-window-vue', OsWindowVue);
  const compilerOptionsDescriptor = app.config
    ? Object.getOwnPropertyDescriptor(app.config, 'compilerOptions')
    : null;
  if (compilerOptionsDescriptor && !compilerOptionsDescriptor.get && app.config.compilerOptions) {
    const prevIsCustomElement = app.config.compilerOptions.isCustomElement;
    app.config.compilerOptions.isCustomElement = (tag) => (
      tag === 'os-window'
      || (typeof prevIsCustomElement === 'function' && prevIsCustomElement(tag))
    );
  }
}

OsWindowVue.install = install;

export default OsWindowVue;
