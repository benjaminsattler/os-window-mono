import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import OsWindowReact from '../main.js';

describe('events', () => {
  let container;
  let root;

  const renderElement = (element) => {
    flushSync(() => {
      root.render(element);
    });
  };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    flushSync(() => {
      root.unmount();
    });
    container.remove();
    container = null;
    root = null;
  });

  describe('hover-change', () => {
    it('fires when os-window hover changes', () => new Promise((resolve) => {
      renderElement(React.createElement(OsWindowReact, {
        onHoverChange: () => resolve(),
      }));
      const osWindowInstance = container.querySelector('os-window');
      osWindowInstance.hover = true;
    }));

    it('fires when hover data changes', () => new Promise((resolve) => {
      const props = {
        hover: false,
        onHoverChange: () => resolve(),
      };
      renderElement(React.createElement(OsWindowReact, props));
      renderElement(React.createElement(OsWindowReact, {
        ...props,
        hover: true,
      }));
    }));

    it('has correct event details', async () => {
      const p = new Promise((resolve) => {
        const props = {
          hover: false,
          onHoverChange: (e) => resolve(e),
        };
        renderElement(React.createElement(OsWindowReact, props));
        renderElement(React.createElement(OsWindowReact, {
          ...props,
          hover: true,
        }));
      });
      const actualEvent = await p;
      chai.expect(actualEvent.constructor).to.equal(CustomEvent);
      chai.expect(actualEvent.type).to.equal('hoverChange');
      chai.expect(actualEvent.detail).to.have.property('oldValue');
      chai.expect(actualEvent.detail).to.have.property('newValue');
      chai.expect(actualEvent.detail.oldValue).to.equal(false);
      chai.expect(actualEvent.detail.newValue).to.equal(true);
    });
  });

  describe('interactive-change', () => {
    it('fires when os-window interactive changes', () => new Promise((resolve) => {
      renderElement(React.createElement(OsWindowReact, {
        onInteractiveChange: () => resolve(),
      }));
      const osWindowInstance = container.querySelector('os-window');
      osWindowInstance.interactive = true;
    }));

    it('fires when interactive data changes', () => new Promise((resolve) => {
      const props = {
        interactive: false,
        onInteractiveChange: () => resolve(),
      };
      renderElement(React.createElement(OsWindowReact, props));
      renderElement(React.createElement(OsWindowReact, {
        ...props,
        interactive: true,
      }));
    }));

    it('has correct event details', async () => {
      const p = new Promise((resolve) => {
        const props = {
          interactive: true,
          onInteractiveChange: (e) => resolve(e),
        };
        renderElement(React.createElement(OsWindowReact, props));
        renderElement(React.createElement(OsWindowReact, {
          ...props,
          interactive: false,
        }));
      });
      const actualEvent = await p;
      chai.expect(actualEvent.constructor).to.equal(CustomEvent);
      chai.expect(actualEvent.type).to.equal('interactiveChange');
      chai.expect(actualEvent.detail).to.have.property('oldValue');
      chai.expect(actualEvent.detail).to.have.property('newValue');
      chai.expect(actualEvent.detail.oldValue).to.equal(true);
      chai.expect(actualEvent.detail.newValue).to.equal(false);
    });
  });

  describe('theme-change', () => {
    it('fires when os-window theme changes', () => new Promise((resolve) => {
      renderElement(React.createElement(OsWindowReact, {
        onThemeChange: () => resolve(),
      }));
      const osWindowInstance = container.querySelector('os-window');
      osWindowInstance.theme = 'dark';
    }));

    it('fires when theme data changes', () => new Promise((resolve) => {
      const props = {
        theme: 'light',
        onThemeChange: () => resolve(),
      };
      renderElement(React.createElement(OsWindowReact, props));
      renderElement(React.createElement(OsWindowReact, {
        ...props,
        theme: 'dark',
      }));
    }));

    it('has correct event details', async () => {
      const p = new Promise((resolve) => {
        const props = {
          theme: 'dark',
          onThemeChange: (e) => resolve(e),
        };
        renderElement(React.createElement(OsWindowReact, props));
        renderElement(React.createElement(OsWindowReact, {
          ...props,
          theme: 'light',
        }));
      });
      const actualEvent = await p;
      chai.expect(actualEvent.constructor).to.equal(CustomEvent);
      chai.expect(actualEvent.type).to.equal('themeChange');
      chai.expect(actualEvent.detail).to.have.property('oldTheme');
      chai.expect(actualEvent.detail).to.have.property('newTheme');
      chai.expect(actualEvent.detail.oldTheme).to.equal('dark');
      chai.expect(actualEvent.detail.newTheme).to.equal('light');
    });
  });

  describe('os-theme-change', () => {
    const supported = customElements.get('os-window').supportedOsThemes;
    supported.forEach((expected) => {
      it(`fires when os-window osTheme changes to ${expected}`, () => new Promise((resolve) => {
        renderElement(React.createElement(OsWindowReact, {
          onOsThemeChange: () => resolve(),
          osTheme: supported.find((osTheme) => osTheme !== expected),
        }));
        const osWindowInstance = container.querySelector('os-window');
        osWindowInstance.osTheme = expected;
      }));

      it(`fires when osTheme data changes to ${expected}`, () => new Promise((resolve) => {
        const props = {
          onOsThemeChange: (e) => resolve(e.detail.newOsTheme),
          osTheme: supported.find((osTheme) => osTheme !== expected),
        };
        renderElement(React.createElement(OsWindowReact, props));
        renderElement(React.createElement(OsWindowReact, {
          ...props,
          osTheme: expected,
        }));
      }));
    });

    it('has correct event details', async () => {
      const p = new Promise((resolve) => {
        const props = {
          osTheme: 'mac',
          onOsThemeChange: (e) => resolve(e),
        };
        renderElement(React.createElement(OsWindowReact, props));
        renderElement(React.createElement(OsWindowReact, {
          ...props,
          osTheme: 'win-xp',
        }));
      });
      const actualEvent = await p;
      chai.expect(actualEvent.constructor).to.equal(CustomEvent);
      chai.expect(actualEvent.type).to.equal('osThemeChange');
      chai.expect(actualEvent.detail).to.have.property('oldOsTheme');
      chai.expect(actualEvent.detail).to.have.property('newOsTheme');
      chai.expect(actualEvent.detail.oldOsTheme).to.equal('mac');
      chai.expect(actualEvent.detail.newOsTheme).to.equal('win-xp');
    });
  });

  describe('window-state', () => {
    const supported = customElements.get('os-window').supportedWindowStates;
    supported.forEach((expected) => {
      it(`fires when os-window windowState changes to ${expected}`, () => new Promise((resolve) => {
        renderElement(React.createElement(OsWindowReact, {
          onWindowStateChange: () => resolve(),
          windowState: supported.find((windowState) => windowState !== expected),
        }));
        const osWindowInstance = container.querySelector('os-window');
        osWindowInstance.windowState = expected;
      }));

      it(`fires when os-window windowState data changes to ${expected}`, () => new Promise((resolve) => {
        const props = {
          onWindowStateChange: (e) => resolve(e.detail.newWindowState),
          windowState: supported.find((windowState) => windowState !== expected),
        };
        renderElement(React.createElement(OsWindowReact, props));
        renderElement(React.createElement(OsWindowReact, {
          ...props,
          windowState: expected,
        }));
      }));
    });

    it('has correct event details', async () => {
      const p = new Promise((resolve) => {
        const props = {
          windowState: 'maximized',
          onWindowStateChange: (e) => resolve(e),
        };
        renderElement(React.createElement(OsWindowReact, props));
        renderElement(React.createElement(OsWindowReact, {
          ...props,
          windowState: 'minimized',
        }));
      });
      const actualEvent = await p;
      chai.expect(actualEvent.constructor).to.equal(CustomEvent);
      chai.expect(actualEvent.type).to.equal('windowStateChange');
      chai.expect(actualEvent.detail).to.have.property('oldWindowState');
      chai.expect(actualEvent.detail).to.have.property('newWindowState');
      chai.expect(actualEvent.detail.oldWindowState).to.equal('maximized');
      chai.expect(actualEvent.detail.newWindowState).to.equal('minimized');
    });
  });

  describe('window-title', () => {
    it('fires when os-window windowTitle changes', () => new Promise((resolve) => {
      renderElement(React.createElement(OsWindowReact, {
        onWindowTitleChange: () => resolve(),
      }));
      const osWindowInstance = container.querySelector('os-window');
      osWindowInstance.windowTitle = 'new window title';
    }));

    it('fires when os-window windowTitle data changes', () => new Promise((resolve) => {
      const props = {
        onWindowTitleChange: (e) => resolve(e.detail.newWindowTitle),
      };
      renderElement(React.createElement(OsWindowReact, props));
      renderElement(React.createElement(OsWindowReact, {
        ...props,
        windowTitle: 'new window title',
      }));
    }));

    it('has correct event details', async () => {
      const oldWindowTitle = 'old window title';
      const newWindowTitle = 'new window title';
      const p = new Promise((resolve) => {
        const props = {
          onWindowTitleChange: (e) => resolve(e),
          windowTitle: oldWindowTitle,
        };
        renderElement(React.createElement(OsWindowReact, props));
        renderElement(React.createElement(OsWindowReact, {
          ...props,
          windowTitle: newWindowTitle,
        }));
      });
      const actualEvent = await p;
      chai.expect(actualEvent.constructor).to.equal(CustomEvent);
      chai.expect(actualEvent.type).to.equal('windowTitleChange');
      chai.expect(actualEvent.detail).to.have.property('oldWindowTitle');
      chai.expect(actualEvent.detail).to.have.property('newWindowTitle');
      chai.expect(actualEvent.detail.oldWindowTitle).to.equal(oldWindowTitle);
      chai.expect(actualEvent.detail.newWindowTitle).to.equal(newWindowTitle);
    });
  });
});
