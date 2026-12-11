// Records the two demo clips of the video academy from the running site.
// Usage: BASE_URL=http://127.0.0.1:3141 node scripts/videos.mjs
import { mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';

const base = process.env.BASE_URL || 'http://127.0.0.1:3140';
const out = 'public/video';
const raw = '.qa/video-raw';
await mkdir(out, { recursive: true });
await mkdir(raw, { recursive: true });

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });

async function record(slug, run) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    recordVideo: { dir: raw, size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();
  await run(page);
  const video = page.video();
  await page.close();
  const webm = raw + '/' + slug + '.webm';
  await video.saveAs(webm);
  await context.close();

  const mp4 = out + '/' + slug + '.mp4';
  execFileSync('ffmpeg', [
    '-y',
    '-i',
    webm,
    '-vf',
    'scale=1280:-2',
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '30',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-an',
    mp4,
  ]);
  execFileSync('ffmpeg', [
    '-y',
    '-ss',
    '2',
    '-i',
    mp4,
    '-frames:v',
    '1',
    '-q:v',
    '4',
    out + '/' + slug + '.jpg',
  ]);
  await rm(webm, { force: true });
  const seconds = execFileSync('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'csv=p=0',
    mp4,
  ])
    .toString()
    .trim();
  console.log(slug, 'duration', seconds, 's');
}

const wait = (page, ms) => page.waitForTimeout(ms);

async function seekStory(page, progress) {
  await page.evaluate((p) => {
    const story = document.querySelector('.story');
    const stage = document.querySelector('.stage');
    scrollTo(0, story.offsetTop - parseFloat(getComputedStyle(stage).top) + (story.offsetHeight - stage.offsetHeight) * p);
  }, progress);
}

try {
  await record('ssd-anatomy', async (page) => {
    await page.goto(base);
    await page.waitForSelector('.webgl.loaded canvas');
    await page.evaluate(() => document.fonts.ready);
    await wait(page, 1200);
    for (const step of [0.12, 0.22, 0.3, 0.38, 0.46, 0.52]) {
      await seekStory(page, step);
      await wait(page, 700);
    }
    await wait(page, 1200);
    for (const step of [0.6, 0.68, 0.76, 0.84, 0.9, 0.93]) {
      await seekStory(page, step);
      await wait(page, 600);
    }
    await wait(page, 700);
    const box = await page.locator('.modelspace').boundingBox();
    const x = box.x + box.width * 0.3;
    const y = box.y + box.height * 0.5;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 240, y + 8, { steps: 40 });
    await page.mouse.up();
    await wait(page, 1400);
  });

  await record('advisor-tour', async (page) => {
    await page.goto(base + '/advisor');
    await page.evaluate(() => document.fonts.ready);
    await wait(page, 1500);
    const next = page.getByRole('button', { name: 'بعدی' });
    await next.click();
    await wait(page, 900);
    await next.click();
    await wait(page, 900);
    await page.locator('.option', { hasText: 'تولید محتوا و تدوین' }).click();
    await wait(page, 800);
    await next.click();
    await wait(page, 900);
    await page.locator('main [name="gb"]').first().selectOption('1000');
    await wait(page, 700);
    await next.click();
    await wait(page, 800);
    await page.locator('main [name="budget"]').first().fill('۲۰۰۰۰۰۰۰');
    await wait(page, 700);
    await next.click();
    await wait(page, 800);
    await page.getByRole('button', { name: 'پیدا کردن حافظه' }).click();
    await wait(page, 2500);
    await page.mouse.wheel(0, 420);
    await wait(page, 2200);
  });
  await rm(raw, { recursive: true, force: true });
  console.log('clips written to', out);
} finally {
  await browser.close();
}
