/* 大统领2：春秋纪元 — 核心工具
 * 无依赖。所有系统共享的数学、日期、随机、格式化与事件总线。
 */

export const APP_VERSION = '2.2.3';
export const SAVE_VERSION = 3;

/* ---------- 基础数学 ---------- */
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sum = (arr, fn = x => x) => arr.reduce((a, b) => a + fn(b), 0);
export const avg = (arr, fn = x => x) => (arr.length ? sum(arr, fn) / arr.length : 0);
export const round = (v, d = 0) => {
  const m = Math.pow(10, d);
  return Math.round(v * m) / m;
};
export const pct = (v, d = 1) => `${(v * 100).toFixed(d)}%`;
export const signed = (v, d = 1) => `${v >= 0 ? '+' : ''}${v.toFixed(d)}`;
export const deepClone = (obj) => {
  if (typeof structuredClone === 'function') {
    try { return structuredClone(obj); } catch (e) { /* fall through */ }
  }
  return JSON.parse(JSON.stringify(obj));
};
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const groupBy = (arr, keyFn) => {
  const out = {};
  for (const item of arr) {
    const k = keyFn(item);
    (out[k] || (out[k] = [])).push(item);
  }
  return out;
};
export const unique = (arr) => [...new Set(arr)];
export const sortBy = (arr, fn, desc = false) =>
  [...arr].sort((a, b) => (fn(a) - fn(b)) * (desc ? -1 : 1));

/* ---------- 随机数（mulberry32，可复现） ---------- */
export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class RNG {
  constructor(seed = 20350101) {
    this.state = (typeof seed === 'string' ? hashString(seed) : seed) >>> 0;
  }
  next() {
    let t = (this.state += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a, b) { return a + this.next() * (b - a); }
  int(a, b) { return Math.floor(this.range(a, b + 1)); }
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; }
  chance(p) { return this.next() < p; }
  shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  weighted(items, weightFn = x => x.weight || 1) {
    const total = sum(items, weightFn);
    let r = this.next() * total;
    for (const item of items) {
      r -= weightFn(item);
      if (r <= 0) return item;
    }
    return items[items.length - 1];
  }
}

/* ---------- 日期：day 0 = 2035-01-01 ---------- */
export const START_YEAR = 2035;
export const START_MONTH = 1;
export const START_DAY = 1;
export const TOTAL_DAYS = 3653; // 到 2045-01-01（含）

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
export function monthDays(y, m) { return m === 2 && isLeap(y) ? 29 : MONTH_DAYS[m - 1]; }

export function dateFromDay(day) {
  let y = START_YEAR, m = START_MONTH, d = START_DAY + Math.max(0, day);
  while (true) {
    const dim = monthDays(y, m);
    if (d <= dim) break;
    d -= dim;
    m++;
    if (m > 12) { m = 1; y++; }
  }
  return { y, m, d, day };
}
export function dayOfYear(day) {
  const { y, m, d } = dateFromDay(day);
  let n = d;
  for (let i = 1; i < m; i++) n += monthDays(y, i);
  return n;
}
export function weekOfYear(day) { return Math.floor(dayOfYear(day) / 7) + 1; }
export function isMonthStart(day) { return dateFromDay(day).d === 1; }
export function isYearStart(day) { const dt = dateFromDay(day); return dt.m === 1 && dt.d === 1; }
export function daysBetween(a, b) { return b - a; }
export function weekdayName(day) {
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[(day + 5) % 7];
}
export function formatDate(day, withWeek = false) {
  const { y, m, d } = dateFromDay(day);
  return `${y}年${String(m).padStart(2, '0')}月${String(d).padStart(2, '0')}日` + (withWeek ? ` ${weekdayName(day)}` : '');
}
export function formatDateShort(day) {
  const { y, m, d } = dateFromDay(day);
  return `${y}.${String(m).padStart(2, '0')}.${String(d).padStart(2, '0')}`;
}
export function monthKey(day) {
  const { y, m } = dateFromDay(day);
  return `${y}-${String(m).padStart(2, '0')}`;
}
export function yearOf(day) { return dateFromDay(day).y; }

/* ---------- 格式化 ---------- */
export function fmt(n, digits = 0) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  const abs = Math.abs(n);
  if (abs >= 1e8) return `${(n / 1e8).toFixed(2)}亿`;
  if (abs >= 1e4) return `${(n / 1e4).toFixed(1)}万`;
  return n.toLocaleString('zh-CN', { maximumFractionDigits: digits });
}
/** 金额：输入单位为「十亿」，显示亿/万亿 */
export function fmtMoney(b, digits = 0) {
  if (b === null || b === undefined || Number.isNaN(b)) return '—';
  if (Math.abs(b) >= 1000) return `${(b / 1000).toFixed(2)}万亿`;
  return `${(b * 10).toFixed(digits)}亿`;
}
/** 人口：输入单位为「百万」 */
export function fmtPop(m) {
  if (m === null || m === undefined || Number.isNaN(m)) return '—';
  if (m >= 100) return `${(m / 100).toFixed(2)}亿`;
  return `${(m * 100).toFixed(0)}万`;
}
/** 绝对人口：输入「人」 */
export function fmtPeople(persons) {
  const p = Number(persons) || 0;
  if (p >= 1e8) return `${(p / 1e8).toFixed(2)}亿`;
  if (p >= 1e4) return `${(p / 1e4).toFixed(1).replace(/\.0$/, '')}万`;
  return `${Math.round(p)}人`;
}
/** 绝对金元：输入「金元」 */
export function fmtYuan(yuan) {
  const y = Number(yuan) || 0;
  if (y >= 1e12) return `${(y / 1e12).toFixed(2)}万亿`;
  if (y >= 1e8) return `${(y / 1e8).toFixed(2)}亿`;
  if (y >= 1e4) return `${(y / 1e4).toFixed(1)}万`;
  return `${Math.round(y)}`;
}
export function fmtSigned(n, digits = 1, suffix = '') {
  const v = Number(n) || 0;
  return `${v >= 0 ? '+' : ''}${v.toFixed(digits)}${suffix}`;
}
export function fmtPct(v, digits = 0) { return `${(v * 100).toFixed(digits)}%`; }
export function fmtDelta(n, digits = 1, suffix = '') {
  const v = Number(n) || 0;
  return `${v >= 0 ? '+' : ''}${v.toFixed(digits)}${suffix}`;
}
export function clamp01(v) { return clamp(v, 0, 1); }
export function safeDiv(a, b, fallback = 0) { return b ? a / b : fallback; }
export function roman(n) {
  const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}
export function titleCase(s) { return String(s || '').replace(/\b\w/g, c => c.toUpperCase()); }

/* ---------- DOM ---------- */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
export function attr(s) { return esc(s).replace(/\n/g, ' '); }
export function el(tag, attrs = {}, html = '') {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'dataset') Object.assign(node.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else if (v !== false && v !== null && v !== undefined) node.setAttribute(k, v);
  }
  if (html) node.innerHTML = html;
  return node;
}
export function svgIcon(name, size = 18, cls = '') {
  const paths = ICONS[name] || ICONS.dot;
  return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}
export const ICONS = {
  dot: '<circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/>',
  army: '<path d="M4 20h16M6 20V9l6-5 6 5v11M9 20v-5h6v5"/>',
  economy: '<path d="M4 19V5m0 14h16M7 15l3-3 3 2 4-6"/><circle cx="17" cy="7" r="1.6"/>',
  politics: '<path d="M4 21h16M6 21V10m4 11V10m4 11V10m4 11V10M3 10h18L12 3 3 10Z"/>',
  research: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>',
  focus: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  diplo: '<path d="M4 5h16v11H8l-4 4V5Z"/><path d="M8 9h8M8 12h5"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',
  stats: '<path d="M4 20V10m5 10V4m5 16v-7m5 7V7"/>',
  ledger: '<path d="M5 3h12l3 3v15H5V3Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21h-4v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3v-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6V3h4v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.1v4h-.1a1.7 1.7 0 0 0-1.6 1Z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.2 9a3 3 0 1 1 4.6 2.6c-.9.6-1.8 1.1-1.8 2.4"/><circle cx="12" cy="17.5" r=".8" fill="currentColor" stroke="none"/>',
  play: '<path d="m8 5 11 7-11 7V5Z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  speed: '<path d="m4 6 7 6-7 6V6Zm8 0 7 6-7 6V6Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  alert: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 9v5"/><circle cx="12" cy="18" r=".8" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
  flag: '<path d="M5 21V4m0 0c4-2 8 2 14 0v9c-6 2-10-2-14 0"/>',
  factory: '<path d="M3 21V9l6 3V9l6 3V9l6 3v9H3Z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
  ship: '<path d="M3 15h18l-2 5H5l-2-5Z"/><path d="M6 15V8h12v7M12 8V4M9 4h6"/>',
  plane: '<path d="M2 14h20M12 3v11M8 14l4-5 4 5M7 19h10"/>',
  factory2: '<path d="M4 20V10l5 2V8l5 2V6l6 4v10H4Z"/>',
  trade: '<path d="M4 8h13m-4-4 4 4-4 4M20 16H7m4-4-4 4 4 4"/>',
  law: '<path d="M12 3v18M5 7h14M7 7l-3 7h6L7 7Zm10 0-3 7h6l-3-7Z"/>',
  war: '<path d="m4 20 6-6M14 4l6 6M9 4 3 10l4 4 6-6M15 20l6-6-4-4-6 6"/>',
  peace: '<path d="M12 3v18M5 12h14"/><circle cx="12" cy="12" r="9"/>',
  save: '<path d="M5 3h12l2 2v16H5V3Z"/><path d="M8 3v6h8V3M8 15h8v6H8v-6Z"/>',
  load: '<path d="M4 4h16v6H4V4Zm0 10h16v6H4v-6Z"/><path d="M8 7h.01M8 17h.01"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  location: '<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  star: '<path d="m12 3 2.7 5.7 6.3.9-4.6 4.4 1.1 6.2-5.5-3-5.5 3 1.1-6.2L3 9.6l6.3-.9L12 3Z"/>',
  fire: '<path d="M12 22c4 0 7-2.8 7-6.5 0-3.9-3.4-6.2-4.6-10.5-1.9 2.2-2.4 4.2-2.1 6.1-1.5-1-2.3-2.5-2.5-4.3C7.7 9.1 5 11.7 5 15.5 5 19.2 8 22 12 22Z"/>',
  leaf: '<path d="M20 4C10 4 4 9 4 16c0 2 1 4 1 4s3-9 15-11c0 0-2 8-9 9"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M9 9h6M9 12h6M12 9v7"/>',
  wave: '<path d="M2 12c3 0 3-3 6-3s3 3 6 3 3-3 6-3 3 3 2 3M2 17c3 0 3-3 6-3s3 3 6 3 3-3 6-3 3 3 2 3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".9" fill="currentColor" stroke="none"/>',
  chevron: '<path d="m8 10 4 4 4-4"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
  swap: '<path d="M7 4 3 8l4 4M3 8h13a5 5 0 0 1 0 10h-3"/>',
  hourglass: '<path d="M7 3h10M7 21h10M7 3c0 5 5 5 5 9s-5 4-5 9M17 3c0 5-5 5-5 9s5 4 5 9"/>',
  radio: '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13"/>',
  medal: '<circle cx="12" cy="9" r="5"/><path d="m8 13-2 8 6-3 6 3-2-8"/>',
  question: '<path d="M9.2 9a3 3 0 1 1 4.6 2.6c-.9.6-1.8 1.1-1.8 2.4"/><circle cx="12" cy="17.5" r=".8" fill="currentColor" stroke="none"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
};

/* ---------- 事件总线 ---------- */
const listeners = new Map();
export function on(evt, fn) {
  if (!listeners.has(evt)) listeners.set(evt, new Set());
  listeners.get(evt).add(fn);
  return () => listeners.get(evt)?.delete(fn);
}
export function emit(evt, data) {
  for (const fn of listeners.get(evt) || []) {
    try { fn(data); } catch (e) { console.error(`[emit:${evt}]`, e); }
  }
}
export function off(evt, fn) { listeners.get(evt)?.delete(fn); }

/* ---------- 本地存储 ---------- */
export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { console.warn('localStorage set failed', e); return false; }
  },
  remove(key) { try { localStorage.removeItem(key); } catch (e) { /* noop */ } },
  keys(prefix = '') { try { return Object.keys(localStorage).filter(k => k.startsWith(prefix)); } catch (e) { return []; } }
};

/* ---------- 文本工具 ---------- */
export function pickText(rng, arr) { return rng.pick(arr); }
export function joinCN(arr, sep = '、') { return arr.filter(Boolean).join(sep); }
export function toRoman(n) { return roman(n); }
export function numWithSign(n, digits = 0) {
  const v = Number(n) || 0;
  return `${v > 0 ? '+' : ''}${v.toFixed(digits)}`;
}

/* ---------- 经济/政治常用 ---------- */
export function taxRevenue(gdp, rate, corruption = 0) {
  return gdp * rate * (1 - clamp(corruption, 0, 1) * 0.55);
}
export function priceFactor(supply, demand, base = 1) {
  if (supply <= 1e-6) return Math.min(4, base * 4);
  return clamp(base * Math.pow(demand / supply, 0.25), base * 0.25, base * 4);
}
export function lerpTo(cur, target, speed) { return cur + (target - cur) * speed; }
export function weightedAverage(pairs) {
  const total = sum(pairs, p => p[1]);
  return total ? sum(pairs, p => p[0] * p[1]) / total : 0;
}
export function ensureArray(v) { return Array.isArray(v) ? v : (v == null ? [] : [v]); }
export function capitalize(s) { return s ? s[0].toUpperCase() + s.slice(1) : s; }

