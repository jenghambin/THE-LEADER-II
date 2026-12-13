import { chromium } from 'playwright-core';
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const URL = 'http://127.0.0.1:8771/';
const browser = await chromium.launch({
  headless: true, executablePath: EDGE,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage']
});
for (const vp of [{ w: 390, h: 844, name: 'portrait' }, { w: 844, h: 390, name: 'landscape' }]) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h }, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('#fullscreen-gate:not(.hidden)', { timeout: 10000 });
  await page.screenshot({ path: `2.2.3/preview/mobile-${vp.name}-gate.png` });
  await page.click('#fullscreen-gate');
  await page.waitForSelector('#main-menu:not(.hidden)', { timeout: 15000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `2.2.3/preview/mobile-${vp.name}-menu.png` });
  await page.click('#btn-new-game');
  await page.waitForSelector('#country-select:not(.hidden)', { timeout: 10000 });
  await page.screenshot({ path: `2.2.3/preview/mobile-${vp.name}-select.png` });
  await page.click('[data-country="he"]');
  await page.click('#btn-start-game');
  await page.waitForSelector('#game:not(.hidden)', { timeout: 15000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `2.2.3/preview/mobile-${vp.name}-game.png` });
  const overflow = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    canvas: document.querySelector('#map-canvas')?.getBoundingClientRect().toJSON(),
    bottom: document.querySelector('.hud-bottom')?.getBoundingClientRect().toJSON(),
    errors: []
  }));
  console.log(vp.name, JSON.stringify(overflow), 'errors', errors);
  await page.close();
}
await browser.close();
