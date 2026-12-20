import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { build } from '../scripts/build.js';
import { createStaticServer } from '../scripts/dev.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const packageDir = path.resolve(__dirname, '..');
const distDir = path.join(packageDir, 'dist');

const SECTION_IDS = [
  'gettingstarted',
  'demo',
  'features',
  'requirements',
  'documentation',
  'contributing',
];

async function attachStubRoutes(page, gtagRequests) {
  await page.route('https://www.googletagmanager.com/**', (route) => {
    if (gtagRequests) {
      gtagRequests.push(route.request().url());
    }
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: '/* stubbed gtag.js */',
    });
  });

  await page.route('https://img.shields.io/**', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="20"><rect width="80" height="20" fill="#4c1"/></svg>',
    });
  });
}

async function waitForScrollEnd(page) {
  await page.evaluate(() => new Promise((resolve) => {
    let lastY = window.scrollY;
    let stableFrames = 0;
    const start = performance.now();

    function tick() {
      const currentY = window.scrollY;
      if (Math.abs(currentY - lastY) < 0.5) {
        stableFrames += 1;
      } else {
        stableFrames = 0;
        lastY = currentY;
      }
      if (stableFrames >= 6 || performance.now() - start > 2500) {
        resolve();
      } else {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }));
}

async function assertHeadingVisibleBelowHeader(page, id, contextLabel) {
  await page.waitForFunction((targetId) => {
    const header = document.getElementById('site-header');
    const heading = document.getElementById(targetId);
    if (!header || !heading) {
      return false;
    }
    const headerBottom = header.getBoundingClientRect().bottom;
    const rect = heading.getBoundingClientRect();
    return rect.top >= headerBottom - 1 && rect.bottom <= window.innerHeight;
  }, id, { timeout: 4000 });

  await waitForScrollEnd(page);

  const metrics = await page.evaluate((targetId) => {
    const headerBottom = document.getElementById('site-header').getBoundingClientRect().bottom;
    const rect = document.getElementById(targetId).getBoundingClientRect();
    return {
      headerBottom,
      top: rect.top,
      bottom: rect.bottom,
      innerHeight: window.innerHeight,
    };
  }, id);

  assert.ok(
    metrics.top >= metrics.headerBottom - 1 && metrics.bottom <= metrics.innerHeight,
    `${contextLabel}: #${id} should be clearly visible below sticky header (headerBottom=${metrics.headerBottom}, top=${metrics.top}, bottom=${metrics.bottom}, innerHeight=${metrics.innerHeight})`,
  );
}

async function assertNoHorizontalOverflow(page, label) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  assert.ok(
    overflow.scrollWidth <= overflow.innerWidth,
    `${label}: expected no horizontal overflow (scrollWidth=${overflow.scrollWidth}, innerWidth=${overflow.innerWidth})`,
  );
}

async function assertScrollLocked(page, expectedLocked, label) {
  const state = await page.evaluate(() => ({
    bodyHasClass: document.body.classList.contains('has-modal-open'),
    htmlHasClass: document.documentElement.classList.contains('has-modal-open'),
    bodyOverflowY: getComputedStyle(document.body).overflowY,
    htmlOverflowY: getComputedStyle(document.documentElement).overflowY,
  }));

  assert.equal(state.bodyHasClass, expectedLocked, `${label}: body.has-modal-open should be ${expectedLocked}`);
  assert.equal(state.htmlHasClass, expectedLocked, `${label}: html.has-modal-open should be ${expectedLocked}`);
  if (expectedLocked) {
    assert.equal(state.bodyOverflowY, 'hidden', `${label}: body overflow-y should be hidden`);
    assert.equal(state.htmlOverflowY, 'hidden', `${label}: html overflow-y should be hidden`);
  } else {
    assert.notEqual(state.bodyOverflowY, 'hidden', `${label}: body overflow-y should not be hidden`);
    assert.notEqual(state.htmlOverflowY, 'hidden', `${label}: html overflow-y should not be hidden`);
  }
}

async function clickOsWindowButton(page, osWindowLocator, buttonType, { useTap = false } = {}) {
  await osWindowLocator.evaluate((el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
  });

  const selector = buttonType === 'minimize'
    ? '.window-title-button__minimize'
    : '.window-title-button__maximize';

  const point = await osWindowLocator.evaluate((el, sel) => {
    const button = el.__shadow.querySelector(sel);
    const rect = button.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      width: rect.width,
      height: rect.height,
    };
  }, selector);

  assert.ok(point.width > 0 && point.height > 0, `Expected visible ${buttonType} button`);

  if (useTap) {
    await page.touchscreen.tap(point.x, point.y);
  } else {
    await page.mouse.click(point.x, point.y);
  }
}

async function waitForHeightBounds(page, osWindowLocator, { maxHeight = null, minHeight = null }, message) {
  const handle = await osWindowLocator.elementHandle();
  assert.ok(handle, 'Expected <os-window> element handle');
  try {
    await page.waitForFunction(
      ({ el, max, min }) => {
        const height = el.getBoundingClientRect().height;
        if (max !== null && height >= max) {
          return false;
        }
        if (min !== null && height <= min) {
          return false;
        }
        return true;
      },
      { el: handle, max: maxHeight, min: minHeight },
      { timeout: 3000 },
    );
  } catch (err) {
    const currentHeight = await handle.evaluate((el) => el.getBoundingClientRect().height);
    assert.fail(`${message} (currentHeight=${currentHeight}, error=${err.message})`);
  } finally {
    await handle.dispose();
  }
}

async function testTooltips(page, { useTap = false, labelPrefix }) {
  const tooltips = page.locator('.info-tooltip');
  const count = await tooltips.count();
  assert.equal(count, 4, `${labelPrefix}: expected 4 info tooltip buttons`);

  const switchIds = ['demo-theme', 'demo-window-state', 'demo-interactive', 'demo-hover'];

  for (let i = 0; i < count; i += 1) {
    const tooltip = tooltips.nth(i);
    const switchLocator = page.locator(`#${switchIds[i]}`);

    const meta = await tooltip.evaluate((el) => ({
      tagName: el.tagName,
      type: el.getAttribute('type'),
      ariaExpanded: el.getAttribute('aria-expanded'),
      borderBottomStyle: getComputedStyle(el).borderBottomStyle,
    }));
    assert.equal(meta.tagName, 'BUTTON', `${labelPrefix}: tooltip ${i} should be a <button>`);
    assert.equal(meta.type, 'button', `${labelPrefix}: tooltip ${i} should have type="button"`);
    assert.equal(meta.ariaExpanded, 'false', `${labelPrefix}: tooltip ${i} should start collapsed`);
    assert.equal(meta.borderBottomStyle, 'none', `${labelPrefix}: tooltip ${i} should not have dotted underline`);

    const switchBefore = await switchLocator.isChecked();
    await tooltip.evaluate((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'instant' });
    });

    if (useTap) {
      await tooltip.tap();
    } else {
      await tooltip.click();
    }

    assert.equal(
      await tooltip.evaluate((el) => el.classList.contains('is-open')),
      true,
      `${labelPrefix}: tooltip ${i} should open on ${useTap ? 'tap' : 'click'}`,
    );
    assert.equal(
      await tooltip.getAttribute('aria-expanded'),
      'true',
      `${labelPrefix}: tooltip ${i} should set aria-expanded="true"`,
    );
    assert.equal(
      await switchLocator.isChecked(),
      switchBefore,
      `${labelPrefix}: activating tooltip ${i} must never toggle switch #${switchIds[i]}`,
    );

    // Ensure tooltip pseudo-element is displayed
    const pseudoDisplay = await tooltip.evaluate((el) => getComputedStyle(el, '::before').display);
    assert.equal(pseudoDisplay, 'block', `${labelPrefix}: open tooltip ${i} ::before should be displayed`);

    // Ensure previous tooltip closed when opening next tooltip
    if (i > 0) {
      const prevTooltip = tooltips.nth(i - 1);
      assert.equal(
        await prevTooltip.evaluate((el) => el.classList.contains('is-open')),
        false,
        `${labelPrefix}: opening tooltip ${i} should close tooltip ${i - 1}`,
      );
      assert.equal(
        await prevTooltip.getAttribute('aria-expanded'),
        'false',
        `${labelPrefix}: closed tooltip ${i - 1} should have aria-expanded="false"`,
      );
    }

    await assertNoHorizontalOverflow(page, `${labelPrefix} tooltip ${i} open`);
  }

  // Re-activating the currently open tooltip closes it
  const lastTooltip = tooltips.nth(3);
  if (useTap) {
    await lastTooltip.tap();
  } else {
    await lastTooltip.click();
  }
  assert.equal(
    await lastTooltip.evaluate((el) => el.classList.contains('is-open')),
    false,
    `${labelPrefix}: second ${useTap ? 'tap' : 'click'} on open tooltip should close it`,
  );
  assert.equal(await lastTooltip.getAttribute('aria-expanded'), 'false');
  if (useTap) {
    assert.equal(
      await lastTooltip.evaluate((el) => getComputedStyle(el, '::before').display),
      'none',
      `${labelPrefix}: second tap should visually hide tooltip (no sticky hover)`,
    );
  }

  // Open tooltip -> outside click/tap dismisses it
  const firstTooltip = tooltips.nth(0);
  await firstTooltip.evaluate((el) => {
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  if (useTap) {
    await firstTooltip.tap();
  } else {
    await firstTooltip.click();
  }
  assert.equal(await firstTooltip.evaluate((el) => el.classList.contains('is-open')), true);

  const tooltipBox = await firstTooltip.boundingBox();
  assert.ok(tooltipBox, `${labelPrefix}: expected tooltip bounding box for outside dismiss`);
  const outsideX = Math.max(12, Math.min(tooltipBox.x + tooltipBox.width + 40, (await page.evaluate(() => window.innerWidth)) - 12));
  const outsideY = Math.max(90, tooltipBox.y - 30);
  if (useTap) {
    await page.touchscreen.tap(outsideX, outsideY);
  } else {
    await page.mouse.click(outsideX, outsideY);
  }
  assert.equal(
    await firstTooltip.evaluate((el) => el.classList.contains('is-open')),
    false,
    `${labelPrefix}: clicking/tapping outside should dismiss open tooltip`,
  );
  assert.equal(await firstTooltip.getAttribute('aria-expanded'), 'false');
  assert.equal(
    await firstTooltip.evaluate((el) => getComputedStyle(el, '::before').display),
    'none',
    `${labelPrefix}: outside ${useTap ? 'tap' : 'click'} should visually hide tooltip`,
  );

  // Open tooltip -> Escape key dismisses it
  if (useTap) {
    await firstTooltip.tap();
  } else {
    await firstTooltip.click();
    await page.mouse.move(10, 10);
  }
  assert.equal(await firstTooltip.evaluate((el) => el.classList.contains('is-open')), true);
  assert.equal(
    await firstTooltip.evaluate((el) => getComputedStyle(el, '::before').display),
    'block',
    `${labelPrefix}: open tooltip should stay visible before Escape`,
  );
  await page.keyboard.press('Escape');
  assert.equal(
    await firstTooltip.evaluate((el) => el.classList.contains('is-open')),
    false,
    `${labelPrefix}: pressing Escape should dismiss open tooltip`,
  );
  assert.equal(await firstTooltip.getAttribute('aria-expanded'), 'false');
  assert.equal(
    await firstTooltip.evaluate((el) => getComputedStyle(el, '::before').display),
    'none',
    `${labelPrefix}: pressing Escape should visually hide tooltip`,
  );
}

async function runDesktopSuite(browser, baseUrl, consoleErrors, pageErrors) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  try {
    const page = await context.newPage();
    const gtagRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(`[desktop] ${msg.text()}`);
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(`[desktop] ${err.message}`);
    });

    await attachStubRoutes(page, gtagRequests);
    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    // 1. Custom element os-window is defined and rendered
    const osWindowCount = await page.locator('os-window').count();
    assert.ok(osWindowCount >= 5, `Expected at least 5 <os-window> elements, found ${osWindowCount}`);
    assert.equal(await page.evaluate(() => Boolean(customElements.get('os-window'))), true);

    const demoBoxInitial = await page.locator('#demo-window').boundingBox();
    assert.ok(
      demoBoxInitial && demoBoxInitial.width > 100 && demoBoxInitial.height > 80,
      'Demo <os-window> should render with non-zero dimensions',
    );

    // 2. Section heading anchors auto-inserted
    for (const id of SECTION_IDS) {
      const anchorHref = await page.locator(`#${id} > a.headline-anchor`).getAttribute('href');
      assert.equal(anchorHref, `#${id}`, `Expected anchor link on #${id}`);
    }

    // 3. Cookie banner: visible, locks scroll, blocks clicks underneath, triggers ripple, Agree unlocks + sets consent + loads gtag
    const overlay = page.locator('#cookie-banner-overlay');
    const alertBox = page.locator('#cookie-banner-alert');
    await overlay.waitFor({ state: 'visible' });
    await alertBox.waitFor({ state: 'visible' });
    await assertScrollLocked(page, true, 'Desktop cookie banner open');

    assert.equal(gtagRequests.length, 0, 'gtag.js must not load before consent');
    assert.equal(await page.evaluate(() => typeof window.gtag), 'undefined');

    // Attempt wheel scroll while locked -> scrollY must remain 0
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => window.scrollY), 0, 'Scroll should be locked while cookie banner is visible');

    // Click over Hero CTA coordinates -> blocked by overlay, triggers ripple, does NOT navigate/scroll
    const heroPrimaryBox = await page.locator('.hero-btn-primary').boundingBox();
    assert.ok(heroPrimaryBox, 'Expected hero primary CTA bounding box');
    const hitId = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, {
      x: heroPrimaryBox.x + heroPrimaryBox.width / 2,
      y: heroPrimaryBox.y + heroPrimaryBox.height / 2,
    });
    assert.equal(hitId, 'cookie-banner-overlay', 'Cookie overlay should intercept clicks over underlying page controls');

    await page.mouse.click(
      heroPrimaryBox.x + heroPrimaryBox.width / 2,
      heroPrimaryBox.y + heroPrimaryBox.height / 2,
    );
    await page.waitForFunction(
      () => document.getElementById('cookie-banner-alert')?.classList.contains('animate'),
    );
    assert.equal(await page.evaluate(() => window.scrollY), 0, 'Blocked click underneath must not scroll page');
    assert.equal(await page.evaluate(() => window.location.hash), '', 'Blocked click underneath must not change hash');

    // Click Agree -> dismisses banner, unlocks scroll, sets consent=1 cookie, loads gtag.js
    await page.locator('#cookie-banner-agree').click();
    await overlay.waitFor({ state: 'hidden' });
    await assertScrollLocked(page, false, 'Desktop after cookie consent');

    const cookies = await context.cookies(baseUrl);
    const consentCookie = cookies.find((c) => c.name === 'consent');
    assert.ok(consentCookie && consentCookie.value === '1', 'Expected consent=1 cookie to be set');
    assert.equal(consentCookie.sameSite, 'Strict', 'Expected consent cookie SameSite=Strict');

    await page.waitForFunction(() => typeof window.gtag === 'function');
    assert.ok(
      gtagRequests.some((url) => url.includes('G-B0ZYPFV01T')),
      'Expected gtag.js script with measurement ID G-B0ZYPFV01T to load after consent',
    );

    await assertNoHorizontalOverflow(page, 'Desktop idle');

    // 4. Desktop navigation: Hero CTAs, all 6 navbar links, # heading anchors, and brand link
    await page.locator('.hero-btn-primary').click();
    await assertHeadingVisibleBelowHeader(page, 'gettingstarted', 'Hero Get started CTA');

    await page.locator('.brand-title').click();
    await page.waitForFunction(() => window.scrollY === 0, { timeout: 4000 });
    assert.equal(await page.evaluate(() => window.scrollY), 0, 'Brand link should scroll cleanly to top (y=0)');

    await page.locator('.hero-btn-secondary').click();
    await assertHeadingVisibleBelowHeader(page, 'demo', 'Hero Try it! CTA');

    for (const id of SECTION_IDS) {
      await page.locator(`.site-nav-links a[href="#${id}"]`).click();
      await assertHeadingVisibleBelowHeader(page, id, `Desktop navbar #${id}`);
    }

    // Test # heading anchor links scroll cleanly below sticky header
    await page.locator('.brand-title').click();
    await page.waitForFunction(() => window.scrollY === 0, { timeout: 4000 });
    for (const id of ['gettingstarted', 'demo', 'requirements']) {
      const anchor = page.locator(`#${id} > a.headline-anchor`);
      await anchor.evaluate((el) => {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
      });
      await anchor.click();
      await assertHeadingVisibleBelowHeader(page, id, `Heading anchor #${id}`);
    }

    // Brand link from bottom of page scrolls cleanly to y=0
    await page.locator('.site-nav-links a[href="#contributing"]').click();
    await assertHeadingVisibleBelowHeader(page, 'contributing', 'Scroll to contributing before brand click');
    assert.ok((await page.evaluate(() => window.scrollY)) > 200);
    await page.locator('.brand-title').click();
    await page.waitForFunction(() => window.scrollY === 0, { timeout: 4000 });

    // 5. All 4 Getting Started <os-window> blocks: real minimize & maximize button clicks
    const gettingStartedWindows = page.locator('section[aria-labelledby="gettingstarted"] os-window');
    const gsCount = await gettingStartedWindows.count();
    assert.equal(gsCount, 4, `Expected 4 Getting Started <os-window> blocks, found ${gsCount}`);

    for (let i = 0; i < gsCount; i += 1) {
      const win = gettingStartedWindows.nth(i);
      const initialHeight = await win.evaluate((el) => el.getBoundingClientRect().height);
      assert.ok(initialHeight > 50, `Getting Started window ${i} should start expanded`);

      await clickOsWindowButton(page, win, 'minimize');
      assert.equal(
        await win.getAttribute('window-state'),
        'minimized',
        `Getting Started window ${i} should become minimized on minimize click`,
      );
      await waitForHeightBounds(
        page,
        win,
        { maxHeight: 60 },
        `Getting Started window ${i} height should shrink when minimized`,
      );
      const minHeight = await win.evaluate((el) => el.getBoundingClientRect().height);
      assert.ok(minHeight < initialHeight - 15, `Getting Started window ${i} should shrink (${minHeight} < ${initialHeight})`);

      await clickOsWindowButton(page, win, 'maximize');
      assert.equal(
        await win.getAttribute('window-state'),
        'maximized',
        `Getting Started window ${i} should become maximized on maximize click`,
      );
      await waitForHeightBounds(
        page,
        win,
        { minHeight: 60 },
        `Getting Started window ${i} height should restore when maximized`,
      );
      const restoredHeight = await win.evaluate((el) => el.getBoundingClientRect().height);
      assert.ok(
        Math.abs(restoredHeight - initialHeight) < 2,
        `Getting Started window ${i} should restore height (${restoredHeight} vs ${initialHeight})`,
      );
    }

    // 6. DemoPanel full interactive suite
    const demoWindow = page.locator('#demo-window');
    const demoTheme = page.locator('#demo-theme');
    const demoWindowState = page.locator('#demo-window-state');
    const demoInteractive = page.locator('#demo-interactive');
    const demoHover = page.locator('#demo-hover');
    const demoOsTheme = page.locator('#demo-os-theme');
    const demoTitle = page.locator('#demo-window-title');

    // Dark Mode on/off
    await demoTheme.check();
    assert.equal(await demoWindow.getAttribute('theme'), 'dark');
    await demoTheme.uncheck();
    assert.equal(await demoWindow.getAttribute('theme'), 'light');

    // Bidirectional minimize/maximize sync across ALL 3 OS themes (mac, win-xp, win-7)
    for (const osTheme of ['mac', 'win-xp', 'win-7']) {
      await demoOsTheme.selectOption(osTheme);
      assert.equal(await demoWindow.getAttribute('os-theme'), osTheme);

      const expandedHeight = await demoWindow.evaluate((el) => el.getBoundingClientRect().height);
      assert.ok(expandedHeight > 120, `Demo window (${osTheme}) should start expanded`);

      // Switch -> minimizes window
      await demoWindowState.check();
      assert.equal(await demoWindow.getAttribute('window-state'), 'minimized');
      await waitForHeightBounds(
        page,
        demoWindow,
        { maxHeight: 70 },
        `Demo window (${osTheme}) should shrink via switch`,
      );

      // Real maximize button click -> maximizes window & syncs switch OFF
      await clickOsWindowButton(page, demoWindow, 'maximize');
      assert.equal(await demoWindow.getAttribute('window-state'), 'maximized');
      assert.equal(
        await demoWindowState.isChecked(),
        false,
        `Minimize switch should sync OFF after real maximize click (${osTheme})`,
      );
      await waitForHeightBounds(
        page,
        demoWindow,
        { minHeight: 120 },
        `Demo window (${osTheme}) should expand via real maximize button click`,
      );

      // Real minimize button click -> minimizes window & syncs switch ON
      await clickOsWindowButton(page, demoWindow, 'minimize');
      assert.equal(await demoWindow.getAttribute('window-state'), 'minimized');
      assert.equal(
        await demoWindowState.isChecked(),
        true,
        `Minimize switch should sync ON after real minimize click (${osTheme})`,
      );
      await waitForHeightBounds(
        page,
        demoWindow,
        { maxHeight: 70 },
        `Demo window (${osTheme}) should shrink via real minimize button click`,
      );

      // Switch OFF -> restores maximized state
      await demoWindowState.uncheck();
      assert.equal(await demoWindow.getAttribute('window-state'), 'maximized');
      await waitForHeightBounds(
        page,
        demoWindow,
        { minHeight: 120 },
        `Demo window (${osTheme}) should restore via switch`,
      );
    }

    // Enable window buttons OFF -> button clicks become no-op -> back ON -> button clicks work again
    await demoOsTheme.selectOption('mac');
    await demoInteractive.uncheck();
    assert.equal(await demoWindow.getAttribute('interactive'), null);

    await clickOsWindowButton(page, demoWindow, 'minimize');
    assert.equal(
      await demoWindow.getAttribute('window-state'),
      'maximized',
      'Minimize button click must be a no-op when interactive is disabled',
    );
    assert.equal(await demoWindowState.isChecked(), false);

    await demoInteractive.check();
    assert.notEqual(await demoWindow.getAttribute('interactive'), null);

    await clickOsWindowButton(page, demoWindow, 'minimize');
    assert.equal(
      await demoWindow.getAttribute('window-state'),
      'minimized',
      'Minimize button click must work again after re-enabling interactive',
    );
    assert.equal(await demoWindowState.isChecked(), true);

    await clickOsWindowButton(page, demoWindow, 'maximize');
    assert.equal(await demoWindow.getAttribute('window-state'), 'maximized');
    assert.equal(await demoWindowState.isChecked(), false);

    // Enable button hover effects on/off
    await demoHover.uncheck();
    assert.equal(await demoWindow.getAttribute('hover'), null);
    await demoHover.check();
    assert.notEqual(await demoWindow.getAttribute('hover'), null);

    // Window Titlebar text edit & clear
    await demoTitle.fill('Custom Window Title');
    assert.equal(await demoWindow.getAttribute('window-title'), 'Custom Window Title');
    assert.equal(
      await demoWindow.evaluate((el) => el.__shadow.querySelector('#window-title-text').innerText),
      'Custom Window Title',
    );

    await demoTitle.fill('');
    assert.equal(await demoWindow.getAttribute('window-title'), '');
    assert.equal(
      await demoWindow.evaluate((el) => el.__shadow.querySelector('#window-title-text').innerText),
      '',
    );

    // Info tooltips on desktop
    await testTooltips(page, { useTap: false, labelPrefix: 'Desktop' });

    // Verify tracker recorded os-window-engagement events in dataLayer
    const trackedEngagement = await page.evaluate(() => (
      window.dataLayer.some((entry) => entry[0] === 'event' && entry[1] === 'os-window-engagement')
    ));
    assert.equal(trackedEngagement, true, 'Expected capture-phase tracker to record os-window-engagement events');

    // 7. Reload persistence & pageshow / BFCache form-state sync
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await overlay.isVisible(), false, 'Cookie banner should stay hidden when consent=1 cookie exists');
    await assertScrollLocked(page, false, 'Desktop after reload with consent');
    assert.equal(await page.evaluate(() => typeof window.gtag), 'function');

    // Simulate browser form-state restoration + pageshow (BFCache)
    await page.evaluate(() => {
      document.getElementById('demo-theme').checked = true;
      document.getElementById('demo-window-state').checked = true;
      document.getElementById('demo-interactive').checked = false;
      document.getElementById('demo-hover').checked = false;
      document.getElementById('demo-os-theme').value = 'win-7';
      document.getElementById('demo-window-title').value = 'Restored From BFCache';
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });

    assert.equal(await demoWindow.getAttribute('theme'), 'dark', 'pageshow sync should restore theme');
    assert.equal(await demoWindow.getAttribute('window-state'), 'minimized', 'pageshow sync should restore window-state');
    assert.equal(await demoWindow.getAttribute('interactive'), null, 'pageshow sync should restore interactive');
    assert.equal(await demoWindow.getAttribute('hover'), null, 'pageshow sync should restore hover');
    assert.equal(await demoWindow.getAttribute('os-theme'), 'win-7', 'pageshow sync should restore os-theme');
    assert.equal(
      await demoWindow.getAttribute('window-title'),
      'Restored From BFCache',
      'pageshow sync should restore window-title',
    );
  } finally {
    await context.close();
  }
}

async function runMobileSuite(browser, baseUrl, consoleErrors, pageErrors) {
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  try {
    const mobilePage = await mobileContext.newPage();
    const gtagRequests = [];

    mobilePage.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(`[mobile] ${msg.text()}`);
      }
    });
    mobilePage.on('pageerror', (err) => {
      pageErrors.push(`[mobile] ${err.message}`);
    });

    await attachStubRoutes(mobilePage, gtagRequests);
    await mobilePage.goto(baseUrl, { waitUntil: 'networkidle' });

    // 1. Mobile cookie banner: compact height, scroll locked, outside tap triggers ripple, Agree unlocks
    const mobileOverlay = mobilePage.locator('#cookie-banner-overlay');
    const mobileAlert = mobilePage.locator('#cookie-banner-alert');
    await mobileAlert.waitFor({ state: 'visible' });
    await assertScrollLocked(mobilePage, true, 'Mobile cookie banner open');

    const mobileAlertBox = await mobileAlert.boundingBox();
    assert.ok(
      mobileAlertBox && mobileAlertBox.height > 80 && mobileAlertBox.height < 280,
      `Expected compact mobile cookie banner height (<280px), got ${mobileAlertBox?.height}px`,
    );

    await mobilePage.touchscreen.tap(20, 20);
    await mobilePage.waitForFunction(
      () => document.getElementById('cookie-banner-alert')?.classList.contains('animate'),
    );

    await mobilePage.locator('#cookie-banner-agree').tap();
    await mobileOverlay.waitFor({ state: 'hidden' });
    await assertScrollLocked(mobilePage, false, 'Mobile after cookie consent');
    await mobilePage.waitForFunction(() => typeof window.gtag === 'function');
    assert.ok(gtagRequests.some((url) => url.includes('G-B0ZYPFV01T')));

    await assertNoHorizontalOverflow(mobilePage, 'Mobile idle');

    // 2. Mobile drawer: inert when closed, toggle opens + locks scroll, close button, backdrop, Escape, link scroll
    const drawer = mobilePage.locator('#mobile-drawer');
    const toggleBtn = mobilePage.locator('#nav-drawer-toggle');
    const closeBtn = mobilePage.locator('#nav-drawer-close');
    const backdrop = mobilePage.locator('#mobile-drawer-backdrop');

    assert.equal(await drawer.evaluate((el) => el.inert), true, 'Mobile drawer should start inert');
    assert.equal(await drawer.getAttribute('aria-hidden'), 'true');
    assert.equal(await toggleBtn.getAttribute('aria-expanded'), 'false');

    // Toggle opens + locks scroll
    await toggleBtn.tap();
    assert.equal(await drawer.evaluate((el) => el.classList.contains('is-open')), true);
    assert.equal(await drawer.evaluate((el) => el.inert), false);
    assert.equal(await drawer.getAttribute('aria-hidden'), 'false');
    assert.equal(await toggleBtn.getAttribute('aria-expanded'), 'true');
    assert.equal(await backdrop.isVisible(), true);
    await assertScrollLocked(mobilePage, true, 'Mobile drawer open');

    // Close button closes + unlocks scroll + inert
    await closeBtn.tap();
    assert.equal(await drawer.evaluate((el) => el.classList.contains('is-open')), false);
    assert.equal(await drawer.evaluate((el) => el.inert), true);
    assert.equal(await toggleBtn.getAttribute('aria-expanded'), 'false');
    await assertScrollLocked(mobilePage, false, 'Mobile drawer closed via close button');

    // Reopen -> Backdrop tap closes + unlocks
    await toggleBtn.tap();
    assert.equal(await drawer.evaluate((el) => el.classList.contains('is-open')), true);
    await assertScrollLocked(mobilePage, true, 'Mobile drawer reopened for backdrop test');
    await mobilePage.touchscreen.tap(350, 400);
    assert.equal(await drawer.evaluate((el) => el.classList.contains('is-open')), false);
    assert.equal(await drawer.evaluate((el) => el.inert), true);
    await assertScrollLocked(mobilePage, false, 'Mobile drawer closed via backdrop');

    // Reopen -> Escape closes + unlocks
    await toggleBtn.tap();
    assert.equal(await drawer.evaluate((el) => el.classList.contains('is-open')), true);
    await mobilePage.keyboard.press('Escape');
    assert.equal(await drawer.evaluate((el) => el.classList.contains('is-open')), false);
    assert.equal(await drawer.evaluate((el) => el.inert), true);
    await assertScrollLocked(mobilePage, false, 'Mobile drawer closed via Escape');

    // Reopen -> Drawer link scrolls to target + closes + unlocks
    await toggleBtn.tap();
    assert.equal(await drawer.evaluate((el) => el.classList.contains('is-open')), true);
    await mobilePage.locator('#mobile-drawer a[href="#demo"]').tap();
    assert.equal(await drawer.evaluate((el) => el.classList.contains('is-open')), false);
    assert.equal(await drawer.evaluate((el) => el.inert), true);
    await assertScrollLocked(mobilePage, false, 'Mobile drawer closed via link');
    await assertHeadingVisibleBelowHeader(mobilePage, 'demo', 'Mobile drawer #demo link');

    // Brand link on mobile scrolls cleanly to y=0
    await mobilePage.locator('.brand-title').tap();
    await mobilePage.waitForFunction(() => window.scrollY === 0, { timeout: 4000 });

    // 3. Touch tap interaction on DemoPanel <os-window> buttons and all 4 tooltips
    const mobileDemoWindow = mobilePage.locator('#demo-window');
    await clickOsWindowButton(mobilePage, mobileDemoWindow, 'minimize', { useTap: true });
    assert.equal(await mobileDemoWindow.getAttribute('window-state'), 'minimized');
    assert.equal(await mobilePage.locator('#demo-window-state').isChecked(), true);

    await clickOsWindowButton(mobilePage, mobileDemoWindow, 'maximize', { useTap: true });
    assert.equal(await mobileDemoWindow.getAttribute('window-state'), 'maximized');
    assert.equal(await mobilePage.locator('#demo-window-state').isChecked(), false);

    // All 4 tooltips via touch tap (open, toggle closed, outside tap, Escape, no overflow, no switch toggle)
    await testTooltips(mobilePage, { useTap: true, labelPrefix: 'Mobile' });

    // Reload persistence on mobile
    await mobilePage.reload({ waitUntil: 'networkidle' });
    assert.equal(await mobileOverlay.isVisible(), false, 'Mobile cookie banner should stay hidden after reload');
    await assertScrollLocked(mobilePage, false, 'Mobile after reload');
  } finally {
    await mobileContext.close();
  }
}

async function run() {
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    build();
  }

  const server = createStaticServer(distDir);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/`;

  const consoleErrors = [];
  const pageErrors = [];

  const browser = await chromium.launch();
  try {
    await runDesktopSuite(browser, baseUrl, consoleErrors, pageErrors);
    await runMobileSuite(browser, baseUrl, consoleErrors, pageErrors);

    assert.deepEqual(consoleErrors, [], `Unexpected console errors: ${consoleErrors.join('; ')}`);
    assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join('; ')}`);

    console.log('Playwright interactive smoke tests passed (Desktop 1440x900 + Mobile 390x844 touch)!');
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

run().catch((err) => {
  console.error('Playwright smoke test failed:', err);
  process.exit(1);
});
