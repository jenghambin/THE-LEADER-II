/* =========================================================
   大统领2：春秋纪元 — UI 层
   主菜单 / 国家选择 / HUD / 地图交互 / 所有面板
   ========================================================= */
import {
  clamp, round, sum, fmt, fmtMoney, fmtPop, fmtPeople, fmtYuan, fmtSigned, fmtPct,
  dateFromDay, formatDate, formatDateShort, monthKey,
  esc, attr, svgIcon, storage
} from './core.js';
import {
  COUNTRIES, COUNTRY_LIST, getCharactersOf, ADVISORS
} from './data-countries.js';
import {
  GOODS, GOOD_IDS, BUILDINGS, BUILDING_IDS, LAWS, LAW_IDS,
  TECHNOLOGIES, TECH_IDS, GROUPS, GROUP_IDS, IDEOLOGIES,
  DIFFICULTIES, BLOCS, REGIONS
} from './data-core.js';
import {
  FOCUS_GENERIC, DECISIONS, EVENTS, ACHIEVEMENTS, TUTORIAL_STEPS
} from './content.js';
import { TERRAIN, RESOURCE_RULES } from './data-map.js';
import { Game, DIVISION_TEMPLATES } from './sim.js';

const SPEEDS = [900, 550, 300, 160, 80];
const SETTINGS_KEY = 'dutongling2_settings_v3';

const ICON_ALIAS = {
  book: 'ledger', landmark: 'politics', sword: 'war', flask: 'research',
  target: 'focus', handshake: 'diplo', truck: 'trade', gem: 'coin',
  mountain: 'map', coins: 'economy', 'chevron-right': 'chevron',
  'arrow-right': 'arrow', 'chevron-left': 'back'
};
const TEMPLATE_ICON = {
  infantry: 'army', motorized: 'speed', armor: 'war',
  marine: 'ship', mountain: 'map', garrison: 'flag'
};
const LAW_SHORT = {
  constitution: '政体', elections: '选举', citizenship: '公民权',
  religion: '宗教', bureaucracy: '官僚', army: '军队',
  education: '教育', healthcare: '医疗', welfare: '福利',
  economy: '经济', trade: '贸易', land: '土地',
  speech: '言论', foreign: '外交'
};
const GOOD_ICON = {
  grain: 'leaf', livestock: 'leaf', wood: 'tree', coal: 'fire',
  iron: 'gem', oil: 'drop', cotton: 'leaf', steel: 'factory',
  cloth: 'shirt', clothes: 'shirt', furniture: 'home',
  machinery: 'cog', arms: 'war', electricity: 'bolt'
};

const icon = (name, size = 16) => svgIcon(ICON_ALIAS[name] || name || 'dot', size);
const flag = (c, lg = false) =>
  `<span class="flag${lg ? ' lg' : ''}" style="--c1:${c.color};--c2:${c.accent}"></span>`;
const tag = (text, cls = '') => `<span class="tag ${cls}">${esc(text)}</span>`;
const stars = n => '★'.repeat(clamp(Math.round(n), 1, 5)) + '☆'.repeat(5 - clamp(Math.round(n), 1, 5));
const pct = v => `${Math.round(Number(v) || 0)}%`;
const pctColor = v => (Number(v) >= 65 ? 'var(--green)' : Number(v) >= 35 ? 'var(--gold)' : 'var(--red-bright)');
const DIFF_LABEL = ['', '学徒', '学徒', '政治家', '大统领', '传奇'];

const money = v => fmtMoney(v);
const signedMoney = v => `${v >= 0 ? '+' : ''}${fmtMoney(v)}`;

function barRow(k, v, color = 'var(--gold)') {
  const val = clamp(Number(v) || 0, 0, 100);
  return `<div class="bar-row"><span class="k">${esc(k)}</span><span class="bar"><i style="width:${val}%;background:${color}"></i></span><span class="v">${Math.round(val)}</span></div>`;
}
function statBox(k, v) {
  return `<div class="pstat"><div class="k">${esc(k)}</div><div class="v">${v}</div></div>`;
}
function section(title, en = '') {
  return `<div class="section-title">${esc(title)}${en ? `<span class="en">${esc(en)}</span>` : ''}</div>`;
}
function goodName(id) { return RESOURCE_RULES[id]?.name || GOODS[id]?.name || id || '—'; }
function ideologyName(id) { return IDEOLOGIES[id]?.name || id || '—'; }

export class UI {
  constructor({ world, renderer }) {
    this.world = world;
    this.renderer = renderer;
    this.game = null;
    this.screen = 'menu';
    this.selectedCountryId = 'he';
    this.difficultyId = 'politician';
    this.csRegion = '全部';
    this.selectedTile = null;
    this.selectedDivision = null;
    this.mapMode = 'political';
    this.rpTab = 'alerts';
    this.modalOpen = false;
    this.modalType = null;
    this.modalTab = null;
    this.eventIndex = 0;
    this.tutorialIndex = -1;
    this._lastTs = 0;
    this._acc = 0;
    this._hudTick = 0;
    this._mouse = { x: 0, y: 0 };
    this.settings = Object.assign({
      tooltips: true, reducedMotion: false, scale: 1
    }, storage.get(SETTINGS_KEY, {}));
  }

  /* =========================================================
     初始化
     ========================================================= */
  init() {
    this._hydrateIcons(document);
    this._bindGlobal();
    this._renderFilters();
    this._renderCountryList();
    this._selectCountry(this.selectedCountryId, false);
    this._renderDifficulty();
    this._renderMainMenuState();
    this._showScreen('menu');
    this.renderer.setMode('political');
    this.renderer.setPlayer(null);
    this.renderer.setUnits([]);
    this.renderer.focusCountry('chen');
    setTimeout(() => {
      const loading = document.getElementById('loading');
      if (loading) { loading.classList.add('fade'); setTimeout(() => loading.classList.add('hidden'), 500); }
    }, 380);
    requestAnimationFrame(ts => this._loop(ts));
  }

  _hydrateIcons(root) {
    if (!root) return;
    root.querySelectorAll('[data-icon]').forEach(el => {
      const name = ICON_ALIAS[el.dataset.icon] || el.dataset.icon;
      el.innerHTML = svgIcon(name, Number(el.dataset.size) || 17);
    });
  }

  _bindGlobal() {
    document.addEventListener('mousemove', e => { this._mouse.x = e.clientX; this._mouse.y = e.clientY; });
    document.addEventListener('click', e => this._onClick(e));
    document.addEventListener('keydown', e => this._onKey(e));

    const $ = id => document.getElementById(id);
    $('btn-new-game')?.addEventListener('click', () => this.newGameScreen());
    $('btn-continue')?.addEventListener('click', () => this.continueGame());
    $('top-country-chip')?.addEventListener('click', () => this.openCountryIntro(this.game?.playerId || this.selectedCountryId || 'he'));
    $('btn-encyclopedia')?.addEventListener('click', () => this.openEncyclopedia());
    $('btn-settings')?.addEventListener('click', () => this.openSettings());
    $('btn-credits')?.addEventListener('click', () => this.openCredits());
    $('btn-cs-back')?.addEventListener('click', () => this.showMainMenu());
    $('btn-start-game')?.addEventListener('click', () => this.startGame(this.selectedCountryId, this.difficultyId));
    $('btn-pause')?.addEventListener('click', () => this.togglePause());
    $('btn-tutorial')?.addEventListener('click', () => this.startTutorial());
    $('btn-game-menu')?.addEventListener('click', () => this.openGameMenu());
    $('btn-zoom-in')?.addEventListener('click', () => this.renderer.zoom(1.18));
    $('btn-zoom-out')?.addEventListener('click', () => this.renderer.zoom(0.85));
    $('btn-zoom-reset')?.addEventListener('click', () => this.renderer.resetCamera());
    $('btn-rp-collapse')?.addEventListener('click', () => {
      document.getElementById('right-panel')?.classList.toggle('collapsed');
    });
    $('speed-controls')?.addEventListener('click', e => {
      const b = e.target.closest('[data-speed]');
      if (b) this.setSpeed(Number(b.dataset.speed));
    });
    $('map-modes')?.addEventListener('click', e => {
      const b = e.target.closest('[data-mode]');
      if (b) this.setMapMode(b.dataset.mode);
    });
    $('rp-tabs')?.addEventListener('click', e => {
      const b = e.target.closest('[data-rp]');
      if (b) { this.rpTab = b.dataset.rp; this._renderAll(); }
    });
    $('main-actions')?.addEventListener('click', e => {
      const b = e.target.closest('[data-open]');
      if (b) this.openModal(b.dataset.open);
    });
  }

  _onClick(e) {
    const close = e.target.closest('[data-close]');
    if (close) { this.closeModal(); return; }
    const closeProvince = e.target.closest('[data-close-province]');
    if (closeProvince) { this._closeProvince(); return; }
    const open = e.target.closest('[data-open]');
    if (open) { this.openModal(open.dataset.open); return; }
    const battle = e.target.closest('[data-battle]');
    if (battle) { this.battleId = battle.dataset.battle; this.openModal('battle'); return; }
    const intro = e.target.closest('[data-country-intro]');
    if (intro) { this.openCountryIntro(intro.dataset.countryIntro); return; }
    const country = e.target.closest('[data-country]');
    if (country) { this._selectCountry(country.dataset.country); return; }
    const mtab = e.target.closest('[data-mtab]');
    if (mtab) { this.modalTab = mtab.dataset.mtab; this._refreshModal(); return; }
    const law = e.target.closest('[data-law-key]');
    if (law) { this._enactLaw(law.dataset.lawKey, law.dataset.lawOpt); return; }
    const tech = e.target.closest('[data-tech]');
    if (tech) { this._startResearch(tech.dataset.tech); return; }
    const focus = e.target.closest('[data-focus]');
    if (focus) { this._startFocus(focus.dataset.focus); return; }
    const dec = e.target.closest('[data-decision]');
    if (dec) { this._takeDecision(dec.dataset.decision); return; }
    const build = e.target.closest('[data-build-type]');
    if (build) { this._build(build.dataset.buildType); return; }
    const div = e.target.closest('[data-division]');
    if (div) { this._selectDivision(div.dataset.division); return; }
    const move = e.target.closest('[data-move-to]');
    if (move) { this._moveDivision(Number(move.dataset.moveTo)); return; }
    const war = e.target.closest('[data-war]');
    if (war) { this._declareWar(war.dataset.war); return; }
    const peace = e.target.closest('[data-peace]');
    if (peace) { this._proposePeace(peace.dataset.peace); return; }
    const navalPatrol = e.target.closest('[data-naval-patrol]');
    if (navalPatrol) { this._navalPatrol(navalPatrol.dataset.navalPatrol); return; }
    const navalStop = e.target.closest('[data-naval-stop]');
    if (navalStop) { this._navalStop(navalStop.dataset.navalStop); return; }
    const invasion = e.target.closest('[data-invasion]');
    if (invasion) { this._planInvasion(invasion.dataset.invasion); return; }
    if (e.target.closest('[data-invasion-cancel]')) { this._cancelInvasion(); return; }
    const airMission = e.target.closest('[data-air-mission]');
    if (airMission) { this._airMission(airMission.dataset.airMission); return; }
    if (e.target.closest('[data-nuke-start]')) { this._nukeStart(); return; }
    if (e.target.closest('[data-nuke-launch]')) { this._nukeLaunch(); return; }
    if (e.target.closest('[data-trade-create]')) { this._createTrade(); return; }
    const tradeCancel = e.target.closest('[data-trade-cancel]');
    if (tradeCancel) { this._cancelTrade(tradeCancel.dataset.tradeCancel); return; }
    const petition = e.target.closest('[data-petition]');
    if (petition) { this._resolvePetition(petition.dataset.petition); return; }
    const improve = e.target.closest('[data-improve]');
    if (improve) { this._improveRelations(improve.dataset.improve); return; }
    const ev = e.target.closest('[data-event-opt]');
    if (ev) { this._resolveEvent(Number(ev.dataset.eventOpt)); return; }
    const tut = e.target.closest('[data-tut]');
    if (tut) { this._tutorialStep(tut.dataset.tut); return; }
    const slot = e.target.closest('[data-slot]');
    if (slot) { this._loadSlot(Number(slot.dataset.slot)); return; }
    const del = e.target.closest('[data-del-slot]');
    if (del) { this._deleteSlot(Number(del.dataset.delSlot)); return; }
  }

  _onKey(e) {
    if (e.key === 'Escape') {
      if (this.modalOpen) this.closeModal();
      else if (this.selectedTile) this._closeProvince();
      else if (this.screen === 'country') this.showMainMenu();
    }
    if (this.screen !== 'game' || !this.game) return;
    if (e.code === 'Space') { e.preventDefault(); this.togglePause(); }
    if (e.key === '+' || e.key === '=') this.renderer.zoom(1.15);
    if (e.key === '-') this.renderer.zoom(0.87);
    if (['1', '2', '3', '4', '5'].includes(e.key)) this.setSpeed(Number(e.key));
  }

  /* =========================================================
     屏幕 / 主菜单 / 国家选择
     ========================================================= */
  _showScreen(name) {
    this.screen = name;
    const map = { menu: 'main-menu', country: 'country-select', game: 'game' };
    for (const id of ['main-menu', 'country-select', 'game']) {
      document.getElementById(id)?.classList.toggle('hidden', id !== map[name]);
    }
    this.renderer.setDisabled(name === 'menu');
  }

  _renderMainMenuState() {
    const btn = document.getElementById('btn-continue');
    if (!btn) return;
    const has = !!this.game;
    btn.disabled = false;
    btn.style.opacity = '';
    btn.innerHTML = `<span class="ico">${icon('save')}</span>浏 览 存 档`;
  }

  showMainMenu() {
    this.closeModal();
    this._renderMainMenuState();
    this._showScreen('menu');
    if (this.game) {
      this.game.paused = true;
      this.renderer.setPlayer(this.game.playerId);
      this.renderer.setUnits(this._mapUnits());
    } else {
      this.renderer.setPlayer(null);
      this.renderer.setUnits([]);
      this.renderer.focusCountry('chen');
    }
  }

  newGameScreen() {
    this.closeModal();
    this._showScreen('country');
    this.renderer.setPlayer(this.selectedCountryId);
    this.renderer.setMode('political');
    this.renderer.focusCountry(this.selectedCountryId);
    this._renderCountryList();
    this._renderDetail();
  }

  continueGame() {
    if (this.game) { this._showScreen('game'); this._afterStart(); return; }
    this.openModal('save-slots');
  }

  startGame(countryId, difficulty) {
    try {
      this.game = new Game({ countryId, difficulty, seed: 20350101, world: this.world });
    } catch (err) {
      console.error(err);
      this.toast('开局失败：' + err.message);
      return;
    }
    this.selectedCountryId = countryId;
    this.difficultyId = difficulty;
    this._showScreen('game');
    this._afterStart();
    if (!this.settings.tutorialDone) this.startTutorial();
  }

  _afterStart() {
    const g = this.game;
    this._gameOverShown = false;
    this.selectedTile = null;
    this.selectedDivision = null;
    // 单世界契约：UI、renderer、Game 必须操作同一个 world 对象。
    this.world = g.world;
    if (this.renderer.world !== g.world) this.renderer.setWorld(g.world);
    else this.renderer.refreshAllProvinces();
    this.renderer.setPlayer(g.playerId);
    this.renderer.setMode(this.mapMode);
    this.renderer.focusCountry(g.playerId, null, false);
    this.renderer.setUnits(this._mapUnits());
    this.renderer.setBattles?.(g.battles || []);
    this._stateVersion = g.stateVersion;
    g.paused = true;
    g.speed = 0;
    this._renderAll();
    this._renderRightPanel();
    this._renderLeftPanel();
    this._lastTs = performance.now();
    this._acc = 0;
  }

  _renderFilters() {
    const el = document.getElementById('cs-filters');
    if (!el) return;
    const items = ['全部', ...REGIONS];
    el.innerHTML = items.map(r =>
      `<button class="tag ${r === this.csRegion ? 'gold' : ''}" data-cs-region="${esc(r)}">${esc(r)}</button>`
    ).join('');
    el.querySelectorAll('[data-cs-region]').forEach(b => b.addEventListener('click', () => {
      this.csRegion = b.dataset.csRegion;
      this._renderFilters();
      this._renderCountryList();
    }));
  }

  _renderDifficulty() {
    const el = document.getElementById('cs-difficulty');
    if (!el) return;
    el.innerHTML = Object.values(DIFFICULTIES).map(d =>
      `<button data-diff="${d.id}" class="${d.id === this.difficultyId ? 'active' : ''}" title="${esc(d.desc)}">${esc(d.name)}</button>`
    ).join('');
    el.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => {
      this.difficultyId = b.dataset.diff;
      this._renderDifficulty();
    }));
  }

  _renderCountryList() {
    const el = document.getElementById('cs-country-list');
    if (!el) return;
    const list = COUNTRY_LIST.filter(c => this.csRegion === '全部' || c.region === this.csRegion)
      .sort((a, b) => (a.id === 'he' ? -1 : b.id === 'he' ? 1 : 0));
    el.innerHTML = list.map(c => `
      <div class="country-row ${c.id === this.selectedCountryId ? 'selected' : ''}" data-country="${c.id}">
        ${flag(c)}
        <div style="min-width:0">
          <div class="name">${esc(c.name)}</div>
          <div class="meta">${esc(c.region)} · ${esc(ideologyName(c.ideology))} · ${fmtPop(c.population)}</div>
        </div>
        <div class="diff" title="${esc(DIFF_LABEL[c.difficulty] || '')}">${stars(c.difficulty)}</div>
      </div>
    `).join('');
  }

  _selectCountry(id, focus = true) {
    if (!COUNTRIES[id]) return;
    this.selectedCountryId = id;
    this._renderCountryList();
    this._renderDetail();
    this.renderer.setPlayer(id);
    if (focus) this.renderer.focusCountry(id);
  }

  _renderDetail() {
    const el = document.getElementById('cs-detail');
    const c = COUNTRIES[this.selectedCountryId];
    if (!el || !c) return;
    const chars = getCharactersOf(c.id);
    const leader = c.leader;
    const spirits = (c.spirits || []).slice(0, 3);
    const diff = DIFF_LABEL[c.difficulty] || '政治家';
    el.innerHTML = `
      <div class="flag-row">
        ${flag(c, true)}
        <div>
          <h2>${esc(c.name)}</h2>
          <div class="formal">${esc(c.formal)} · ${esc(c.capital)}</div>
        </div>
      </div>
      <div class="tags">
        ${tag(c.region, 'gold')} ${tag(ideologyName(c.ideology))} ${tag(BLOCS[c.bloc]?.name || c.bloc)}
        ${(c.tags || []).slice(0, 3).map(t => tag(t)).join('')}
      </div>
      <div class="blurb">${esc(c.blurb)}</div>
      <div class="stat-grid">
        <div class="stat"><div class="k">人口</div><div class="v">${fmtPop(c.population)}</div></div>
        <div class="stat"><div class="k">GDP</div><div class="v">${fmtMoney(c.gdp)}</div></div>
        <div class="stat"><div class="k">工业</div><div class="v">${Math.round(c.industry)}</div></div>
        <div class="stat"><div class="k">常备军</div><div class="v">${fmt(c.army * 0.8 + 2)} 军</div></div>
        <div class="stat"><div class="k">海军</div><div class="v">${Math.round(c.navy)}</div></div>
        <div class="stat"><div class="k">空军</div><div class="v">${Math.round(c.air)}</div></div>
      </div>
      <div class="history">${esc((c.history || '').split('\n')[0] || '')}</div>
      <div style="margin-top:12px">${section('国家元首')}
        <div style="display:flex;gap:9px;align-items:center">
          <span class="portrait">${esc((leader?.name || '？').slice(0, 1))}</span>
          <div><div style="color:var(--gold-bright)">${esc(leader?.name || '')}</div>
          <div style="font-size:10px;color:var(--muted)">${esc(leader?.title || '')} · ${esc(leader?.party || '')}</div></div>
        </div>
      </div>
      <div style="margin-top:12px">${section('国家精神')}
        ${spirits.map(s => `<div class="mini-card"><b>${esc(s.name)}</b><span>${esc(s.desc || '')}</span></div>`).join('')}
      </div>
      <div style="margin-top:12px">${section('专属国策')}
        ${(c.uniqueFocus || []).map(f => `<div class="mini-card"><b>${esc(f.name)}</b><span>${esc(f.desc || '')}</span></div>`).join('')}
      </div>
      <div style="margin-top:12px">${section('内阁与将领')}
        <div style="font-size:10px;color:var(--muted);line-height:1.8">
          ${chars.slice(0, 5).map(x => `${esc(x.role)}：${esc(x.name)}`).join('<br>')}
        </div>
      </div>
      <div style="margin-top:12px;font-size:10px;color:var(--muted)">
        难度：${esc(diff)} · 选择国家后可在下方调整全局难度。
      </div>
    `;
    this._hydrateIcons(el);
  }

  /* =========================================================
     时间循环 / HUD
     ========================================================= */
  _loop(ts) {
    if (!this._lastTs) this._lastTs = ts;
    const dt = Math.min(240, ts - this._lastTs);
    this._lastTs = ts;
    const g = this.game;
    if (g && this.screen === 'game' && !g.paused && !g.gameOver && !this.modalOpen && g.speed > 0) {
      this._acc += dt;
      const scale = clamp(g.devTimeScale || 1, 1, 10);
      const interval = SPEEDS[clamp(g.speed - 1, 0, 4)] / scale;
      let steps = 0;
      while (this._acc >= interval && steps < 6 * scale) {
        this._acc -= interval;
        g.tick();
        steps++;
        this._afterTick();
        if (g.paused || g.gameOver || this.modalOpen) break;
      }
    }
    if (g && this.screen === 'game') {
      this._hudTick++;
      if (this._hudTick % 8 === 0) this._updateTopbar();
      if (this._hudTick % 20 === 0) {
        this.renderer.setUnits(this._mapUnits());
        this._renderRightPanel();
      }
    }
    requestAnimationFrame(t => this._loop(t));
  }

  _afterTick() {
    const g = this.game;
    if (!g) return;
    if (g.pendingEvents.length && !this.modalOpen) {
      g.paused = true;
      this.showEvent(0);
      return;
    }
    if (g.gameOver && !this.modalOpen) { this.showGameOver(); return; }
    this.renderer.refreshAllProvinces?.();
    this.renderer.setBattles?.(g.battles || []);
    if (g.stateVersion !== this._stateVersion) {
      this._stateVersion = g.stateVersion;
      this.renderer.refreshBorders?.();
      this.renderer.refreshCountryLabels?.();
      this.renderer.refreshCapitals?.();
      this.renderer.setUnits(this._mapUnits());
    }
    this._updateTopbar();
    this._renderLeftPanel();
    if (this.selectedDivision) {
      const d = g.findDivision(this.selectedDivision);
      const n = g.findNationOfDivision(this.selectedDivision);
      if (!d || !n || n.id !== g.playerId) this.selectedDivision = null;
    }
  }

  _afterAction({ map = true, labels = true, units = true } = {}) {
    if (!this.game) return;
    this._renderAll();
    if (map) this.renderer.refreshAllProvinces?.();
    if (labels) {
      this.renderer.refreshBorders?.();
      this.renderer.refreshCountryLabels?.();
      this.renderer.refreshCapitals?.();
    }
    if (units) this.renderer.setUnits(this._mapUnits());
    this.renderer.setBattles?.(this.game.battles || []);
    this._updateTopbar();
  }

  _commitUI() {
    this._afterAction();
    if (this.game?.pendingEvents?.length && this.modalType !== 'event') {
      this.game.paused = true;
      this.showEvent(0);
      return;
    }
    this._refreshModal();
  }

  setSpeed(speed) {
    if (!this.game) return;
    speed = clamp(speed, 0, 5);
    this.game.speed = speed;
    this.game.paused = speed === 0;
    if (speed > 0) this._acc = 0;
    this._updateTopbar();
  }

  togglePause() {
    if (!this.game) return;
    if (this.game.paused) this.setSpeed(this.game.speed || 1);
    else this.setSpeed(0);
  }

  _mapUnits() {
    if (!this.game) return [];
    const g = this.game;
    const border = new Set();
    for (const t of g.world.tiles) {
      if (t.land && t.controller === g.playerId) for (const nb of (t.neighbors || [])) border.add(nb);
    }
    const enemies = new Set(g.player.atWar || []);
    return g.allDivisions()
      .filter(d => d && Number.isInteger(d.province) && d.country === g.playerId)
      .map(d => ({
        tile: d.province,
        country: d.country,
        icon: TEMPLATE_ICON[d.template] || 'army',
        name: d.name,
        selected: d.id === this.selectedDivision
      }));
  }

  _updateTopbar() {
    const g = this.game;
    if (!g) return;
    const n = g.player;
    const c = g.playerCountry;
    const flagEl = document.getElementById('top-flag');
    if (flagEl) { flagEl.style.setProperty('--c1', c.color); flagEl.style.setProperty('--c2', c.accent); }
    const nameEl = document.getElementById('top-country'); if (nameEl) { nameEl.textContent = n.name; nameEl.title = n.formal || n.name; }
    const ideoEl = document.getElementById('top-ideology');
    if (ideoEl) ideoEl.textContent = `${IDEOLOGIES[n.ideology]?.name || n.ideology} · ${n.leaderTitle || n.government || ''}`;
    const dateEl = document.getElementById('top-date'); if (dateEl) dateEl.textContent = formatDateShort(g.day);
    const pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) pauseBtn.innerHTML = icon(g.paused ? 'play' : 'pause');
    document.querySelectorAll('#speed-controls [data-speed]').forEach(b => {
      b.classList.toggle('active', Number(b.dataset.speed) === (g.speed || 0));
    });
    document.querySelectorAll('#speed-pips i').forEach((el, i) => {
      el.classList.toggle('on', i < (g.speed || 0));
    });
    const b = n.economy?.budget || {};
    const res = [
      ['coin', '国库', money(n.treasury), n.treasury < 0],
      ['trade', '月收支', signedMoney(b.balance || 0), (b.balance || 0) < 0],
      ['economy', 'GDP', fmtMoney(n.gdp)],
      ['people', '人口', fmtPop(n.population)],
      ['stability', '稳定', Math.round(n.stability) + '%'],
      ['army', '军', String(n.divisions.length)]
    ];
    const resEl = document.getElementById('top-resources');
    if (resEl) resEl.innerHTML = res.map(([ic, lbl, val, neg]) =>
      `<span class="res ${neg ? 'negative' : ''}" title="${esc(lbl)}">${icon(ic, 14)}<span>${val}</span><span class="lbl">${esc(lbl)}</span></span>`
    ).join('');
  }

  _renderAll() {
    this._updateTopbar();
    this._renderLeftPanel();
    this._renderRightPanel();
    document.querySelectorAll('#map-modes [data-mode]').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === this.mapMode);
    });
    document.querySelectorAll('#rp-tabs [data-rp]').forEach(b => {
      b.classList.toggle('active', b.dataset.rp === this.rpTab);
    });
  }

  _renderRightPanel() {
    const g = this.game;
    const el = document.getElementById('rp-body');
    if (!g || !el) return;
    const n = g.player;
    if (this.rpTab === 'alerts') {
      const alerts = [];
      const b = n.economy?.budget || {};
      if ((b.balance || 0) < 0) alerts.push(['alert', '财政赤字', `每月 ${signedMoney(b.balance)}，债务 ${pct(n.debt * 100)}`, 'economy']);
      for (const s of n.economy?.shortages || []) alerts.push(['alert', `${goodName(s)}短缺`, '价格与激进情绪正在上升', 'economy']);
      if ((n.famine?.level || 0) > 0) alerts.push(['fire', `${['', '轻度', '严重', '全面'][n.famine.level]}饥荒`, `粮食自给率 ${Math.round((n.foodRatio || 0) * 100)}%，人口正在流失`, 'economy']);
      if (n.stability < 42) alerts.push(['fire', '社会稳定度偏低', `稳定 ${Math.round(n.stability)}，注意集团诉求`, 'politics']);
      if (n.corruption > 48) alerts.push(['alert', '腐败严重', `腐败 ${Math.round(n.corruption)}，行政效率受损`, 'politics']);
      if (n.research.active.length < n.research.slots) alerts.push(['research', '科研槽位空闲', `${n.research.active.length}/${n.research.slots} 使用中`, 'research']);
      if (!n.focus.active) alerts.push(['focus', '国策未推进', '选择一个国家议程', 'focus']);
      if (n.atWar.length) alerts.push(['war', `战争状态：${n.atWar.length} 国`, '打开军事面板查看战线', 'military']);
      if (g.pendingEvents.length) alerts.push(['radio', '待处理事件', `${g.pendingEvents.length} 份急电`, 'event']);
      if (!alerts.length) alerts.push(['check', '一切平稳', '没有需要立即处理的危机', null]);
      el.innerHTML = alerts.map(([ic, t, s, open]) => `
        <div class="outline-item" ${open ? `data-open="${open}" style="cursor:pointer"` : ''}>
          <span class="ico">${icon(ic, 14)}</span>
          <span class="txt"><span class="t">${esc(t)}</span><span class="s">${esc(s)}</span></span>
          <span class="v">${open ? '›' : ''}</span>
        </div>
      `).join('') + `<div style="margin-top:10px;display:flex;gap:5px;flex-wrap:wrap">
        <button class="btn" data-open="decisions">决策</button>
        <button class="btn" data-open="achievements">成就</button>
        <button class="btn" data-open="ledger">账簿</button>
      </div>`;
    } else if (this.rpTab === 'armies') {
      const divs = n.divisions.slice(0, 30);
      el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
        <span style="font-size:10px;color:var(--muted)">共 ${n.divisions.length} 个军 · 人力 ${fmt(n.military.manpower)}</span>
        <button class="btn" data-open="military" style="padding:2px 7px">管理</button></div>` +
        (divs.length ? divs.map(d => {
          const t = g.tile(d.province);
          return `<div class="outline-item" data-division="${esc(d.id)}" style="cursor:pointer">
            <span class="ico">${icon(TEMPLATE_ICON[d.template] || 'army', 14)}</span>
            <span class="txt"><span class="t">${esc(d.name)} · ${esc(DIVISION_TEMPLATES[d.template]?.name || d.template)}</span>
            <span class="s">${esc(t?.name || '行军中')} · 组织 ${Math.round(d.org)} · 补给 ${Math.round(d.supply)}</span></span>
            <span class="v">${Math.round(d.hp)}%</span></div>`;
        }).join('') : `<div style="color:var(--muted);font-size:11px">尚无部队。</div>`);
    } else if (this.rpTab === 'build') {
      const q = n.construction || [];
      el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
        <span style="font-size:10px;color:var(--muted)">建造队列 ${q.length}/5</span>
        <button class="btn" data-open="economy" style="padding:2px 7px">经济</button></div>` +
        (q.length ? q.map(x => {
          const t = g.tile(x.tile);
          return `<div class="outline-item">
            <span class="ico">${icon('factory', 14)}</span>
            <span class="txt"><span class="t">${esc(BUILDINGS[x.type]?.name || x.type)}</span>
            <span class="s">${esc(t?.name || '')} · ${Math.round((x.progress / Math.max(1, x.cost)) * 100)}%</span></span>
            <span class="v">${Math.round(x.progress)}</span></div>`;
        }).join('') : `<div style="color:var(--muted);font-size:11px">选择己方省份，在左栏建造。</div>`);
    } else if (this.rpTab === 'research') {
      const active = n.research.active;
      el.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">
        <span style="font-size:10px;color:var(--muted)">科研槽 ${active.length}/${n.research.slots}</span>
        <button class="btn" data-open="research" style="padding:2px 7px">科技</button></div>` +
        active.map(a => {
          const t = TECHNOLOGIES[a.id];
          return `<div class="outline-item">
            <span class="ico">${icon('research', 14)}</span>
            <span class="txt"><span class="t">${esc(t?.name || a.id)}</span>
            <span class="s">${Math.round((a.progress / Math.max(1, t?.cost || 1)) * 100)}% · ${esc(t?.branch || '')}</span></span>
            <span class="v">${Math.round(a.progress)}</span></div>`;
        }).join('') + `<div style="font-size:10px;color:var(--muted);margin-top:8px">已完成 ${n.research.completed.length} 项 · 可用 ${g.availableTechs(n).length} 项</div>`;
    }
    this._hydrateIcons(el);
  }

  /* =========================================================
     左侧：省份 / 国家
     ========================================================= */
  _renderLeftPanel() {
    const g = this.game;
    const el = document.getElementById('province-panel');
    if (!g || !el) return;
    if (!this.selectedTile) { this._renderCountryPanel(el); return; }
    const t = this.selectedTile;
    const n = g.player;
    const owner = g.nations[t.owner];
    const ctrl = g.nations[t.controller];
    const isMine = t.controller === n.id;
    const divs = g.allDivisions().filter(d => d.province === t.i);
    const myDivs = divs.filter(d => d.country === n.id);
    const blds = Object.entries(t.buildings || {}).filter(([, v]) => v > 0);
    const moveTargets = this.selectedDivision
      ? (g.tile(this.selectedDivision) || {}).neighbors || [] : [];

    el.innerHTML = `
      <div class="province-head">
        <div><div class="province-name">${esc(t.name)}</div>
        <div class="province-sub">${esc(TERRAIN[t.terrain]?.name || t.terrain)} · ${t.coastal ? '沿海' : '内陆'} · ${owner ? esc(owner.name) : '无主'}</div></div>
        <button class="icon-btn" data-close-province="1" title="关闭">${icon('close', 14)}</button>
      </div>
      <div class="tags" style="margin-top:7px">
        ${tag(ctrl ? `控制：${ctrl.name}` : '未控制', isMine ? 'green' : 'red')}
        ${t.capital ? tag('首都', 'gold') : ''}
        ${t.isPort ? tag('港口', 'gold') : ''}
        ${t.victoryPoints ? tag(`战略点 ${t.victoryPoints}`, 'gold') : ''}
      </div>
      <div class="province-stats">
        ${statBox('人口', fmtPeople(t.population))}
        ${statBox('经济', fmtYuan(t.gdp))}
        ${statBox('基建', Math.round(t.infrastructure))}
        ${statBox('补给', Math.round(t.supply))}
        ${statBox('资源', t.resource ? goodName(t.resource) : '—')}
        ${statBox('驻军', String(divs.length) + ' 军')}
      </div>
      ${barRow('稳定', 100 - (t.unrest || 0), 'var(--green)')}
      <div style="margin-top:9px">${section('建筑')}
        ${blds.length ? blds.map(([k, v]) => `<span class="tag" title="${esc(BUILDINGS[k]?.desc || '')}">${esc(BUILDINGS[k]?.name || k)} ×${v}</span>`).join(' ') : '<span style="font-size:10px;color:var(--muted)">暂无建筑</span>'}
      </div>
      ${isMine ? this._provinceBuildHTML(t) : `<div style="font-size:10px;color:var(--muted);margin-top:8px">只有控制该省时才能建设。</div>`}
      <div style="margin-top:10px">${section('驻军')}
        ${divs.length ? divs.slice(0, 8).map(d => `<div class="outline-item" data-division="${esc(d.id)}" style="cursor:pointer">
          <span class="ico">${icon(TEMPLATE_ICON[d.template] || 'army', 13)}</span>
          <span class="txt"><span class="t">${esc(d.name)}</span><span class="s">${esc(g.nations[d.country]?.name || '')} · ${Math.round(d.org)} 组织</span></span>
          <span class="v">${Math.round(d.hp)}%</span></div>`).join('') : '<div style="font-size:10px;color:var(--muted)">无驻军</div>'}
      </div>
      ${this.selectedDivision ? `<div style="margin-top:10px">
        <div class="tag gold">已选中：${esc(g.findDivision(this.selectedDivision)?.name || '')}</div>
        ${moveTargets.includes(t.i) && g.findNationOfDivision(this.selectedDivision)?.id === n.id
          ? `<button class="btn primary" data-move-to="${t.i}" style="width:100%;margin-top:6px">${t.controller === n.id ? '移动至此' : '进攻此省'}</button>`
          : `<div style="font-size:10px;color:var(--muted);margin-top:5px">${t.controller === n.id ? '目标不在相邻省份' : '该省不与选中部队相邻'}</div>`}
        ${myDivs.length ? `<div style="font-size:10px;color:var(--muted);margin-top:5px">此省有 ${myDivs.length} 个己方军</div>` : ''}
      </div>` : ''}
    `;
    this._hydrateIcons(el);
    el.querySelector('[data-close-province]')?.addEventListener('click', () => this._closeProvince());
  }

  _closeProvince() {
    this.selectedTile = null;
    this.selectedDivision = null;
    this.renderer.selectTile(null);
    this._renderLeftPanel();
  }

  _renderCountryPanel(el) {
    const g = this.game;
    const n = g.player;
    const c = g.playerCountry;
    const b = n.economy?.budget || {};
    const nextElection = this._nextElectionIn();
    el.innerHTML = `
      <div class="province-head" data-country-intro="${esc(n.id)}" style="cursor:pointer" title="查看国家介绍">
        <div><div class="province-name">${esc(n.name)}</div>
        <div class="province-sub">${esc(n.formal)} · ${esc(n.capital)}</div></div>
        ${flag(c, true)}
      </div>
      <div class="tags" style="margin-top:7px">
        ${tag(IDEOLOGIES[n.ideology]?.name || n.ideology, 'gold')}
        ${tag(n.government || '')}
        ${tag(BLOCS[n.bloc]?.name || n.bloc)}
      </div>
      <div class="province-stats">
        ${statBox('GDP', fmtMoney(n.gdp))}
        ${statBox('人均', fmt(n.gdp / Math.max(0.1, n.population) * 1000, 0) + ' 元')}
        ${statBox('工业', Math.round(n.industry))}
        ${statBox('人口', fmtPop(n.population))}
        ${statBox('国库', money(n.treasury))}
        ${statBox('债务', pct(n.debt * 100))}
      </div>
      ${barRow('稳定', n.stability, pctColor(n.stability))}
      ${barRow('合法性', n.legitimacy, pctColor(n.legitimacy))}
      ${barRow('生活水平', n.sol, 'var(--green)')}
      ${barRow('战争支持', n.warSupport, n.warSupport > 50 ? 'var(--red-bright)' : 'var(--gold)')}
      <div style="margin-top:11px">${section('领袖与内阁')}
        <div style="display:flex;gap:9px;align-items:center">
          <span class="portrait">${esc((n.leader?.name || '？').slice(0, 1))}</span>
          <div><div style="color:var(--gold-bright);font-family:var(--serif)">${esc(n.leader?.name || '')}</div>
          <div style="font-size:10px;color:var(--muted)">${esc(n.leader?.title || '')} · ${esc(n.leader?.party || '')}</div></div>
        </div>
        <div style="font-size:10px;color:var(--muted);line-height:1.7;margin-top:6px">
          内阁首脑：${esc(n.minister?.name || '')}<br>
          执政党：${esc(typeof n.rulingParty === 'string' ? n.rulingParty : (n.rulingParty?.name || '—'))}<br>
          下次选举：${nextElection == null ? '无定期选举' : `${nextElection} 天`}
        </div>
      </div>
      <div style="margin-top:10px;display:flex;gap:4px;flex-wrap:wrap">
        <button class="btn" data-open="politics">政治</button>
        <button class="btn" data-open="economy">经济</button>
        <button class="btn" data-open="diplomacy">外交</button>
      </div>
      <div style="margin-top:11px">${section('最近消息')}
        ${g.logs.slice(0, 5).map(l => `<div style="font-size:10px;color:var(--ink-dim);line-height:1.6;border-bottom:1px solid rgba(201,164,92,.07);padding:3px 0">
          <span style="color:var(--muted)">${formatDateShort(l.day)}</span> ${esc(l.text)}</div>`).join('')}
      </div>
    `;
    this._hydrateIcons(el);
  }

  _provinceBuildHTML(t) {
    const n = this.game.player;
    const available = BUILDING_IDS.filter(id => this.game.canBuild(n, t.i, id).ok).slice(0, 6);
    if (!available.length) return `<div style="font-size:10px;color:var(--muted);margin-top:8px">该省没有可建造项目。</div>`;
    return `<div style="margin-top:9px">${section('建设')}
      <div style="display:flex;gap:4px;flex-wrap:wrap">
        ${available.map(id => `<button class="btn" data-build-type="${id}" title="${attr(BUILDINGS[id].desc || '')}">${esc(BUILDINGS[id].name)} · ${fmt(BUILDINGS[id].cost)}</button>`).join('')}
      </div></div>`;
  }

  _nextElectionIn() {
    const g = this.game;
    const n = g?.player;
    if (!g || !n?.democratic) return null;
    const cycle = n.electionCycle || 5;
    const year = dateFromDay(g.day).y;
    let next = year + ((cycle - ((year - 2035) % cycle)) % cycle);
    if (next <= year) next += cycle;
    const startOf = (y) => Math.round((Date.UTC(y, 0, 1) - Date.UTC(2035, 0, 1)) / 86400000);
    let days = startOf(next) - g.day;
    if (days < 0) { next += cycle; days = startOf(next) - g.day; }
    return Math.max(0, days);
  }

  /* =========================================================
     地图交互
     ========================================================= */
  setMapMode(mode) {
    this.mapMode = mode;
    this.renderer.setMode(mode);
    document.querySelectorAll('#map-modes [data-mode]').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    this.toast(`地图模式：${{ political: '政治', terrain: '地形', supply: '补给', resources: '资源', unrest: '动乱', diplomacy: '外交' }[mode] || mode}`);
  }

  onTileClick(t) {
    if (!this.game || this.screen !== 'game' || this.modalOpen) return;
    if (!t) { this.selectedTile = null; this.renderer.selectTile(null); this._renderLeftPanel(); return; }
    // 回调可能来自另一个 world；按索引映射到当前 game 的 tile。
    const tile = this.game.tile(t.i) || t;
    this.selectedTile = tile;
    this.renderer.selectTile(tile);
    if (this.selectedDivision) {
      const d = this.game.findDivision(this.selectedDivision);
      const n = this.game.findNationOfDivision(this.selectedDivision);
      if (d && n && n.id === this.game.playerId && (this.game.tile(d.province)?.neighbors || []).includes(tile.i)) {
        this._moveDivision(tile.i);
        return;
      }
    }
    const stack = (this.game.player?.divisions || []).filter(d => d.province === tile.i);
    if (stack.length) {
      const idx = stack.findIndex(d => d.id === this.selectedDivision);
      this.selectedDivision = stack[(idx + 1) % stack.length].id;
      this._renderLeftPanel();
      this.toast(`已选中 ${stack[(idx + 1) % stack.length].name}`, '点击相邻省份移动或进攻', 'good');
      return;
    }
    this._renderLeftPanel();
  }

  onTileHover(t) {
    const tip = document.getElementById('tooltip');
    if (!tip) return;
    if (!t || !this.settings.tooltips) { tip.classList.remove('show'); return; }
    const g = this.game;
    const tile = g?.tile(t.i) || t;
    const owner = g?.nations[tile.owner], ctrl = g?.nations[tile.controller];
    tip.innerHTML = `<div class="tt-title">${esc(tile.name)}</div>
      <div class="tt-row"><span>地形</span><b>${esc(TERRAIN[tile.terrain]?.name || tile.terrain)}</b></div>
      <div class="tt-row"><span>所有者</span><b>${esc(owner?.name || '无主')}</b></div>
      <div class="tt-row"><span>控制者</span><b>${esc(ctrl?.name || '—')}</b></div>
      <div class="tt-row"><span>人口</span><b>${fmtPeople(tile.population)}</b></div>
      <div class="tt-row"><span>资源</span><b>${esc(tile.resource ? goodName(tile.resource) : '—')}</b></div>
      ${tile.capital ? '<div class="tt-tag">首都</div>' : ''}`;
    tip.style.left = Math.min(window.innerWidth - 240, this._mouse.x + 14) + 'px';
    tip.style.top = Math.min(window.innerHeight - 170, this._mouse.y + 14) + 'px';
    tip.classList.add('show');
  }
}
