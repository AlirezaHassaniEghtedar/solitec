// Renders the share card with the same font and colours as the site.
// Usage: node scripts/og.mjs
import { writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const font = (name) =>
  pathToFileURL(resolve('node_modules/@fontsource-variable/vazirmatn/files', name)).href;

const html = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: 'Vazir Ar'; src: url('${font('vazirmatn-arabic-wght-normal.woff2')}'); }
  @font-face { font-family: 'Vazir Lat'; src: url('${font('vazirmatn-latin-wght-normal.woff2')}'); }
  * { margin: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    background: #071426; color: #eaf2fb;
    font-family: 'Vazir Ar', sans-serif;
    display: grid; grid-template-rows: auto 1fr auto;
    padding: 64px 72px;
    position: relative;
  }
  .grid {
    position: absolute; inset: 0;
    background-image:
      linear-gradient(to left, rgba(67,181,255,.09) 1px, transparent 1px),
      linear-gradient(to top, rgba(67,181,255,.07) 1px, transparent 1px);
    background-size: 60px 60px, 60px 60px;
  }
  .glow {
    position: absolute; inset-inline-start: -160px; inset-block-start: -220px;
    width: 620px; height: 620px; border-radius: 50%;
    background: radial-gradient(circle, rgba(22,137,232,.42), transparent 68%);
  }
  .rule {
    position: absolute; inset-block-start: 0; inset-inline-start: 0; inset-inline-end: 0;
    height: 6px; background: linear-gradient(to left, #1689e8, #43b5ff 55%, #1689e8);
  }
  header, footer, main { position: relative; }
  header { display: flex; align-items: center; justify-content: space-between; }
  .brand { display: flex; align-items: center; gap: 14px; }
  .marks { display: flex; gap: 6px; transform: skew(-28deg); }
  .marks i { display: block; width: 12px; height: 42px; background: #26aaff; }
  .marks i:last-child { background: #62d1ff; }
  .brand b { font-size: 52px; font-weight: 900; letter-spacing: -1.5px; }
  .latin {
    font-family: 'Vazir Lat', sans-serif; font-size: 22px; letter-spacing: .22em;
    color: #93a8bf; text-transform: uppercase;
  }
  main { display: grid; align-content: center; gap: 26px; }
  .tag { color: #43b5ff; font-size: 22px; letter-spacing: .04em; }
  h1 { font-size: 82px; line-height: 1.28; font-weight: 800; color: #ffffff; }
  h1 em { font-style: normal; color: #43b5ff; }
  p { font-size: 27px; line-height: 1.75; color: #a9bccf; max-width: 940px; }
  footer {
    display: flex; align-items: center; justify-content: space-between;
    border-top: 1px solid #1d3249; padding-top: 22px;
    font-size: 21px; color: #8298ae;
  }
  .stack { display: flex; gap: 10px; direction: ltr; }
  .stack span {
    border: 1px solid #21405f; padding: 4px 12px; color: #9fc4e4; font-size: 18px;
  }
</style>
</head>
<body>
  <div class="grid"></div>
  <div class="glow"></div>
  <div class="rule"></div>
  <header>
    <div class="brand">
      <span class="marks"><i></i><i></i><i></i></span>
      <b>سیلوتک</b>
      <span class="latin">Silotec</span>
    </div>
    <span class="latin">Storage &amp; Memory</span>
  </header>
  <main>
    <span class="tag">مقایسه · مشاور انتخاب · آکادمی</span>
    <h1>کشف <em>دنیای حافظه</em></h1>
    <p>از کالبدشکافی یک SSD تا انتخاب حافظه‌ای که با دستگاه شما سازگار است.</p>
  </main>
  <footer>
    <span>نسخهٔ نمایشی · داده‌های کاتالوگ نمونه‌اند</span>
    <span class="stack"><span>SSD</span><span>microSD</span><span>NVMe</span></span>
  </footer>
</body>
</html>`;

const file = join(tmpdir(), 'silotec-og.html');
await writeFile(file, html, 'utf8');

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'app/opengraph-image.png' });
  console.log('wrote app/opengraph-image.png');
} finally {
  await browser.close();
  await rm(file, { force: true });
}
