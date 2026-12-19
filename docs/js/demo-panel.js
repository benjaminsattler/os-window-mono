export function initDemoPanel() {
  const demoWindow = document.getElementById('demo-window');
  const themeSwitch = document.getElementById('demo-theme');
  const windowStateSwitch = document.getElementById('demo-window-state');
  const interactiveSwitch = document.getElementById('demo-interactive');
  const hoverSwitch = document.getElementById('demo-hover');
  const osThemeSelect = document.getElementById('demo-os-theme');
  const windowTitleInput = document.getElementById('demo-window-title');

  if (!demoWindow) {
    return;
  }

  if (themeSwitch) {
    themeSwitch.addEventListener('change', () => {
      demoWindow.theme = themeSwitch.checked ? 'dark' : 'light';
    });
  }

  if (windowStateSwitch) {
    windowStateSwitch.addEventListener('change', () => {
      demoWindow.windowState = windowStateSwitch.checked ? 'minimized' : 'maximized';
    });
  }

  if (interactiveSwitch) {
    interactiveSwitch.addEventListener('change', () => {
      demoWindow.interactive = interactiveSwitch.checked;
    });
  }

  if (hoverSwitch) {
    hoverSwitch.addEventListener('change', () => {
      demoWindow.hover = hoverSwitch.checked;
    });
  }

  if (osThemeSelect) {
    osThemeSelect.addEventListener('change', () => {
      demoWindow.osTheme = osThemeSelect.value;
    });
  }

  if (windowTitleInput) {
    windowTitleInput.addEventListener('input', () => {
      demoWindow.windowTitle = windowTitleInput.value;
    });
  }

  demoWindow.addEventListener('windowStateChange', (event) => {
    const newWindowState = event.detail?.newWindowState;
    if (windowStateSwitch && newWindowState) {
      windowStateSwitch.checked = newWindowState === 'minimized';
    }
  });
}
