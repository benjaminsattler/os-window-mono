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

async function run() {
  if (!fs.existsSync(path.join(distDir, 'index.html'))) {
    build();
  }

  const server = createStaticServer(distDir);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/`;

  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    const consoleErrors = [];
    const pageErrors = [];
    const gtagRequests = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.route('https://www.googletagmanager.com/**', (route) => {
      gtagRequests.push(route.request().url());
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

    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    // 1. Custom element os-window is defined and rendered
    const osWindowCount = await page.locator('os-window').count();
    assert.ok(osWindowCount >= 5, `Expected at least 5 <os-window> elements, found ${osWindowCount}`);

    const isDefined = await page.evaluate(() => Boolean(customElements.get('os-window')));
    assert.equal(isDefined, true, '<os-window> custom element should be defined');

    const demoBoxBefore = await page.locator('#demo-window').boundingBox();
    assert.ok(demoBoxBefore && demoBoxBefore.width > 100 && demoBoxBefore.height > 80, 'Demo <os-window> should render with non-zero dimensions');

    // 2. Section heading anchors auto-inserted
    for (const id of ['gettingstarted', 'demo', 'requirements', 'features', 'documentation', 'contributing']) {
      const anchorHref = await page.locator(`#${id} > a.headline-anchor`).getAttribute('href');
      assert.equal(anchorHref, `#${id}`, `Expected anchor link on #${id}`);
    }

    // 3. Cookie banner is visible before consent, gtag not yet loaded
    const overlay = page.locator('#cookie-banner-overlay');
    const alertBox = page.locator('#cookie-banner-alert');
    await overlay.waitFor({ state: 'visible' });
    await alertBox.waitFor({ state: 'visible' });
    assert.equal(gtagRequests.length, 0, 'gtag.js must not load before consent');
    const gtagBeforeConsent = await page.evaluate(() => typeof window.gtag);
    assert.equal(gtagBeforeConsent, 'undefined', 'window.gtag must not be defined before consent');

    // Outside click triggers ripple animation
    await page.mouse.click(20, 20);
    await page.waitForFunction(
      () => document.getElementById('cookie-banner-alert')?.classList.contains('animate'),
    );

    // Click Agree -> hides banner, sets consent=1 cookie, loads gtag.js
    await page.locator('#cookie-banner-agree').click();
    await overlay.waitFor({ state: 'hidden' });

    const cookies = await context.cookies(baseUrl);
    const consentCookie = cookies.find((c) => c.name === 'consent');
    assert.ok(consentCookie && consentCookie.value === '1', 'Expected consent=1 cookie to be set');

    await page.waitForFunction(() => typeof window.gtag === 'function');
    assert.ok(
      gtagRequests.some((url) => url.includes('G-B0ZYPFV01T')),
      'Expected gtag.js script with measurement ID G-B0ZYPFV01T to load after consent',
    );

    // 4. DemoPanel controls update <os-window> attributes/state
    const demoWindow = page.locator('#demo-window');

    await page.locator('#demo-theme').check();
    assert.equal(await demoWindow.getAttribute('theme'), 'dark');

    await page.locator('#demo-window-state').check();
    assert.equal(await demoWindow.getAttribute('window-state'), 'minimized');
    const demoBoxMinimized = await demoWindow.boundingBox();
    assert.ok(
      demoBoxMinimized && demoBoxMinimized.height < demoBoxBefore.height,
      'Minimized <os-window> should have smaller height than maximized state',
    );

    // Bidirectional sync: windowStateChange event from <os-window> updates switch
    await page.evaluate(() => {
      document.getElementById('demo-window').windowState = 'maximized';
    });
    assert.equal(await page.locator('#demo-window-state').isChecked(), false, 'Minimize switch should sync on windowStateChange');

    await page.locator('#demo-interactive').uncheck();
    assert.equal(await demoWindow.getAttribute('interactive'), null);
    await page.locator('#demo-interactive').check();
    assert.notEqual(await demoWindow.getAttribute('interactive'), null);

    await page.locator('#demo-hover').uncheck();
    assert.equal(await demoWindow.getAttribute('hover'), null);
    await page.locator('#demo-hover').check();
    assert.notEqual(await demoWindow.getAttribute('hover'), null);

    await page.locator('#demo-os-theme').selectOption('win-xp');
    assert.equal(await demoWindow.getAttribute('os-theme'), 'win-xp');
    await page.locator('#demo-os-theme').selectOption('win-7');
    assert.equal(await demoWindow.getAttribute('os-theme'), 'win-7');

    await page.locator('#demo-window-title').fill('Custom Title');
    assert.equal(await demoWindow.getAttribute('window-title'), 'Custom Title');

    // Verify tracker recorded os-window-engagement events in dataLayer
    const trackedEngagement = await page.evaluate(() => (
      window.dataLayer.some((entry) => entry[0] === 'event' && entry[1] === 'os-window-engagement')
    ));
    assert.equal(trackedEngagement, true, 'Expected capture-phase tracker to record os-window-engagement events');

    // 5. Mobile navigation drawer works on small viewports and is inert while closed
    await page.setViewportSize({ width: 375, height: 812 });
    const mobileDrawer = page.locator('#mobile-drawer');
    assert.equal(
      await mobileDrawer.evaluate((el) => el.inert),
      true,
      'Closed mobile drawer should be inert',
    );
    await page.locator('#nav-drawer-toggle').click();
    assert.equal(
      await mobileDrawer.evaluate((el) => el.classList.contains('is-open')),
      true,
      'Mobile drawer should open when toggle is clicked',
    );
    assert.equal(
      await mobileDrawer.evaluate((el) => el.inert),
      false,
      'Open mobile drawer should not be inert',
    );
    await page.locator('#mobile-drawer a[href="#demo"]').click();
    assert.equal(
      await mobileDrawer.evaluate((el) => el.classList.contains('is-open')),
      false,
      'Mobile drawer should close after clicking a link',
    );
    assert.equal(
      await mobileDrawer.evaluate((el) => el.inert),
      true,
      'Mobile drawer should become inert again after closing',
    );

    // 6. Reload with consent cookie -> banner stays hidden and gtag initializes immediately
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await overlay.isVisible(), false, 'Cookie banner should stay hidden when consent=1 cookie exists');
    const gtagAfterReload = await page.evaluate(() => typeof window.gtag);
    assert.equal(gtagAfterReload, 'function', 'window.gtag should initialize automatically with existing consent cookie');

    // 7. Mobile viewport (390x844): no horizontal overflow & compact cookie banner height
    const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
    try {
      const mobilePage = await mobileContext.newPage();
      mobilePage.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      mobilePage.on('pageerror', (err) => {
        pageErrors.push(err.message);
      });
      await mobilePage.route('https://www.googletagmanager.com/**', (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: '/* stubbed gtag.js */',
        });
      });
      await mobilePage.route('https://img.shields.io/**', (route) => {
        route.fulfill({
          status: 200,
          contentType: 'image/svg+xml',
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="20"><rect width="80" height="20" fill="#4c1"/></svg>',
        });
      });

      await mobilePage.goto(baseUrl, { waitUntil: 'networkidle' });

      const mobileAlert = mobilePage.locator('#cookie-banner-alert');
      await mobileAlert.waitFor({ state: 'visible' });
      const mobileAlertBox = await mobileAlert.boundingBox();
      assert.ok(
        mobileAlertBox && mobileAlertBox.height > 80 && mobileAlertBox.height < 280,
        `Expected compact mobile cookie banner height (<280px), got ${mobileAlertBox?.height}px`,
      );

      await mobilePage.locator('#cookie-banner-agree').click();
      await mobilePage.locator('#cookie-banner-overlay').waitFor({ state: 'hidden' });

      const overflowIdle = await mobilePage.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      assert.ok(
        overflowIdle.scrollWidth <= overflowIdle.innerWidth,
        `Expected no horizontal overflow on 390x844 (scrollWidth=${overflowIdle.scrollWidth}, innerWidth=${overflowIdle.innerWidth})`,
      );

      // Focusing the rightmost info tooltip should also stay within viewport bounds
      const lastTooltip = mobilePage.locator('.info-tooltip').last();
      await lastTooltip.focus();
      const overflowTooltip = await mobilePage.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      assert.ok(
        overflowTooltip.scrollWidth <= overflowTooltip.innerWidth,
        `Expected no horizontal overflow with active tooltip on 390x844 (scrollWidth=${overflowTooltip.scrollWidth}, innerWidth=${overflowTooltip.innerWidth})`,
      );
    } finally {
      await mobileContext.close();
    }

    // 8. Zero console or page errors
    assert.deepEqual(consoleErrors, [], `Unexpected console errors: ${consoleErrors.join('; ')}`);
    assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join('; ')}`);

    console.log('Playwright smoke test passed!');
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

run().catch((err) => {
  console.error('Playwright smoke test failed:', err);
  process.exit(1);
});
