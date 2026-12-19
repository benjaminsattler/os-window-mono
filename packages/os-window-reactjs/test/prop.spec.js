import React from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import OsWindowReact from '../main.js';

describe('properties', () => {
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

  describe('windowTitle', () => {
    it('reflects change to os-window', () => {
      const expectedPropValue = 'expected prop value';
      renderElement(React.createElement(OsWindowReact, {
        windowTitle: undefined,
      }));
      const osWindowInstance = container.querySelector('os-window');

      renderElement(React.createElement(OsWindowReact, {
        windowTitle: expectedPropValue,
      }));
      chai.expect(osWindowInstance.windowTitle).to.equal(expectedPropValue);
      chai.expect(osWindowInstance.getAttribute('window-title')).to.equal(expectedPropValue);
    });
  });

  describe('windowState', () => {
    const osWindow = customElements.get('os-window');
    osWindow.supportedWindowStates.forEach((expectedPropValue) => {
      it(`reflects change to ${expectedPropValue} to os-window`, () => {
        const initialValue = osWindow.supportedWindowStates.find(
          (windowState) => windowState !== expectedPropValue,
        );
        renderElement(React.createElement(OsWindowReact, {
          windowState: initialValue,
        }));
        const osWindowInstance = container.querySelector('os-window');

        renderElement(React.createElement(OsWindowReact, {
          windowState: expectedPropValue,
        }));
        chai.expect(osWindowInstance.windowState).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('window-state')).to.equal(expectedPropValue);
      });
    });
  });

  describe('theme', () => {
    const osWindow = customElements.get('os-window');
    osWindow.supportedThemes.forEach((expectedPropValue) => {
      it(`reflects change to ${expectedPropValue} to os-window`, () => {
        const initialValue = osWindow.supportedThemes.find(
          (theme) => theme !== expectedPropValue,
        );
        renderElement(React.createElement(OsWindowReact, {
          theme: initialValue,
        }));
        const osWindowInstance = container.querySelector('os-window');

        renderElement(React.createElement(OsWindowReact, {
          theme: expectedPropValue,
        }));
        chai.expect(osWindowInstance.theme).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('theme')).to.equal(expectedPropValue);
      });
    });
  });

  describe('osTheme', () => {
    const osWindow = customElements.get('os-window');
    osWindow.supportedOsThemes.forEach((expectedPropValue) => {
      it(`reflects change to ${expectedPropValue} to os-window`, () => {
        const initialValue = osWindow.supportedOsThemes.find(
          (osTheme) => osTheme !== expectedPropValue,
        );
        renderElement(React.createElement(OsWindowReact, {
          osTheme: initialValue,
        }));
        const osWindowInstance = container.querySelector('os-window');

        renderElement(React.createElement(OsWindowReact, {
          osTheme: expectedPropValue,
        }));
        chai.expect(osWindowInstance.osTheme).to.equal(expectedPropValue);
        chai.expect(osWindowInstance.getAttribute('os-theme')).to.equal(expectedPropValue);
      });
    });
  });

  describe('hover', () => {
    it('reflects change to false to os-window', () => {
      renderElement(React.createElement(OsWindowReact, {
        hover: true,
      }));
      const osWindowInstance = container.querySelector('os-window');

      renderElement(React.createElement(OsWindowReact, {
        hover: false,
      }));
      chai.expect(osWindowInstance.hover).to.equal(false);
      chai.expect(osWindowInstance.getAttribute('hover')).to.equal(null);
    });

    it('reflects change to true to os-window', () => {
      renderElement(React.createElement(OsWindowReact, {
        hover: false,
      }));
      const osWindowInstance = container.querySelector('os-window');

      renderElement(React.createElement(OsWindowReact, {
        hover: true,
      }));
      chai.expect(osWindowInstance.hover).to.equal(true);
      chai.expect(osWindowInstance.getAttribute('hover')).to.equal('hover');
    });
  });

  describe('interactive', () => {
    it('reflects change to false to os-window', () => {
      renderElement(React.createElement(OsWindowReact, {
        interactive: true,
      }));
      const osWindowInstance = container.querySelector('os-window');

      renderElement(React.createElement(OsWindowReact, {
        interactive: false,
      }));
      chai.expect(osWindowInstance.interactive).to.equal(false);
      chai.expect(osWindowInstance.getAttribute('interactive')).to.equal(null);
    });

    it('reflects change to true to os-window', () => {
      renderElement(React.createElement(OsWindowReact, {
        interactive: false,
      }));
      const osWindowInstance = container.querySelector('os-window');

      renderElement(React.createElement(OsWindowReact, {
        interactive: true,
      }));
      chai.expect(osWindowInstance.interactive).to.equal(true);
      chai.expect(osWindowInstance.getAttribute('interactive')).to.equal('interactive');
    });
  });
});
