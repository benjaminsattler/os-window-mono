import { nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import OsWindowVue from '../main.js';

describe('events', () => {
  let sut;
  afterEach(() => {
    if (sut) {
      sut.unmount();
      sut = null;
    }
  });

  describe('hover-change', () => {
    it('fires when os-window hover changes', () => {
      sut = mount(OsWindowVue);

      const osWindowInstance = sut.element;

      osWindowInstance.hover = true;
      chai.expect(sut.emitted()).to.have.property('hover-change');
    });

    it('fires when hover data changes', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ hover: true });
      chai.expect(sut.emitted()).to.have.property('hover-change');
    });

    it('has correct event details', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ hover: true });
      await sut.setProps({ hover: false });
      const actualEvent = sut.emitted('hover-change').pop().pop();
      chai.expect(actualEvent).to.have.property('oldValue');
      chai.expect(actualEvent).to.have.property('newValue');
      chai.expect(actualEvent.oldValue).to.equal(true);
      chai.expect(actualEvent.newValue).to.equal(false);
    });
  });

  describe('interactive-change', () => {
    it('fires when os-window interactive changes', () => {
      sut = mount(OsWindowVue);

      const osWindowInstance = sut.element;

      osWindowInstance.interactive = true;
      chai.expect(sut.emitted()).to.have.property('interactive-change');
    });

    it('fires when interactive data changes', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ interactive: true });
      chai.expect(sut.emitted()).to.have.property('interactive-change');
    });

    it('has correct event details', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ interactive: true });
      await sut.setProps({ interactive: false });
      const actualEvent = sut.emitted('interactive-change').pop().pop();
      chai.expect(actualEvent).to.have.property('oldValue');
      chai.expect(actualEvent).to.have.property('newValue');
      chai.expect(actualEvent.oldValue).to.equal(true);
      chai.expect(actualEvent.newValue).to.equal(false);
    });
  });

  describe('theme-change', () => {
    it('fires when os-window theme changes', () => {
      sut = mount(OsWindowVue);

      const osWindowInstance = sut.element;

      osWindowInstance.theme = 'dark';
      chai.expect(sut.emitted()).to.have.property('theme-change');
    });

    it('fires when theme data changes', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ theme: 'dark' });
      chai.expect(sut.emitted()).to.have.property('theme-change');
    });

    it('has correct event details', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ theme: 'dark' });
      await sut.setProps({ theme: 'light' });
      const actualEvent = sut.emitted('theme-change').pop().pop();
      chai.expect(actualEvent).to.have.property('oldTheme');
      chai.expect(actualEvent).to.have.property('newTheme');
      chai.expect(actualEvent.oldTheme).to.equal('dark');
      chai.expect(actualEvent.newTheme).to.equal('light');
    });
  });

  const { supportedOsThemes } = customElements.get('os-window');
  if (supportedOsThemes.length > 1) {
    describe('os-theme-change', () => {
      supportedOsThemes.forEach((osTheme) => {
        it(`fires when os-window osTheme changes to ${osTheme}`, async () => {
          sut = mount(OsWindowVue, {
            props: {
              osTheme: customElements.get('os-window').supportedOsThemes.find((s) => s !== osTheme),
            },
          });
          const osWindowInstance = sut.element;
          osWindowInstance.osTheme = osTheme;
          await nextTick();
          chai.expect(sut.emitted()['os-theme-change'].length).to.equal(1);
        });
      });

      supportedOsThemes.forEach((osTheme) => {
        it(`fires when osTheme data changes to ${osTheme}`, async () => {
          sut = mount(OsWindowVue, {
            props: {
              osTheme: customElements.get('os-window').supportedOsThemes.find((s) => s !== osTheme),
            },
          });
          await sut.setProps({ osTheme });
          chai.expect(sut.emitted()['os-theme-change'].length).to.equal(1);
        });
      });

      it('has correct event details', async () => {
        sut = mount(OsWindowVue);

        await sut.setProps({ osTheme: 'win-xp' });
        const actualEvent = sut.emitted('os-theme-change').pop().pop();
        chai.expect(actualEvent).to.have.property('oldOsTheme');
        chai.expect(actualEvent).to.have.property('newOsTheme');
        chai.expect(actualEvent.oldOsTheme).to.equal('mac');
        chai.expect(actualEvent.newOsTheme).to.equal('win-xp');
      });
    });
  }

  describe('window-state', () => {
    it('fires when os-window windowState changes', () => {
      sut = mount(OsWindowVue);

      const osWindowInstance = sut.element;

      osWindowInstance.windowState = 'minimized';
      chai.expect(sut.emitted()).to.have.property('window-state-change');
    });

    it('fires when os-window windowState data changes', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ windowState: 'minimized' });
      chai.expect(sut.emitted()).to.have.property('window-state-change');
    });

    it('has correct event details', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ windowState: 'maximized' });
      await sut.setProps({ windowState: 'minimized' });
      const actualEvent = sut.emitted('window-state-change').pop().pop();
      chai.expect(actualEvent).to.have.property('oldWindowState');
      chai.expect(actualEvent).to.have.property('newWindowState');
      chai.expect(actualEvent.oldWindowState).to.equal('maximized');
      chai.expect(actualEvent.newWindowState).to.equal('minimized');
    });
  });

  describe('window-title', () => {
    it('fires when os-window windowTitle changes', () => {
      sut = mount(OsWindowVue);

      const osWindowInstance = sut.element;

      osWindowInstance.windowTitle = 'new window title';
      chai.expect(sut.emitted()).to.have.property('window-title-change');
    });

    it('fires when os-window windowTitle data changes', async () => {
      sut = mount(OsWindowVue);

      await sut.setProps({ windowTitle: 'new window title' });
      chai.expect(sut.emitted()).to.have.property('window-title-change');
    });

    it('has correct event details', async () => {
      sut = mount(OsWindowVue);

      const oldWindowTitle = 'old window title';
      const newWindowTitle = 'new window title';

      await sut.setProps({ windowTitle: oldWindowTitle });
      await sut.setProps({ windowTitle: newWindowTitle });
      const actualEvent = sut.emitted('window-title-change').pop().pop();
      chai.expect(actualEvent).to.have.property('oldWindowTitle');
      chai.expect(actualEvent).to.have.property('newWindowTitle');
      chai.expect(actualEvent.oldWindowTitle).to.equal(oldWindowTitle);
      chai.expect(actualEvent.newWindowTitle).to.equal(newWindowTitle);
    });
  });
});
