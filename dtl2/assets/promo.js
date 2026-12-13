/* 大统领2：春秋纪元 — 宣传页交互与三维地图预览
   纯静态，无外部请求；数据来自 assets/preview-data.js。 */
import * as THREE from './vendor/three.module.min.js';

const DATA = window.PREVIEW_DATA;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- 页面基础交互 ---------- */
const loader = $('#page-loader');
const revealItems = $$('.reveal');
const menuToggle = $('#menu-toggle');
const siteNav = $('.site-nav');

if (menuToggle && siteNav) {
  menuToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? '×' : '☰';
  });
  $$('.site-nav a').forEach(a => a.addEventListener('click', () => {
    siteNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = '☰';
  }));
}

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); } });
    }, { threshold: 0.12 })
  : null;
if (revealObserver) revealItems.forEach((el, i) => { el.style.transitionDelay = `${Math.min(i % 4, 3) * 70}ms`; revealObserver.observe(el); });
else revealItems.forEach(el => el.classList.add('in'));

function hideLoader() {
  if (loader) setTimeout(() => loader.classList.add('loaded'), 450);
}
window.addEventListener('load', hideLoader);
window.addEventListener('error', hideLoader);
setTimeout(hideLoader, 1400);

/* ---------- 三维预览 ---------- */
const TERRAIN_COLORS = {
  plains: 0x7f8a5a, hills: 0x9a855f, mountain: 0xaaa394, forest: 0x46725a,
  desert: 0xb89a62, tundra: 0x8b9fa4, taiga: 0x4f7060, jungle: 0x3a7358,
  marsh: 0x5c7a63, urban: 0xa88c6a, ocean: 0x0a2030
};
const COUNTRY_BY_ID = new Map(DATA.countries.map(c => [c.id, c]));
const TILE_BY_ID = new Map(DATA.tiles.map(t => [t.i, t]));

function hexWorld(t) {
  return { x: Math.sqrt(3) * (t.x + t.y / 2), z: 1.5 * t.y };
}
function tileHeight(t) { return 0.22 + t.h * 1.18; }

function makeTextTexture(text, color = '#e8dcc3') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.font = '600 52px "Noto Serif SC","Songti SC","SimSun",serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 12;
  ctx.fillStyle = color;
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

function makeStarTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.translate(64, 64);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? 45 : 18;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = '#f3d89a';
  ctx.shadowColor = 'rgba(243,216,154,.9)'; ctx.shadowBlur = 18;
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeUnitTexture(color) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 116;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 116);
  ctx.beginPath();
  ctx.moveTo(64, 8); ctx.lineTo(120, 106); ctx.lineTo(8, 106); ctx.closePath();
  ctx.fillStyle = color; ctx.globalAlpha = 0.94; ctx.fill();
  ctx.globalAlpha = 1; ctx.lineWidth = 4; ctx.strokeStyle = '#f4e7cb'; ctx.stroke();
  ctx.font = '600 46px "Noto Serif SC","SimSun",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1a130a'; ctx.fillText('军', 64, 75);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function initPreview() {
  const canvas = $('#preview-canvas');
  const wrap = canvas?.closest('.scene-canvas-wrap');
  const fallback = $('.scene-fallback');
  if (!canvas || !wrap || !DATA?.tiles?.length) { if (fallback) fallback.hidden = false; hideLoader(); return; }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    canvas.hidden = true;
    if (fallback) fallback.hidden = false;
    hideLoader();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x061019);
  scene.fog = new THREE.FogExp2(0x061019, 0.0068);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 520);
  const target = new THREE.Vector3(0, 2.4, 0);
  const group = new THREE.Group();
  scene.add(group);

  const positions = DATA.tiles.map(hexWorld);
  const minX = Math.min(...positions.map(p => p.x)), maxX = Math.max(...positions.map(p => p.x));
  const minZ = Math.min(...positions.map(p => p.z)), maxZ = Math.max(...positions.map(p => p.z));
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  const span = Math.max(maxX - minX, (maxZ - minZ) * 1.55);
  target.set(cx, 2.2, cz);

  /* 海洋与网格 */
  const oceanGeo = new THREE.PlaneGeometry(span * 1.6, span * 1.6);
  const oceanMat = new THREE.MeshStandardMaterial({ color: 0x071b2b, roughness: 0.38, metalness: 0.28, transparent: true, opacity: 0.98 });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, -0.06, 0);
  group.add(ocean);

  const grid = new THREE.GridHelper(span * 1.6, 56, 0x2b6b7a, 0x153b4a);
  grid.position.y = -0.02;
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  grid.material.depthWrite = false;
  group.add(grid);

  /* 地形六边形 */
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + i * Math.PI / 3;
    const x = Math.cos(a) * 0.985, y = Math.sin(a) * 0.985;
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, steps: 1 });
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.76, metalness: 0.08, flatShading: false });
  const tileMesh = new THREE.InstancedMesh(geo, mat, DATA.tiles.length);
  tileMesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  const dummy = new THREE.Object3D();
  const colors = [];

  DATA.tiles.forEach((t, i) => {
    const p = positions[i];
    const h = tileHeight(t);
    dummy.position.set(p.x, 0, p.z);
    dummy.scale.set(1, h, 1);
    dummy.rotation.y = 0;
    dummy.updateMatrix();
    tileMesh.setMatrixAt(i, dummy.matrix);
    const col = colorForTile(t, 'political');
    colors.push(col);
    tileMesh.setColorAt(i, col);
  });
  tileMesh.instanceMatrix.needsUpdate = true;
  tileMesh.instanceColor.needsUpdate = true;
  tileMesh.frustumCulled = false;
  group.add(tileMesh);

  /* 国界描边（只描边边境省） */
  const borderVerts = [];
  DATA.tiles.forEach((t, i) => {
    const p = positions[i];
    const h = tileHeight(t) + 0.025;
    const isBorder = (t.n || []).some(nid => {
      const n = TILE_BY_ID.get(nid);
      return !n || n.c !== t.c;
    });
    if (!isBorder) return;
    for (let k = 0; k < 6; k++) {
      const a1 = Math.PI / 6 + k * Math.PI / 3;
      const a2 = Math.PI / 6 + (k + 1) * Math.PI / 3;
      borderVerts.push(
        p.x + Math.cos(a1) * 0.985, h, p.z - Math.sin(a1) * 0.985,
        p.x + Math.cos(a2) * 0.985, h, p.z - Math.sin(a2) * 0.985
      );
    }
  });
  const borderGeo = new THREE.BufferGeometry();
  borderGeo.setAttribute('position', new THREE.Float32BufferAttribute(borderVerts, 3));
  const borderMat = new THREE.LineBasicMaterial({ color: 0xd8b56a, transparent: true, opacity: 0.28 });
  const borders = new THREE.LineSegments(borderGeo, borderMat);
  group.add(borders);

  /* 首都星与国名 */
  const labelGroup = new THREE.Group();
  const capitalGroup = new THREE.Group();
  const starTex = makeStarTexture();
  const labelData = [];
  DATA.countries.forEach(c => {
    const own = DATA.tiles.filter(t => t.c === c.id);
    if (!own.length) return;
    const p = own.reduce((acc, t) => { const q = hexWorld(t); return { x: acc.x + q.x, z: acc.z + q.z }; }, { x: 0, z: 0 });
    const cpos = { x: p.x / own.length - 0, z: p.z / own.length };
    const maxH = Math.max(...own.map(tileHeight));
    const label = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeTextTexture(c.name, c.id === 'he' ? '#f5d99b' : '#d8cbb1'),
      transparent: true, depthTest: false, depthWrite: false, opacity: 0.92
    }));
    label.position.set(cpos.x, maxH + 2.5, cpos.z);
    const scale = Math.max(5.2, c.name.length * 2.35);
    label.scale.set(scale, 1.35, 1);
    label.renderOrder = 8;
    labelGroup.add(label);
    labelData.push({ id: c.id, sprite: label, baseY: maxH + 2.5 });

    const cap = own.find(t => t.cap) || own[0];
    const cp = hexWorld(cap);
    const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthTest: false, depthWrite: false }));
    star.position.set(cp.x, tileHeight(cap) + 1.55, cp.z);
    star.scale.set(2.1, 2.1, 1);
    star.renderOrder = 9;
    capitalGroup.add(star);
  });
  group.add(labelGroup, capitalGroup);

  /* 赫国军标 */
  const unitGroup = new THREE.Group();
  const heTiles = DATA.tiles.filter(t => t.c === 'he');
  const heCap = heTiles.find(t => t.cap) || heTiles[0];
  const heUnits = [];
  if (heCap) {
    const base = hexWorld(heCap);
    const offsets = [[-1.1, 0.4], [0.4, 1.0], [1.2, -0.2], [-0.6, -1.0], [0.1, -0.4], [1.4, 0.9]];
    const unitTex = makeUnitTexture('#d8b56a');
    offsets.forEach((o, i) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: unitTex, transparent: true, depthWrite: false, depthTest: false }));
      s.position.set(base.x + o[0], tileHeight(heCap) + 2.35, base.z + o[1]);
      s.scale.set(1.5, 1.35, 1);
      s.renderOrder = 10;
      unitGroup.add(s);
      heUnits.push({ sprite: s, phase: i * 0.9, baseY: tileHeight(heCap) + 2.35 });
    });
  }
  group.add(unitGroup);

  /* 悬浮高亮 */
  const highlight = new THREE.Group();
  const hiMat = new THREE.MeshBasicMaterial({ color: 0xf6e5be, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const hiMesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), hiMat);
  hiMesh.rotation.x = -Math.PI / 2;
  const hiLine = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(Array.from({ length: 7 }, (_, i) => {
      const a = Math.PI / 6 + i * Math.PI / 3;
      return new THREE.Vector3(Math.cos(a) * 1.01, 0, -Math.sin(a) * 1.01);
    })),
    new THREE.LineBasicMaterial({ color: 0xffe6b0, transparent: true, opacity: 0.9 })
  );
  hiLine.rotation.x = 0;
  highlight.add(hiMesh, hiLine);
  highlight.visible = false;
  highlight.renderOrder = 15;
  group.add(highlight);

  /* 灯光与星尘 */
  scene.add(new THREE.HemisphereLight(0x8ec8db, 0x1b120b, 1.05));
  const warm = new THREE.DirectionalLight(0xffd9a4, 2.2);
  warm.position.set(-44, 64, 38);
  scene.add(warm);
  const teal = new THREE.PointLight(0x4da6b8, 1.1, 160);
  teal.position.set(40, 26, -40);
  scene.add(teal);

  const starGeo = new THREE.BufferGeometry();
  const starPos = [];
  for (let i = 0; i < 360; i++) {
    starPos.push((Math.random() - 0.5) * span * 2.8, Math.random() * 70 + 8, (Math.random() - 0.5) * span * 2.8);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x8fc4cc, size: 0.16, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(stars);

  /* 相机 */
  let radius = 155, theta = -0.52, phi = 0.94;
  let dragging = false, moved = 0, lastX = 0, lastY = 0, hovered = -1;
  let mode = 'political';
  let autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointers = new Map();
  let pinchStart = 0, pinchRadius = 0;

  function applyCamera() {
    const sinPhi = Math.sin(phi);
    camera.position.set(
      target.x + radius * sinPhi * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * sinPhi * Math.cos(theta)
    );
    camera.lookAt(target);
  }
  function resetCamera() {
    theta = -0.52; phi = 0.94;
    const mobile = wrap.clientWidth < 560;
    radius = Math.max(92, span * (mobile ? 1.62 : 1.2));
    applyCamera();
  }
  function resize() {
    const w = Math.max(1, wrap.clientWidth), h = Math.max(1, wrap.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!dragging) {
      const mobile = w < 560 || window.innerWidth < 700;
      radius = Math.max(92, span * (mobile ? 1.62 : 1.2));
      applyCamera();
    }
  }
  new ResizeObserver(resize).observe(wrap);
  resize();
  resetCamera();

  function colorForTile(t, m) {
    if (m === 'terrain') {
      const base = new THREE.Color(TERRAIN_COLORS[t.t] || 0x59634b);
      return base.multiplyScalar(0.92 + Math.min(t.h, 1.2) * 0.28);
    }
    const c = COUNTRY_BY_ID.get(t.c);
    const base = new THREE.Color(c?.color || 0x64705a);
    return base.multiplyScalar(0.86 + Math.min(t.h, 1.2) * 0.18).offsetHSL(0, -0.02, -0.015);
  }

  function setMode(next) {
    mode = next;
    DATA.tiles.forEach((t, i) => {
      const col = colorForTile(t, mode);
      tileMesh.setColorAt(i, col);
    });
    tileMesh.instanceColor.needsUpdate = true;
    $$('.mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    labelGroup.visible = mode === 'political';
    capitalGroup.visible = true;
    borders.material.opacity = mode === 'political' ? 0.28 : 0.16;
    borderMat.color.setHex(mode === 'political' ? 0xd8b56a : 0xbfd1c8);
  }

  $$('.mode-btn').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('#preview-reset')?.addEventListener('click', () => { resetCamera(); setMode('political'); });

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const tip = $('#preview-tip');
  const tipProvince = $('#tip-province');
  const tipCountry = $('#tip-country');

  function hoverAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObject(tileMesh, false)[0];
    if (!hit || hit.instanceId == null) {
      highlight.visible = false;
      if (tip) tip.hidden = true;
      hovered = -1;
      return;
    }
    const idx = hit.instanceId;
    const t = DATA.tiles[idx];
    if (!t) return;
    hovered = idx;
    const p = positions[idx];
    const h = tileHeight(t);
    highlight.position.set(p.x, h + 0.04, p.z);
    highlight.visible = true;
    if (tip) {
      const c = COUNTRY_BY_ID.get(t.c);
      tipProvince.textContent = t.city || t.name || '未知省份';
      tipCountry.textContent = `${c?.name || t.c}${t.cap ? ' · 首都' : ''}`;
      const x = Math.max(64, Math.min(rect.width - 64, clientX - rect.left));
      const y = Math.max(70, clientY - rect.top);
      tip.style.left = `${x}px`;
      tip.style.top = `${y}px`;
      tip.hidden = false;
    }
  }

  canvas.addEventListener('pointerdown', e => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture?.(e.pointerId);
    if (pointers.size === 1) {
      dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
      autoRotate = false;
    } else if (pointers.size === 2) {
      const p = [...pointers.values()];
      pinchStart = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      pinchRadius = radius;
      dragging = false;
    }
  });

  canvas.addEventListener('pointermove', e => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const p = [...pointers.values()];
      const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
      if (pinchStart > 0) {
        radius = Math.max(80, Math.min(280, pinchRadius * pinchStart / Math.max(1, d)));
        applyCamera();
      }
      return;
    }
    if (dragging) {
      moved += Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
      theta -= (e.clientX - lastX) * 0.005;
      phi = Math.max(0.24, Math.min(1.36, phi - (e.clientY - lastY) * 0.0035));
      lastX = e.clientX; lastY = e.clientY;
      applyCamera();
    } else {
      hoverAt(e.clientX, e.clientY);
    }
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size === 0) { dragging = false; autoRotate = true; }
    if (pointers.size === 1) { const p = [...pointers.values()][0]; lastX = p.x; lastY = p.y; }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('pointerleave', () => {
    if (!dragging) { highlight.visible = false; if (tip) tip.hidden = true; }
  });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    radius = Math.max(80, Math.min(280, radius + e.deltaY * 0.11));
    applyCamera();
  }, { passive: false });

  const clock = new THREE.Clock();
  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (autoRotate) theta += dt * 0.055;
    if (autoRotate || dragging) applyCamera();
    heUnits.forEach(u => {
      u.sprite.position.y = u.baseY + Math.sin(performance.now() * 0.0014 + u.phase) * 0.12;
    });
    stars.rotation.y += dt * 0.006;
    if (hovered >= 0) hiMat.opacity = 0.16 + Math.sin(performance.now() * 0.004) * 0.05;
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  setMode('political');
  setTimeout(() => canvas.classList.add('ready'), 300);
  requestAnimationFrame(animate);
}

hideLoader();
initPreview();

/* 防止锚点被固定导航遮挡 */
document.documentElement.style.setProperty('--header-h', '76px');
$$('section[id]').forEach(s => { s.style.scrollMarginTop = '84px'; });
