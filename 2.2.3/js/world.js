/* 世界生成：地形、国家疆域、省份、人口、资源、城市与海运区域
 * 生成结果完全由 seed 决定，可在主线程一次性完成（约 10–30ms）。
 */

import {
  MAP, LAND_BLOBS, COUNTRY_SEEDS, COUNTRY_TARGET, TERRAIN, RESOURCE_RULES,
  MOUNTAIN_RIDGES, RIVERS, SEA_LABELS, NAME_BANK, CITY_SUFFIX, PROVINCE_SUFFIX
} from './data-map.js';
import { COUNTRIES } from './data-countries.js';
import { hashString, clamp, round } from './core.js';

/* ---------- 确定性噪声 ---------- */
function hash2(x, y, seed = MAP.seed) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x, y, seed = MAP.seed, scale = 6) {
  const px = x / scale, py = y / scale;
  const x0 = Math.floor(px), y0 = Math.floor(py);
  const fx = px - x0, fy = py - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(x0, y0, seed), b = hash2(x0 + 1, y0, seed);
  const c = hash2(x0, y0 + 1, seed), d = hash2(x0 + 1, y0 + 1, seed);
  return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
}

/* ---------- 陆地场 ---------- */
export function landField(x, y, seed = MAP.seed) {
  let v = 0;
  for (const b of LAND_BLOBS) {
    const dx = x - b.x, dy = y - b.y;
    const c = Math.cos(b.rot), s = Math.sin(b.rot);
    const xr = dx * c + dy * s, yr = -dx * s + dy * c;
    const q = (xr * xr) / (b.rx * b.rx) + (yr * yr) / (b.ry * b.ry);
    if (q < 1) v += b.s * (1 - q) * (1 - q);
  }
  v += (hash2(x, y, seed) - 0.5) * 0.16;
  return v;
}

const LAND_THRESHOLD = 0.52;

/* ---------- 几何工具 ---------- */
function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  if (!len2) return Math.hypot(px - ax, py - ay);
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

function ridgeInfluence(x, y) {
  let best = 0;
  for (const r of MOUNTAIN_RIDGES) {
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = distToSegment(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      if (d < r.width) {
        const v = r.height * (1 - d / r.width);
        if (v > best) best = v;
      }
    }
  }
  return best;
}

function riverInfluence(x, y) {
  for (const r of RIVERS) {
    const pts = r.points;
    for (let i = 0; i < pts.length - 1; i++) {
      if (distToSegment(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]) < 0.9) {
        return r.name;
      }
    }
  }
  return null;
}

function neighborCoords(x, y) {
  const odd = y & 1;
  return odd
    ? [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]]
    : [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]];
}

/* ---------- 目标省数：按陆地总量归一化，最大余数法取整 ---------- */
function normalizeTargets(landCount) {
  const entries = Object.entries(COUNTRY_TARGET);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  const exact = entries.map(([c, v]) => ({ c, v: (v / total) * landCount }));
  const out = {};
  let used = 0;
  for (const e of exact) { out[e.c] = Math.floor(e.v); used += out[e.c]; }
  const rem = exact.map(e => ({ c: e.c, r: e.v - Math.floor(e.v) })).sort((a, b) => b.r - a.r);
  for (let i = 0; used < landCount; i++, used++) out[rem[i % rem.length].c] += 1;
  return out;
}

/* ---------- 主生成器 ---------- */
export function generateWorld(options = {}) {
  const seed = options.seed || MAP.seed;
  const W = MAP.width, H = MAP.height;
  const tiles = new Array(W * H);
  const byPos = new Map();

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const land = landField(x, y, seed) >= LAND_THRESHOLD;
      tiles[i] = {
        i, x, y, land,
        terrain: 'ocean', elevation: 0,
        country: null, owner: null, controller: null,
        capital: false, city: null, name: '',
        population: 0, gdp: 0, development: 0, infrastructure: 0,
        resource: null, resourceLevel: 0, river: null,
        coastal: false, supply: 0, fort: 0, victoryPoints: 0,
        unrest: 0, core: false, neighbors: [], seaZone: null,
        isPort: false
      };
      if (land) byPos.set(`${x},${y}`, tiles[i]);
    }
  }

  const landTiles = tiles.filter(t => t.land);
  const landCount = landTiles.length;
  const targets = normalizeTargets(landCount);

  /* 邻接（仅陆地） */
  for (const t of landTiles) {
    t.neighbors = [];
    for (const [dx, dy] of neighborCoords(t.x, t.y)) {
      const n = byPos.get(`${t.x + dx},${t.y + dy}`);
      if (n) t.neighbors.push(n.i);
    }
  }

  /* 国家疆域：从首都开始做“按目标省数的竞争式生长”，保证陆地连通 */
  const seedsBy = {};
  for (const s of COUNTRY_SEEDS) (seedsBy[s.c] ||= []).push(s);

  const capitals = {};
  const usedTiles = new Set();
  for (const [c, list] of Object.entries(seedsBy)) {
    const s = list[0];
    let best = null, bestD = Infinity;
    for (const t of landTiles) {
      if (usedTiles.has(t.i)) continue;
      const d = (t.x - s.x) ** 2 + (t.y - s.y) ** 2;
      if (d < bestD) { bestD = d; best = t; }
    }
    if (!best) continue;
    capitals[c] = best;
    usedTiles.add(best.i);
    best.country = c;
  }

  const count = {};
  const frontiers = {};
  for (const c of Object.keys(capitals)) { count[c] = 1; frontiers[c] = []; }

  const addFrontier = (c, tile) => {
    const cap = capitals[c];
    for (const ni of tile.neighbors) {
      const n = tiles[ni];
      if (n.country) continue;
      const d = Math.hypot(n.x - cap.x, n.y - cap.y);
      const cost = d * 0.55 + hash2(n.x, n.y, seed + 991) * 0.9 +
        (TERRAIN[terrainForTile(n, seed)]?.move || 1) * 0.12;
      frontiers[c].push({ i: ni, cost });
    }
  };
  for (const c of Object.keys(capitals)) addFrontier(c, capitals[c]);

  let guard = 0;
  while (guard++ < 12000) {
    const avail = Object.keys(capitals).filter(c => count[c] < targets[c] && frontiers[c].length);
    if (!avail.length) break;
    // 完成度最低的国家优先，让中小国家先拿到核心区，避免被大国包围
    avail.sort((a, b) => count[a] / targets[a] - count[b] / targets[b]);
    const c = avail[0];
    frontiers[c].sort((a, b) => a.cost - b.cost);
    let pick = null;
    while (frontiers[c].length) {
      const cand = frontiers[c].shift();
      if (!tiles[cand.i].country) { pick = tiles[cand.i]; break; }
    }
    if (!pick) continue;
    pick.country = c;
    count[c] += 1;
    addFrontier(c, pick);
  }

  /* 未被生长覆盖的陆地：先给相邻国家，再给最近首都（岛屿/飞地） */
  for (const t of landTiles) {
    if (t.country) continue;
    const nc = {};
    for (const ni of t.neighbors) {
      const n = tiles[ni];
      if (n.country) nc[n.country] = (nc[n.country] || 0) + 1;
    }
    const best = Object.entries(nc).sort((a, b) => b[1] - a[1])[0];
    if (best) t.country = best[0];
  }
  for (const t of landTiles) {
    if (t.country) continue;
    let best = null, bestD = Infinity;
    for (const [c, cap] of Object.entries(capitals)) {
      const d = (t.x - cap.x) ** 2 + (t.y - cap.y) ** 2;
      if (d < bestD) { bestD = d; best = c; }
    }
    t.country = best;
  }

  /* 地形、河流、海岸、资源 */
  for (const t of landTiles) {
    t.terrain = terrainForTile(t, seed);
    t.river = riverInfluence(t.x, t.y);
    t.coastal = t.neighbors.length < 6 || neighborCoords(t.x, t.y).some(([dx, dy]) => {
      const n = byPos.get(`${t.x + dx},${t.y + dy}`);
      return !n;
    });
    t.elevation = TERRAIN[t.terrain].height + (hash2(t.x, t.y, seed + 33) - 0.5) * 0.12;
    if (t.terrain === 'mountain') t.elevation += 0.15;
    assignResource(t, seed);
    t.supply = round(50 + TERRAIN[t.terrain].supply * 30 + (t.river ? 10 : 0) + (t.coastal ? 5 : 0));
    t.fort = 0;
  }

  /* 海洋区域 */
  const seaZones = SEA_LABELS.map((z, i) => ({
    id: `sea_${i}`, name: z.name, x: z.x, y: z.y,
    tiles: [], neighbors: []
  }));
  for (const t of tiles) {
    if (t.land) continue;
    let best = 0, bestD = Infinity;
    for (let i = 0; i < seaZones.length; i++) {
      const z = seaZones[i];
      const d = (t.x - z.x) ** 2 + (t.y - z.y) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    t.seaZone = seaZones[best].id;
    seaZones[best].tiles.push(t.i);
  }
  // 海域邻接
  for (const t of tiles) {
    if (t.land) continue;
    for (const [dx, dy] of neighborCoords(t.x, t.y)) {
      const n = byPos.get(`${t.x + dx},${t.y + dy}`) ||
        (t.x + dx >= 0 && t.x + dx < W && t.y + dy >= 0 && t.y + dy < H
          ? tiles[(t.y + dy) * W + (t.x + dx)] : null);
      if (n && !n.land && n.seaZone && n.seaZone !== t.seaZone) {
        const z = seaZones.find(z => z.id === t.seaZone);
        if (!z.neighbors.includes(n.seaZone)) z.neighbors.push(n.seaZone);
      }
    }
  }

  /* 国家对象、城市、人口、GDP */
  const countries = {};
  const countryList = [];
  const globalProvinceNames = new Set();
  const globalBases = new Set();
  const SUFFIXES = ['港','城','关','道','堡','镇','郡','州','府','邑','县','亭','台','门','口','津','渡','桥','原','岭','关','塞','营','屯','庄','村','乡','市','集','驿','仓','库','场','苑','园','田','湖','河','江','川','山','峰','岩','谷','泽','泉','溪','洲','岸','岛','屿','湾','海'];
  const baseOf = (name) => {
    if (!name || name.length < 2) return name;
    const last = name[name.length - 1];
    return SUFFIXES.includes(last) ? name.slice(0, -1) : name;
  };

  const NAME_A = ['青','白','玄','赤','黄','苍','翠','丹','金','银','玉','石','云','风','雷','星','月','日','山','水','河','江','湖','海','原','野','林','木','火','土','龙','虎','鹿','马','牛','羊','雁','鹤','鹰','鱼','龟','松','柏','竹','梅','兰','菊','莲','桂','枫','桐','桑','麻','禾','麦','粟','盐','铁','铜','锡','陶','漆','丝','帛'];
  const NAME_B = ['阳','阴','丘','陵','谷','川','泽','陂','泉','溪','涧','汀','洲','渚','岸','崖','岭','峰','岩','岗','坞','堡','寨','营','屯','庄','村','乡','邑','城','关','津','渡','桥','亭','台','阁','楼','仓','库','坊','市','集','驿','道','径','陌','圩','垸','畈','坪','坝','塘','堰','渠','沟','壕','堑','窑','矿','场','苑','圃','园','田','畦','垄'];
  // 先登记所有首都/主要城邑，避免后处理国家时把已有地名再次生成
  for (const data of Object.values(COUNTRIES)) {
    if (data.capital) { globalProvinceNames.add(data.capital); globalBases.add(baseOf(data.capital)); }
    for (const n of data.cities || []) { globalProvinceNames.add(n); globalBases.add(baseOf(n)); }
  }
  const uniqueName = (bank, t, seed, local) => {
    const clashes = (name) => {
      if (local.has(name) || globalProvinceNames.has(name) || globalBases.has(baseOf(name))) return true;
      for (const x of globalProvinceNames) {
        if (x.length < name.length && name.startsWith(x)) return true;
      }
      return false;
    };
    for (let attempt = 0; attempt < 40; attempt++) {
      const a = bank.first[Math.floor(hash2(t.x + attempt * 3, t.y, seed + 11) * bank.first.length)];
      const b = bank.second[Math.floor(hash2(t.x, t.y + attempt * 5, seed + 13) * bank.second.length)];
      const name = a + b;
      if (!clashes(name)) { globalBases.add(baseOf(name)); return name; }
    }
    for (let attempt = 0; attempt < 600; attempt++) {
      const a = NAME_A[Math.floor(hash2(t.x + attempt, t.y, seed + 19) * NAME_A.length)];
      const b = NAME_B[Math.floor(hash2(t.x, t.y + attempt, seed + 23) * NAME_B.length)];
      const name = a + b;
      if (!clashes(name)) { globalBases.add(baseOf(name)); return name; }
    }
    return `令${t.x}${t.y}`;
  };
  for (const [id, data] of Object.entries(COUNTRIES)) {
    const own = landTiles.filter(t => t.country === id);
    if (!own.length) continue;
    own.sort((a, b) => (a.y * W + a.x) - (b.y * W + b.x));
    const capital = capitals[id] || own[0];
    const country = {
      id, data,
      name: data.name, formal: data.formal, color: data.color, accent: data.accent,
      region: data.region, capital, capitalName: data.capital,
      tiles: own, population: 0, gdp: 0,
      cities: [], military: null,
      stats: null
    };
    capital.capital = true;
    capital.core = true;
    capital.victoryPoints = 50;
    capital.terrain = 'urban';
    capital.name = data.capital;
    capital.city = { name: data.capital, level: 4, capital: true, tile: capital.i };

    // 城市名
    const cityNames = (data.cities || []).filter(n => n !== data.capital);
    const byPop = [...own].sort((a, b) =>
      (b.coastal ? 1 : 0) - (a.coastal ? 1 : 0) ||
      hash2(b.x, b.y, seed + 7) - hash2(a.x, a.y, seed + 7));
    for (let i = 0; i < cityNames.length && i < byPop.length; i++) {
      const t = byPop[i];
      if (t === capital) continue;
      t.city = { name: cityNames[i], level: i < 2 ? 3 : 2, capital: false, tile: t.i };
      t.victoryPoints = Math.max(t.victoryPoints, i < 2 ? 20 : 10);
      t.terrain = i < 2 ? 'urban' : t.terrain;
      country.cities.push({ name: cityNames[i], tile: t.i, level: t.city.level });
    }
    country.cities.unshift({ name: data.capital, tile: capital.i, level: 4, capital: true });

    // 其余省份命名：固定地名库 + 全局唯一两字地名，禁止数字/重复/同基名换后缀
    const usedNames = new Set(country.cities.map(c => c.name));
    country.cities.forEach(c => globalProvinceNames.add(c.name));
    const bank = NAME_BANK[id] || { first: ['新'], second: ['城'] };
    for (const t of own) {
      if (t.name) {
        if (globalProvinceNames.has(t.name) && !t.capital && !t.city) {
          t.name = uniqueName(bank, t, seed, usedNames);
        }
        globalProvinceNames.add(t.name);
        usedNames.add(t.name);
        continue;
      }
      const name = uniqueName(bank, t, seed, usedNames);
      usedNames.add(name);
      globalProvinceNames.add(name);
      t.name = name;
    }

    // 人口：按地形承载力、海岸、开发度分配
    const popTotal = (data.population || 1) * 1e6;
    const weights = own.map(t => {
      const base = terrainCapacity(t.terrain);
      const capBonus = t.capital ? 2.4 : t.city ? 1.6 : 1;
      return base * capBonus * (0.8 + hash2(t.x, t.y, seed + 17) * 0.4);
    });
    const wsum = weights.reduce((a, b) => a + b, 0) || 1;
    own.forEach((t, i) => {
      t.population = Math.max(8000, Math.round(popTotal * weights[i] / wsum));
    });

    // GDP：按人口^0.72 × 产业/开发权重分配
    const gdpTotal = (data.gdp || 1) * 1e9;
    const gdpWeights = own.map(t =>
      Math.pow(Math.max(1, t.population), 0.72) *
      (0.6 + (data.industry || 40) / 100 * 0.8) *
      (t.capital ? 1.5 : t.city ? 1.2 : 1));
    const gsum = gdpWeights.reduce((a, b) => a + b, 0) || 1;
    own.forEach((t, i) => {
      t.gdp = Math.round(gdpTotal * gdpWeights[i] / gsum);
      t.development = clamp(Math.round((data.development || 50) + (t.capital ? 12 : t.city ? 6 : 0) + (hash2(t.x, t.y, seed + 19) - 0.5) * 14), 5, 100);
      t.infrastructure = clamp(Math.round((data.development || 50) * 0.75 + (t.coastal ? 12 : 0) + (t.river ? 6 : 0) + (t.capital ? 12 : 0)), 5, 100);
      t.core = true;
      t.owner = id;
      t.controller = id;
    });

    country.population = own.reduce((s, t) => s + t.population, 0);
    country.gdp = own.reduce((s, t) => s + t.gdp, 0);
    country.stats = {
      provinces: own.length,
      population: country.population,
      gdp: country.gdp,
      development: data.development,
      industry: data.industry,
      army: data.army,
      navy: data.navy,
      air: data.air
    };
    countries[id] = country;
    countryList.push(country);
  }

  /* 国家首都/城市排序，确保列表稳定 */
  countryList.sort((a, b) => b.gdp - a.gdp);

  const world = {
    seed, width: W, height: H,
    tiles, landTiles, byPos,
    countries, countryList, capitals,
    seaZones,
    targets,
    stats: {
      landCount,
      countryCount: countryList.length,
      seaZoneCount: seaZones.length,
      generatedAt: Date.now()
    }
  };
  return world;
}

/* ---------- 辅助 ---------- */
function terrainCapacity(terrain) {
  switch (terrain) {
    case 'plains': return 1.35;
    case 'urban': return 2.2;
    case 'hills': return 1.0;
    case 'forest': return 0.85;
    case 'taiga': return 0.55;
    case 'jungle': return 0.7;
    case 'desert': return 0.25;
    case 'tundra': return 0.2;
    case 'marsh': return 0.35;
    case 'mountain': return 0.2;
    default: return 0.8;
  }
}

function terrainForTile(t, seed) {
  const lat = Math.abs(t.y - MAP.height / 2) / (MAP.height / 2); // 0 赤道，1 极地
  const elevation = ridgeInfluence(t.x, t.y) + valueNoise(t.x, t.y, seed + 3, 7) * 0.35;
  const moisture = valueNoise(t.x, t.y, seed + 5, 5) * 0.65 + (riverInfluence(t.x, t.y) ? 0.2 : 0) - lat * 0.15;
  const coastal = t.neighbors.length < 6;

  if (elevation > 0.66) return 'mountain';
  if (elevation > 0.44) return 'hills';
  if (lat > 0.88) return 'tundra';
  if (lat > 0.68) return moisture > 0.3 ? 'taiga' : 'tundra';
  if (lat < 0.30 && moisture > 0.42) return 'jungle';
  if (lat < 0.38 && moisture > 0.52) return 'jungle';
  if (moisture < 0.21 && lat > 0.22 && lat < 0.78) return 'desert';
  if (moisture > 0.46) return 'forest';
  if (moisture > 0.4 && coastal) return 'marsh';
  return 'plains';
}

function assignResource(t, seed) {
  const rules = Object.entries(RESOURCE_RULES);
  const candidates = rules.filter(([, r]) => r.terrains.includes(t.terrain));
  if (!candidates.length) return;
  const roll = hash2(t.x, t.y, seed + 23);
  let acc = 0;
  for (const [id, r] of candidates) {
    acc += r.base;
    if (roll < acc) {
      t.resource = id;
      t.resourceLevel = 1 + Math.floor(hash2(t.x, t.y, seed + 29) * 3);
      return;
    }
  }
  // 未命中时，肥沃地形保底一块耕地
  if (['plains', 'marsh', 'hills'].includes(t.terrain) && roll < 0.72) {
    t.resource = 'arable';
    t.resourceLevel = 1 + Math.floor(hash2(t.x, t.y, seed + 31) * 2);
  }
}

/* 供 UI 使用的坐标转换：odd-r 平顶六边形（pointy-top） */
export const HEX_SIZE = 1;
export function hexToWorld(x, y) {
  return {
    x: HEX_SIZE * Math.sqrt(3) * (x + 0.5 * (y & 1)),
    z: HEX_SIZE * 1.5 * y
  };
}

export function worldDistance(a, b) {
  const aw = hexToWorld(a.x, a.y), bw = hexToWorld(b.x, b.y);
  return Math.hypot(aw.x - bw.x, aw.z - bw.z);
}
