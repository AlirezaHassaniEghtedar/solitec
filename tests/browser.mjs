import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const base = process.env.BASE_URL || "http://127.0.0.1:3140";
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.status() + " " + r.url());
});
page.on("requestfailed", (r) => {
  if (!r.failure()?.errorText.includes("ABORTED")) errors.push(r.url());
});
const visit = (url) => page.goto(base + url);
const field = (k) => page.locator('[name="' + k + '"]');
try {
  await visit("/compare?cat=ssd&a=RIDGE-N4-1000&b=LINE-S2-1000");
  assert.equal(await page.locator("thead th").count(), 3);
  assert.ok(
    await page
      .locator("thead")
      .innerText()
      .then((s) => s.includes("ریج N4") && s.includes("لاین S2")),
  );
  assert.ok((await page.locator(".diff").count()) > 0);
  await field("c").selectOption("RIDGE-N3-512");
  await page.getByRole("button", { name: "نمایش مقایسه" }).click();
  await page.waitForSelector("thead th:nth-child(4)");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.locator("thead a").first().click();
  await page.waitForURL("**/product/ridge-n4?sku=RIDGE-N4-1000");
  await page.getByRole("link", { name: "۲ ترابایت", exact: true }).click();
  await page.waitForURL("**/product/ridge-n4?sku=RIDGE-N4-2000");
  assert.equal(await page.getByTestId("sku").innerText(), "RIDGE-N4-2000");
  assert.ok(
    await page
      .locator(".buyprice")
      .innerText()
      .then((s) => s.includes("۱۲٬۸۵۰٬۰۰۰")),
  );
  await page.getByRole("button", { name: "افزودن به سبد" }).click();
  await page.getByRole("link", { name: "مشاهدهٔ سبد" }).click();
  await page.waitForSelector(".cartline");
  await page.getByRole("button", { name: /افزایش تعداد/ }).click();
  await page.reload();
  await page.waitForSelector(".cartline");
  assert.equal(await page.locator(".qty strong").innerText(), "۲");
  await page.getByRole("button", { name: "صدور پیش‌فاکتور" }).click();
  await page.waitForURL("**/invoice/**");
  const invoiceUrl = page.url();
  await page.waitForSelector("article.invoice");
  assert.ok(
    await page
      .locator(".invoice")
      .innerText()
      .then((s) => s.includes("RIDGE-N4-2000") && s.includes("۲۵٬۷۰۰٬۰۰۰")),
  );
  await mkdir(".qa", { recursive: true });
  await page.pdf({
    path: ".qa/invoice.pdf",
    format: "A4",
    preferCSSPageSize: true,
  });
  await visit("/cart");
  await page.getByRole("button", { name: "حذف" }).click();
  await page.goto(invoiceUrl);
  await page.waitForSelector("article.invoice");
  assert.ok(
    (await page.locator(".buyprice").innerText()).includes("۲۵٬۷۰۰٬۰۰۰"),
  );
  await visit("/product/bank-d5");
  assert.ok(await page.getByRole("button", { name: "ناموجود" }).isDisabled());
  await visit("/shop");
  assert.equal(await page.locator(".productcard").count(), 12);
  await field("q").fill("ريج N۴");
  await page.getByRole("button", { name: "اعمال فیلترها" }).click();
  await page.waitForURL("**/shop?**");
  assert.equal(await page.locator(".productcard").count(), 1);
  await page.locator(".productcard").click();
  await page.goBack();
  assert.equal(await field("q").inputValue(), "ريج N۴");
  await field("q").fill("missing-item");
  await page.getByRole("button", { name: "اعمال فیلترها" }).click();
  await page.getByRole("heading", { name: "نتیجه‌ای پیدا نشد" }).waitFor();
  await page.getByRole("link", { name: "پاک کردن فیلترها" }).click();
  await page.waitForURL("**/shop");
  assert.equal(await page.locator(".productcard").count(), 12);
  await visit("/advisor");
  await page.getByRole("button", { name: "پیدا کردن حافظه" }).click();
  await page
    .getByRole("heading", { name: "رابط دستگاه را بررسی کن" })
    .waitFor();
  await field("interface").selectOption("SATA III");
  await field("budget").fill("۱");
  await page.getByRole("button", { name: "پیدا کردن حافظه" }).click();
  await page
    .getByRole("heading", { name: "حافظه‌ای با این شرایط پیدا نشد" })
    .waitFor();
  await field("budget").fill("۱۰۰۰۰۰۰۰");
  await page.getByRole("button", { name: "پیدا کردن حافظه" }).click();
  assert.ok((await page.locator('a[href*="/product/line-s2"]').count()) > 0);
  await visit("/business");
  await page.getByRole("button", { name: "ثبت درخواست نمایشی" }).click();
  assert.ok((await page.locator("[aria-invalid=true]").count()) >= 3);
  await field("org").fill("گروه نمونه");
  await field("contact").fill("demo@example.com");
  await field("sku").selectOption("RIDGE-N4-2000");
  await field("qty").fill("۳");
  await page.getByRole("button", { name: "ثبت درخواست نمایشی" }).click();
  await page.getByRole("heading", { name: "رسید درخواست سازمانی" }).waitFor();
  assert.match(await page.getByRole("status").innerText(), /ORG-[0-9A-F]{8}/);
  const receipt = await page.getByRole("status").innerText();
  await page.reload();
  await page.getByRole("button", { name: "مشاهدهٔ آخرین رسید" }).click();
  assert.equal(await page.getByRole("status").innerText(), receipt);
  await page.evaluate(() =>
    localStorage.setItem("silotec.v1.cart", "bad json"),
  );
  await visit("/cart");
  await page.getByRole("heading", { name: "سبد خریدت خالی است" }).waitFor();
  for (const url of [
    "/shop",
    "/academy",
    "/academy/same-capacity",
    "/academy/ssd-health",
    "/academy/usb-interfaces",
    "/advisor",
    "/business",
    "/compare",
    "/product/line-s2",
  ]) {
    await visit(url);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      url,
    );
    assert.equal(await page.locator("html").getAttribute("dir"), "rtl");
    assert.match(
      await page.locator("meta[name=robots]").getAttribute("content"),
      /noindex/,
    );
  }
  assert.deepEqual(errors, []);
  console.log(
    "Passed comparison, SKU selection, purchase, refresh, immutable A4 invoice, stock, Persian search, history, advisor, business validation, damaged local storage, articles and mobile pages.",
  );
} finally {
  await browser.close();
}
