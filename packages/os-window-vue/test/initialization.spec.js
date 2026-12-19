import { createApp, h } from 'vue';
import { mount } from '@vue/test-utils';
import OsWindowVue, { install } from '../main.js';

describe('initialization', () => {
  let sut;
  afterEach(() => {
    if (sut) {
      sut.unmount();
      sut = null;
    }
  });

  describe('browser export', () => {
    it('exposes OsWindowVue on window', () => {
      chai.expect(window.OsWindowVue).to.equal(OsWindowVue);
    });
  });

  describe('plugin install', () => {
    it('registers os-window-vue component and custom element check via app.use', () => {
      const container = document.createElement('div');
      document.body.appendChild(container);
      const app = createApp({
        template: '<os-window-vue window-title="Plugin Title"><p>plugin content</p></os-window-vue>',
      });
      app.use({ install });
      app.mount(container);

      const osWindowInstance = container.querySelector('os-window');
      chai.expect(osWindowInstance).to.not.equal(null);
      chai.expect(osWindowInstance.windowTitle).to.equal('Plugin Title');
      chai.expect(osWindowInstance.innerHTML).to.contain('<p>plugin content</p>');
      chai.expect(app.config.compilerOptions.isCustomElement('os-window')).to.equal(true);

      app.unmount();
      container.remove();
    });
  });

  describe('windowTitle', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = 'expected prop value';
        sut = mount(OsWindowVue, {
          props: {
            windowTitle: expectedPropValue,
          },
        });

        const osWindowInstance = sut.element;

        chai.expect(sut.vm.windowTitle).to.equal(expectedPropValue);
        chai.expect(sut.vm.windowTitle).to.equal(osWindowInstance.windowTitle);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        sut = mount(OsWindowVue);

        const osWindow = customElements.get('os-window');
        chai.expect(sut.vm.windowTitle).to.equal(osWindow.defaultWindowTitle);
      });
    });
  });

  describe('windowState', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = 'minimized';
        sut = mount(OsWindowVue, {
          props: {
            windowState: expectedPropValue,
          },
        });

        const osWindowInstance = sut.element;

        chai.expect(sut.vm.windowState).to.equal(expectedPropValue);
        chai.expect(sut.vm.windowState).to.equal(osWindowInstance.windowState);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        sut = mount(OsWindowVue);

        const osWindow = customElements.get('os-window');
        chai.expect(sut.vm.windowState).to.equal(osWindow.defaultWindowState);
      });
    });
  });

  describe('theme', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = 'dark';
        sut = mount(OsWindowVue, {
          props: {
            theme: expectedPropValue,
          },
        });

        const osWindowInstance = sut.element;

        chai.expect(sut.vm.theme).to.equal(expectedPropValue);
        chai.expect(sut.vm.theme).to.equal(osWindowInstance.theme);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        sut = mount(OsWindowVue);

        const osWindow = customElements.get('os-window');
        chai.expect(sut.vm.theme).to.equal(osWindow.defaultTheme);
      });
    });
  });

  describe('osTheme', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = 'mac';
        sut = mount(OsWindowVue, {
          props: {
            osTheme: expectedPropValue,
          },
        });

        const osWindowInstance = sut.element;

        chai.expect(sut.vm.osTheme).to.equal(expectedPropValue);
        chai.expect(sut.vm.osTheme).to.equal(osWindowInstance.osTheme);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        sut = mount(OsWindowVue);

        const osWindow = customElements.get('os-window');
        chai.expect(sut.vm.osTheme).to.equal(osWindow.defaultOsTheme);
      });
    });
  });

  describe('hover', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = true;
        sut = mount(OsWindowVue, {
          props: {
            hover: expectedPropValue,
          },
        });

        const osWindowInstance = sut.element;

        chai.expect(sut.vm.hover).to.equal(expectedPropValue);
        chai.expect(sut.vm.hover).to.equal(osWindowInstance.hover);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        sut = mount(OsWindowVue);

        const osWindowInstance = sut.element;

        chai.expect(sut.vm.hover).to.equal(false);
        chai.expect(sut.vm.hover).to.equal(osWindowInstance.hover);
      });
    });
  });

  describe('interactive', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = true;
        sut = mount(OsWindowVue, {
          props: {
            interactive: expectedPropValue,
          },
        });

        const osWindowInstance = sut.element;

        chai.expect(sut.vm.interactive).to.equal(expectedPropValue);
        chai.expect(sut.vm.interactive).to.equal(osWindowInstance.interactive);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        sut = mount(OsWindowVue);

        const osWindowInstance = sut.element;
        chai.expect(sut.vm.interactive).to.equal(false);
        chai.expect(sut.vm.interactive).to.equal(osWindowInstance.interactive);
      });
    });
  });

  describe('fallthrough attributes', () => {
    it('forwards extra attributes to os-window', () => {
      sut = mount(OsWindowVue, {
        attrs: {
          id: 'custom-window',
          class: 'extra-class',
          'data-testid': 'demo',
        },
      });

      const osWindowInstance = sut.element;
      chai.expect(osWindowInstance.getAttribute('id')).to.equal('custom-window');
      chai.expect(osWindowInstance.classList.contains('extra-class')).to.equal(true);
      chai.expect(osWindowInstance.getAttribute('data-testid')).to.equal('demo');
    });
  });

  describe('window contents', () => {
    it('is displayed in the window', () => {
      const expected = '<p>hello world</p>';
      sut = mount(OsWindowVue, {
        slots: {
          default: () => h('p', 'hello world'),
        },
      });
      chai.expect(sut.html()).to.contain(expected);
    });
  });
});
