/* =========================================================
   大统领2：春秋纪元 — 启动入口
   全屏 → 生成世界 → 建立 3D 地图 → 装载 UI → 主菜单
   ========================================================= */
import { generateWorld } from './world.js';
import { MapRenderer, createFallbackMap } from './render.js';
import { UI } from './ui.js';
import './ui-panels.js';
import './ui-panels2.js';
import './ui-v21.js';

function fatal(err) {
  console.error('[大统领2] 启动失败', err);
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#0d0b08;color:#e8dcc0;display:flex;align-items:center;justify-content:center;padding:32px;font-family:system-ui,sans-serif';
  box.innerHTML = `<div style="max-width:720px">
    <div style="font-size:22px;letter-spacing:.12em;color:#c9a24a;margin-bottom:14px">春秋纪元 · 启动失败</div>
    <div style="line-height:1.8;font-size:14px">页面未能完成初始化。请刷新重试；如果问题持续，请查看浏览器控制台。</div>
    <pre style="margin-top:16px;padding:14px;background:#17130d;border:1px solid #3a2f1d;white-space:pre-wrap;font-size:12px;color:#d98a7a">${String(err && (err.stack || err.message) || err).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}</pre>
  </div>`;
  document.body.appendChild(box);
}

async function boot() {
  const canvas = document.getElementById('map-canvas');
  if (!canvas) throw new Error('找不到地图画布 #map-canvas');

  const world = generateWorld({ seed: 20350101 });
  let ui = null;
  const opts = {
    onTileClick: tile => { if (ui) ui.onTileClick(tile); },
    onTileHover: tile => { if (ui) ui.onTileHover(tile); },
    onCamera: () => {}
  };

  let renderer;
  try {
    renderer = new MapRenderer(canvas, world, opts);
  } catch (err) {
    console.warn('[大统领2] WebGL 初始化失败，切换到 2D 地图。', err);
    renderer = createFallbackMap(canvas, world, opts);
    const tip = document.createElement('div');
    tip.className = 'fallback-tip';
    tip.textContent = '当前浏览器未启用 WebGL，已切换到 2D 战略地图。';
    document.body.appendChild(tip);
  }

  ui = new UI({ world, renderer });
  window.__dutongUI = ui;
  window.__dutongWorld = world;

  ui.init();
  if (typeof ui._applySettings === 'function') ui._applySettings();

  window.addEventListener('resize', () => {
    try { renderer.resize(); } catch (e) { /* noop */ }
  });

  document.body.classList.add('game-ready');
  console.info('[大统领2] 世界生成完成', world.stats);
}

let gateStarted = false;
let booted = false;
function enterFullscreenAndStart() {
  if (gateStarted) return;
  const gate = document.getElementById('fullscreen-gate');
  const hint = gate?.querySelector('.fs-hint');
  gateStarted = true;
  const el = document.documentElement;
  const req = el.requestFullscreen?.({ navigationUI: 'hide' });
  if (!req || typeof req.then !== 'function') {
    gateStarted = false;
    if (hint) hint.textContent = '浏览器不支持全屏，请更换 Chrome / Edge / Firefox 后重试。';
    return;
  }
  req.then(() => {
    const loading = document.getElementById('loading');
    if (gate) gate.classList.add('hidden');
    if (loading) loading.classList.remove('hidden');
    document.body.classList.add('entered-fullscreen');
    if (booted) return;
    booted = true;
    boot().catch(fatal);
  }).catch(() => {
    gateStarted = false;
    if (hint) hint.textContent = '全屏请求被拒绝。请允许全屏后，再点击屏幕重试。';
  });
}

const gate = document.getElementById('fullscreen-gate');
if (gate) gate.addEventListener('click', enterFullscreenAndStart);

const pauseOverlay = document.getElementById('fs-pause-overlay');
pauseOverlay?.addEventListener('click', () => {
  const el = document.documentElement;
  if (el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
});

let pausedBeforeFullscreen = null;
let hadFullscreen = false;

function syncFullscreenOverlay() {
  const ui = window.__dutongUI;
  const fs = !!document.fullscreenElement;
  if (fs) {
    hadFullscreen = true;
    if (pauseOverlay && !pauseOverlay.classList.contains('hidden')) {
      pauseOverlay.classList.add('hidden');
      if (ui && ui.game && !ui.game.gameOver && pausedBeforeFullscreen === false) {
        ui.game.paused = false;
        ui.paused = false;
      }
      pausedBeforeFullscreen = null;
    }
    return;
  }
  if (!hadFullscreen || !pauseOverlay || !pauseOverlay.classList.contains('hidden')) return;
  // 退出全屏后：主菜单、选国、百科、游戏中一律显示黑屏遮罩。
  // 只有真正进入过全屏才显示，避免浏览器拒绝全屏时遮罩挡住游戏。
  if (ui && ui.game && !ui.game.gameOver) {
    pausedBeforeFullscreen = !!ui.game.paused;
    ui.game.paused = true;
    ui.paused = true;
  }
  pauseOverlay.classList.remove('hidden');
}

document.addEventListener('fullscreenchange', syncFullscreenOverlay);
// 某些浏览器/全屏实现不派发 fullscreenchange；轮询作为兜底。
setInterval(syncFullscreenOverlay, 500);
