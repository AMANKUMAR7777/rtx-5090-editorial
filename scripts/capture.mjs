import { chromium } from 'playwright-core';
import fs from 'node:fs';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BASE = 'http://localhost:5173/';
const OUT = 'E:\\Tests\\rtx-5090-site\\shots';

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: EDGE,
  headless: true,
  args: ['--disable-gpu', '--hide-scrollbars'],
});

const errors = [];
const failed = [];

async function makePage(viewport, isMobile = false) {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: 1,
    isMobile,
    hasTouch: isMobile,
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[console] ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`[pageerror] ${err.message}`));
  page.on('requestfailed', (req) => failed.push(`${req.url()} — ${req.failure()?.errorText}`));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(5200);
  return page;
}

async function metrics(page, label) {
  const data = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth,
    innerH: window.innerHeight,
    docH: document.documentElement.scrollHeight,
    fonts: document.fonts.status,
    preloader: getComputedStyle(document.getElementById('preloader')).display,
    ready: document.documentElement.classList.contains('is-ready'),
  }));
  console.log(label, JSON.stringify(data));
}

async function scrollToEl(page, selector, offset = 0) {
  await page.evaluate(
    ({ selector, offset }) => {
      const el = document.querySelector(selector);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: 'instant' });
    },
    { selector, offset },
  );
  await page.waitForTimeout(1400);
}

const desktop = await makePage({ width: 1440, height: 900 });
await metrics(desktop, 'desktop');
await desktop.screenshot({ path: `${OUT}\\01-hero.png` });

await scrollToEl(desktop, '.manifesto', -40);
await desktop.screenshot({ path: `${OUT}\\02-manifesto.png` });

await scrollToEl(desktop, '.silicon', -40);
await desktop.screenshot({ path: `${OUT}\\03-silicon.png` });

await scrollToEl(desktop, '.silicon__figure', -90);
await desktop.screenshot({ path: `${OUT}\\04-silicon-figure.png` });

await scrollToEl(desktop, '.cooling', 420);
await desktop.screenshot({ path: `${OUT}\\05-cooling.png` });

await scrollToEl(desktop, '.object', -30);
await desktop.screenshot({ path: `${OUT}\\06-object.png` });

await scrollToEl(desktop, '.dual-stage', -10);
await desktop.screenshot({ path: `${OUT}\\07-dual.png` });

await scrollToEl(desktop, '.gallery__viewport', 0);
await scrollToEl(desktop, '.gallery__viewport', 560);
await desktop.screenshot({ path: `${OUT}\\08-gallery.png` });

await scrollToEl(desktop, '.performance', -30);
await desktop.screenshot({ path: `${OUT}\\09-performance.png` });

await scrollToEl(desktop, '.ecosystem', 0);
await desktop.screenshot({ path: `${OUT}\\10-ecosystem.png` });

await scrollToEl(desktop, '.specs', -30);
await desktop.screenshot({ path: `${OUT}\\11-specs.png` });

await scrollToEl(desktop, '.buy', -30);
await desktop.screenshot({ path: `${OUT}\\12-buy.png` });

await scrollToEl(desktop, '.footer', -30);
await desktop.screenshot({ path: `${OUT}\\13-footer.png` });

await metrics(desktop, 'desktop-end');

// Menu
await desktop.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await desktop.waitForTimeout(900);
await desktop.click('#menu-open');
await desktop.waitForTimeout(1400);
await desktop.screenshot({ path: `${OUT}\\14-menu.png` });
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(900);

// Lightbox
await scrollToEl(desktop, '.dual-stage', -10);
await desktop.click('.dual-stage__frame');
await desktop.waitForTimeout(900);
await desktop.screenshot({ path: `${OUT}\\15-lightbox.png` });
await desktop.keyboard.press('Escape');
await desktop.waitForTimeout(600);

const mobile = await makePage({ width: 390, height: 844 }, true);
await metrics(mobile, 'mobile');
await mobile.screenshot({ path: `${OUT}\\m01-hero.png` });
await scrollToEl(mobile, '.manifesto', -20);
await mobile.screenshot({ path: `${OUT}\\m02-manifesto.png` });
await scrollToEl(mobile, '.dual-stage', -10);
await mobile.screenshot({ path: `${OUT}\\m03-object.png` });
await scrollToEl(mobile, '.performance', -20);
await mobile.screenshot({ path: `${OUT}\\m04-performance.png` });
await scrollToEl(mobile, '.specs', -20);
await mobile.screenshot({ path: `${OUT}\\m05-specs.png` });
await scrollToEl(mobile, '.buy', -20);
await mobile.screenshot({ path: `${OUT}\\m06-buy.png` });
await mobile.click('#menu-open');
await mobile.waitForTimeout(1200);
await mobile.screenshot({ path: `${OUT}\\m07-menu.png` });

console.log('ERRORS', errors.length ? errors : 'none');
console.log('FAILED REQUESTS', failed.length ? failed : 'none');

await browser.close();
