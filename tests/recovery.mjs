import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = process.env.BASE_URL || 'http://127.0.0.1:3140';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });

try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  await ctx.addInitScript(() => {
    window.paintEntries = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        window.paintEntries.push({ name: entry.name, ms: Math.round(entry.startTime) });
    }).observe({ type: 'paint', buffered: true });
  });

  const page = await ctx.newPage();
  const start = Date.now();
  await page.goto(base);
  await page.waitForSelector('.webgl.loaded canvas');
  console.log(
    'Local Chromium software WebGL, cold browser context, no throttle:',
    await page.evaluate(() => ({
      paint: window.paintEntries,
      transferKiB: Math.round(
        performance
          .getEntriesByType('resource')
          .reduce((sum, entry) => sum + (entry.transferSize || 0), 0) / 1024,
      ),
    })),
    'elapsed until model visible (ms)',
    Date.now() - start,
  );

  async function seek(p) {
    await page.evaluate((value) => {
      const el = document.querySelector('.story');
      const stage = document.querySelector('.stage');
      scrollTo(
        0,
        el.offsetTop - parseFloat(getComputedStyle(stage).top) + (el.offsetHeight - stage.offsetHeight) * value,
      );
    }, p);
    await page.waitForTimeout(120);
  }

  await seek(0.94);
  const rect = await page.locator('canvas').boundingBox();
  const cdp = await ctx.newCDPSession(page);
  const y = rect.y + rect.height / 2;
  const x = rect.x + 35;
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y }],
  });
  for (let i = 1; i <= 19; i += 1) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x + (260 * i) / 19, y }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

  await seek(0.865);
  assert.equal(await page.locator('.story').getAttribute('data-mode'), 'scroll-story');
  await seek(0.52);
  await page.waitForSelector('.pins.show');
  await page.setViewportSize({ width: 844, height: 390 });
  await seek(0.52);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await seek(0.94);
  await page.waitForSelector('.modelspace.manual');
  await page.evaluate(() =>
    document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext(),
  );
  await page.waitForSelector('.staticstory');
  assert.equal(await page.locator('.stillgrid img').count(), 3);
  await page.locator('a[href^="/compare?cat=ssd"]').first().click();
  await page.waitForSelector('.comparetable');

  const naked = await browser.newContext({ javaScriptEnabled: false });
  const ssr = await naked.newPage();
  await ssr.goto(base + '/shop');
  assert.equal(await ssr.locator('.productcard').count(), 16);
  await ssr.goto(base + '/academy/ssd-health');
  assert.equal(await ssr.locator('.articlesection').count(), 3);
  await ssr.goto(base + '/product/ridge-n4');
  assert.ok((await ssr.locator('.specs').innerText()).includes('M.2'));
  assert.equal((await ssr.goto(base + '/unlisted-route')).status(), 404);
  await naked.close();
  await ctx.close();
  console.log('Touch return, landscape rotation, context loss, SSR catalog/article/product and 404 passed.');
} finally {
  await browser.close();
}
