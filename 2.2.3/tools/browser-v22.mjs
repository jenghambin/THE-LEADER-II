import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const URL = 'http://127.0.0.1:8771/';
const browser = await chromium.launch({
  headless: true,
  executablePath: EDGE,
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage']
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const errors = [];
page.on('pageerror', e => errors.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForSelector('#fullscreen-gate:not(.hidden)', { timeout: 10000 });
await page.screenshot({ path: '2.2.3/preview/v22-gate.png' });
await page.click('#fullscreen-gate');
await page.waitForSelector('#main-menu:not(.hidden)', { timeout: 15000 });
await page.waitForTimeout(500);
await page.screenshot({ path: '2.2.3/preview/v22-menu.png' });
await page.click('#btn-new-game');
await page.waitForSelector('#country-select:not(.hidden)', { timeout: 10000 });
await page.click('[data-country="he"]');
await page.click('#btn-start-game');
await page.waitForSelector('#game:not(.hidden)', { timeout: 15000 });
await page.waitForTimeout(500);
await page.evaluate(() => { window.ui = window.__dutongUI; });

const boot = await page.evaluate(() => ({
  worldSame: ui.world === ui.game.world,
  tileSame: ui.world.tiles[13] === ui.game.world.tiles[13],
  rendererSame: ui.renderer.world === ui.game.world,
  day: ui.game.day,
  formal: ui.game.player.formal,
  tiles: ui.game.player.tiles.length
}));
console.log('boot', boot);
assert.equal(boot.worldSame, true);
assert.equal(boot.tileSame, true);
assert.equal(boot.rendererSame, true);

// 省份面板：修改器吞并后“控制”必须同步，且关闭按钮有效
const annexResult = await page.evaluate(() => {
  const t = ui.game.world.landTiles.find(x => x.owner !== 'he' && x.controller !== 'he');
  ui.onTileClick(t);
  const before = { owner: t.owner, ctrl: t.controller };
  const r = ui.game.devAnnex(t.i);
  ui._commitUI();
  return { before, r, after: { owner: t.owner, ctrl: t.controller }, panel: document.getElementById('province-panel').innerText.slice(0, 500) };
});
console.log('annex', annexResult.before, annexResult.after, annexResult.panel.includes('控制'));
assert.equal(annexResult.after.ctrl, 'he');
assert.equal(annexResult.panel.includes('控制：赫国'), true);
await page.screenshot({ path: '2.2.3/preview/v22-province.png' });
const closeBtn = await page.$('#province-panel [data-close-province]');
assert.ok(closeBtn);
await closeBtn.click();
await page.waitForTimeout(100);
assert.equal(await page.evaluate(() => !!ui.selectedTile), false);

// 宣战 -> 外交议和 -> 和平面板 -> 白和
await page.evaluate(() => { ui.game.declareWar(ui.game.player, 'cai'); ui._afterAction(); ui.openModal('diplomacy'); });
await page.waitForSelector('#modal-root .modal', { timeout: 5000 });
const peaceBtn = await page.$('[data-peace="cai"]');
assert.ok(peaceBtn, 'peace button exists');
await peaceBtn.click();
await page.waitForSelector('[data-panel="peace"][data-white="1"]', { timeout: 5000 });
const peaceButtons = await page.$$eval('[data-panel="peace"]', els => els.map(e => e.textContent.trim()));
console.log('peace buttons', peaceButtons);
assert.ok(peaceButtons.some(x => x.includes('白和')));
assert.ok(peaceButtons.some(x => x.includes('投降')));
await page.screenshot({ path: '2.2.3/preview/v22-peace.png' });
await page.click('[data-panel="peace"][data-white="1"]');
await page.waitForTimeout(300);
const warState = await page.evaluate(() => ({
  active: ui.game.wars.filter(w => w.active && w.defenders.includes('cai')).length,
  modal: !!document.querySelector('#modal-root .modal')
}));
console.log('war after white', warState);
assert.equal(warState.active, 0);
assert.equal(warState.modal, false);

// 军事面板战争页
const warDecl = await page.evaluate(() => {
  const r = ui.game.declareWar(ui.game.player, 'song');
  window.__warRes = r;
  ui._afterAction();
  return r;
});
console.log('declare song', warDecl);
await page.waitForSelector('[data-open="military"]', { timeout: 5000 });
await page.click('[data-open="military"]');
await page.waitForSelector('[data-mtab="wars"]', { timeout: 5000 });
await page.click('[data-mtab="wars"]');
await page.waitForTimeout(300);
const warText = await page.locator('#modal-root').innerText();
console.log('WARTEXT', warText.slice(0, 1200));
assert.ok(warText.includes('当前战争'));
assert.ok(warText.includes('宋国'));
await page.screenshot({ path: '2.2.3/preview/v22-wars.png' });
// 海军 / 空军 / 核页面
for (const [tab, expect] of [['navy', '海域态势'], ['air', '机队与任务'], ['nuke', '核科技']]) {
  await page.click(`[data-mtab="${tab}"]`);
  await page.waitForTimeout(160);
  const txt = await page.locator('#modal-root').innerText();
  console.log('tab', tab, txt.slice(0, 100).replace(/\n/g, ' / '));
  assert.ok(txt.includes(expect), `${tab} tab renders`);
  await page.screenshot({ path: `2.2.3/preview/v22-${tab}.png` });
}
await page.keyboard.press('Escape');
await page.waitForTimeout(150);

// 贸易页面与签署路线
await page.evaluate(() => ui.openModal('economy', 'trade'));
await page.waitForSelector('#trade-partner', { timeout: 5000 });
assert.ok((await page.locator('#modal-root').innerText()).includes('签署新路线'));
await page.selectOption('#trade-partner', 'rome');
await page.selectOption('#trade-good', 'grain');
await page.click('[data-trade-create]');
await page.waitForTimeout(300);
const tradeCount = await page.evaluate(() => ui.game.player.tradeRoutes.length);
console.log('trade routes', tradeCount);
assert.ok(tradeCount >= 1, 'trade route created');
await page.screenshot({ path: '2.2.3/preview/v22-trade.png' });
await page.keyboard.press('Escape');
await page.waitForTimeout(150);

// 动态法律事件
const dyn = await page.evaluate(() => {
  ui.game.player.pp = 500;
  const r = ui.game.enactLaw(ui.game.player, 'constitution', 'monarchy');
  ui.showEvent(0);
  return { r, pending: ui.game.pendingEvents.length, formal: ui.game.player.formal };
});
console.log('dynamic event', dyn);
await page.waitForSelector('#modal-root .event-modal', { timeout: 5000 });
assert.ok((await page.locator('#modal-root').innerText()).includes('国王') || (await page.locator('#modal-root').innerText()).includes('法律'));
await page.screenshot({ path: '2.2.3/preview/v22-event.png' });
await page.keyboard.press('Escape');
await page.waitForTimeout(150);

assert.equal(await page.evaluate(() => !!document.querySelector('#modal-root .modal')), false);

// 存档/读档（同世界）
const saveInfo = await page.evaluate(() => {
  const data = ui.game.serialize();
  ui._loadSaveData(data, '测试存档');
  return {
    worldSame: ui.world === ui.game.world,
    capital: ui.game.player.capitalTile?.name,
    day: ui.game.day,
    tiles: ui.game.player.tiles.length
  };
});
console.log('save', saveInfo);
assert.equal(saveInfo.worldSame, true);
assert.equal(saveInfo.day, 0);
assert.equal(saveInfo.capital, '永城');

// 关闭弹窗，检查教程和 top-left intro
await page.evaluate(() => ui.closeModal());
await page.click('#top-country-chip');
await page.waitForSelector('#modal-root .modal', { timeout: 5000 });
const introText = await page.locator('#modal-root').innerText();
assert.ok(introText.includes('大赫王国'));
assert.ok(!introText.includes('undefined'));
await page.screenshot({ path: '2.2.3/preview/v22-intro.png' });

console.log('ERRORS', errors);
assert.equal(errors.length, 0, errors.join('\n'));
await browser.close();
console.log('BROWSER V22 PASS');



