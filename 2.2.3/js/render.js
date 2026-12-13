/* 3D 地图渲染：Three.js 六边形棋盘、国家边界、城市、标签、相机与拾取
 * 所有几何体都在本地生成，不依赖外部资源。
 */

import * as THREE from '../vendor/three.module.min.js';
import { TERRAIN, RESOURCE_RULES, SEA_LABELS } from './data-map.js';
import { hexToWorld, HEX_SIZE } from './world.js';
import { clamp, lerp } from './core.js';

const R = HEX_SIZE;
const CORNER = Math.PI / 6;

function hexCorners(cx, cz, r = R) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = CORNER + i * Math.PI / 3;
    pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
  }
  return pts;
}

function hexPrismGeometry(radius = R, height = 1) {
  const pts = hexCorners(0, 0, radius);
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, steps: 1 });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function hexOutline(radius = R * 1.03) {
  const pts = hexCorners(0, 0, radius);
  const arr = [];
  for (const [x, z] of pts) arr.push(x, 0.01, z);
  return arr;
}

function color(hex) { return new THREE.Color(hex); }
function mix(a, b, t) { return a.clone().lerp(b, t); }

export class MapRenderer {
  constructor(canvas, world, opts = {}) {
    this.canvas = canvas;
    this.world = world;
    this.opts = opts;
    this.playerId = opts.playerId || null;
    this.mode = 'political';
    this.selected = null;
    this.hovered = null;
    this.onTileClick = opts.onTileClick || (() => {});
    this.onTileHover = opts.onTileHover || (() => {});
    this.onCamera = opts.onCamera || (() => {});
    this.labels = [];
    this.battleLabels = [];
    this.labelEls = new Map();
    this.disabled = false;
    this.dragging = false;
    this.dragMoved = 0;
    this.lastPointer = null;
    this.target = new THREE.Vector3(0, 0, 0);
    this.viewSize = 58;
    this.azimuth = 0;
    this.tilt = 0.80; // 相机仰角（弧度）
    this.clock = new THREE.Clock();
    this._tmp = new THREE.Vector3();
    this._ray = new THREE.Raycaster();
    this._mouse = new THREE.Vector2();
    this._build();
    this._bind();
    this.resize();
    this.resetCamera(false);
    this._loop = this._loop.bind(this);
    this._raf = requestAnimationFrame(this._loop);
  }

  /* ---------- 构建场景 ---------- */
  setWorld(world) {
    if (!world || world === this.world) { this.refreshAllProvinces(); return; }
    // 正常流程中 UI 始终把同一个 world 传给 Game/fromSave；这里作为防御性回退。
    this.world = world;
    this.labels = [];
    this.labelEls.clear();
    this.refreshAllProvinces();
    this.refreshBorders?.();
    this.refreshCountryLabels?.();
    this.refreshCapitals?.();
    this.selectTile(null);
  }

  _build() {
    const { world } = this;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0e2a44);
    scene.fog = new THREE.FogExp2(0x0e2a44, 0.0040);
    this.scene = scene;

    const aspect = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight);
    const h = this.viewSize / 2;
    this.camera = new THREE.OrthographicCamera(-h * aspect, h * aspect, h, -h, 0.1, 500);
    this.camera.position.set(0, 52, 34);
    this.camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas, antialias: true, alpha: false,
      powerPreference: 'high-performance', preserveDrawingBuffer: false
    });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    this.renderer = renderer;

    // 光照
    scene.add(new THREE.HemisphereLight(0x9fb4c8, 0x161410, 1.05));
    const sun = new THREE.DirectionalLight(0xffe0b8, 1.35);
    sun.position.set(-40, 70, 20);
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0x6d86a8, 0.55);
    fill.position.set(50, 30, -30);
    scene.add(fill);

    // 海面
    const waterGeo = new THREE.PlaneGeometry(260, 180, 1, 1);
    const waterMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color(0x092640) },
        uShallow: { value: new THREE.Color(0x17628a) },
        uGrid: { value: new THREE.Color(0x63c7e8) }
      },
      vertexShader: `
        varying vec3 vWorld;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform vec3 uGrid;
        varying vec3 vWorld;
        void main() {
          float d = length(vWorld.xz - vec2(58.0, 26.0));
          vec3 col = mix(uShallow, uDeep, smoothstep(18.0, 90.0, d));
          float w1 = sin(vWorld.x * 0.16 + uTime * 0.20) * 0.5 + 0.5;
          float w2 = sin(vWorld.z * 0.23 - uTime * 0.16 + vWorld.x * 0.05) * 0.5 + 0.5;
          col += (w1 * w2 - 0.25) * 0.018;
          vec2 g = abs(fract(vWorld.xz / 6.0) - 0.5);
          float grid = smoothstep(0.46, 0.5, max(g.x, g.y)) * 0.12;
          col = mix(col, uGrid, grid);
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.water = new THREE.Mesh(waterGeo, waterMat);
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.set(58, -0.04, 27);
    scene.add(this.water);

    // 六边形地形（InstancedMesh）
    const geo = hexPrismGeometry(R, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: 0.9, metalness: 0.02,
      flatShading: true, vertexColors: false
    });
    const tiles = world.landTiles;
    const mesh = new THREE.InstancedMesh(geo, mat, tiles.length);
    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    this.tileMesh = mesh;
    this.tileIndex = new Map();
    this.tilePos = new Map();
    this.tileSlot = new Map();
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scale = new THREE.Vector3();
    tiles.forEach((t, i) => {
      const w = hexToWorld(t.x, t.y);
      const hgt = Math.max(0.2, t.elevation * 1.45);
      pos.set(w.x, 0, w.z);
      scale.set(1, hgt, 1);
      m.compose(pos, q, scale);
      mesh.setMatrixAt(i, m);
      this.tileIndex.set(i, t);
      this.tilePos.set(t.i, { x: w.x, z: w.z, h: hgt });
      this.tileSlot.set(t.i, i);
    });
    mesh.instanceMatrix.needsUpdate = true;
    this._paintAll();
    scene.add(mesh);

    // 边界/海岸线
    this._buildBorders();

    // 城市
    this._buildCities();
    this._buildCapitals();

    // 选中与悬停
    // 选中与悬停：半透明白色六边形高光
    this.selectRing = this._makeHighlight(0.26, 0.9);
    this.hoverRing = this._makeHighlight(0.10, 0.35);
    this.selectRing.visible = false;
    this.hoverRing.visible = false;
    scene.add(this.selectRing, this.hoverRing);

    // 国家与海域标签
    this._buildLabels();

    // 单位层（后续由 sim 填充）
    this.unitGroup = new THREE.Group();
    scene.add(this.unitGroup);
  }

  _makeHighlight(fillOpacity, lineOpacity) {
    const group = new THREE.Group();
    const pts = hexCorners(0, 0, R * 1.02);
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
    shape.closePath();
    const fillGeo = new THREE.ShapeGeometry(shape);
    fillGeo.rotateX(-Math.PI / 2);
    const fill = new THREE.Mesh(fillGeo, new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: fillOpacity,
      side: THREE.DoubleSide, depthWrite: false, depthTest: false
    }));
    fill.position.y = 0.05;
    fill.renderOrder = 4;
    const arr = [];
    for (const [x, z] of pts) arr.push(x, 0.06, z);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const line = new THREE.LineLoop(lineGeo, new THREE.LineBasicMaterial({
      color: 0xffffff, transparent: true, opacity: lineOpacity, depthWrite: false, depthTest: false
    }));
    line.renderOrder = 5;
    group.add(fill, line);
    group.userData.fill = fill;
    return group;
  }

  _buildBorders() {
    const { world } = this;
    const border = [];
    const coast = [];
    const seen = new Set();
    for (const t of world.landTiles) {
      const a = this.tilePos.get(t.i);
      for (const ni of t.neighbors) {
        const n = world.tiles[ni];
        const key = t.i < ni ? `${t.i}-${ni}` : `${ni}-${t.i}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const b = this.tilePos.get(n.i);
        if (!b) continue;
        const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
        let dx = b.x - a.x, dz = b.z - a.z;
        const len = Math.hypot(dx, dz) || 1;
        dx /= len; dz /= len;
        const px = -dz, pz = dx;
        const half = R * 0.5;
        if (t.owner !== n.owner) {
          border.push(mx + px * half, mz + pz * half, mx - px * half, mz - pz * half);
        }
      }
      // 海岸：没有邻接陆地的方向
      const dirs = t.y & 1
        ? [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]]
        : [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]];
      for (const [dx0, dz0] of dirs) {
        const nx = t.x + dx0, ny = t.y + dz0;
        const n = world.byPos.get(`${nx},${ny}`);
        if (n && n.land) continue;
        const w = hexToWorld(nx, ny);
        const mx = (a.x + w.x) / 2, mz = (a.z + w.z) / 2;
        let dx = w.x - a.x, dz = w.z - a.z;
        const len = Math.hypot(dx, dz) || 1;
        dx /= len; dz /= len;
        const px = -dz, pz = dx;
        const half = R * 0.5;
        coast.push(mx + px * half, mz + pz * half, mx - px * half, mz - pz * half);
      }
    }
    const bgeo = new THREE.BufferGeometry();
    const bpos = new Float32Array(border.length / 3 * 3 * 2);
    // border 数组已是 [x,y,z] 形式的连续坐标；直接使用
    bgeo.setAttribute('position', new THREE.Float32BufferAttribute(border.map(v => v), 3));
    // 修正：需要 3D 坐标（y=0.02）。把每三个数改为 (x, 0.05, z)
    const arr = new Float32Array(border.length / 3 * 3);
    for (let i = 0, j = 0; i < border.length; i += 2) {
      arr[j++] = border[i];
      arr[j++] = 0.06;
      arr[j++] = border[i + 1];
    }
    bgeo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    this.borderLines = new THREE.LineSegments(bgeo, new THREE.LineBasicMaterial({
      color: 0xe3c27a, transparent: true, opacity: 0.52, depthWrite: false
    }));
    this.borderLines.renderOrder = 2;
    this.scene.add(this.borderLines);

    const cgeo = new THREE.BufferGeometry();
    const carr = new Float32Array(coast.length / 2 * 3);
    for (let i = 0, j = 0; i < coast.length; i += 2) {
      carr[j++] = coast[i];
      carr[j++] = 0.03;
      carr[j++] = coast[i + 1];
    }
    cgeo.setAttribute('position', new THREE.Float32BufferAttribute(carr, 3));
    this.coastLines = new THREE.LineSegments(cgeo, new THREE.LineBasicMaterial({
      color: 0x7fa8b8, transparent: true, opacity: 0.25, depthWrite: false
    }));
    this.coastLines.renderOrder = 1;
    this.scene.add(this.coastLines);
  }

  _buildCities() {
    const pts = [];
    const heights = [];
    for (const c of this.world.countryList) {
      for (const city of c.cities) {
        const t = this.world.tiles[city.tile];
        if (!t) continue;
        const p = this.tilePos.get(t.i);
        if (!p) continue;
        pts.push(p.x, p.h + 0.02, p.z);
        heights.push(city.level);
      }
    }
    const geo = new THREE.CylinderGeometry(0.045, 0.075, 1, 4);
    geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf0d59a, emissive: 0x3a2a10, emissiveIntensity: 0.6,
      roughness: 0.4, metalness: 0.3
    });
    const mesh = new THREE.InstancedMesh(geo, mat, pts.length / 3);
    mesh.frustumCulled = false;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const pos = new THREE.Vector3();
    const scale = new THREE.Vector3();
    for (let i = 0; i < pts.length / 3; i++) {
      pos.set(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]);
      const h = 0.12 + heights[i] * 0.09;
      scale.set(heights[i] >= 4 ? 1.7 : 1.15, h, heights[i] >= 4 ? 1.7 : 1.15);
      m.compose(pos, q, scale);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
    this.cityMesh = mesh;
    this.scene.add(mesh);
  }

  _starTexture() {
    if (this._starTex) return this._starTex;
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 96;
    const ctx = cv.getContext('2d');
    ctx.translate(48, 50);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 === 0 ? 34 : 15;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#f2d48a';
    ctx.strokeStyle = '#fff4d0';
    ctx.lineWidth = 4;
    ctx.fill(); ctx.stroke();
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._starTex = tex;
    return tex;
  }

  _buildCapitals() {
    this.capitalGroup = new THREE.Group();
    const tex = this._starTexture();
    for (const c of this.world.countryList) {
      if (!(c.tiles || []).length) continue;
      const t = c.capital;
      const p = this.tilePos.get(t.i);
      if (!p) continue;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      const s = new THREE.Sprite(mat);
      s.position.set(p.x, p.h + 0.95, p.z);
      s.scale.set(0.62, 0.62, 1);
      s.renderOrder = 6;
      s.userData.capitalOf = c.id;
      this.capitalGroup.add(s);
    }
    this.scene.add(this.capitalGroup);
  }

  _buildLabels() {
    const root = document.getElementById('map-labels');
    if (!root) return;
    root.innerHTML = '';
    this.labels = [];
    this.labelEls.clear();
    this.battleLayer = document.createElement('div');
    this.battleLayer.id = 'battle-layer';
    root.appendChild(this.battleLayer);
    const add = (id, text, sub, cls, pos, minView = 0, maxView = 999) => {
      const el = document.createElement('div');
      el.className = `map-label ${cls}`;
      el.innerHTML = `<span>${text}</span>${sub ? `<span class="en">${sub}</span>` : ''}`;
      root.appendChild(el);
      this.labels.push({ id, el, pos, minView, maxView });
    };
    for (const c of this.world.countryList) {
      const center = { x: 0, z: 0, n: 0 };
      for (const t of (c.tiles || [])) {
        const p = this.tilePos.get(t.i);
        if (!p) continue;
        center.x += p.x; center.z += p.z; center.n++;
      }
      if (!center.n) continue;
      center.x /= center.n; center.z /= center.n;
      const data = c.data;
      add(c.id, data?.name || c.name, '', 'country clickable', new THREE.Vector3(center.x, 1.35, center.z), 0, 999);
      const el = this.labels[this.labels.length - 1].el;
      el.dataset.countryIntro = c.id;
      el.title = `查看${c.formal || data?.formal || data?.name || c.name}的国家介绍`;
    }
    for (const z of this.world.seaZones) {
      const w = hexToWorld(z.x, z.y);
      add(z.id, z.name, '', 'sea', new THREE.Vector3(w.x, 0.02, w.z), 44, 999);
    }
  }

  refreshCountryLabels() { this._buildLabels(); }

  refreshCapitals() {
    if (this.capitalGroup) {
      this.scene.remove(this.capitalGroup);
      this.capitalGroup.traverse(o => { o.geometry?.dispose?.(); o.material?.map?.dispose?.(); o.material?.dispose?.(); });
    }
    this._buildCapitals();
  }

  refreshAllProvinces() { this._paintAll(); }

  refreshBorders() {
    for (const line of [this.borderLines, this.coastLines]) {
      if (!line) continue;
      this.scene.remove(line);
      line.geometry?.dispose?.();
      line.material?.dispose?.();
    }
    this.borderLines = null;
    this.coastLines = null;
    this._buildBorders();
  }

  refreshTerritory() {
    this.refreshAllProvinces();
    this.refreshBorders?.();
    this.refreshCountryLabels?.();
    this.refreshCapitals?.();
  }

  refreshProvince(t) {
    if (!t || !this.tileMesh) return;
    const slot = this.tileSlot.get(t.i);
    if (slot === undefined) return;
    this.tileMesh.setColorAt(slot, this._tileColor(t));
    if (this.tileMesh.instanceColor) this.tileMesh.instanceColor.needsUpdate = true;
  }

  setBattles(list = []) {
    if (!this.battleLayer) return;
    this.battleLayer.innerHTML = '';
    this.battleLabels = [];
    for (const b of list) {
      const p = this.tilePos.get(b.province);
      if (!p) continue;
      const el = document.createElement('div');
      el.className = 'battle-marker';
      el.dataset.battle = b.id;
      el.textContent = '战';
      el.title = `战斗：${b.days || 0}/3 天，点击查看`;
      this.battleLayer.appendChild(el);
      this.battleLabels.push({ el, pos: new THREE.Vector3(p.x, p.h + 1.15, p.z) });
    }
  }

  /* ---------- 颜色/地图模式 ---------- */
  _tileColor(t) {
    const terrain = TERRAIN[t.terrain] || TERRAIN.plains;
    const base = color(terrain.color);
    if (this.mode === 'terrain') {
      return base.clone().multiplyScalar(0.9 + (t.elevation || 0) * 0.25);
    }
    if (this.mode === 'supply') {
      const v = clamp(t.supply / 100, 0, 1);
      return mix(color(0x5a2420), color(0x4f7d54), v);
    }
    if (this.mode === 'resources') {
      if (!t.resource) return color(0x2a2b2a);
      const rc = RESOURCE_RULES[t.resource]?.icon === 'fire' ? 0xb06a3a :
        t.resource === 'arable' || t.resource === 'pasture' || t.resource === 'forest' ? 0x6f8a4f :
          t.resource === 'rare' ? 0x8a6fb0 : 0x8a8a8a;
      return mix(color(rc), base, 0.25);
    }
    if (this.mode === 'unrest') {
      return mix(color(0x3a2a24), color(0xa8473c), clamp(t.unrest / 100, 0, 1));
    }
    if (this.mode === 'diplomacy') {
      if (!this.playerId) return color(0x2a2b2a);
      if (t.controller === this.playerId) return color(0xd6a84f);
      const rel = this.world.countries[this.playerId]?.data?.relations?.[t.controller] ?? 0;
      return mix(color(0x7a2f2a), color(0x3f6a4a), clamp((rel + 100) / 200, 0, 1));
    }
    // 政治：按实际控制者上色；被占领地变暗
    const c = this.world.countries[t.controller] || this.world.countries[t.owner];
    if (!c) return base;
    const cc = color(c.color);
    let v = mix(cc, base, 0.2);
    if (t.terrain === 'urban') v = v.clone().lerp(color(0xf0d9a8), 0.12);
    if (t.controller !== t.owner) v = v.clone().lerp(color(0x171a1c), 0.42);
    return v;
  }

  _paintAll() {
    const mesh = this.tileMesh;
    const tiles = this.world.landTiles;
    const c = new THREE.Color();
    for (let i = 0; i < tiles.length; i++) {
      c.copy(this._tileColor(tiles[i]));
      mesh.setColorAt(i, c);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  setMode(mode) {
    this.mode = mode;
    this._paintAll();
  }

  setPlayer(id) {
    this.playerId = id;
    this._paintAll();
  }

  /* ---------- 相机 ---------- */
  resetCamera(animate = true) {
    const { world } = this;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const t of world.landTiles) {
      const p = this.tilePos.get(t.i);
      if (!p) continue;
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
    }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
    const spanX = maxX - minX, spanZ = maxZ - minZ;
    const aspect = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight);
    const size = Math.max(spanZ * 1.25, spanX / aspect * 1.15, 34);
    this._setCameraTarget(cx, cz, size, animate);
  }

  focusCountry(id, sizeOverride, animate = true) {
    const c = this.world.countries[id];
    if (!c) return;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const t of c.tiles) {
      const p = this.tilePos.get(t.i);
      if (!p) continue;
      minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
      minZ = Math.min(minZ, p.z); maxZ = Math.max(maxZ, p.z);
    }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
    const aspect = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight);
    const size = sizeOverride || Math.max((maxZ - minZ) * 1.45, (maxX - minX) / aspect * 1.35, 10.5);
    this._setCameraTarget(cx, cz, Math.min(90, size), animate);
  }

  _setCameraTarget(x, z, size, animate) {
    this._camAnim = null;
    if (!animate) {
      this.target.set(x, 0, z);
      this.viewSize = size;
      this._applyCamera();
      return;
    }
    this._camAnim = {
      t: 0, dur: 0.45,
      fromT: this.target.clone(), toT: new THREE.Vector3(x, 0, z),
      fromS: this.viewSize, toS: size
    };
  }

  _applyCamera() {
    const dist = 70;
    const cy = this.target.y + Math.sin(this.tilt) * dist;
    const cz = this.target.z + Math.cos(this.tilt) * dist;
    this.camera.position.set(this.target.x, cy, cz);
    this.camera.lookAt(this.target.x, 0, this.target.z);
    const aspect = this.canvas.clientWidth / Math.max(1, this.canvas.clientHeight);
    const h = this.viewSize / 2;
    this.camera.left = -h * aspect;
    this.camera.right = h * aspect;
    this.camera.top = h;
    this.camera.bottom = -h;
    this.camera.updateProjectionMatrix();
  }

  zoom(factor) {
    this.viewSize = clamp(this.viewSize * factor, 12, 100);
    this._applyCamera();
    this.onCamera(this.viewSize);
  }

  zoomAt(factor, sx, sy) {
    // 以鼠标位置为中心缩放：把屏幕点转换为地面平面点，调整 target
    const before = this._screenToGround(sx, sy);
    this.viewSize = clamp(this.viewSize * factor, 12, 100);
    this._applyCamera();
    const after = this._screenToGround(sx, sy);
    if (before && after) {
      this.target.x += before.x - after.x;
      this.target.z += before.z - after.z;
      this._applyCamera();
    }
    this.onCamera(this.viewSize);
  }

  _screenToGround(sx, sy) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((sx - rect.left) / rect.width) * 2 - 1,
      -((sy - rect.top) / rect.height) * 2 + 1
    );
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const out = new THREE.Vector3();
    return ray.ray.intersectPlane(plane, out) ? out : null;
  }

  pan(dx, dy) {
    const scale = this.viewSize / Math.max(1, this.canvas.clientHeight);
    this.target.x -= dx * scale * 1.15;
    this.target.z -= dy * scale * 1.15;
    this._applyCamera();
  }

  rotate(delta) {
    this.azimuth += delta;
    // 保持俯视角度，围绕 target 旋转相机位置
    const dist = 70;
    const cy = Math.sin(this.tilt) * dist;
    const r = Math.cos(this.tilt) * dist;
    this.camera.position.set(
      this.target.x + Math.sin(this.azimuth) * r,
      cy,
      this.target.z + Math.cos(this.azimuth) * r
    );
    this.camera.lookAt(this.target.x, 0, this.target.z);
    this.camera.updateProjectionMatrix();
  }

  /* ---------- 交互 ---------- */
  _bind() {
    const c = this.canvas;
    this._touches = new Map();
    this._pinch = null;
    const down = (e) => {
      if (this.disabled) return;
      if (e.button === 2) return;
      if (e.pointerType === 'touch') {
        this._touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this._touches.size === 2) {
          const [a, b] = [...this._touches.values()];
          this._pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
          this.dragging = false;
          return;
        }
      }
      this.dragging = true;
      this.dragMoved = 0;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      c.setPointerCapture?.(e.pointerId);
    };
    const move = (e) => {
      if (this.disabled) return;
      if (e.pointerType === 'touch') {
        if (this._touches.has(e.pointerId)) this._touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this._touches.size === 2 && this._pinch) {
          const [a, b] = [...this._touches.values()];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          if (dist > 8 && this._pinch.dist > 8) {
            this.viewSize = clamp(this.viewSize * (this._pinch.dist / dist), 7, 70);
            this.pan(mx - this._pinch.mx, my - this._pinch.my);
            this._applyCamera();
          }
          this._pinch = { dist, mx, my };
          this.dragMoved = 999;
          return;
        }
      }
      const rect = c.getBoundingClientRect();
      if (this.dragging && this.lastPointer) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.dragMoved += Math.abs(dx) + Math.abs(dy);
        if (this.dragMoved > 3) {
          this.pan(dx, dy);
          this.lastPointer = { x: e.clientX, y: e.clientY };
        }
        return;
      }
      this._hover(e.clientX, e.clientY);
    };
    const up = (e) => {
      if (e.pointerType === 'touch') this._touches.delete(e.pointerId);
      if (this._touches.size < 2) this._pinch = null;
      if (!this.dragging) return;
      this.dragging = false;
      if (this.dragMoved < 5) {
        const t = this._pick(e.clientX, e.clientY);
        if (t) this.onTileClick(t);
      }
    };
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('pointerleave', () => { this.dragging = false; this.onTileHover(null); });
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', (e) => {
      if (this.disabled) return;
      e.preventDefault();
      this.zoomAt(e.deltaY > 0 ? 1.12 : 0.9, e.clientX, e.clientY);
    }, { passive: false });
    window.addEventListener('resize', () => this.resize());
  }

  _hover(sx, sy) {
    const now = performance.now();
    if (this._lastHover && now - this._lastHover < 32) return;
    this._lastHover = now;
    const t = this._pick(sx, sy);
    if (t === this.hovered) return;
    this.hovered = t;
    this.onTileHover(t);
    if (t) {
      const p = this.tilePos.get(t.i);
      this.hoverRing.position.set(p.x, p.h + 0.04, p.z);
      this.hoverRing.visible = true;
    } else {
      this.hoverRing.visible = false;
    }
    this.canvas.style.cursor = t ? 'pointer' : (this.disabled ? 'default' : 'grab');
  }

  _pick(sx, sy) {
    const rect = this.canvas.getBoundingClientRect();
    this._mouse.set(
      ((sx - rect.left) / rect.width) * 2 - 1,
      -((sy - rect.top) / rect.height) * 2 + 1
    );
    this._ray.setFromCamera(this._mouse, this.camera);
    const hits = this._ray.intersectObject(this.tileMesh, false);
    if (!hits.length) return null;
    return this.tileIndex.get(hits[0].instanceId) || null;
  }

  selectTile(t) {
    this.selected = t;
    if (!t) { this.selectRing.visible = false; return; }
    const p = this.tilePos.get(t.i);
    if (!p) return;
    this.selectRing.position.set(p.x, p.h + 0.06, p.z);
    this.selectRing.visible = true;
  }

  setDisabled(v) {
    this.disabled = v;
    this.canvas.classList.toggle('pointer', !v);
  }

  /* ---------- 单位层 ---------- */
  setUnits(units) {
    const g = this.unitGroup;
    while (g.children.length) {
      const c = g.children.pop();
      c.geometry?.dispose?.();
      c.material?.map?.dispose?.();
      c.material?.dispose?.();
    }
    if (!units || !units.length) return;
    const byTile = new Map();
    for (const u of units) {
      if (!byTile.has(u.tile)) byTile.set(u.tile, []);
      byTile.get(u.tile).push(u);
    }
    for (const [tileId, list] of byTile) {
      const t = this.world.tiles[tileId];
      const p = this.tilePos.get(tileId);
      if (!p) continue;
      list.slice(0, 4).forEach((u, idx) => {
        const c = this.world.countries[u.country];
        const sprite = this._unitSprite(u, c);
        sprite.position.set(p.x + (idx % 2) * 0.34 - 0.17, p.h + 0.52 + Math.floor(idx / 2) * 0.34, p.z + (idx >= 2 ? 0.2 : 0));
        g.add(sprite);
      });
    }
  }

  _unitSprite(u, c) {
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 116;
    const ctx = cv.getContext('2d');
    const fill = c?.color || '#c9a45c';
    const selected = !!u.selected;
    ctx.beginPath();
    ctx.moveTo(64, 5);
    ctx.lineTo(122, 104);
    ctx.lineTo(6, 104);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.globalAlpha = 0.94;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = selected ? 5 : 3;
    ctx.strokeStyle = selected ? '#fff0b8' : 'rgba(255,248,225,.9)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(8,10,12,.55)';
    ctx.beginPath();
    ctx.moveTo(64, 20); ctx.lineTo(108, 96); ctx.lineTo(20, 96); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6dc';
    ctx.font = 'bold 48px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('军', 64, 68);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const s = new THREE.Sprite(mat);
    s.scale.set(1.08, 0.98, 1);
    s.renderOrder = 5;
    return s;
  }

  /* ---------- 帧循环 ---------- */
  _loop() {
    this._raf = requestAnimationFrame(this._loop);
    const dt = Math.min(0.05, this.clock.getDelta());
    this._pulse = (this._pulse || 0) + dt;
    if (this.water) this.water.material.uniforms.uTime.value += dt;
    if (this.selectRing?.visible) {
      const f = this.selectRing.userData.fill;
      if (f) f.material.opacity = 0.20 + Math.sin(this._pulse * 3.2) * 0.07;
    }
    if (this._camAnim) {
      const a = this._camAnim;
      a.t += dt;
      const k = clamp(a.t / a.dur, 0, 1);
      const e = 1 - Math.pow(1 - k, 3);
      this.target.lerpVectors(a.fromT, a.toT, e);
      this.viewSize = lerp(a.fromS, a.toS, e);
      this._applyCamera();
      if (k >= 1) this._camAnim = null;
    }
    this.renderer.render(this.scene, this.camera);
    this._updateLabels();
  }

  _updateLabels() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const v = this._tmp;
    for (const l of this.labels) {
      if (this.viewSize < l.minView || this.viewSize > l.maxView) {
        l.el.style.display = 'none';
        continue;
      }
      v.copy(l.pos).project(this.camera);
      if (v.z > 1 || v.x < -1.1 || v.x > 1.1 || v.y < -1.1 || v.y > 1.1) {
        l.el.style.display = 'none';
        continue;
      }
      l.el.style.display = '';
      l.el.style.left = `${(v.x * 0.5 + 0.5) * w}px`;
      l.el.style.top = `${(-v.y * 0.5 + 0.5) * h}px`;
    }
    for (const b of this.battleLabels || []) {
      v.copy(b.pos).project(this.camera);
      const visible = v.z <= 1 && v.x > -1.1 && v.x < 1.1 && v.y > -1.1 && v.y < 1.1;
      b.el.style.display = visible ? '' : 'none';
      if (visible) {
        b.el.style.left = `${(v.x * 0.5 + 0.5) * w}px`;
        b.el.style.top = `${(-v.y * 0.5 + 0.5) * h}px`;
      }
    }
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this._applyCamera();
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    this.renderer.dispose();
  }
}

/* WebGL 不可用时的后备：返回一个只负责提示与 2D 俯视图的对象 */
export function createFallbackMap(canvas, world, opts = {}) {
  const ctx = canvas.getContext('2d');
  let viewSize = 58, targetX = 58, targetZ = 27;
  const draw = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * devicePixelRatio; canvas.height = h * devicePixelRatio;
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    ctx.fillStyle = '#071a2e'; ctx.fillRect(0, 0, w, h);
    ctx.font = '14px serif'; ctx.fillStyle = '#c9a45c';
    ctx.fillText('浏览器未启用 WebGL，已切换到简化的 2D 地图。', 24, 36);
    ctx.font = '11px sans-serif'; ctx.fillStyle = '#8d8578';
    ctx.fillText('建议使用 Chrome / Edge / Firefox / Safari 16+ 并开启硬件加速。', 24, 56);
    const scale = Math.min(w / 110, h / 70);
    const ox = w / 2 - 58 * scale, oy = h / 2 - 27 * scale;
    for (const t of world.landTiles) {
      const p = hexToWorld(t.x, t.y);
      const c = world.countries[t.country];
      ctx.fillStyle = c?.color || '#555';
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      const r = scale * 0.62;
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + i * Math.PI / 3;
        const x = ox + (p.x + Math.cos(a) * r) * 1.0;
        const y = oy + (p.z + Math.sin(a) * r) * 0.72;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
  };
  window.addEventListener('resize', draw);
  draw();
  return {
    fallback: true,
    setMode() {}, setPlayer() {}, selectTile() {}, setUnits() {},
    focusCountry() {}, resetCamera() {}, zoom() {}, zoomAt() {},
    setDisabled() {}, resize: draw, dispose() {},
    refreshAllProvinces: draw, refreshProvince() {}, refreshCountryLabels() {},
    refreshCapitals() {}, setBattles() {}
  };
}
