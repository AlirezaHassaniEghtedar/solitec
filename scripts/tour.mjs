import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE_URL || 'http://127.0.0.1:3140';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(220);
}

try {
  await mkdir('artifacts', { recursive: true });
  await mkdir('.qa', { recursive: true });

  // Tablet captures for every main screen.
  const tablet = await browser.newContext({ viewport: { width: 768, height: 1024 } });
  const page = await tablet.newPage();
  const screens = [
    ['home', '/'],
    ['shop', '/shop'],
    ['product', '/product/ridge-n4'],
    ['compare', '/compare?cat=ssd&a=RIDGE-N4-1000&b=LINE-S2-1000'],
    ['advisor', '/advisor'],
    ['academy', '/academy'],
    ['article', '/academy/same-capacity'],
    ['cart', '/cart'],
    ['business', '/business'],
  ];
  for (const [name, url] of screens) {
    await page.goto(base + url);
    await settle(page);
    await page.screenshot({ path: 'artifacts/tablet-' + name + '.png' });
  }

  await page.goto(base + '/product/ridge-n4?sku=RIDGE-N4-2000');
  await page.getByRole('button', { name: 'افزودن به سبد' }).click();
  await page.goto(base + '/cart');
  await page.waitForSelector('.cartline');
  await page.getByLabel('نام خریدار یا سازمان').fill('خریدار نمونهٔ نمایشی');
  await settle(page);
  await page.screenshot({ path: 'artifacts/tablet-cart.png' });
  await page.getByRole('button', { name: 'صدور پیش‌فاکتور' }).click();
  await page.waitForURL('**/invoice/**');
  await page.waitForSelector('article.invoice');
  await settle(page);
  await page.screenshot({ path: 'artifacts/tablet-invoice.png' });
  await tablet.close();

  // Short recording of the hero and the purchase path.
  const journey = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: '.qa', size: { width: 1440, height: 900 } },
  });
  const run = await journey.newPage();
  await run.goto(base + '/');
  await run.waitForSelector('.webgl.loaded canvas');
  const threshold = await run.evaluate(
    () =>
      document.querySelector('.story').offsetHeight -
      document.querySelector('.stage').offsetHeight,
  );
  for (const p of [0.3, 0.5, 0.72, 0.94]) {
    await run.evaluate(
      (value) => {
        const el = document.querySelector('.story');
        const stage = document.querySelector('.stage');
        scrollTo(
          0,
          el.offsetTop - parseFloat(getComputedStyle(stage).top) + (el.offsetHeight - stage.offsetHeight) * value,
        );
      },
      p,
    );
    await run.waitForTimeout(320);
  }
  await run.evaluate(() => scrollTo(0, 0));
  await run.waitForTimeout(200);
  await run.goto(base + '/shop');
  await run.locator('main [name="q"]').fill('ریج');
  await run.getByRole('button', { name: 'اعمال فیلترها' }).click();
  await run.waitForURL('**/shop?**');
  await run.waitForTimeout(350);
  await run.locator('.productcard').first().click();
  await run.waitForSelector('.buyprice');
  await run.getByRole('button', { name: 'افزودن به سبد' }).click();
  await run.getByRole('link', { name: 'مشاهدهٔ سبد' }).click();
  await run.waitForSelector('.cartline');
  await run.getByLabel('نام خریدار یا سازمان').fill('خریدار نمونهٔ نمایشی');
  await run.getByRole('button', { name: 'صدور پیش‌فاکتور' }).click();
  await run.waitForURL('**/invoice/**');
  await run.waitForSelector('article.invoice');
  await run.waitForTimeout(700);
  const video = run.video();
  await run.close();
  await video.saveAs('artifacts/journey-desktop.webm');
  await journey.close();

  console.log(
    'Saved tablet captures for home, shop, product, compare, advisor, academy, article, cart, invoice and business, plus the hero and purchase journey recording. Seeded scroll height ' +
      threshold,
  );
} finally {
  await browser.close();
}
