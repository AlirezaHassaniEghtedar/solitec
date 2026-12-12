import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const base = process.env.BASE_URL || 'http://127.0.0.1:3140';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];

function watch(page) {
  page.on('pageerror', (event) => errors.push(event.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.status() + ' ' + response.url());
  });
  page.on('requestfailed', (request) => {
    if (!request.failure()?.errorText.includes('ABORTED'))
      errors.push(request.url());
  });
}

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await mobile.newPage();
watch(page);

const visit = (url) => page.goto(base + url);
const field = (name) => page.locator('main [name="' + name + '"]').first();
const noOverflow = () =>
  page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

try {
  await visit('/compare?cat=ssd&a=RIDGE-N4-1000&b=LINE-S2-1000');
  assert.equal(await page.locator('thead th').count(), 3);
  assert.ok(
    (await page.locator('thead').innerText()).includes('ریج N4') &&
      (await page.locator('thead').innerText()).includes('لاین S2'),
  );
  assert.ok((await page.locator('.diff').count()) > 0);
  assert.ok((await page.locator('.comparetable').innerText()).includes('سرعت خواندن'));
  assert.ok((await page.locator('.comparetable').innerText()).includes('گارانتی نمونه'));
  await field('c').selectOption('RIDGE-N3-512');
  await page.getByRole('button', { name: 'نمایش مقایسه' }).click();
  await page.waitForSelector('thead th:nth-child(4)');
  assert.ok(await noOverflow());

  await page.locator('thead a').first().click();
  await page.waitForURL('**/product/ridge-n4?sku=RIDGE-N4-1000');
  await page.getByRole('link', { name: '۲ ترابایت', exact: true }).click();
  await page.waitForURL('**/product/ridge-n4?sku=RIDGE-N4-2000');
  assert.equal(await page.getByTestId('sku').innerText(), 'RIDGE-N4-2000');
  assert.ok(
    (await page.locator('.buyprice').innerText()).includes('۱۲٬۸۵۰٬۰۰۰'),
  );
  assert.ok((await page.locator('.specs').innerText()).includes('PCIe 4.0'));
  assert.equal(await page.locator('.sidedrawing svg').count(), 1);
  assert.ok((await page.locator('.sidedrawing figcaption').innerText()).includes('نمای شماتیک'));
  assert.ok((await page.locator('.sidedrawing figcaption').innerText()).includes('۸۰ × ۲۲'));
  assert.ok(await page.locator('.faqlist details').first().isVisible());
  assert.ok((await page.locator('.cataloggrid .productcard').count()) >= 2);

  await page.getByRole('button', { name: 'افزودن به سبد' }).click();
  await page.getByRole('link', { name: 'مشاهدهٔ سبد' }).click();
  await page.waitForSelector('.cartline');
  await page.getByRole('button', { name: /افزایش تعداد/ }).click();
  await page.reload();
  await page.waitForSelector('.cartline');
  assert.equal(await page.locator('.qty strong').innerText(), '۲');
  await page.getByLabel('نام خریدار یا سازمان').fill('گروه آزمایشی');
  await page.getByRole('button', { name: 'صدور پیش‌فاکتور' }).click();
  await page.waitForURL('**/invoice/**');
  const invoiceUrl = page.url();
  await page.waitForSelector('article.invoice');
  const invoiceText = await page.locator('.invoice').innerText();
  assert.ok(invoiceText.includes('RIDGE-N4-2000') && invoiceText.includes('۲۵٬۷۰۰٬۰۰۰'));
  assert.ok(invoiceText.includes('گروه آزمایشی'));
  assert.ok(invoiceText.includes('پیش‌فاکتور نمونه'));
  await mkdir('.qa', { recursive: true });
  await page.pdf({ path: '.qa/invoice.pdf', format: 'A4', preferCSSPageSize: true });

  await visit('/cart');
  await page.getByRole('button', { name: 'حذف' }).click();
  await page.goto(invoiceUrl);
  await page.waitForSelector('article.invoice');
  assert.ok((await page.locator('.buyprice').innerText()).includes('۲۵٬۷۰۰٬۰۰۰'));

  await visit('/product/ridge-n3?sku=RIDGE-N3-1000');
  assert.ok(await page.getByRole('button', { name: 'ناموجود' }).isDisabled());
  await visit('/product/link-case');
  assert.ok((await page.locator('.specs').innerText()).includes('بدون حافظه'));

  await visit('/shop');
  assert.equal(await page.locator('.productcard').count(), 16);
  await field('q').fill('ريج N۴');
  await page.getByRole('button', { name: 'اعمال فیلترها' }).click();
  await page.waitForURL('**/shop?**');
  assert.equal(await page.locator('.productcard').count(), 1);
  await page.locator('.productcard').click();
  await page.goBack();
  assert.equal(await field('q').inputValue(), 'ريج N۴');

  await visit('/shop');
  await field('iface').selectOption('SATA III');
  await page.getByRole('button', { name: 'اعمال فیلترها' }).click();
  await page.waitForURL('**iface=SATA+III**');
  assert.ok((await page.locator('.productcard').count()) > 0);
  await page.getByRole('link', { name: /^رابط: SATA III/ }).click();
  await page.waitForURL('**/shop');
  assert.equal(await page.locator('.productcard').count(), 16);

  await field('q').fill('missing-item');
  await page.getByRole('button', { name: 'اعمال فیلترها' }).click();
  await page.getByRole('heading', { name: 'نتیجه‌ای پیدا نشد' }).waitFor();
  await page.getByRole('link', { name: 'پاک کردن فیلترها' }).click();
  await page.waitForURL('**/shop');
  assert.equal(await page.locator('.productcard').count(), 16);

  await visit('/advisor');
  await page.getByRole('button', { name: 'بعدی' }).click();
  await page.getByRole('button', { name: 'بعدی' }).click();
  await page.locator('.option', { hasText: 'تولید محتوا و تدوین' }).click();
  await page.getByRole('button', { name: 'بعدی' }).click();
  await field('gb').selectOption('1000');
  await page.getByRole('button', { name: 'بعدی' }).click();
  await field('budget').fill('abc');
  await page.getByRole('button', { name: 'بعدی' }).click();
  assert.match(await page.locator('.advisorform .error').innerText(), /بودجه/);
  await field('budget').fill('۲۰۰۰۰۰۰۰');
  await page.getByRole('button', { name: 'بعدی' }).click();
  await page.getByRole('button', { name: 'پیدا کردن حافظه' }).click();
  await page.getByRole('heading', { name: 'رابط دستگاه را بررسی کن' }).waitFor();

  await page.getByRole('button', { name: 'بازگشت به انتخاب رابط' }).click();
  await field('interface').selectOption('SATA III');
  for (let index = 0; index < 4; index += 1)
    await page.getByRole('button', { name: 'بعدی' }).click();
  await page.getByRole('button', { name: 'پیدا کردن حافظه' }).click();
  assert.ok((await page.locator('.adviselist').innerText()).includes('دلیل پیشنهاد'));
  assert.ok((await page.locator('.adviselist').innerText()).includes('محدودیت'));
  assert.ok((await page.locator('a[href*="/product/"]').count()) > 0);

  await visit('/academy');
  assert.equal(await page.locator('.articlebrowser .articlecard').count(), 10);
  assert.equal(await page.locator('.articlebrowser .articleart img').count(), 10);
  await page.getByRole('searchbox').fill('SATA');
  assert.ok((await page.locator('.articlebrowser .articlecard').count()) >= 1);
  await page.getByRole('searchbox').fill('');

  await visit('/academy/videos');
  assert.equal(await page.locator('.videocard').count(), 2);
  assert.ok((await page.locator('.videonote').innerText()).includes('دمو'));
  await page.getByRole('button', { name: 'راهنمای انتخاب', exact: true }).click();
  assert.equal(await page.locator('.videocard').count(), 1);
  assert.ok((await page.locator('.resultcount').innerText()).includes('۱'));
  await page.getByRole('button', { name: 'همه', exact: true }).click();
  assert.equal(await page.locator('.videocard').count(), 2);
  await page.locator('.videocard a').first().click();
  await page.waitForURL('**/academy/videos/ssd-anatomy');
  await page.waitForSelector('video.videoplayer');
  assert.equal(
    await page.locator('video.videoplayer source').getAttribute('src'),
    '/video/ssd-anatomy.mp4',
  );
  assert.equal(await page.locator('.videoplayer').getAttribute('preload'), 'metadata');
  assert.equal(await page.locator('.videogrid .videocard').count(), 1);
  assert.ok(await noOverflow());

  await visit('/academy/same-capacity');
  assert.equal(await page.locator('.articlesection').count(), 4);
  assert.equal(await page.locator('.toc a').count(), 4);
  assert.ok((await page.locator('aside.toc').innerText()).includes('فهرست مطالب'));
  assert.ok(await page.locator('.articlecover img').isVisible());
  assert.ok(
    (await page.locator('script[type="application/ld+json"]').first().innerText()).includes(
      'Article',
    ),
  );
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(120);
  const progress = await page
    .getByRole('progressbar', { name: 'پیشرفت مطالعه' })
    .getAttribute('aria-valuenow');
  assert.ok(Number(progress) >= 90);
  const relatedHref = await page
    .locator('.articlegrid .articlecard a')
    .first()
    .getAttribute('href');
  assert.match(relatedHref, /^\/academy\/[a-z0-9-]+$/);
  await page.locator('.articlegrid .articlecard a').first().click();
  await page.waitForURL('**' + relatedHref);
  await page.waitForSelector('.articlesection');

  await visit('/');
  await page.getByRole('button', { name: 'باز کردن منو' }).click();
  assert.equal(await page.locator('.navlinks.open').count(), 1);
  assert.equal(
    await page.getByRole('button', { name: 'بستن منو' }).getAttribute('aria-expanded'),
    'true',
  );
  await page
    .getByRole('navigation', { name: 'منوی اصلی' })
    .getByRole('link', { name: 'فروشگاه' })
    .click();
  await page.waitForURL('**/shop');
  assert.equal(await page.locator('.navlinks.open').count(), 0);

  await visit('/business');
  await page.getByRole('button', { name: 'ثبت درخواست نمایشی' }).click();
  assert.ok((await page.locator('[aria-invalid=true]').count()) >= 3);
  await field('org').fill('گروه نمونه');
  await field('contact').fill('demo@example.com');
  await field('sku').selectOption('RIDGE-N4-2000');
  await field('qty').fill('۳');
  await page.getByRole('button', { name: 'ثبت درخواست نمایشی' }).click();
  await page.getByRole('heading', { name: 'رسید درخواست سازمانی' }).waitFor();
  assert.match(await page.getByRole('status').innerText(), /ORG-[0-9A-F]{8}/);
  const receipt = await page.getByRole('status').innerText();
  await page.reload();
  await page.getByRole('button', { name: 'مشاهدهٔ آخرین رسید' }).click();
  assert.equal(await page.getByRole('status').innerText(), receipt);

  await page.evaluate(() => localStorage.setItem('silotec.v1.cart', 'bad json'));
  await visit('/cart');
  await page.getByRole('heading', { name: 'سبد خریدت خالی است' }).waitFor();

  await visit('/');
  await page.getByRole('button', { name: 'جست‌وجو در سایت' }).click();
  await page.getByRole('dialog').waitFor();
  await page.locator('#site-search').fill('پورت');
  await page.getByRole('button', { name: 'جست‌وجو', exact: true }).click();
  await page.waitForURL('**/shop?q=**');
  assert.ok((await page.locator('.productcard').count()) > 0);

  await visit('/about');
  assert.ok((await page.locator('h1').innerText()).includes('سیلوتک'));
  assert.ok((await page.locator('.aboutside').innerText()).includes('نمایشی'));

  const accountEmail = 'test+' + Date.now() + '@example.com';
  await visit('/account');
  await page.waitForSelector('.accountform');
  assert.ok((await page.locator('.accountintro').innerText()).includes('نمایشی'));
  await page.getByRole('tab', { name: 'ثبت‌نام' }).click();
  await field('accountName').fill('کاربر آزمایشی');
  await field('accountEmail').fill(accountEmail);
  await field('accountPassword').fill('demo-pass-123');
  await page.getByRole('button', { name: 'ساخت حساب' }).click();
  await page.waitForSelector('.accountcard');
  assert.ok((await page.locator('.accountcard').innerText()).includes('کاربر آزمایشی'));
  assert.ok((await page.locator('.accountcard').innerText()).includes(accountEmail));
  assert.ok((await page.locator('.accountcard').innerText()).includes('SQLite'));
  assert.equal(await page.locator('.adminlink').count(), 0);
  assert.ok((await page.locator('.invoicehistory').innerText()).includes('ST-'));
  await page.reload();
  await page.waitForSelector('.accountcard');

  // Buyer details written in the cart must leave with the account.
  await visit('/product/ridge-n4?sku=RIDGE-N4-1000');
  await page.getByRole('button', { name: 'افزودن به سبد' }).click();
  await page.getByRole('link', { name: 'مشاهدهٔ سبد' }).click();
  await page.waitForSelector('.buyerform');
  await field('buyerName').fill('کاربر آزمایشی');
  await field('buyerContact').fill(accountEmail);
  assert.ok(
    (await page.evaluate(() => localStorage.getItem('silotec.v1.buyer'))).includes(
      accountEmail,
    ),
  );
  await visit('/account');
  await page.waitForSelector('.accountcard');
  await page.getByRole('button', { name: 'خروج از حساب' }).click();
  await page.waitForSelector('.accountform');
  await visit('/cart');
  await page.waitForSelector('.buyerform');
  assert.equal(await field('buyerName').inputValue(), '');
  assert.equal(await field('buyerContact').inputValue(), '');
  assert.equal(await page.evaluate(() => localStorage.getItem('silotec.v1.buyer')), null);
  await visit('/account');
  await page.waitForSelector('.accountform');
  await page.getByRole('tab', { name: 'ثبت‌نام' }).click();
  await field('accountName').fill('ک');
  await field('accountEmail').fill('bad');
  await page.getByRole('button', { name: 'ساخت حساب' }).click();
  assert.ok((await page.locator('.accountform .error').innerText()).includes('نام'));

  for (const url of [
    '/shop',
    '/academy',
    '/academy/ssd-health',
    '/academy/usb-interfaces',
    '/advisor',
    '/business',
    '/compare',
    '/product/line-s2',
    '/about',
    '/account',
    '/academy/videos',
    '/academy/videos/advisor-tour',
    '/cart',
  ]) {
    await visit(url);
    assert.ok(await noOverflow(), url);
    assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
    assert.match(
      await page.locator('meta[name=robots]').getAttribute('content'),
      /noindex/,
    );
  }

  const xml = await mobile.request.get(base + '/rss.xml');
  assert.equal(xml.status(), 200);
  assert.match(await xml.text(), /<rss/);
  const map = await mobile.request.get(base + '/sitemap.xml');
  assert.equal(map.status(), 200);
  assert.match(await map.text(), /academy\/same-capacity/);
  const robots = await mobile.request.get(base + '/robots.txt');
  assert.match(await robots.text(), /Disallow: \//);

  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const wide = await desktop.newPage();
  watch(wide);
  for (const url of ['/', '/shop', '/academy', '/academy/backup-321', '/compare?cat=external']) {
    await wide.goto(base + url);
    assert.ok(
      await wide.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      url,
    );
  }
  await wide.goto(base + '/shop');
  assert.equal(await wide.locator('.articlecard').count(), 0);
  await wide.goto(base + '/academy');
  await wide.getByRole('button', { name: 'راهنمای انتخاب' }).click();
  assert.ok((await wide.locator('.articlebrowser .articlecard').count()) >= 1);
  await wide.screenshot({ path: '.qa/desktop-academy.png', fullPage: false });
  await desktop.close();

  assert.deepEqual(errors, []);
  console.log(
    'Passed comparison, product, cart, immutable invoice with buyer, demo account, ' +
      'sign-out clearing buyer details, video academy, catalog filters, advisor wizard, article reader, business form, search dialog, ' +
      'damaged storage, SEO routes and desktop/mobile overflow checks.',
  );
} finally {
  await mobile.close();
  await browser.close();
}
