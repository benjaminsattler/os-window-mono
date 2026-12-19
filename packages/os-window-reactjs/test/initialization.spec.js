import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import OsWindowReact from '../main.js';

describe('initialization', () => {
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

  describe('browser export', () => {
    it('exposes OsWindowReact on window', () => {
      chai.expect(window.OsWindowReact).to.equal(OsWindowReact);
    });
  });

  describe('windowTitle', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = 'expected prop value';
        renderElement(React.createElement(OsWindowReact, {
          windowTitle: expectedPropValue,
        }));
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.windowTitle).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('window-title')).to.equal(expectedPropValue);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        renderElement(React.createElement(OsWindowReact));
        const osWindow = customElements.get('os-window');
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.windowTitle).to.equal(osWindow.defaultWindowTitle);
      });
    });
  });

  describe('windowState', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = 'minimized';
        renderElement(React.createElement(OsWindowReact, {
          windowState: expectedPropValue,
        }));
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.windowState).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('window-state')).to.equal(expectedPropValue);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        renderElement(React.createElement(OsWindowReact));
        const osWindow = customElements.get('os-window');
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.windowState).to.equal(osWindow.defaultWindowState);
      });
    });
  });

  describe('theme', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = 'dark';
        renderElement(React.createElement(OsWindowReact, {
          theme: expectedPropValue,
        }));
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.theme).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('theme')).to.equal(expectedPropValue);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        renderElement(React.createElement(OsWindowReact));
        const osWindow = customElements.get('os-window');
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.theme).to.equal(osWindow.defaultTheme);
      });
    });
  });

  describe('osTheme', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = 'win-xp';
        renderElement(React.createElement(OsWindowReact, {
          osTheme: expectedPropValue,
        }));
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.osTheme).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('os-theme')).to.equal(expectedPropValue);
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        renderElement(React.createElement(OsWindowReact));
        const osWindow = customElements.get('os-window');
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.osTheme).to.equal(osWindow.defaultOsTheme);
      });
    });
  });

  describe('hover', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = true;
        renderElement(React.createElement(OsWindowReact, {
          hover: expectedPropValue,
        }));
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.hover).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('hover')).to.equal('hover');
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        renderElement(React.createElement(OsWindowReact));
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.hover).to.equal(false);
        chai.expect(osWindowInstance.getAttribute('hover')).to.equal(null);
      });
    });
  });

  describe('interactive', () => {
    describe('when set', () => {
      it('initialises correctly', () => {
        const expectedPropValue = true;
        renderElement(React.createElement(OsWindowReact, {
          interactive: expectedPropValue,
        }));
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.interactive).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('interactive')).to.equal('interactive');
      });
    });

    describe('when unset', () => {
      it('initialises correctly', () => {
        renderElement(React.createElement(OsWindowReact));
        const osWindowInstance = container.querySelector('os-window');
        chai.expect(osWindowInstance.interactive).to.equal(false);
        chai.expect(osWindowInstance.getAttribute('interactive')).to.equal(null);
      });
    });
  });

  describe('window contents', () => {
    it('is displayed in the window', () => {
      const expected = '<p>hello world</p>';
      renderElement(React.createElement(OsWindowReact, {
        children: expected,
      }));
      chai.expect(container.textContent).to.equal(expected);
    });
  });

  describe('multiple instances and StrictMode', () => {
    it('supports independent instances inside React.StrictMode', () => {
      const firstEvents = [];
      const secondEvents = [];
      renderElement(React.createElement(
        React.StrictMode,
        null,
        React.createElement(OsWindowReact, {
          windowTitle: 'First',
          onWindowTitleChange: (e) => firstEvents.push(e.detail.newWindowTitle),
        }),
        React.createElement(OsWindowReact, {
          windowTitle: 'Second',
          onWindowTitleChange: (e) => secondEvents.push(e.detail.newWindowTitle),
        }),
      ));

      const instances = container.querySelectorAll('os-window');
      chai.expect(instances.length).to.equal(2);
      instances[0].windowTitle = 'First Updated';
      instances[1].windowTitle = 'Second Updated';

      chai.expect(firstEvents).to.deep.equal(['First Updated']);
      chai.expect(secondEvents).to.deep.equal(['Second Updated']);
    });
  });
});
