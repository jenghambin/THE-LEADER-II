/* 游戏模拟核心：时间、经济、政治、军事、外交、事件、存档
 * 所有国家/人物/地名均为架空设定。
 */
import {
  clamp, RNG, TOTAL_DAYS, dateFromDay, isMonthStart, isYearStart,
  round, sum, avg, fmtMoney
} from './core.js';
import {
  COUNTRIES, COUNTRY_LIST, getCountry, ADVISORS
} from './data-countries.js';
import {
  GOODS, GOOD_IDS, BUILDINGS, BUILDING_IDS, LAWS, LAW_IDS,
  TECHNOLOGIES, TECH_IDS, TRAITS, DIFFICULTIES, GROUPS, GROUP_IDS,
  IDEOLOGIES, POLITIES, PARTIES, ELECTION_INTERVAL, EMPIRE_THRESHOLD,
  ADVISOR_SLOTS
} from './data-core.js';
import { generateWorld } from './world.js';
import { EVENTS, FOCUS_GENERIC, DECISIONS, ACHIEVEMENTS } from './content.js';
import {
  EXTRA_TECHS, SHIP_TYPES, AIR_TYPES, PETITIONS, LAW_EVENTS, NUKE_PROJECT
} from './data-expansion.js';

// 扩展科技并入同一份科技表，UI/存档/研究列表共享。
Object.assign(TECHNOLOGIES, EXTRA_TECHS);
for (const id of Object.keys(EXTRA_TECHS)) {
  if (!TECH_IDS.includes(id)) TECH_IDS.push(id);
}

export const SAVE_VERSION = 3;
export const START_YEAR = 2035;

export const DIVISION_TEMPLATES = {
  infantry: { id: 'infantry', name: '步兵军', attack: 10, defense: 14, hp: 100, org: 60, speed: 0.9, width: 2, equipment: 100, desc: '廉价可靠，适合防御与填线。' },
  motorized: { id: 'motorized', name: '摩托化军', attack: 13, defense: 11, hp: 100, org: 65, speed: 1.6, width: 2, equipment: 130, desc: '机动性强，适合突破与追击。' },
  armor: { id: 'armor', name: '装甲军', attack: 22, defense: 16, hp: 110, org: 55, speed: 1.3, width: 3, equipment: 260, desc: '昂贵的进攻矛头。' },
  marine: { id: 'marine', name: '海军陆战队', attack: 14, defense: 13, hp: 95, org: 65, speed: 1.0, width: 2, equipment: 180, desc: '两栖与港口作战。' },
  mountain: { id: 'mountain', name: '山地军', attack: 12, defense: 17, hp: 100, org: 60, speed: 0.75, width: 2, equipment: 150, desc: '山地与复杂地形专家。' },
  garrison: { id: 'garrison', name: '守备军', attack: 6, defense: 18, hp: 90, org: 50, speed: 0.6, width: 2, equipment: 60, desc: '低成本的要地守备。' }
};

const TERRAIN_DEFENSE = {
  plains: 1.0, hills: 1.3, mountain: 1.65, forest: 1.22, taiga: 1.12,
  jungle: 1.35, desert: 0.92, tundra: 1.08, marsh: 1.18, urban: 1.45
};

const GROUP_POP_SHARE = {
  landowners: 0.05, capitalists: 0.06, middle: 0.18, workers: 0.26,
  peasants: 0.29, army: 0.03, bureaucrats: 0.06, intellectuals: 0.07
};

const FLAT_KEYS = new Set(['stability', 'legitimacy', 'corruption', 'sol', 'warSupport', 'education', 'infrastructure']);

const OUTPUT_SCALE = 0.075;

const RAW_RESOURCE_GOOD = {
  coal: 'coal', iron: 'iron', oil: 'oil', rare: 'machinery',
  arable: 'grain', pasture: 'livestock', forest: 'wood'
};

const clamp100 = v => clamp(v, 0, 100);

export class Game {
  constructor({ countryId = 'he', difficulty = 'politician', seed = 20350101, world = null } = {}) {
    this.seed = seed;
    this.rng = new RNG(seed ^ 0x5f3759df);
    this.world = world || generateWorld({ seed });
    if (this.world.seed !== undefined && this.world.seed !== seed) this.seed = this.world.seed;
    this.day = 0;
    this.stateVersion = 0;
    this.playerId = COUNTRIES[countryId] ? countryId : 'he';
    this.difficultyId = DIFFICULTIES[difficulty] ? difficulty : 'politician';
    this.difficulty = DIFFICULTIES[this.difficultyId];
    this.nations = {};
    this.wars = [];
    this.battles = [];
    this.pendingEvents = [];
    this.logs = [];
    this.stats = {
      battlesWon: 0, battlesLost: 0, provincesCaptured: 0, provincesLost: 0,
      lawsPassed: 0, eventsResolved: 0, buildingsBuilt: 0, peaceTreaties: 0,
      capitalLost: false, regionShare: 0, divisionsLost: 0, divisionsKilled: 0
    };
    this.achievements = [];
    this.worldTension = 18;
    this.gameOver = null;
    this.paused = true;
    this.speed = 0;
    this._seq = 1;
    this.selectedTile = null;
    this.lastTickAt = 0;
    this.devMode = false;
    this.cheated = false;
    this.devTimeScale = 1;

    this._initNations();
    this._initProvinces();
    this._initMilitary();
    this._initDiplomacy();
    for (const n of Object.values(this.nations)) this.recompute(n);
    for (const n of Object.values(this.nations)) this.updateEconomy(n, true);
    for (const n of Object.values(this.nations)) this.updatePolitics(n, true);
    this.addLog(null, `大陆历 ${START_YEAR} 年，世界在脆弱的平衡中迎来新的一年。`, 'era');
  }

  get player() { return this.nations[this.playerId]; }
  get playerCountry() { return this.player; }
  get date() { return dateFromDay(this.day); }
  get dateLabel() { const d = dateFromDay(this.day); return `${d.y}.${String(d.m).padStart(2, '0')}.${String(d.d).padStart(2, '0')}`; }

  tile(i) { return this.world.tiles[i]; }
  nation(id) { return this.nations[id]; }
  allNations() { return Object.values(this.nations); }
  allDivisions() {
    const out = [];
    for (const n of Object.values(this.nations)) out.push(...n.divisions);
    return out;
  }
  findDivision(id) {
    for (const n of Object.values(this.nations)) {
      const d = n.divisions.find(x => x.id === id);
      if (d) return d;
    }
    return null;
  }
  findNationOfDivision(id) {
    for (const n of Object.values(this.nations)) {
      if (n.divisions.some(x => x.id === id)) return n;
    }
    return null;
  }
  addLog(country, text, type = 'info') {
    this.logs.unshift({ day: this.day, country, text, type });
    if (this.logs.length > 220) this.logs.length = 220;
  }

  /* ---------------- 初始化 ---------------- */
  _initNations() {
    for (const def of COUNTRY_LIST) {
      const wc = this.world.countries[def.id];
      if (!wc) continue;
      const ideology = IDEOLOGIES[def.ideology] || IDEOLOGIES.liberal;
      const laws = { ...ideology.laws, ...(def.laws || {}) };
      const dev = def.development || 50;
      const n = {
        id: def.id, def, name: def.name, formal: def.formal, adj: def.adj,
        color: def.color, accent: def.accent, region: def.region,
        capital: def.capital, capitalTile: wc.capital, tiles: wc.tiles,
        population: def.population, gdp: def.gdp, development: dev,
        industry: def.industry, army: def.army, navy: def.navy, air: def.air,
        ideology: def.ideology, government: def.government, bloc: def.bloc,
        polity: def.polity, democratic: !!def.democratic, electionCycle: def.electionCycle || ELECTION_INTERVAL,
        alive: true, annexed: false,
        leaderTitle: def.leaderTitle || POLITIES[def.polity]?.leaderTitle || '领袖',
        difficulty: def.difficulty, tags: def.tags || [],
        leader: { ...def.leader, title: def.leader?.title || def.leaderTitle, traits: [...(def.leader.traits || [])] },
        minister: { ...def.minister, traits: [...(def.minister.traits || [])] },
        generals: (def.generals || []).map((g, i) => ({ ...g, id: `gen_${def.id}_${i}` })),
        parties: (def.parties || []).map(p => ({ ...p })),
        laws,
        advisors: [],
        advisorCooldown: {},
        treasury: round(def.gdp * 0.045, 3),
        debt: 0.28,
        pp: 55,
        base: {
          stability: 58, legitimacy: 55,
          corruption: clamp(26 - dev * 0.12, 4, 55),
          sol: clamp(30 + dev * 0.34, 18, 78),
          warSupport: 32, education: clamp(35 + dev * 0.35, 10, 85),
          infrastructure: clamp(30 + dev * 0.4, 10, 85)
        },
        stability: 58, legitimacy: 55, corruption: 20, sol: 50, warSupport: 32,
        education: 50, infrastructure: 50,
        permanent: {},
        modifiers: {},
        ppGain: 1,
        research: {
          slots: 3,
          active: [],
          completed: [...(def.startTechs || [])]
        },
        focus: { active: null, progress: 0, completed: [] },
        construction: [],
        economy: { production: {}, demand: {}, prices: {}, supplyRatio: {}, gdpGrowth: 0, budget: {}, shortages: [] },
        military: {
          equipment: round(def.army * 110, 0),
          fuel: 80,
          manpower: round(def.population * 900, 0),
          supply: 100,
          organization: 60
        },
        /* 2.2.3 海空核：舰队/机队为战役级抽象，不做单舰战术。 */
        navyForce: {
          ships: [], patrols: [], invasion: null,
          blockade: null, lastBattle: null
        },
        airForce: {
          wings: [], missions: [], lastRaid: null
        },
        nukeState: {
          project: null, completed: false, used: false, lastTarget: null
        },
        petitions: [],
        tradeRoutes: [],
        lawEvents: {},
        divisions: [],
        groups: {},
        allies: [],
        atWar: [],
        truce: {},
        guarantees: [],
        sanctions: [],
        relation: {},
        flags: {},
        eventCooldowns: {},
        ai: { aggression: 0.45, caution: 0.5, expansion: 0.4 },
        score: 0
      };
      // 利益集团初始化
      for (const gid of GROUP_IDS) {
        const g = GROUPS[gid];
        const affinity = ideology.affinity[gid] || 1;
        const popShare = GROUP_POP_SHARE[gid] * (gid === 'workers' && dev > 65 ? 1.18 : 1) * (gid === 'peasants' && dev > 70 ? 0.75 : 1);
        n.groups[gid] = {
          id: gid, name: g.name, color: g.color,
          clout: clamp(8 * affinity * (0.6 + popShare * 1.6), 1, 40),
          support: clamp(38 + affinity * 14 + (n.base.stability - 50) * 0.15, 5, 90),
          radicalism: clamp(34 - dev * 0.14 + (gid === 'workers' || gid === 'peasants' ? 8 : 0), 3, 70),
          popShare,
          leader: this._pickGroupLeader(gid)
        };
      }
      this._normalizeClout(n);

      // AI 性格
      if (n.tags.includes('aggressive') || n.ideology === 'nationalist') n.ai.aggression = 0.75;
      if (n.tags.includes('merchant') || n.ideology === 'liberal') n.ai.aggression = 0.28;
      if (n.tags.includes('fortress') || n.tags.includes('defensive')) n.ai.caution = 0.8;
      if (n.tags.includes('revanchist')) n.ai.expansion = 0.8;

      // 政党支持率归一
      const total = n.parties.reduce((s, p) => s + p.support, 0) || 1;
      for (const p of n.parties) p.support = round(p.support / total * 100, 1);
      n.rulingParty = n.parties[0]?.name || '无';

      this.nations[def.id] = n;
      this.updateIdentity(n);
    }
  }

  _pickGroupLeader(gid) {
    const pools = {
      landowners: ['旧贵族议会', '地方庄园联盟', '土地公会'],
      capitalists: ['商会联合会', '工业俱乐部', '金融理事会'],
      middle: ['专业人士协会', '城市中产联盟', '自由职业者公会'],
      workers: ['全国工团', '产业工会联合会', '码头工人委员会'],
      peasants: ['农会', '乡村合作社', '小农联盟'],
      army: ['军官团', '退伍军人协会', '总参谋部'],
      bureaucrats: ['文官协会', '地方行政会议', '公务员联合会'],
      intellectuals: ['大学联合会', '作家与记者协会', '科学院']
    };
    return (pools[gid] || ['社会团体'])[Math.floor(this.rng.next() * 3)];
  }

  _normalizeClout(n) {
    const total = sum(GROUP_IDS.map(id => n.groups[id].clout)) || 1;
    for (const id of GROUP_IDS) n.groups[id].clout = round(n.groups[id].clout / total * 100, 2);
  }

  updateIdentity(n) {
    const p = POLITIES[n.polity] || POLITIES.presidential;
    const rawBase = n.def.base || n.def.name || n.name || '新国';
    const base = rawBase.replace(/(人民共和国|技术共和国|共和国|帝国|王国|联邦|军政府)$/u, '');
    const empire = n.polity === 'monarchy' && n.tiles.length >= EMPIRE_THRESHOLD;
    const suffix = n.polity === 'monarchy'
      ? (empire ? (p.empireSuffix || '帝国') : (p.suffix || '王国'))
      : (p.suffix || '共和国');
    const title = n.polity === 'monarchy'
      ? (empire ? (p.empireTitle || '皇帝') : (p.leaderTitle || '国王'))
      : (p.leaderTitle || '领袖');
    n.formal = `${base}${suffix}`;
    n.government = p.name;
    n.leaderTitle = title;
    n.democratic = !!p.democratic;
    n.electionCycle = p.electionCycle || 0;
    if (n.leader) n.leader.title = title;
    const wc = this.world.countries[n.id];
    if (wc) {
      wc.formal = n.formal;
      wc.government = n.government;
      wc.leaderTitle = title;
      wc.data = n;
    }
    return n;
  }

  lawToPolity(optionId) {
    const map = {
      presidential: 'presidential', parliamentary: 'parliamentary',
      monarchy: 'monarchy', council: 'council', one_party: 'one_party',
      technocratic: 'technocratic', military_junta: 'military'
    };
    return map[optionId] || null;
  }

  /** 以 owner 为唯一真相重建国家领土、人口、GDP、首都。 */
  syncTerritory(n) {
    if (!n) return n;
    const owned = this.world.landTiles.filter(t => t.owner === n.id);
    n.tiles = owned;
    for (const t of owned) {
      t.country = n.id;
      if (!t.controller) t.controller = n.id;
    }
    const wc = this.world.countries[n.id];
    if (wc) {
      wc.tiles = owned;
      wc.formal = n.formal;
      wc.government = n.government;
      wc.leaderTitle = n.leaderTitle;
      wc.data = n;
      wc.alive = n.alive;
    }
    if (owned.length) {
      n.population = round(owned.reduce((s, t) => s + (t.population || 0), 0) / 1e6, 3);
      n.gdp = round(owned.reduce((s, t) => s + (t.gdp || 0), 0) / 1e9, 3);
      if (!n.capitalTile || !owned.some(t => t.i === n.capitalTile.i)) {
        const next = owned.find(t => t.capital) ||
          owned.slice().sort((a, b) => (b.development || 0) - (a.development || 0))[0];
        if (next) {
          n.capitalTile = next;
          n.capital = next.name || next.city?.name || n.capital;
          next.capital = true;
          next.terrain = next.terrain === 'urban' ? 'urban' : next.terrain;
        }
      }
      if (wc) {
        wc.capital = n.capitalTile;
        wc.capitalName = n.capital;
        wc.population = n.population * 1e6;
        wc.gdp = n.gdp * 1e9;
      }
    }
    return n;
  }

  /** 一次动作后的统一提交：领土 → 身份 → 修正 → 经济（可选政治）。 */
  commitNation(n, { economy = true, politics = false } = {}) {
    if (!n) return n;
    this.syncTerritory(n);
    this.updateIdentity(n);
    this.recompute(n);
    if (economy) this.updateEconomy(n, true);
    if (politics) this.updatePolitics(n, true);
    this.stateVersion = (this.stateVersion || 0) + 1;
    return n;
  }

  transferProvince(tile, newOwnerId) {
    if (!tile || !tile.land) return { ok: false, reason: '无效地块' };
    const oldId = tile.owner;
    if (!oldId || oldId === newOwnerId) return { ok: false, reason: '无需转移' };
    const oldN = this.nations[oldId];
    const newN = this.nations[newOwnerId];
    if (!newN) return { ok: false, reason: '不存在该国' };
    tile.owner = newOwnerId;
    tile.controller = newOwnerId;
    tile.country = newOwnerId;
    tile.core = false;
    tile.capital = false;
    if (oldN) {
      this.commitNation(oldN);
      if (!oldN.tiles.length) {
        oldN.alive = false;
        oldN.annexed = true;
        oldN.atWar = [];
        oldN.divisions = [];
        oldN.capitalTile = null;
        oldN.flags.capitalOccupied = false;
      }
    }
    this.commitNation(newN);
    this.addLog(newOwnerId, `接收${tile.name}，原属${oldN?.name || '未知'}。`, 'territory');
    if (oldN && !oldN.alive && oldN.id === this.playerId && !this.gameOver) {
      this.gameOver = { type: 'defeat', title: '国土尽失', day: this.day, text: `${oldN.formal}失去最后一片领土。` };
    }
    return { ok: true };
  }

  /** 首都陷落：全国并入胜方。 */
  annexNation(victimId, winnerId) {
    const victim = this.nations[victimId];
    const winner = this.nations[winnerId];
    if (!victim || !winner || victimId === winnerId) return { ok: false };
    const seized = [...victim.tiles];
    for (const t of seized) {
      t.owner = winnerId;
      t.controller = winnerId;
      t.country = winnerId;
      t.capital = false;
      t.core = false;
    }
    victim.flags.capitalLost = true;
    victim.flags.annexed = true;
    victim.divisionHome = [];
    for (const d of victim.divisions) {
      d.hp = 0; d.org = 0;
      if (d.province) d.province = null;
    }
    victim.divisions = [];
    victim.tiles = [];
    victim.alive = false;
    victim.annexed = true;
    victim.atWar = [];
    victim.capitalTile = null;
    victim.flags.capitalOccupied = false;
    this.commitNation(winner);
    this.commitNation(victim, { economy: false });
    for (const war of this.wars.filter(w => w.active && (w.attackers.includes(victimId) || w.defenders.includes(victimId)))) {
      this.endWar(war, winnerId);
    }
    this.addLog(winnerId, `${winner.name}攻陷${victim.name}首都，${victim.formal}并入版图。`, 'war');
    if (winnerId === this.playerId && !this.gameOver) {
      this.pendingEvents.push({
        nationId: this.playerId,
        event: {
          id: `annex_${victimId}_${this.day}`, title: `${victim.name}灭亡`, category: '国家',
          weight: 0, hidden: true,
          text: `${victim.formal}的首都已被攻陷，最后一批抵抗者放下武器。${winner.formal}的旗帜在${victim.capital || '旧都'}升起，一个延续数百年的政治实体从地图上消失。`,
          options: [
            { label: '确认新领土', desc: '把灭亡写入这个时代的档案。', effects: { legitimacy: 2, warSupport: 2, stability: -1 } }
          ]
        }
      });
    }
    if (victimId === this.playerId && !this.gameOver) {
      this.gameOver = {
        type: 'defeat', title: '首都陷落', day: this.day,
        text: `${victim.formal}的首都陷落，国家被${winner.formal}吞并。`
      };
    }
    return { ok: true, seized: seized.length };
  }


  availableAdvisors(n) {
    return ADVISORS.filter(a => !n.advisors.some(x => x.id === a.id) && (n.advisorCooldown[a.id] || 0) <= this.day);
  }

  appointAdvisor(n, advisorId) {
    const adv = ADVISORS.find(a => a.id === advisorId);
    if (!adv) return { ok: false, reason: '没有这位顾问' };
    if (n.advisors.length >= ADVISOR_SLOTS) return { ok: false, reason: `顾问席位已满（${ADVISOR_SLOTS}）` };
    if (n.advisors.some(a => a.id === advisorId)) return { ok: false, reason: '已在任' };
    if ((n.advisorCooldown[advisorId] || 0) > this.day) return { ok: false, reason: '仍在冷却' };
    if (n.pp < adv.cost) return { ok: false, reason: `政治资本不足（需 ${adv.cost}）` };
    n.pp -= adv.cost;
    n.advisors.push({ ...adv, appointed: this.day });
    if (adv.group && n.groups[adv.group]) {
      n.groups[adv.group].support = clamp100(n.groups[adv.group].support + 4);
      n.groups[adv.group].clout = clamp(n.groups[adv.group].clout + 2, 0.5, 80);
      this._normalizeClout(n);
    }
    this.addLog(n.id, `任命${adv.name}为${adv.title}，${GROUPS[adv.group]?.name || '相关集团'}支持上升。`, 'politics');
    this.recompute(n);
    return { ok: true, advisor: adv };
  }

  dismissAdvisor(n, advisorId) {
    const i = n.advisors.findIndex(a => a.id === advisorId);
    if (i < 0) return { ok: false, reason: '该顾问不在任' };
    const adv = n.advisors.splice(i, 1)[0];
    n.advisorCooldown[adv.id] = this.day + 180;
    if (adv.group && n.groups[adv.group]) {
      n.groups[adv.group].support = clamp100(n.groups[adv.group].support - 4);
      n.groups[adv.group].clout = clamp(n.groups[adv.group].clout - 2, 0.5, 80);
      this._normalizeClout(n);
    }
    this.recompute(n);
    return { ok: true };
  }

  _markCheated() {
    if (!this.cheated) {
      this.cheated = true;
      this.achievements = [];
    }
    this.devMode = true;
  }

  devCheat(kind, value = 1) {
    const n = this.player;
    this._markCheated();
    switch (kind) {
      case 'money':
        n.treasury = round(n.treasury + 1000 * value, 3);
        break;
      case 'pp':
        n.pp = clamp(n.pp + 100 * value, 0, 999);
        break;
      case 'army':
        n.permanent.armyAttack = (n.permanent.armyAttack || 0) + 0.5 * value;
        n.permanent.armyDefense = (n.permanent.armyDefense || 0) + 0.5 * value;
        break;
      case 'construction':
        n.permanent.constructionSpeed = (n.permanent.constructionSpeed || 0) + 4 * value;
        break;
      case 'research':
        for (const r of n.research.active) r.progress = 9999;
        break;
      case 'focus':
        if (n.focus.active) n.focus.progress = 9999;
        break;
      case 'stability':
        n.base.stability = 100;
        n.base.legitimacy = 100;
        n.base.warSupport = 100;
        break;
      case 'time':
        this.devTimeScale = clamp(this.devTimeScale * 2, 1, 20);
        break;
      default:
        return { ok: false, reason: '未知作弊项' };
    }
    this.recompute(n);
    this.addLog(n.id, `开发者模式：${kind} 已生效。`, 'dev');
    return { ok: true };
  }

  devAnnex(tileIndex) {
    const t = this.tile(tileIndex);
    if (!t || !t.land) return { ok: false, reason: '无效地块' };
    const old = this.nations[t.owner];
    if (!old || old.id === this.playerId) return { ok: false, reason: '不能吞并自己的省份' };
    this._markCheated();
    if (t.capital) {
      this.annexNation(old.id, this.playerId);
    } else {
      this.transferProvince(t, this.playerId);
      this.commitNation(this.player);
    }
    return { ok: true };
  }


  _initProvinces() {
    for (const tile of this.world.landTiles) {
      if (!tile.owner) continue;
      tile.buildings = {};
      const b = tile.buildings;
      const add = (type, lv) => {
        const def = BUILDINGS[type];
        if (!def) return;
        b[type] = clamp(Math.round(lv), 0, def.maxLevel);
        if (b[type] <= 0) delete b[type];
      };
      const r = tile.resource;
      const terrain = tile.terrain;
      const urban = terrain === 'urban' || tile.city;
      const seedLv = 1 + Math.floor(this.rng.next() * 3);
      if (r === 'arable' || (['plains', 'forest', 'marsh'].includes(terrain) && this.rng.chance(0.45))) add('farm', seedLv);
      if (r === 'pasture' || (['plains', 'hills', 'desert', 'tundra'].includes(terrain) && this.rng.chance(0.18))) add('ranch', 1 + Math.floor(this.rng.next() * 2));
      if (r === 'forest' || (['forest', 'taiga', 'jungle'].includes(terrain) && this.rng.chance(0.3))) add('logging', 1 + Math.floor(this.rng.next() * 2));
      if (r === 'coal') add('coal_mine', seedLv);
      if (r === 'iron') add('iron_mine', seedLv);
      if (r === 'oil') add('oil_well', seedLv);
      if (r === 'rare') add('iron_mine', 1);
      if (urban) {
        add('administration', tile.capital ? 3 : 1);
        if (tile.capital) add('university', 2);
        if (tile.coastal) add('port', tile.capital ? 2 : 1);
        if (this.rng.chance(0.35)) add('clothing_factory', 1);
        if (this.rng.chance(0.25)) add('furniture_factory', 1);
        if (this.rng.chance(0.2)) add('power_plant', 1);
        if (this.rng.chance(0.15)) add('machine_works', 1);
      }
      if (tile.coastal && !b.port && tile.capital) add('port', 1);
      if (tile.capital) {
        add('fort', 1);
        add('barracks', 1);
        add('administration', 2);
      }
      tile.fort = b.fort || 0;
      tile.unrest = 0;
      tile.controller = tile.owner;
      tile.core = true;
    }
    // 保证每国至少有一个农场与一个发电站，避免开局饥荒/停电
    for (const n of Object.values(this.nations)) {
      const own = n.tiles;
      if (!own.some(t => t.buildings && t.buildings.farm)) {
        const cap = n.capitalTile;
        if (cap) cap.buildings.farm = Math.max(cap.buildings.farm || 0, 2);
      }
      if (!own.some(t => t.buildings && (t.buildings.power_plant || t.buildings.coal_mine))) {
        const cap = n.capitalTile;
        if (cap) cap.buildings.power_plant = Math.max(cap.buildings.power_plant || 0, 1);
      }
    }
  }

  _initMilitary() {
    for (const n of Object.values(this.nations)) {
      const count = clamp(Math.round(n.army * 0.8 + 2), 3, 85);
      const own = n.tiles.filter(t => t.land && t.owner === n.id);
      if (!own.length) continue;
      for (let i = 0; i < count; i++) {
        const tile = i < 3 ? n.capitalTile : own[(i * 7 + 5) % own.length];
        if (!tile) continue;
        let template = 'infantry';
        if (n.navy >= 20 && i % 9 === 0) template = 'marine';
        else if (n.air >= 35 && i % 7 === 0) template = 'armor';
        else if (n.region === '北陆' && i % 6 === 0) template = 'mountain';
        else if (n.army > 60 && i % 4 === 0) template = 'motorized';
        const general = n.generals[i % n.generals.length];
        n.divisions.push({
          id: `${n.id}_${i + 1}`, country: n.id,
          name: `第${i + 1}军`, template,
          province: tile.i, hp: 100, org: 100, equipment: 100, experience: 0,
          general: general ? general.id : null,
          movingTo: null, moveProgress: 0, stance: 'defend',
          supply: 100, entrench: 0, battle: null, encircled: false
        });
      }
      // 舰队：按海军规模生成战役级舰船；运输舰用于登陆。
      const shipCount = clamp(Math.round(n.navy / 3.2), 1, 14);
      for (let i = 0; i < shipCount; i++) {
        let type = 'destroyer';
        if (n.navy >= 26 && i % 7 === 0) type = 'carrier';
        else if (n.navy >= 18 && i % 5 === 0) type = 'cruiser';
        else if (i % 4 === 0) type = 'submarine';
        const st = SHIP_TYPES[type];
        n.navyForce.ships.push({
          id: `${n.id}_ship_${i + 1}`, type, name: `${n.name}${st.name}${i + 1}`,
          hp: st.hp, maxHp: st.hp, attack: st.attack, defense: st.defense,
          status: 'port', sea: null
        });
      }
      if (n.navy >= 8) {
        for (let i = 0; i < 2; i++) {
          const st = SHIP_TYPES.transport;
          n.navyForce.ships.push({
            id: `${n.id}_ship_t${i + 1}`, type: 'transport', name: `${n.name}运输舰${i + 1}`,
            hp: st.hp, maxHp: st.hp, attack: st.attack, defense: st.defense,
            status: 'port', sea: null
          });
        }
      }
      // 空军：按空军规模生成机队，驻地首都。
      const wingCount = clamp(Math.round(n.air / 4), 1, 12);
      for (let i = 0; i < wingCount; i++) {
        let type = 'fighter';
        if (n.air >= 30 && i % 6 === 0) type = 'bomber';
        else if (i % 3 === 0) type = 'cas';
        const at = AIR_TYPES[type];
        n.airForce.wings.push({
          id: `${n.id}_wing_${i + 1}`, type, name: `${n.name}${at.name}联队${i + 1}`,
          base: n.capitalTile?.i ?? null, region: n.capitalTile?.region || n.region,
          strength: at.hp, maxStrength: at.hp, attack: at.attack, defense: at.defense,
          mission: 'standby', status: 'ready'
        });
      }
      n.military.manpower = Math.max(n.military.manpower, n.divisions.length * 120);
    }
  }

  /* ---------------- 海军/空军/核：公共计算 ---------------- */
  _techCount(n, prefix) {
    return (n.research?.completed || []).filter(id => id.startsWith(prefix)).length;
  }

  navalPower(n) {
    const ships = n.navyForce?.ships || [];
    const hull = ships.reduce((s, sh) => s + (sh.hp / Math.max(1, sh.maxHp)) * (sh.attack + sh.defense) * 0.5, 0);
    return Math.round((n.navy || 0) * 2.4 + hull + this._techCount(n, 'nav') * 12);
  }

  airPower(n) {
    const wings = n.airForce?.wings || [];
    const air = wings.reduce((s, w) => s + (w.strength / Math.max(1, w.maxStrength)) * (w.attack + w.defense) * 0.5, 0);
    return Math.round((n.air || 0) * 2.2 + air + this._techCount(n, 'air') * 12);
  }

  nearestSea(tile) {
    if (!tile || !this.world?.seaZones?.length) return null;
    let best = null, bestD = Infinity;
    for (const sea of this.world.seaZones) {
      const d = Math.abs((sea.x ?? 0) - (tile.x ?? 0)) + Math.abs((sea.y ?? 0) - (tile.y ?? 0));
      if (d < bestD) { bestD = d; best = sea; }
    }
    return best;
  }

  _seaById(id) {
    return (this.world.seaZones || []).find(s => s.id === id) || null;
  }

  _seaEnemyStrength(seaId, n) {
    let total = 0;
    for (const other of Object.values(this.nations)) {
      if (!other.alive || other.id === n.id || !n.atWar.includes(other.id)) continue;
      for (const p of other.navyForce?.patrols || []) {
        if (p.sea !== seaId) continue;
        total += this.navalPower(other) * (p.strength ?? 0.6);
      }
    }
    return total;
  }

  _initDiplomacy() {
    const all = Object.values(this.nations);
    for (const n of all) {
      n.relation = n.relation || {};
      for (const other of all) {
        if (n.id === other.id) continue;
        n.relation[other.id] = n.def.relations?.[other.id] ?? 0;
      }
      // 国家精神/领袖特质中的关系加成
      for (const spirit of n.def.spirits || []) {
        const rel = spirit.effects?.relations;
        if (typeof rel === 'number') {
          for (const other of all) if (other.id !== n.id) n.relation[other.id] += rel;
        }
      }
      n.allies = [];
      n.atWar = [];
      n.truce = {};
    }
    // 同集团初始关系更好
    for (const a of all) for (const b of all) {
      if (a.id >= b.id) continue;
      if (a.bloc === b.bloc) {
        a.relation[b.id] += 12; b.relation[a.id] += 12;
      }
    }
  }

  /* ---------------- 修正值 ---------------- */
  recompute(n) {
    this.updateIdentity(n);
    const mods = { ...n.permanent };
    const flat = { stability: 0, legitimacy: 0, corruption: 0, sol: 0, warSupport: 0, education: 0, infrastructure: 0 };
    const add = (effects) => {
      if (!effects) return;
      for (const [k, v] of Object.entries(effects)) {
        if (typeof v !== 'number') continue;
        if (FLAT_KEYS.has(k)) flat[k] += v;
        else if (k === 'literacy') flat.education += v * 100;
        else mods[k] = (mods[k] || 0) + v;
      }
    };
    for (const s of n.def.spirits || []) add(s.effects);
    for (const adv of n.advisors || []) add(adv.effects);
    for (const t of n.leader.traits || []) add(TRAITS[t]?.effects);
    for (const t of n.minister.traits || []) add(TRAITS[t]?.effects);
    for (const key of LAW_IDS) {
      const opt = this.getLawOption(n, key);
      if (opt) add(opt.effects);
    }
    for (const id of n.research.completed) add(TECHNOLOGIES[id]?.effects);
    for (const id of n.focus.completed) {
      const f = this.getFocusTree(n).find(x => x.id === id);
      if (f) add(f.effects);
    }
    const isPlayer = n.id === this.playerId;
    const bonus = isPlayer ? this.difficulty.playerBonus : this.difficulty.aiBonus;
    mods.difficulty = bonus - 1;

    n.modifiers = mods;
    n.stability = clamp100(n.base.stability + flat.stability);
    n.legitimacy = clamp100(n.base.legitimacy + flat.legitimacy);
    n.corruption = clamp100(n.base.corruption + flat.corruption);
    n.sol = clamp100(n.base.sol + flat.sol);
    n.warSupport = clamp100(n.base.warSupport + flat.warSupport);
    n.education = clamp100(n.base.education + flat.education);
    n.infrastructure = clamp100(n.base.infrastructure + flat.infrastructure);
    n.ppGain = round(0.7 + n.legitimacy / 55 + (n.groups.bureaucrats?.clout || 0) / 90 + (mods.politicalPower || 0), 2);
    n.power = round(n.gdp * 0.7 + n.divisions.length * 0.35 + (n.navy + n.air) * 0.15 + n.population * 0.12, 1);
    return n;
  }

  getLawOption(n, key) {
    const law = LAWS[key];
    if (!law) return null;
    return law.options.find(o => o.id === n.laws[key]) || null;
  }

  getFocusTree(n) {
    const uniq = (n.def.uniqueFocus || []).map((f, i) => ({
      id: `uniq_${n.id}_${i}`, name: f.name, desc: f.desc,
      branch: 'unique', tier: i, days: 75 + i * 10,
      effects: f.effects, requires: i > 0 ? [`uniq_${n.id}_${i - 1}`] : []
    }));
    return [...FOCUS_GENERIC, ...uniq];
  }

  /* ---------------- 效果应用 ---------------- */
  applyEffects(n, effects, source = '') {
    if (!effects) return;
    for (const [k, v] of Object.entries(effects)) {
      if (v === null || v === undefined) continue;
      switch (k) {
        case 'treasury':
          n.treasury = round(clamp(n.treasury + v, -n.gdp * 0.5, n.gdp * 2), 4);
          break;
        case 'debt':
          n.debt = round(clamp(n.debt + v, 0, 2.5), 3);
          break;
        case 'stability': n.base.stability = clamp100(n.base.stability + v); break;
        case 'legitimacy': n.base.legitimacy = clamp100(n.base.legitimacy + v); break;
        case 'corruption': n.base.corruption = clamp100(n.base.corruption + v); break;
        case 'sol': n.base.sol = clamp100(n.base.sol + v); break;
        case 'warSupport': n.base.warSupport = clamp100(n.base.warSupport + v); break;
        case 'education': n.base.education = clamp100(n.base.education + v); break;
        case 'infrastructure': n.base.infrastructure = clamp100(n.base.infrastructure + v); break;
        case 'politicalPower':
        case 'pp':
          n.pp = clamp(n.pp + v, 0, 500); break;
        case 'relationsAll':
          for (const id of Object.keys(n.relation)) n.relation[id] = clamp(n.relation[id] + v, -100, 100);
          break;
        case 'relations':
          if (typeof v === 'object') {
            for (const [id, val] of Object.entries(v)) {
              if (id in n.relation) n.relation[id] = clamp(n.relation[id] + val, -100, 100);
            }
          } else if (typeof v === 'number') {
            for (const id of Object.keys(n.relation)) n.relation[id] = clamp(n.relation[id] + v, -100, 100);
          }
          break;
        case 'groups':
          if (typeof v === 'object') {
            for (const [gid, val] of Object.entries(v)) {
              if (!n.groups[gid]) continue;
              n.groups[gid].support = clamp100(n.groups[gid].support + val * 0.6);
              n.groups[gid].clout = clamp(n.groups[gid].clout + val * 0.25, 0.5, 80);
            }
            this._normalizeClout(n);
          }
          break;
        case 'province':
          if (n.capitalTile && typeof v === 'object') {
            for (const [pk, pv] of Object.entries(v)) {
              if (pk === 'unrest') n.capitalTile.unrest = clamp((n.capitalTile.unrest || 0) + pv, 0, 100);
              if (pk === 'fort') n.capitalTile.fort = clamp((n.capitalTile.fort || 0) + pv, 0, 5);
              if (pk === 'supply') n.capitalTile.supply = clamp((n.capitalTile.supply || 0) + pv, 0, 100);
            }
          }
          break;
        case 'flags':
          if (typeof v === 'object') Object.assign(n.flags, v);
          break;
        case 'modifiers':
          if (typeof v === 'object') {
            for (const [mk, mv] of Object.entries(v)) {
              if (typeof mv === 'number') n.permanent[mk] = (n.permanent[mk] || 0) + mv;
            }
          }
          break;
        default:
          if (typeof v === 'number') n.permanent[k] = (n.permanent[k] || 0) + v;
      }
    }
    this.recompute(n);
    if (source) n.flags.lastEffect = source;
  }

  /* ---------------- 经济 ---------------- */
  updateEconomy(n, initial = false) {
    const prod = Object.fromEntries(GOOD_IDS.map(g => [g, 0]));
    const demand = Object.fromEntries(GOOD_IDS.map(g => [g, 0]));
    const mods = n.modifiers;
    const baseMult = 1 + (mods.difficulty || 0);
    const controlled = this.world.landTiles.filter(t => t.controller === n.id);
    for (const t of controlled) {
      const eff = t.owner === n.id ? 1 : 0.35;
      const dev = 0.7 + (t.development || 40) / 220;
      const infra = 0.8 + (t.infrastructure || 40) / 260;
      for (const [type, level] of Object.entries(t.buildings || {})) {
        const def = BUILDINGS[type];
        if (!def || level <= 0) continue;
        if (def.resource) {
          let ok = t.resource === def.resource;
          if (def.resource === 'arable') ok = t.resource === 'arable' || ['plains', 'forest', 'marsh'].includes(t.terrain);
          if (def.resource === 'pasture') ok = t.resource === 'pasture' || ['plains', 'hills', 'desert', 'tundra'].includes(t.terrain);
          if (def.resource === 'forest') ok = t.resource === 'forest' || ['forest', 'taiga', 'jungle'].includes(t.terrain);
          if (!ok) continue;
        }
        const scale = level * eff * dev * infra * baseMult *
          (1 + (mods.factoryOutput || 0) + (def.cat === 'extraction' ? (mods.resourceOutput || 0) : 0));
        for (const [good, qty] of Object.entries(def.output || {})) {
          let mult = 1;
          if (good === 'grain') mult += mods.farmOutput || 0;
          if (good === 'electricity') mult += mods.energyOutput || 0;
          if (good === 'arms') mult += mods.armsOutput || 0;
          prod[good] += qty * scale * mult * OUTPUT_SCALE;
        }
        for (const [good, qty] of Object.entries(def.input || {})) demand[good] += qty * scale * OUTPUT_SCALE;
      }
      // 未开发资源与自给农业
      const raw = RAW_RESOURCE_GOOD[t.resource];
      if (raw) prod[raw] += (t.resourceLevel || 1) * 0.16 * eff;
      if (t.resource === 'arable') prod.grain += 0.12 * eff;
    }

    const pop = n.population;
    const solFactor = 0.75 + n.sol / 180;
    demand.grain += pop * 0.58 * solFactor;
    demand.livestock += pop * 0.2 * (0.7 + n.sol / 140);
    demand.clothes += pop * 0.11 * solFactor;
    demand.furniture += pop * 0.035 * (0.6 + n.sol / 120);
    demand.electricity += pop * 0.24 * (0.8 + n.development / 180);
    demand.coal += pop * 0.04;
    demand.oil += pop * 0.035;
    demand.wood += pop * 0.015;

    const divs = n.divisions.length;
    demand.arms += divs * 0.1;
    demand.oil += divs * 0.035;
    demand.steel += divs * 0.025;
    demand.electricity += divs * 0.012;

    for (const item of n.construction) {
      const def = BUILDINGS[item.type];
      if (def?.buildGoods) {
        for (const [good, qty] of Object.entries(def.buildGoods)) demand[good] += qty * 0.16;
      }
    }

    const prices = {};
    const baseRatio = {};
    let weighted = 0, weight = 0;
    for (const g of GOOD_IDS) {
      const d = Math.max(0.01, demand[g]);
      baseRatio[g] = prod[g] / d;
      const base = GOODS[g].basePrice;
      prices[g] = round(base * clamp(1.28 - 0.46 * baseRatio[g], 0.55, 2.35), 1);
      weighted += baseRatio[g] * d;
      weight += d;
    }
    // 自动进口：用贸易能力补足国内缺口。小国不可能样样自给，
    // 但进口要花钱；国库越厚，能补的缺口越大。
    const imports = {};
    const tradeCap = Math.max(0.05, n.gdp * 0.0022);
    let wantedCost = 0;
    for (const g of GOOD_IDS) {
      const shortfall = Math.max(0, demand[g] - prod[g]);
      if (shortfall <= 0) continue;
      imports[g] = shortfall;
      wantedCost += shortfall * prices[g] * 0.0016;
    }
    const importScale = wantedCost > tradeCap ? tradeCap / wantedCost : 1;
    let importCost = 0;
    const supply = { ...prod };
    for (const g of Object.keys(imports)) {
      imports[g] = round(imports[g] * importScale, 2);
      importCost += imports[g] * prices[g] * 0.0016;
      supply[g] += imports[g];
      if (imports[g] <= 0) delete imports[g];
    }
    importCost = round(importCost, 4);

    const ratio = {};
    weighted = 0; weight = 0;
    for (const g of GOOD_IDS) {
      const d = Math.max(0.01, demand[g]);
      ratio[g] = supply[g] / d;
      weighted += ratio[g] * d;
      weight += d;
    }
    const avgRatio = weight ? weighted / weight : 1;
    const shortages = GOOD_IDS.filter(g => demand[g] > 0.05 && ratio[g] < 0.82).sort((a, b) => ratio[a] - ratio[b]);
    const effectiveRatio = clamp(avgRatio, 0.55, 1.25);
    const growth = clamp(
      0.0013 + (effectiveRatio - 1) * 0.0042 + (n.stability - 50) * 0.000012 +
      (n.development - 50) * 0.000009 - (n.corruption / 100) * 0.0008,
      -0.018, 0.032
    );
    if (!initial) {
      n.gdp = round(n.gdp * (1 + growth), 3);
      n.population = round(n.population * (1 + 0.00065), 3);
    }
    const targetSol = clamp(
      22 + avgRatio * 38 + n.development * 0.14 - n.corruption * 0.09 +
      (n.laws.welfare === 'social' ? 4 : n.laws.welfare === 'universal' ? 7 : 0),
      8, 92
    );
    n.base.sol = clamp100(n.base.sol + (targetSol - n.sol) * (initial ? 0.5 : 0.06));
    n.base.corruption = clamp100(n.base.corruption + (this._targetCorruption(n) - n.corruption) * 0.02);
    n.base.stability = clamp100(n.base.stability + (n.legitimacy - 50) * 0.006 + (n.sol - 50) * 0.008 - (n.corruption - 18) * 0.004);
    n.economy = {
      production: this._roundMap(prod), demand: this._roundMap(demand),
      imports: this._roundMap(imports), importCost,
      prices, supplyRatio: this._roundMap(ratio, 3), gdpGrowth: round(growth * 100, 2),
      shortages
    };

    // 粮食安全：谷物/牲畜/衣物三项加权；长期缺口会触发饥荒并直接减少人口。
    const foodRatio = clamp((ratio.grain * 0.62 + ratio.livestock * 0.28 + ratio.clothes * 0.10), 0, 2);
    let famine = n.famine || { level: 0, months: 0 };
    if (!initial && foodRatio < 0.90) {
      famine.months += 1;
      famine.level = foodRatio < 0.60 ? 3 : foodRatio < 0.75 ? 2 : 1;
      const loss = famine.level === 3 ? 0.006 : famine.level === 2 ? 0.003 : 0.0012;
      n.population = round(Math.max(0.05, n.population * (1 - loss)), 3);
      n.base.stability = clamp100(n.base.stability - famine.level * 0.35);
      n.base.legitimacy = clamp100(n.base.legitimacy - famine.level * 0.22);
      if (famine.months === 1 || famine.months % 6 === 0) {
        this.addLog(n.id, `粮食缺口扩大，${n.name}进入${['', '轻度', '严重', '全面'][famine.level]}饥荒。`, 'economy');
      }
    } else if (!initial) {
      famine.months = Math.max(0, famine.months - 1);
      if (famine.months === 0) famine.level = 0;
    }
    n.famine = famine;
    n.foodRatio = round(foodRatio, 3);

    n.industry = clamp(round((n.def.industry || 30) * (1 + (mods.factoryOutput || 0) * 0.55) +
      prod.machinery * 0.5 + prod.steel * 0.3, 1), 0, 220);
    this.updateBudget(n);
    this.recompute(n);
    return n.economy;
  }

  _targetCorruption(n) {
    let target = 16 + (100 - n.development) * 0.16;
    if (n.laws.bureaucracy === 'merit' || n.laws.bureaucracy === 'digital') target -= 5;
    if (n.laws.speech === 'strict') target += 5;
    if (n.laws.economy === 'planned') target += 4;
    return clamp(target, 5, 80);
  }

  _roundMap(obj, digits = 2) {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = round(v, digits);
    return out;
  }

  updateBudget(n) {
    const gdp = n.gdp;
    const corruptionFactor = 1 - n.corruption / 320;
    const revenue = gdp * (0.255 / 12) * (1 + (n.modifiers.taxMult || 0)) * corruptionFactor +
      gdp * (0.012 / 12) * (1 + (n.modifiers.tradeCapacity || 0)) +
      gdp * (0.008 / 12) * (n.laws.economy === 'planned' ? 1.6 : 1);
    const armyCost = n.divisions.length * 0.00062 + gdp * (0.006 / 12);
    const bureaucracy = gdp * (0.032 / 12) * (1 - (n.modifiers.admin || 0) * 0.1);
    const education = gdp * (0.028 / 12) * (1 + (n.modifiers.education || 0) * 0.2);
    const health = gdp * (0.024 / 12) * (n.laws.healthcare === 'universal' ? 1.25 : 1);
    const welfare = gdp * (0.03 / 12) * (n.laws.welfare === 'social' ? 1.35 : n.laws.welfare === 'poor' ? 0.6 : 1);
    const infrastructure = gdp * (0.018 / 12);
    const subsidies = gdp * (0.008 / 12);
    const interest = gdp * n.debt * 0.045 / 12;
    const trade = n.economy?.importCost || 0;
    const expense = armyCost + bureaucracy + education + health + welfare + infrastructure +
      subsidies + interest + trade;
    const balance = revenue - expense;
    n.treasury = round(n.treasury + balance, 4);
    if (n.treasury < 0) {
      n.debt = round(clamp(n.debt + (-n.treasury / gdp), 0, 2.5), 3);
      n.treasury = 0;
      n.base.stability = clamp100(n.base.stability - 0.35);
    } else if (n.treasury > gdp * 0.35) {
      n.treasury = gdp * 0.35;
    }
    if (n.debt > 1.15) {
      n.base.stability = clamp100(n.base.stability - 0.5);
      n.base.corruption = clamp100(n.base.corruption + 0.15);
    }
    n.economy.budget = {
      revenue: round(revenue, 4), expense: round(expense, 4), balance: round(balance, 4),
      army: round(armyCost, 4), bureaucracy: round(bureaucracy, 4),
      education: round(education, 4), health: round(health, 4),
      welfare: round(welfare, 4), infrastructure: round(infrastructure, 4),
      subsidies: round(subsidies, 4), interest: round(interest, 4), trade: round(trade, 4)
    };
  }

  /* ---------------- 建造 ---------------- */
  canBuild(n, tileIndex, type) {
    const tile = this.tile(tileIndex);
    const def = BUILDINGS[type];
    if (!tile || !def || !tile.land) return { ok: false, reason: '无效地块' };
    if (tile.controller !== n.id) return { ok: false, reason: '不控制该省' };
    if ((tile.buildings?.[type] || 0) >= def.maxLevel) return { ok: false, reason: '已达最高等级' };
    const terrainOk = def.terrain.includes(tile.terrain) || (def.terrain.includes('coast') && tile.coastal);
    if (!terrainOk) return { ok: false, reason: '地形不适合' };
    if (def.resource) {
      let ok = tile.resource === def.resource;
      if (def.resource === 'arable') ok = tile.resource === 'arable' || ['plains', 'forest', 'marsh'].includes(tile.terrain);
      if (def.resource === 'pasture') ok = tile.resource === 'pasture' || ['plains', 'hills', 'desert', 'tundra'].includes(tile.terrain);
      if (def.resource === 'forest') ok = tile.resource === 'forest' || ['forest', 'taiga', 'jungle'].includes(tile.terrain);
      if (!ok) return { ok: false, reason: '缺少所需资源' };
    }
    return { ok: true };
  }

  startConstruction(n, tileIndex, type) {
    const check = this.canBuild(n, tileIndex, type);
    if (!check.ok) return check;
    const def = BUILDINGS[type];
    const money = def.cost * 0.00006;
    if (n.treasury < money) return { ok: false, reason: '国库不足' };
    n.treasury = round(n.treasury - money, 4);
    n.construction.push({
      id: `b_${this._seq++}`, country: n.id, tile: tileIndex, type,
      progress: 0, cost: def.cost, started: this.day
    });
    this.addLog(n.id, `${n.name} 在 ${this.tile(tileIndex).name} 开始建造${def.name}。`, 'build');
    return { ok: true, money };
  }

  advanceConstruction(n) {
    if (!n.construction.length) return;
    const points = (6 + n.industry * 0.65 + n.development * 0.09) * (1 + (n.modifiers.constructionSpeed || 0));
    const per = points / Math.max(1, n.construction.length);
    for (const item of [...n.construction]) {
      item.progress += per;
      if (item.progress >= item.cost) {
        const tile = this.tile(item.tile);
        if (tile && tile.controller === n.id) {
          tile.buildings[item.type] = clamp((tile.buildings[item.type] || 0) + 1, 0, BUILDINGS[item.type].maxLevel);
          if (item.type === 'fort') tile.fort = tile.buildings.fort;
          this.stats.buildingsBuilt++;
          this.addLog(n.id, `${tile.name} 的${BUILDINGS[item.type].name}建成。`, 'build');
        }
        n.construction = n.construction.filter(x => x.id !== item.id);
      }
    }
  }

  /* ---------------- 科技/国策 ---------------- */
  availableTechs(n) {
    return TECH_IDS.filter(id => {
      if (n.research.completed.includes(id)) return false;
      if (n.research.active.some(a => a.id === id)) return false;
      const t = TECHNOLOGIES[id];
      return (t.requires || []).every(r => n.research.completed.includes(r));
    });
  }

  startResearch(n, techId) {
    if (!TECHNOLOGIES[techId] || n.research.completed.includes(techId)) return false;
    if (n.research.active.length >= n.research.slots) return false;
    if (n.research.active.some(a => a.id === techId)) return false;
    const tech = TECHNOLOGIES[techId];
    if ((tech.requires || []).some(r => !n.research.completed.includes(r))) return false;
    n.research.active.push({ id: techId, progress: 0 });
    this.addLog(n.id, `${n.name} 开始研究「${tech.name}」。`, 'tech');
    return true;
  }

  advanceResearch(n) {
    if (!n.research.active.length) return;
    const points = (1.8 + n.development * 0.055 + n.education * 0.035) * (1 + (n.modifiers.researchSpeed || 0));
    const per = points / n.research.active.length;
    for (const item of [...n.research.active]) {
      const tech = TECHNOLOGIES[item.id];
      item.progress += per;
      if (item.progress >= tech.cost) {
        n.research.completed.push(item.id);
        n.research.active = n.research.active.filter(x => x.id !== item.id);
        this.addLog(n.id, `${n.name} 完成科技「${tech.name}」。`, 'tech');
        this.recompute(n);
      }
    }
  }

  startFocus(n, focusId) {
    if (n.focus.active) return false;
    if (n.focus.completed.includes(focusId)) return false;
    const f = this.getFocusTree(n).find(x => x.id === focusId);
    if (!f) return false;
    if ((f.requires || []).some(r => !n.focus.completed.includes(r))) return false;
    n.focus.active = focusId;
    n.focus.progress = 0;
    this.addLog(n.id, `${n.name} 开始推进国策「${f.name}」。`, 'focus');
    return true;
  }

  advanceFocus(n) {
    if (!n.focus.active) return;
    const f = this.getFocusTree(n).find(x => x.id === n.focus.active);
    if (!f) { n.focus.active = null; return; }
    n.focus.progress++;
    if (n.focus.progress >= f.days) {
      n.focus.completed.push(f.id);
      n.focus.active = null;
      n.focus.progress = 0;
      this.addLog(n.id, `${n.name} 完成国策「${f.name}」。`, 'focus');
      this.applyEffects(n, f.effects, `国策：${f.name}`);
    }
  }

  /* ---------------- 政治 ---------------- */
  updatePolitics(n, initial = false) {
    if (!initial) n.pp = clamp(n.pp + n.ppGain, 0, 500);
    for (const gid of GROUP_IDS) {
      const g = n.groups[gid];
      const affinity = (IDEOLOGIES[n.ideology]?.affinity?.[gid] || 1);
      const targetSupport = clamp(42 + (n.stability - 50) * 0.22 + (affinity - 1) * 18 - (n.corruption - 20) * 0.12 + (n.sol - 50) * 0.08, 5, 92);
      g.support = clamp100(g.support + (targetSupport - g.support) * 0.06);
      const radicalTarget = clamp(30 + (n.sol < 40 ? 20 : 0) + (g.support < 35 ? 12 : 0) + (n.corruption - 20) * 0.25 - (n.stability - 50) * 0.25, 2, 95);
      g.radicalism = clamp100(g.radicalism + (radicalTarget - g.radicalism) * 0.04);
      const raw = (g.support + 20) * (0.55 + g.popShare * 1.5) * (0.75 + affinity * 0.35);
      g.clout = Math.max(0.5, raw);
    }
    this._normalizeClout(n);
    const legitimacyTarget = clamp(48 + (n.stability - 50) * 0.4 - (n.corruption - 20) * 0.35 + (n.sol - 50) * 0.2 + (n.laws.elections === 'universal' ? 5 : 0), 5, 95);
    n.base.legitimacy = clamp100(n.base.legitimacy + (legitimacyTarget - n.legitimacy) * 0.045);
    let warTarget = 28;
    if (n.atWar.length) {
      const wars = this.wars.filter(w => w.active && (w.attackers.includes(n.id) || w.defenders.includes(n.id)));
      let ownCas = 0, enemyCas = 0, ownLost = 0, enemyLost = 0;
      for (const w of wars) {
        const foe = w.attackers.includes(n.id) ? w.defenders[0] : w.attackers[0];
        ownCas += w.casualties?.[n.id] || 0;
        enemyCas += w.casualties?.[foe] || 0;
        ownLost += w.lost?.[n.id] || 0;
        enemyLost += w.lost?.[foe] || 0;
      }
      const score = wars.reduce((s, w) => s + (w.score?.[n.id] || 0), 0);
      warTarget = clamp(50 + (enemyCas - ownCas) / 12000 + (enemyLost - ownLost) * 2.2 + (score > 10 ? 6 : score < -10 ? -8 : 0), 5, 95);
    }
    n.base.warSupport = clamp100(n.base.warSupport + (warTarget - n.warSupport) * 0.035);
    n.base.stability = clamp100(n.base.stability + (n.legitimacy - 50) * 0.004 - (n.corruption - 18) * 0.003);
    this.recompute(n);
    const failingState = n.stability <= 8 && n.legitimacy <= 20;
    n.flags.lowOrderMonths = failingState ? (n.flags.lowOrderMonths || 0) + 1 : 0;
    if (n.id === this.playerId && !this.gameOver && n.flags.lowOrderMonths >= 6) {
      this.addLog(n.id, '秩序崩溃：连续半年财政、治安与合法性同时失控，政府失去对国家的控制。', 'crisis');
      this.endGame('collapse');
      return;
    }
    if (!initial && n.democratic && n.electionCycle > 0 &&
      isYearStart(this.day) && (dateFromDay(this.day).y - START_YEAR) % n.electionCycle === 0) {
      this.runElection(n);
    }
  }

  runElection(n) {
    const ruling = n.parties.find(p => p.name === n.rulingParty) || n.parties[0];
    if (!ruling) return null;
    const swing = (n.stability - 50) * 0.12 + (n.sol - 50) * 0.08 - (n.corruption - 20) * 0.12 + (this.rng.next() - 0.5) * 8;
    ruling.support = clamp(ruling.support + swing, 5, 65);
    const others = n.parties.filter(p => p !== ruling);
    for (const p of others) p.support = clamp(p.support - swing / Math.max(1, others.length) + (this.rng.next() - 0.5) * 2, 3, 60);
    const total = sum(n.parties.map(p => p.support)) || 1;
    for (const p of n.parties) p.support = round(p.support / total * 100, 1);
    const winner = [...n.parties].sort((a, b) => b.support - a.support)[0];
    const changed = winner.name !== ruling.name;
    n.rulingParty = winner.name;
    if (changed) {
      const party = PARTIES[winner.key] || null;
      n.leader.name = winner.leader || n.leader.name;
      n.leader.title = n.leaderTitle;
      n.leader.bio = `${winner.name}领袖，于${dateFromDay(this.day).y}年大选后出任${n.leaderTitle}。`;
      if (party?.ideology && IDEOLOGIES[party.ideology]) n.ideology = party.ideology;
    }
    n.lastElection = {
      year: dateFromDay(this.day).y,
      winner: winner.name,
      changed,
      turnout: round(58 + (n.democratic ? 8 : 0) + (n.stability - 50) * 0.12, 1),
      support: round(winner.support, 1)
    };
    n.lastElectionYear = n.lastElection.year;
    if (n.id === this.playerId) {
      if (changed) {
        n.base.stability = clamp100(n.base.stability - 8);
        n.base.legitimacy = clamp100(n.base.legitimacy - 6);
        n.pp = clamp(n.pp - 60, 0, 500);
        n.flags.lameDuck = true;
        this.addLog(n.id, `大选结果：${winner.name} 胜出，${ruling.name} 失去执政权。你的任期提前结束。`, 'election');
        this.endGame('election');
      } else {
        n.base.legitimacy = clamp100(n.base.legitimacy + 5);
        n.pp = clamp(n.pp + 25, 0, 500);
        n.flags.lameDuck = false;
        this.addLog(n.id, `大选结果：${winner.name} 继续执政。`, 'election');
      }
    }
    this.recompute(n);
    return { winner: winner.name, changed };
  }

  _triggerLawEvent(n, key, opt) {
    const tpl = LAW_EVENTS[key];
    if (!tpl) return;
    const text = (tpl.text || '')
      .replaceAll('{law}', LAWS[key]?.name || key)
      .replaceAll('{option}', opt.name)
      .replaceAll('{country}', n.name)
      .replaceAll('{leader}', n.leader?.name || '领袖');
    const event = {
      id: `law_${key}_${this.day}`, title: tpl.title, category: '法律',
      text, options: tpl.options, lawEvent: true
    };
    if (n.id === this.playerId) {
      this.pendingEvents.push({ event, nationId: n.id });
    } else {
      const pick = this.rng.pick(tpl.options);
      this.applyEffects(n, pick.effects, `法律事件：${tpl.title}`);
      this.addLog(n.id, `${n.name}：${tpl.title} → ${pick.label}`, 'law');
    }
  }

  enactLaw(n, key, optionId) {
    const law = LAWS[key];
    const opt = law?.options.find(o => o.id === optionId);
    if (!law || !opt) return { ok: false, reason: '无效法律' };
    if (n.laws[key] === optionId) return { ok: false, reason: '已是现行法律' };
    const cost = Math.round(opt.cost * (1 + (n.modifiers.lawCost || 0)));
    if (n.pp < cost) return { ok: false, reason: `政治资本不足（需要 ${cost}）` };
    let supportScore = 0;
    for (const [gid, v] of Object.entries(opt.support || {})) supportScore += (n.groups[gid]?.clout || 0) * v / 100;
    for (const [gid, v] of Object.entries(opt.oppose || {})) supportScore += (n.groups[gid]?.clout || 0) * v / 100;
    n.pp -= cost;
    n.laws[key] = optionId;
    let newPolity = null;
    if (key === 'constitution') {
      newPolity = this.lawToPolity(optionId);
      if (!newPolity) return { ok: false, reason: '该宪法选项没有对应政体' };
    }
    this.applyEffects(n, opt.effects, `法律：${law.name}`);
    if (newPolity) {
      n.polity = newPolity;
      this.updateIdentity(n);
      if (n.democratic) {
        n.nextElection = this.day + n.electionCycle * 365;
      } else {
        n.nextElection = null;
      }
    }
    for (const [gid, v] of Object.entries(opt.support || {})) {
      if (n.groups[gid]) n.groups[gid].support = clamp100(n.groups[gid].support + v * 0.5);
    }
    for (const [gid, v] of Object.entries(opt.oppose || {})) {
      if (n.groups[gid]) {
        n.groups[gid].support = clamp100(n.groups[gid].support + v * 0.5);
        n.groups[gid].radicalism = clamp100(n.groups[gid].radicalism + Math.abs(v) * 0.35);
      }
    }
    if (supportScore < -8) n.base.stability = clamp100(n.base.stability - 5);
    if (supportScore > 12) n.base.legitimacy = clamp100(n.base.legitimacy + 3);
    this._normalizeClout(n);
    this.stats.lawsPassed++;
    this.recompute(n);
    this.updateEconomy(n, true);
    this.addLog(n.id, `${n.name} 通过法律改革：${law.name} → ${opt.name}。`, 'law');
    this._triggerLawEvent(n, key, opt);
    return { ok: true, cost, supportScore, formal: n.formal, leaderTitle: n.leaderTitle };
  }

  /* ---------------- 外交 ---------------- */
  improveRelations(n, targetId) {
    const t = this.nations[targetId];
    if (!t || targetId === n.id) return { ok: false, reason: '无效目标' };
    if (n.pp < 20) return { ok: false, reason: '政治资本不足' };
    n.pp -= 20;
    n.relation[targetId] = clamp(n.relation[targetId] + 5, -100, 100);
    t.relation[n.id] = clamp(t.relation[n.id] + 4, -100, 100);
    this.addLog(n.id, `${n.name} 与 ${t.name} 的关系有所改善。`, 'diplo');
    return { ok: true };
  }

  formAlliance(n, targetId) {
    const t = this.nations[targetId];
    if (!t || targetId === n.id) return { ok: false, reason: '无效目标' };
    if (n.allies.includes(targetId)) return { ok: false, reason: '已经是盟友' };
    if (n.atWar.includes(targetId)) return { ok: false, reason: '正在交战' };
    if ((n.relation[targetId] || 0) < 60) return { ok: false, reason: '关系需达到 60' };
    if (n.pp < 30) return { ok: false, reason: '政治资本不足（需要 30）' };
    n.pp -= 30;
    n.allies.push(targetId);
    t.allies.push(n.id);
    n.relation[targetId] = clamp(n.relation[targetId] + 10, -100, 100);
    t.relation[n.id] = clamp(t.relation[n.id] + 10, -100, 100);
    this.addLog(n.id, `${n.name} 与 ${t.name} 缔结同盟。`, 'diplo');
    return { ok: true };
  }

  declareWar(n, targetId) {
    const t = this.nations[targetId];
    if (!t || targetId === n.id) return { ok: false, reason: '无效目标' };
    if (n.atWar.includes(targetId)) return { ok: false, reason: '已处于战争状态' };
    if (n.allies.includes(targetId)) return { ok: false, reason: '不能对盟友宣战' };
    if ((n.truce[targetId] || 0) > this.day) return { ok: false, reason: '停战协议尚未到期' };
    if (n.warSupport < 18) return { ok: false, reason: '战争支持不足' };
    const war = {
      id: `war_${this._seq++}`, attacker: n.id, defender: targetId,
      attackers: [n.id], defenders: [targetId], startDay: this.day,
      score: { [n.id]: 0, [targetId]: 0 }, casualties: {}, lost: {}, gained: {}, battles: [], active: true
    };
    n.atWar.push(targetId); t.atWar.push(n.id);
    for (const allyId of t.allies) {
      const ally = this.nations[allyId];
      if (ally && !ally.atWar.includes(n.id) && ally.relation[t.id] > 35) {
        war.defenders.push(allyId); ally.atWar.push(n.id); n.atWar.push(allyId);
      }
    }
    this.wars.push(war);
    this.worldTension = clamp(this.worldTension + 9, 0, 100);
    n.base.warSupport = clamp100(n.base.warSupport + 6);
    t.base.warSupport = clamp100(t.base.warSupport + 12);
    this.addLog(n.id, `${n.name} 向 ${t.name} 宣战。`, 'war');
    return { ok: true, war };
  }

  warScore(a, b) {
    const aId = typeof a === 'string' ? a : a?.id;
    const bId = typeof b === 'string' ? b : b?.id;
    const A = this.nations[aId], B = this.nations[bId];
    if (!A || !B) return 0;
    const war = this.wars.find(w => w.active &&
      ((w.attackers.includes(aId) && w.defenders.includes(bId)) ||
        (w.defenders.includes(aId) && w.attackers.includes(bId))));
    if (war) {
      const base = (war.score?.[aId] || 0) - (war.score?.[bId] || 0);
      const cas = (war.casualties?.[bId] || 0) - (war.casualties?.[aId] || 0);
      return round(base + cas / 50000, 1);
    }
    let score = 0;
    for (const t of B.tiles) if (t.controller === aId) score += t.capital ? 12 : 1.5;
    for (const t of A.tiles) if (t.controller === bId) score -= t.capital ? 12 : 1.5;
    return round(score, 1);
  }

  peaceTerms(n, targetId) {
    const t = this.nations[targetId];
    const war = this.wars.find(w => w.active && (
      (w.attackers.includes(n.id) && w.defenders.includes(targetId)) ||
      (w.defenders.includes(n.id) && w.attackers.includes(targetId))
    ));
    if (!t || !war) return null;
    const score = this.warScore(n, t);
    const occupied = t.tiles.filter(x => x.controller === n.id && x.owner === t.id);
    const cedable = occupied.filter(x => !x.capital);
    const capitalOccupied = !!(t.capitalTile && t.capitalTile.controller === n.id);
    const maxCede = score >= 10 ? Math.min(cedable.length, Math.max(1, Math.floor(score / 10))) : 0;
    return {
      war, score, occupied, cedable, capitalOccupied, maxCede,
      canDemand: n.warSupport >= 35 && score >= 10,
      canCapitulate: score >= 40 && capitalOccupied,
      reparations: score >= 15 ? round(t.gdp * 0.03, 2) : 0,
      canWhite: score > -20
    };
  }

  proposePeace(n, targetId, terms = {}) {
    const t = this.nations[targetId];
    const info = this.peaceTerms(n, targetId);
    if (!t || !info) return { ok: false, reason: '没有进行中的战争' };

    if (terms.white) {
      if (!info.canWhite) return { ok: false, reason: '对方拒绝白和：你并未处于可接受的地位' };
      this.endWar(info.war);
      this.stats.peaceTreaties++;
      this.addLog(n.id, `${n.name} 与 ${t.name} 白和，双方归还占领地。`, 'diplo');
      return { ok: true, white: true, score: info.score, take: 0, transferred: [], reparations: 0 };
    }

    if (terms.capitulate) {
      if (!info.canCapitulate) return { ok: false, reason: '尚未攻占首都或战争分数不足（需 40）' };
      const victimName = t.name;
      this.annexNation(t.id, n.id);
      this.stats.peaceTreaties++;
      this.addLog(n.id, `${n.name} 迫使 ${victimName} 投降，${t.formal}并入版图。`, 'diplo');
      return { ok: true, capitulated: true, score: info.score, take: 0, transferred: [], reparations: 0 };
    }

    if (!info.canDemand) return { ok: false, reason: `战争支持度或战争分数不足（支持 ${round(n.warSupport, 0)}/35，分数 ${round(info.score, 0)}/10）` };
    const cede = Math.min(info.maxCede,
      terms.cede === undefined ? info.maxCede : Math.max(0, Number(terms.cede) || 0));
    const transferred = [];
    for (let i = 0; i < cede; i++) {
      const tile = info.cedable[i];
      if (!tile) break;
      this.transferProvince(tile, n.id);
      transferred.push(tile.name);
    }
    let reparations = 0;
    if (terms.reparations && info.reparations > 0) {
      reparations = info.reparations;
      t.treasury = round(Math.max(0, t.treasury - reparations), 3);
      n.treasury = round(n.treasury + reparations, 3);
    }
    this.endWar(info.war, n.id);
    this.stats.peaceTreaties++;
    this.addLog(n.id, `${n.name} 与 ${t.name} 签署和平协议${transferred.length ? `，获得 ${transferred.length} 个省` : ''}${reparations ? `，赔款 ${fmtMoney(reparations)}` : ''}。`, 'diplo');
    return { ok: true, score: info.score, take: transferred.length, transferred, reparations };
  }

  endWar(war, winnerId = null) {
    war.active = false;
    const participants = new Set([...(war.attackers || []), ...(war.defenders || [])]);
    // 归还所有未被割让的占领地；若双方仍有别的战争，则不归还。
    for (const t of this.world.landTiles) {
      if (!participants.has(t.owner) || !participants.has(t.controller) || t.owner === t.controller) continue;
      const other = this.wars.some(w => w.active && w !== war && (
        (w.attackers.includes(t.controller) && w.defenders.includes(t.owner)) ||
        (w.defenders.includes(t.controller) && w.attackers.includes(t.owner))
      ));
      if (!other) t.controller = t.owner;
    }
    for (const battle of this.battles) {
      if (battle.warId === war.id || participants.has(battle.attacker) || participants.has(battle.defender)) {
        battle.active = false;
      }
    }
    for (const id of participants) {
      const n = this.nations[id];
      if (!n) continue;
      n.atWar = n.atWar.filter(x => !participants.has(x));
      for (const other of participants) if (other !== id) n.truce[other] = this.day + 365;
      if (n.capitalTile && n.capitalTile.controller === n.id) n.flags.capitalOccupied = false;
      n.divisions.forEach(d => { if (d.battle) d.battle = null; });
    }
    this.battles = this.battles.filter(b => b.active);
    this.stateVersion = (this.stateVersion || 0) + 1;
    if (winnerId && this.nations[winnerId]) this.nations[winnerId].base.warSupport = clamp100(this.nations[winnerId].base.warSupport + 4);
  }

  /* ---------------- 军事 ---------------- */
  moveDivision(n, divId, targetIndex) {
    const div = n.divisions.find(d => d.id === divId);
    const target = this.tile(targetIndex);
    if (!div || !target || !target.land) return { ok: false, reason: '无效单位或目标' };
    if (div.battle) return { ok: false, reason: '部队正在交战' };
    const from = this.tile(div.province);
    if (!from || !from.neighbors.includes(targetIndex)) return { ok: false, reason: '目标不相邻' };
    if (target.controller !== n.id) {
      if (!n.atWar.includes(target.controller)) return { ok: false, reason: '未与该国交战' };
      this.startBattle(n, div, target);
      return { ok: true, battle: true };
    }
    div.movingTo = targetIndex;
    div.moveProgress = 0;
    return { ok: true };
  }

  startBattle(n, div, tile) {
    const defenderId = tile.controller;
    const defender = this.nations[defenderId];
    if (!defender) { this.captureTile(n, tile); return null; }
    let battle = this.battles.find(b => b.province === tile.i && b.active);
    if (!battle) {
      const defs = defender.divisions.filter(d => d.province === tile.i && !d.battle);
      if (!defs.length) {
        this.captureTile(n, tile);
        div.province = tile.i; div.movingTo = null;
        return null;
      }
      battle = {
        id: `bt_${this._seq++}`, province: tile.i, attacker: n.id, defender: defenderId,
        attackers: [div.id], defenders: defs.map(d => d.id), days: 0, maxDays: 10,
        active: true, startDay: this.day,
        warId: this.wars.find(w => w.active && w.attackers.includes(n.id) && w.defenders.includes(defenderId))?.id || null,
        log: [], atkLoss: 0, defLoss: 0
      };
      this.battles.push(battle);
      for (const d of defs) d.battle = battle.id;
    } else if (!battle.attackers.includes(div.id)) {
      battle.attackers.push(div.id);
    }
    div.battle = battle.id;
    return battle;
  }

  captureTile(n, tile) {
    if (!tile) return;
    const old = this.nations[tile.controller];
    if (tile.capital && old && old.id !== n.id) {
      // 首都只占领，不自动吞并；吞并只能通过和谈“吞并”条款。
      old.flags.capitalOccupied = true;
      tile.controller = n.id;
      tile.unrest = clamp((tile.unrest || 0) + 20, 0, 100);
      const war = this.wars.find(w => w.active && (
        (w.attackers.includes(n.id) && w.defenders.includes(old.id)) ||
        (w.defenders.includes(n.id) && w.attackers.includes(old.id))
      ));
      if (war) {
        const gain = 12;
        war.score[n.id] = round((war.score[n.id] || 0) + gain, 1);
        war.score[old.id] = round((war.score[old.id] || 0) - gain, 1);
      }
      this.addLog(n.id, `${n.name} 占领 ${old.name} 首都 ${tile.name}；${old.name} 尚未投降，需通过和谈决定其命运。`, 'war');
      this.commitNation(n, { economy: true });
      this.commitNation(old, { economy: true });
      this.stateVersion = (this.stateVersion || 0) + 1;
      return;
    }
    if (old && old.id !== n.id) {
      const war = this.wars.find(w => w.active && (
        (w.attackers.includes(n.id) && w.defenders.includes(old.id)) ||
        (w.defenders.includes(n.id) && w.attackers.includes(old.id))
      ));
      if (war) {
        const gain = 1 + (tile.victoryPoints || 0) * 0.5;
        war.score[n.id] = round((war.score[n.id] || 0) + gain, 1);
        war.score[old.id] = round((war.score[old.id] || 0) - gain, 1);
        war.lost = war.lost || {};
        war.gained = war.gained || {};
        war.lost[old.id] = (war.lost[old.id] || 0) + 1;
        war.gained[n.id] = (war.gained[n.id] || 0) + 1;
      }
    }
    tile.controller = n.id;
    tile.unrest = clamp((tile.unrest || 0) + 12, 0, 100);
    this.stats.provincesCaptured++;
    if (old) old.statsProvincesLost = (old.statsProvincesLost || 0) + 1;
    this.addLog(n.id, `${n.name} 控制了 ${tile.name}。`, 'war');
    this.commitNation(n, { economy: true });
    if (old) this.commitNation(old, { economy: true });
    this.stateVersion = (this.stateVersion || 0) + 1;
  }

  resolveBattles() {
    for (const battle of [...this.battles]) {
      if (!battle.active) continue;
      const atk = this.nations[battle.attacker];
      const def = this.nations[battle.defender];
      if (!atk || !def) { battle.active = false; continue; }
      const attackers = battle.attackers.map(id => this.findDivision(id)).filter(d => d && d.hp > 0);
      const defenders = battle.defenders.map(id => this.findDivision(id)).filter(d => d && d.hp > 0);
      const tile = this.tile(battle.province);
      if (!attackers.length) { this._endBattle(battle, false); continue; }
      if (!defenders.length) { this._endBattle(battle, true); continue; }
      const atkPower = sum(attackers.map(d => this._divPower(d, atk, false)));
      const defPower = sum(defenders.map(d => this._divPower(d, def, true)));
      const terrain = TERRAIN_DEFENSE[tile.terrain] || 1;
      const fort = 1 + (tile.fort || 0) * 0.08;
      const atkRoll = atkPower * (0.84 + this.rng.next() * 0.32);
      const defRoll = defPower * terrain * fort * (0.84 + this.rng.next() * 0.32);
      const defOrgLoss = (atkRoll / (defRoll + 35)) * 13;
      const defHpLoss = (atkRoll / (defRoll + 35)) * 3.2;
      const atkOrgLoss = (defRoll / (atkRoll + 35)) * 11;
      const atkHpLoss = (defRoll / (atkRoll + 35)) * 2.7;
      for (const d of defenders) {
        d.org = clamp(d.org - defOrgLoss / Math.max(1, defenders.length), 0, 100);
        d.hp = clamp(d.hp - defHpLoss / Math.max(1, defenders.length), 0, 100);
        d.entrench = clamp((d.entrench || 0) + 1, 0, 20);
      }
      for (const d of attackers) {
        d.org = clamp(d.org - atkOrgLoss / Math.max(1, attackers.length), 0, 100);
        d.hp = clamp(d.hp - atkHpLoss / Math.max(1, attackers.length), 0, 100);
      }
      battle.days++;
      battle.atkLoss = (battle.atkLoss || 0) + atkHpLoss * attackers.length * 12;
      battle.defLoss = (battle.defLoss || 0) + defHpLoss * defenders.length * 12;
      const defBroken = defenders.every(d => d.hp <= 0 || d.org <= 2);
      const atkBroken = attackers.every(d => d.hp <= 0 || d.org <= 2);
      if (defBroken) this._endBattle(battle, true);
      else if (atkBroken) this._endBattle(battle, false);
      else if (battle.days >= (battle.maxDays || 10)) {
        // 十日会战：按剩余组织/兵力判定，避免无限期拉锯。
        const atkLeft = attackers.reduce((s, d) => s + d.hp * (0.4 + d.org / 140), 0);
        const defLeft = defenders.reduce((s, d) => s + d.hp * (0.4 + d.org / 140), 0) * (terrain * fort);
        this._endBattle(battle, atkLeft > defLeft * 0.9);
      }
    }
  }

  _divPower(div, n, defending) {
    const t = DIVISION_TEMPLATES[div.template] || DIVISION_TEMPLATES.infantry;
    const gen = n.generals.find(g => g.id === div.general);
    const skill = gen ? (defending ? gen.defense : gen.attack) : 2;
    const base = defending ? t.defense : t.attack;
    return base *
      (0.55 + div.hp / 180) *
      (0.55 + div.org / 180) *
      (0.75 + div.supply / 320) *
      (1 + div.experience / 220) *
      (1 + skill * 0.035) *
      (defending ? 1 + (n.modifiers.armyDefense || 0) : 1 + (n.modifiers.armyAttack || 0)) *
      (1 + (n.air || 0) / 900) *
      (div.encircled ? 0.55 : 1);
  }

  _endBattle(battle, attackerWon) {
    battle.active = false;
    const tile = this.tile(battle.province);
    const atk = this.nations[battle.attacker];
    const def = this.nations[battle.defender];
    const war = battle.warId ? this.wars.find(w => w.id === battle.warId) : null;
    if (war) {
      war.casualties = war.casualties || {};
      war.casualties[battle.attacker] = (war.casualties[battle.attacker] || 0) + Math.round(battle.atkLoss || 0);
      war.casualties[battle.defender] = (war.casualties[battle.defender] || 0) + Math.round(battle.defLoss || 0);
      war.battles = war.battles || [];
      war.battles.push({ id: battle.id, day: this.day, province: battle.province, attackerWon, atkLoss: Math.round(battle.atkLoss || 0), defLoss: Math.round(battle.defLoss || 0) });
    }
    const attackers = battle.attackers.map(id => this.findDivision(id)).filter(d => d);
    const defenders = battle.defenders.map(id => this.findDivision(id)).filter(d => d);
    for (const d of [...attackers, ...defenders]) d.battle = null;
    if (attackerWon && tile) {
      this.stats.battlesWon++;
      this.captureTile(atk, tile);
      for (const d of attackers) {
        if (d.hp <= 0) { this._destroyDivision(d); continue; }
        d.province = tile.i; d.movingTo = null; d.org = clamp(d.org + 6, 0, 100);
      }
      for (const d of defenders) {
        if (d.hp <= 0) { this._destroyDivision(d); continue; }
        const retreat = this._retreatTile(d, def);
        if (retreat) { d.province = retreat.i; d.org = clamp(d.org - 15, 0, 100); }
        else this._destroyDivision(d);
      }
      const favorable = (battle.defLoss || 0) >= (battle.atkLoss || 0);
      if (atk) atk.base.warSupport = clamp100(atk.base.warSupport + (favorable ? 1.8 : -1.2));
      if (def) def.base.warSupport = clamp100(def.base.warSupport + (favorable ? -1.2 : 1.2));
      this.addLog(atk?.id, `${atk?.name || ''} 在 ${tile.name} 赢得战斗。`, 'war');
    } else {
      this.stats.battlesLost++;
      for (const d of attackers) {
        if (d.hp <= 0) { this._destroyDivision(d); continue; }
        const retreat = this._retreatTile(d, atk);
        if (retreat) { d.province = retreat.i; d.org = clamp(d.org - 12, 0, 100); }
        else this._destroyDivision(d);
      }
      if (tile) this.addLog(def?.id, `${def?.name || ''} 守住了 ${tile.name}。`, 'war');
    }
    this.battles = this.battles.filter(b => b.id !== battle.id);
    if (def) this.recompute(def);
    if (atk) this.recompute(atk);
  }

  _destroyDivision(div) {
    const n = this.nations[div.country];
    if (!n) return;
    n.divisions = n.divisions.filter(d => d.id !== div.id);
    this.stats.divisionsLost++;
  }

  _retreatTile(div, n) {
    const from = this.tile(div.province);
    if (!from) return null;
    const options = from.neighbors.map(i => this.tile(i)).filter(t =>
      t && t.land && (t.controller === n.id || t.owner === n.id) &&
      !this.battles.some(b => b.province === t.i && b.active)
    );
    return options[0] || null;
  }

  advanceMilitary() {
    for (const n of Object.values(this.nations)) {
      for (const div of n.divisions) {
        if (div.battle) continue;
        if (div.movingTo !== null) {
          const target = this.tile(div.movingTo);
          const tpl = DIVISION_TEMPLATES[div.template] || DIVISION_TEMPLATES.infantry;
          const speed = tpl.speed * (1 + (n.modifiers.armySpeed || 0)) * (target?.terrain === 'mountain' ? 0.55 : 1);
          div.moveProgress += speed * 0.32;
          if (div.moveProgress >= 1) {
            if (!target || !target.land) { div.movingTo = null; continue; }
            if (target.controller !== n.id) {
              if (n.atWar.includes(target.controller)) {
                div.movingTo = null;
                this.startBattle(n, div, target);
              } else div.movingTo = null;
            } else {
              div.province = target.i;
              div.movingTo = null;
              div.entrench = 0;
            }
          }
        } else {
          div.entrench = clamp((div.entrench || 0) + 0.15, 0, 20);
        }
      }
    }
    if (this.day % 7 === 0) this.updateSupplyAll();
    if (this.day % 12 === 0) this.aiMilitary();
  }

  /* ---------------- 海军：巡航、封锁、登陆 ---------------- */
  startNavalPatrol(n, seaId, ratio = 0.6) {
    if (!this._seaById(seaId)) return { ok: false, reason: '无效海域' };
    if (this.navalPower(n) < 20) return { ok: false, reason: '海军力量不足' };
    n.navyForce.patrols = (n.navyForce.patrols || []).filter(p => p.sea !== seaId);
    n.navyForce.patrols.push({ sea: seaId, ratio: clamp(ratio, 0.2, 1), since: this.day });
    for (const sh of n.navyForce.ships) if (sh.type !== 'transport') { sh.status = 'patrol'; sh.sea = seaId; }
    this.addLog(n.id, `${n.name} 向${this._seaById(seaId).name}派出巡航舰队。`, 'navy');
    return { ok: true };
  }

  stopNavalPatrol(n, seaId) {
    n.navyForce.patrols = (n.navyForce.patrols || []).filter(p => p.sea !== seaId);
    for (const sh of n.navyForce.ships) if (sh.sea === seaId) { sh.status = 'port'; sh.sea = null; }
    return { ok: true };
  }

  planInvasion(n, tileIndex) {
    const target = this.tile(tileIndex);
    if (!target || !target.land || !target.coastal) return { ok: false, reason: '目标必须是沿海省份' };
    if (target.controller === n.id) return { ok: false, reason: '目标已由本国控制' };
    if (!n.atWar.includes(target.controller)) return { ok: false, reason: '未与该国交战' };
    if (n.navyForce.invasion) return { ok: false, reason: '已有登陆计划在执行' };
    const transports = n.navyForce.ships.filter(s => s.type === 'transport' && s.hp > 0).length;
    if (transports < 1) return { ok: false, reason: '缺少运输舰' };
    const divisions = n.divisions.filter(d => !d.battle && !d.movingTo && (d.template === 'marine' || d.template === 'infantry')).slice(0, 2);
    if (!divisions.length) return { ok: false, reason: '没有可用的登陆部队' };
    const sea = this.nearestSea(target);
    if (!sea) return { ok: false, reason: '无法确定登陆海域' };
    n.navyForce.invasion = {
      target: target.i, sea: sea.id, days: 0, divisions: divisions.map(d => d.id),
      transports, started: this.day
    };
    this.addLog(n.id, `${n.name} 开始筹划在 ${target.name} 登陆（约 7 天）。`, 'navy');
    return { ok: true, invasion: n.navyForce.invasion };
  }

  cancelInvasion(n) {
    if (!n.navyForce.invasion) return { ok: false };
    n.navyForce.invasion = null;
    this.addLog(n.id, `${n.name} 取消了登陆计划。`, 'navy');
    return { ok: true };
  }

  advanceNaval(n) {
    const f = n.navyForce;
    if (!f) return;
    // 登陆：7 天后靠岸，若敌方舰队优势过大则取消。
    if (f.invasion) {
      const inv = f.invasion;
      inv.days++;
      const own = this.navalPower(n) * 0.55;
      const enemy = this._seaEnemyStrength(inv.sea, n);
      if (enemy > own * 1.8 && this.rng.chance(0.45)) {
        this.addLog(n.id, `${n.name} 的登陆船队在${this._seaById(inv.sea)?.name || '外海'}遭到拦截，行动取消。`, 'navy');
        f.invasion = null;
      } else if (inv.days >= 7) {
        const tile = this.tile(inv.target);
        const defender = this.nations[tile?.controller];
        if (!tile || !defender || !n.atWar.includes(defender.id)) {
          f.invasion = null;
        } else {
          for (const id of inv.divisions) {
            const div = this.findDivision(id);
            if (!div || div.hp <= 0) continue;
            div.province = tile.i;
            div.movingTo = null;
            div.org = clamp(div.org - 8, 0, 100);
            this.startBattle(n, div, tile);
          }
          this.addLog(n.id, `${n.name} 在 ${tile.name} 登陆，海军陆战队建立滩头。`, 'navy');
          f.invasion = null;
        }
      }
    }
    // 巡航舰队与敌方巡逻舰队每周碰撞一次。
    if (this.day % 7 === 0 && f.patrols?.length) {
      for (const p of [...f.patrols]) {
        const enemy = this._seaEnemyStrength(p.sea, n);
        if (enemy <= 0) continue;
        const own = this.navalPower(n) * p.ratio;
        const ratio = own / Math.max(1, enemy);
        if (ratio > 1.25) {
          n.base.warSupport = clamp100(n.base.warSupport + 0.6);
          this.addLog(n.id, `${n.name} 在${this._seaById(p.sea)?.name || '海域'}取得海上优势。`, 'navy');
        } else if (ratio < 0.65) {
          n.base.warSupport = clamp100(n.base.warSupport - 0.8);
          const ship = this.rng.pick(f.ships.filter(s => s.type !== 'transport' && s.hp > 0));
          if (ship) ship.hp = clamp(ship.hp - this.rng.int(8, 22), 0, ship.maxHp);
          this.addLog(n.id, `${n.name} 的巡航舰队在${this._seaById(p.sea)?.name || '海域'}受挫。`, 'navy');
        }
      }
    }
  }

  /* ---------------- 空军：制空、近距支援、战略轰炸 ---------------- */
  startAirMission(n, wingId, mission, targetId = null) {
    const wing = n.airForce?.wings.find(w => w.id === wingId);
    if (!wing || wing.strength <= 0) return { ok: false, reason: '机队不可用' };
    const allowed = ['standby', 'superiority', 'cas', 'bombing', 'recon'];
    if (!allowed.includes(mission)) return { ok: false, reason: '无效任务' };
    if (mission !== 'standby') {
      if (!targetId && mission === 'bombing') return { ok: false, reason: '需要选择轰炸目标' };
      if (targetId) {
        const target = this.nations[targetId];
        if (!target || !target.alive) return { ok: false, reason: '无效目标' };
        if (!n.atWar.includes(targetId)) return { ok: false, reason: '未与该国交战' };
      }
    }
    wing.mission = mission;
    wing.target = targetId;
    wing.status = mission === 'standby' ? 'ready' : 'mission';
    return { ok: true };
  }

  advanceAir(n) {
    const f = n.airForce;
    if (!f?.wings?.length) return;
    for (const wing of f.wings) {
      if (wing.strength <= 0 || wing.mission === 'standby') continue;
      const enemyTarget = wing.target ? this.nations[wing.target] : null;
      if (wing.mission === 'bombing' && enemyTarget) {
        // 战略轰炸：工业、GDP 与稳定，代价是自身损耗与关系恶化。
        const dmg = 0.0022 * (wing.strength / Math.max(1, wing.maxStrength));
        enemyTarget.gdp = round(Math.max(0.05, enemyTarget.gdp * (1 - dmg)), 3);
        enemyTarget.base.stability = clamp100(enemyTarget.base.stability - 0.25);
        enemyTarget.base.warSupport = clamp100(enemyTarget.base.warSupport - 0.18);
        wing.strength = clamp(wing.strength - this.rng.int(0, 2), 0, wing.maxStrength);
        if (this.rng.chance(0.04)) {
          this.addLog(n.id, `${n.name} 的机队轰炸了 ${enemyTarget.name} 的工业区。`, 'air');
        }
      } else if (wing.mission === 'superiority') {
        const enemyAir = this.airPower(enemyTarget || n);
        wing.strength = clamp(wing.strength - (this.rng.chance(0.35) ? 1 : 0), 0, wing.maxStrength);
        n.base.warSupport = clamp100(n.base.warSupport + 0.04);
        if (enemyAir > this.airPower(n) * 1.2 && this.rng.chance(0.03)) {
          this.addLog(n.id, `${n.name} 的制空巡逻遭到优势敌机拦截。`, 'air');
        }
      } else if (wing.mission === 'cas') {
        const battles = this.battles.filter(b => b.active && (b.attacker === n.id || b.defender === n.id));
        for (const b of battles) {
          const enemyId = b.attacker === n.id ? b.defender : b.attacker;
          const enemy = this.nations[enemyId];
          if (enemy) enemy.base.warSupport = clamp100(enemy.base.warSupport - 0.08);
          b.casBonus = (b.casBonus || 0) + 0.02;
        }
        wing.strength = clamp(wing.strength - (this.rng.chance(0.25) ? 1 : 0), 0, wing.maxStrength);
      } else if (wing.mission === 'recon') {
        n.base.warSupport = clamp100(n.base.warSupport + 0.06);
        wing.strength = clamp(wing.strength - (this.rng.chance(0.2) ? 1 : 0), 0, wing.maxStrength);
      }
      // 地勤、备件与飞行员补充：长期任务仍会缓慢恢复，避免机队无故归零。
      if (wing.strength > 0 && wing.mission !== 'standby') {
        wing.strength = clamp(wing.strength + 0.22, 0, wing.maxStrength);
      }
      if (wing.strength <= 0) wing.status = 'destroyed';
    }
  }

  /* ---------------- 核：计划、投送 ---------------- */
  canStartNuke(n) {
    return n.research.completed.includes('nuc_2') && !n.nukeState.project && !n.nukeState.completed && !n.nukeState.used;
  }

  startNukeProject(n) {
    if (!this.canStartNuke(n)) return { ok: false, reason: '尚未解锁核弹头科技，或项目已存在' };
    if (n.pp < NUKE_PROJECT.costPp) return { ok: false, reason: '政治资本不足' };
    const cost = n.gdp * NUKE_PROJECT.costMoney;
    if (n.treasury < cost) return { ok: false, reason: '国库不足' };
    n.pp -= NUKE_PROJECT.costPp;
    n.treasury = round(n.treasury - cost, 3);
    n.nukeState.project = { days: 0, started: this.day, cost };
    this.addLog(n.id, `${n.name} 启动国家核计划。`, 'nuke');
    return { ok: true };
  }

  advanceNuke(n) {
    const s = n.nukeState;
    if (!s?.project) return;
    s.project.days++;
    if (s.project.days >= NUKE_PROJECT.days) {
      s.project = null;
      s.completed = true;
      n.base.warSupport = clamp100(n.base.warSupport + 8);
      this.addLog(n.id, `${n.name} 完成核武器化，世界为之震动。`, 'nuke');
      this.worldTension = clamp((this.worldTension || 0) + 12, 0, 100);
    }
  }

  launchNuke(n, tileIndex) {
    const s = n.nukeState;
    if (!s?.completed || s.used) return { ok: false, reason: '没有可用的核弹头' };
    const tile = this.tile(tileIndex);
    if (!tile || !tile.land) return { ok: false, reason: '无效目标' };
    if (tile.controller === n.id) return { ok: false, reason: '不能轰炸本国领土' };
    const target = this.nations[tile.controller] || this.nations[tile.owner];
    if (!target || !n.atWar.includes(target.id)) return { ok: false, reason: '只能对交战国使用' };
    s.used = true;
    s.lastTarget = { tile: tile.i, nation: target.id, day: this.day };
    // 目标省与相邻省的人员、建筑、部队损失。
    const hit = [tile, ...tile.neighbors.map(i => this.tile(i)).filter(Boolean)].filter(t => t.land);
    for (const t of hit) {
      for (const d of target.divisions.filter(x => x.province === t.i)) {
        d.hp = clamp(d.hp - this.rng.int(45, 75), 0, 100);
        d.org = clamp(d.org - 60, 0, 100);
        if (d.hp <= 0) this._destroyDivision(d);
      }
      for (const k of Object.keys(t.buildings || {})) {
        if (t.buildings[k] > 0 && this.rng.chance(0.55)) t.buildings[k] = Math.max(0, t.buildings[k] - 1);
      }
      t.unrest = clamp((t.unrest || 0) + 35, 0, 100);
      t.nuked = this.day;
    }
    target.population = round(target.population * 0.97, 2);
    target.gdp = round(target.gdp * 0.9, 3);
    target.base.stability = clamp100(target.base.stability - 18);
    target.base.legitimacy = clamp100(target.base.legitimacy - 12);
    for (const other of Object.values(this.nations)) {
      if (other.id === n.id) continue;
      other.relation[n.id] = clamp((other.relation[n.id] || 0) - 28, -100, 100);
    }
    this.worldTension = clamp((this.worldTension || 0) + 30, 0, 100);
    this.addLog(null, `核打击：${n.name} 对 ${target.name} 的 ${tile.name} 使用了核武器。`, 'nuke');
    this.checkAchievements();
    return { ok: true, target: tile.name };
  }

  /* ---------------- 请愿 ---------------- */
  checkPetitions(n) {
    if (this.day < 30 || this.rng.chance(0.86)) return;
    if ((n.petitions || []).length >= 2) return;
    const pool = PETITIONS.filter(p => {
      const g = n.groups[p.group];
      return g && g.support >= p.minSupport && !(n.petitions || []).some(x => x.id === p.id);
    });
    if (!pool.length) return;
    const p = this.rng.pick(pool);
    n.petitions.push({ id: p.id, day: this.day, title: p.title, desc: p.desc, group: p.group });
    this.addLog(n.id, `${n.name} 出现请愿：${p.title}。`, 'politics');
  }

  resolvePetition(n, index, accept) {
    const p = n.petitions[index];
    if (!p) return { ok: false };
    const def = PETITIONS.find(x => x.id === p.id);
    if (def) {
      const eff = accept ? def.effects.accept : def.effects.decline;
      this.applyEffects(n, eff, `请愿：${p.title}`);
      this.addLog(n.id, `${n.name} 对“${p.title}”${accept ? '作出让步' : '拒绝让步'}。`, 'politics');
    }
    n.petitions.splice(index, 1);
    return { ok: true };
  }

  /* ---------------- 贸易路线 ---------------- */
  proposeTrade(n, targetId, good, amount = 2) {
    const t = this.nations[targetId];
    if (!t || !t.alive || targetId === n.id) return { ok: false, reason: '无效目标' };
    if (n.atWar.includes(targetId)) return { ok: false, reason: '交战国之间无法通商' };
    if (!GOODS[good]) return { ok: false, reason: '无效商品' };
    if ((n.relation[targetId] || 0) < 20) return { ok: false, reason: '关系不足（需要 20）' };
    if ((n.tradeRoutes || []).some(r => r.partner === targetId && r.good === good)) return { ok: false, reason: '已有同类路线' };
    if (n.pp < 10) return { ok: false, reason: '政治资本不足' };
    n.pp -= 10;
    n.tradeRoutes.push({
      id: `tr_${this._seq++}`, partner: targetId, good,
      amount: clamp(amount, 1, 5), since: this.day, active: true
    });
    t.relation[n.id] = clamp((t.relation[n.id] || 0) + 3, -100, 100);
    this.addLog(n.id, `${n.name} 与 ${t.name} 签署${GOODS[good].name}贸易路线。`, 'trade');
    return { ok: true };
  }

  advanceTrade(n) {
    for (const r of n.tradeRoutes || []) {
      const t = this.nations[r.partner];
      if (!t || !t.alive || n.atWar.includes(r.partner)) { r.active = false; continue; }
      const price = GOODS[r.good]?.basePrice || 20;
      n.treasury = round(n.treasury + price * r.amount * 0.012, 4);
      t.treasury = round(t.treasury + price * r.amount * 0.008, 4);
      n.relation[r.partner] = clamp((n.relation[r.partner] || 0) + 0.1, -100, 100);
    }
    n.tradeRoutes = (n.tradeRoutes || []).filter(r => r.active);
  }

  cancelTrade(n, id) {
    const i = (n.tradeRoutes || []).findIndex(r => r.id === id);
    if (i < 0) return { ok: false, reason: '路线不存在' };
    n.tradeRoutes.splice(i, 1);
    this.addLog(n.id, `${n.name} 终止了一条贸易路线。`, 'trade');
    return { ok: true };
  }

  updateSupplyAll() {
    for (const n of Object.values(this.nations)) {
      const cap = n.capitalTile;
      if (!cap) continue;
      const dist = new Map([[cap.i, 0]]);
      const queue = [cap.i];
      const maxDist = 10 + Math.round((n.modifiers.supplyRange || 0) * 30);
      while (queue.length) {
        const cur = queue.shift();
        const d = dist.get(cur);
        if (d >= maxDist) continue;
        const t = this.tile(cur);
        if (!t) continue;
        for (const ni of t.neighbors) {
          const nt = this.tile(ni);
          if (!nt || !nt.land || dist.has(ni)) continue;
          if (nt.controller !== n.id && !n.allies.includes(nt.controller)) continue;
          dist.set(ni, d + 1);
          queue.push(ni);
        }
      }
      for (const div of n.divisions) {
        if (div.battle) continue;
        const t = this.tile(div.province);
        if (!t) continue;
        const d = dist.get(t.i);
        const supply = d === undefined ? 18 : clamp(100 - d * 6, 20, 100);
        div.supply = round(supply, 1);
        div.encircled = d === undefined;
        if (supply < 35) {
          div.org = clamp(div.org - 0.55, 0, 100);
          if (supply < 20) div.hp = clamp(div.hp - 0.12, 0, 100);
        }
        if (div.encircled) {
          div.org = clamp(div.org - 0.35, 0, 100);
          div.hp = clamp(div.hp - 0.08, 0, 100);
        }
      }
      n.military.supply = round(avg(n.divisions.map(d => d.supply)) || 0, 1);
    }
  }

  aiMilitary() {
    for (const n of Object.values(this.nations)) {
      if (n.id === this.playerId || !n.atWar.length) continue;
      const enemies = n.atWar.map(id => this.nations[id]).filter(Boolean);
      for (const div of n.divisions) {
        if (div.battle || div.movingTo !== null) continue;
        if (this.rng.chance(0.25)) continue;
        const from = this.tile(div.province);
        if (!from) continue;
        const targets = from.neighbors.map(i => this.tile(i)).filter(t =>
          t && t.land && t.controller !== n.id && n.atWar.includes(t.controller)
        );
        if (targets.length) this.moveDivision(n, div.id, this.rng.pick(targets).i);
        else {
          const friendly = from.neighbors.map(i => this.tile(i)).filter(t => t && t.land && t.controller === n.id);
          if (friendly.length && this.rng.chance(0.35)) {
            const t = this.rng.pick(friendly);
            div.movingTo = t.i; div.moveProgress = 0;
          }
        }
      }
      if (enemies.length && this.rng.chance(0.15)) {
        const target = this.rng.pick(enemies);
        const score = this.warScore(n, target);
        // 战败的 AI 会求和/投降；战胜的 AI 只向非玩家对手索取有限条件，
        // 对玩家保持“可谈判”而不是单方面吞并。
        if (score < -10) {
          const enemyTerms = this.peaceTerms(target, n.id);
          if (enemyTerms && enemyTerms.canCapitulate) {
            this.proposePeace(target, n.id, { capitulate: true });
            this.addLog(n.id, `${n.name} 首都失守，向 ${target.name} 投降。`, 'war');
          } else if (score > -20 && this.rng.chance(0.2)) {
            const ownTerms = this.peaceTerms(n, target.id);
            if (ownTerms && ownTerms.canWhite) this.proposePeace(n, target.id, { white: true });
          }
        } else if (score > 25 && this.rng.chance(0.2)) {
          const terms = this.peaceTerms(n, target.id);
          if (!terms) continue;
          if (target.id === this.playerId) continue; // 对玩家不单方面强加和约；由玩家在和谈界面提出
          if (terms.canDemand) {
            this.proposePeace(n, target.id, { cede: Math.min(1, terms.maxCede) });
          } else if (terms.canWhite) {
            this.proposePeace(n, target.id, { white: true });
          }
        }
      }
    }
  }

  /* ---------------- 事件 ---------------- */
  checkEvents(force = false) {
    if (!force && this.day < 45) return;
    if (this.pendingEvents.length >= 2) return;
    if (!force && !this.rng.chance(0.45)) return;
    const pool = [];
    for (const ev of EVENTS) {
      if (this.player.eventCooldowns[ev.id] > this.day) continue;
      try { if (!ev.condition(this.player)) continue; } catch { continue; }
      pool.push(ev);
    }
    if (!pool.length) return;
    const total = sum(pool.map(e => e.weight || 1));
    let roll = this.rng.next() * total;
    let chosen = pool[0];
    for (const e of pool) { roll -= (e.weight || 1); if (roll <= 0) { chosen = e; break; } }
    this.player.eventCooldowns[chosen.id] = this.day + 180;
    this.pendingEvents.push({ eventId: chosen.id, nationId: this.playerId });
    // AI 事件自动结算，让世界保持变化
    if (this.rng.chance(0.7)) {
      const ai = this.rng.pick(Object.values(this.nations).filter(x => x.id !== this.playerId));
      const aiPool = EVENTS.filter(e => {
        if (e.category === '国家') return false;
        try { return e.condition(ai) && (ai.eventCooldowns[e.id] || 0) <= this.day; } catch { return false; }
      });
      if (aiPool.length) {
        const ev = this.rng.pick(aiPool);
        const opt = this.rng.pick(ev.options);
        ai.eventCooldowns[ev.id] = this.day + 180;
        this.applyEffects(ai, opt.effects, `事件：${ev.title}`);
        this.addLog(ai.id, `${ai.name}：${ev.title} → ${opt.label}`, 'event');
      }
    }
  }

  getEventText(event, n) {
    return (event.text || '')
      .replaceAll('{country}', n.name)
      .replaceAll('{leader}', n.leader?.name || '领袖')
      .replaceAll('{capital}', n.capital || '首都');
  }

  resolveEvent(index, optionIndex) {
    const item = this.pendingEvents[index];
    if (!item) return false;
    const ev = item.event || EVENTS.find(e => e.id === item.eventId);
    const n = this.nations[item.nationId];
    if (!ev || !n) { this.pendingEvents.splice(index, 1); return false; }
    const opt = ev.options[clamp(optionIndex, 0, ev.options.length - 1)];
    this.applyEffects(n, opt.effects, `事件：${ev.title}`);
    this.pendingEvents.splice(index, 1);
    this.stats.eventsResolved++;
    this.addLog(n.id, `${ev.title}：${opt.label}`, 'event');
    if (ev.chain) {
      n.flags[`chain_${ev.chain}`] = true;
      if (n.id === this.playerId) this.player.eventCooldowns[ev.id] = 999999;
      if (ev.next) this.pendingEvents.push({ eventId: ev.next, nationId: n.id });
    }
    this.checkAchievements();
    return true;
  }

  /* ---------------- 成就/分数 ---------------- */
  checkAchievements() {
    if (this.cheated) return;
    for (const a of ACHIEVEMENTS) {
      if (this.achievements.includes(a.id)) continue;
      try {
        if (a.check(this)) this.achievements.push(a.id);
      } catch { /* 条件尚未满足 */ }
    }
  }

  computeScore(n = this.player) {
    const perCapita = n.gdp / Math.max(0.1, n.population);
    const techs = n.research.completed.length;
    const provinces = n.tiles.length;
    const score = n.gdp * 2.2 + perCapita * 4 + n.sol * 3 + n.stability * 2.2 +
      n.legitimacy * 1.4 + techs * 5 + n.divisions.length * 0.4 + provinces * 0.25 +
      n.allies.length * 10 + this.achievements.length * 8;
    return round(score, 1);
  }

  /* ---------------- 每日/每月 ---------------- */
  tick() {
    if (this.gameOver) return false;
    this.day++;
    if (this.day >= TOTAL_DAYS) {
      this.endGame('time');
      return false;
    }
    for (const n of Object.values(this.nations)) {
      this.advanceResearch(n);
      this.advanceFocus(n);
    }
    this.advanceMilitary();
    for (const n of Object.values(this.nations)) {
      this.advanceNaval(n);
      this.advanceAir(n);
      this.advanceNuke(n);
    }
    this.resolveBattles();
    if (isMonthStart(this.day)) {
      for (const n of Object.values(this.nations)) {
        this.advanceConstruction(n);
        this.updateEconomy(n);
        this.updatePolitics(n);
        this.advanceTrade(n);
        this.checkPetitions(n);
        this.aiMonthly(n);
      }
      this.updateDiplomacy();
      this.updateWorldTension();
      this.checkAchievements();
      this.player.score = this.computeScore(this.player);
    }
    if (this.day % 14 === 0) this.checkEvents();
    if (this.day % 60 === 0) {
      const d = dateFromDay(this.day);
      this.addLog(null, `${d.y} 年 ${d.m} 月。`, 'era');
    }
    return true;
  }

  aiMonthly(n) {
    if (n.id === this.playerId) return;
    // 自动建造
    if (n.construction.length < 2 && n.treasury > n.gdp * 0.02) {
      const need = this._aiBuildNeed(n);
      if (need) {
        const candidates = n.tiles.filter(t => this.canBuild(n, t.i, need).ok);
        if (candidates.length) {
          const t = this.rng.pick(candidates);
          this.startConstruction(n, t.i, need);
        }
      }
    }
    // 自动研究
    if (n.research.active.length < n.research.slots) {
      const avail = this.availableTechs(n).sort((a, b) => TECHNOLOGIES[a].cost - TECHNOLOGIES[b].cost);
      if (avail.length) this.startResearch(n, avail[0]);
    }
    // 自动国策
    if (!n.focus.active) {
      const tree = this.getFocusTree(n).filter(f => !n.focus.completed.includes(f.id) && (f.requires || []).every(r => n.focus.completed.includes(r)));
      if (tree.length) this.startFocus(n, tree[Math.floor(this.rng.next() * Math.min(3, tree.length))].id);
    }
    // 偶发法律改革（AI 不改宪法，避免政体随机漂移）
    if (n.pp > 160 && this.rng.chance(0.1)) {
      const key = this.rng.pick(LAW_IDS.filter(k => k !== 'constitution'));
      const law = LAWS[key];
      const options = law.options.filter(o => o.id !== n.laws[key]);
      if (options.length) this.enactLaw(n, key, this.rng.pick(options).id);
    }
  }

  _aiBuildNeed(n) {
    const eco = n.economy;
    if ((eco.supplyRatio?.grain ?? 1) < 0.9) return 'farm';
    if ((eco.supplyRatio?.electricity ?? 1) < 0.9) return 'power_plant';
    if (n.atWar.length && (eco.supplyRatio?.arms ?? 1) < 0.9) return 'arms_factory';
    if ((eco.supplyRatio?.steel ?? 1) < 0.9) return 'steel_mill';
    if (n.debt > 0.8) return null;
    const pool = ['farm', 'power_plant', 'clothing_factory', 'machine_works', 'railroad', 'administration', 'university'];
    return this.rng.pick(pool);
  }

  updateDiplomacy() {
    const all = Object.values(this.nations);
    for (const a of all) {
      for (const b of all) {
        if (a.id >= b.id) continue;
        let drift = 0;
        if (a.bloc === b.bloc) drift += 0.4;
        if (a.atWar.includes(b.id)) drift -= 2;
        if (a.sanctions.includes(b.id)) drift -= 0.6;
        a.relation[b.id] = clamp(a.relation[b.id] + drift + (this.rng.next() - 0.5) * 0.4, -100, 100);
        b.relation[a.id] = clamp(b.relation[a.id] + drift + (this.rng.next() - 0.5) * 0.4, -100, 100);
      }
    }
    // AI 战争决策
    for (const n of all) {
      if (n.id === this.playerId || n.atWar.length) continue;
      if (n.ai.aggression < 0.62) continue;
      if (this.rng.chance(0.04)) {
        const targets = all.filter(t => t.id !== n.id && !n.allies.includes(t.id) && !n.atWar.includes(t.id) && (n.truce[t.id] || 0) <= this.day);
        if (!targets.length) continue;
        const target = this.rng.pick(targets);
        const ratio = n.power / Math.max(1, target.power);
        if (ratio > 1.35 && this.worldTension > 30) this.declareWar(n, target.id);
      }
    }
  }

  updateWorldTension() {
    let tension = 18 + this.wars.filter(w => w.active).length * 12;
    for (const n of Object.values(this.nations)) tension += n.atWar.length * 1.2;
    this.worldTension = clamp(this.worldTension + (tension - this.worldTension) * 0.12, 0, 100);
  }

  endGame(reason = 'time') {
    if (this.gameOver) return;
    const n = this.player;
    const scores = Object.values(this.nations).map(x => ({ id: x.id, name: x.name, score: this.computeScore(x) })).sort((a, b) => b.score - a.score);
    const rank = scores.findIndex(x => x.id === n.id) + 1;
    this.player.score = this.computeScore(n);
    const titleMap = { time: '十年任期结束', election: '大选失败', collapse: '政权崩溃', defeat: '首都陷落' };
    const textMap = {
      time: `${n.name} 走过了决定性的十年。历史将如何评价你？`,
      election: `大选结果出炉，${n.name} 的执政权易手。你的时代提前落幕。`,
      collapse: `${n.name} 的秩序崩塌了。`,
      defeat: `${n.name} 的首都被敌军占领，国家陷入崩溃。`
    };
    this.gameOver = {
      type: ['time', 'election', 'collapse'].includes(reason) ? reason : 'defeat',
      title: titleMap[reason] || '国家崩溃',
      text: textMap[reason] || `${n.name} 的秩序崩塌了。`,
      day: this.day, score: this.player.score, rank, total: scores.length, scores
    };
    this.addLog(null, this.gameOver.title, 'era');
  }

  /* ---------------- 存档 ---------------- */
  serialize() {
    const saveNation = (n) => ({
      id: n.id, treasury: n.treasury, debt: n.debt, pp: n.pp, base: { ...n.base },
      gdp: n.gdp, population: n.population, industry: n.industry,
      laws: { ...n.laws }, groups: Object.fromEntries(GROUP_IDS.map(g => [g, {
        support: n.groups[g].support, clout: n.groups[g].clout, radicalism: n.groups[g].radicalism
      }])),
      parties: n.parties.map(p => ({ ...p })), rulingParty: n.rulingParty,
      allies: [...n.allies], atWar: [...n.atWar], truce: { ...n.truce },
      relation: { ...n.relation }, permanent: { ...n.permanent },
      research: { slots: n.research.slots, active: n.research.active.map(x => ({ ...x })), completed: [...n.research.completed] },
      focus: { active: n.focus.active, progress: n.focus.progress, completed: [...n.focus.completed] },
      construction: n.construction.map(x => ({ ...x })),
      military: { ...n.military }, flags: { ...n.flags },
      navyForce: {
        ...n.navyForce,
        ships: (n.navyForce.ships || []).map(s => ({ ...s })),
        patrols: (n.navyForce.patrols || []).map(p => ({ ...p })),
        invasion: n.navyForce.invasion ? { ...n.navyForce.invasion } : null
      },
      airForce: {
        ...n.airForce,
        wings: (n.airForce.wings || []).map(w => ({ ...w })),
        missions: (n.airForce.missions || []).map(m => ({ ...m }))
      },
      nukeState: { ...n.nukeState, project: n.nukeState.project ? { ...n.nukeState.project } : null },
      petitions: (n.petitions || []).map(p => ({ ...p })),
      tradeRoutes: (n.tradeRoutes || []).map(r => ({ ...r })),
      advisors: (n.advisors || []).map(a => ({ ...a })),
      advisorCooldown: { ...n.advisorCooldown },
      polity: n.polity, formal: n.formal, government: n.government,
      leaderTitle: n.leaderTitle, democratic: n.democratic, electionCycle: n.electionCycle,
      leader: { name: n.leader.name, title: n.leader.title, bio: n.leader.bio },
      ideology: n.ideology,
      capitalTile: n.capitalTile ? n.capitalTile.i : null,
      lastElection: n.lastElection ? { ...n.lastElection } : null,
      eventCooldowns: { ...n.eventCooldowns }, score: n.score,
      famine: n.famine ? { ...n.famine } : { level: 0, months: 0 }, foodRatio: n.foodRatio || 1
    });
    return {
      version: SAVE_VERSION, seed: this.seed, day: this.day, playerId: this.playerId,
      difficultyId: this.difficultyId, worldTension: this.worldTension, stats: { ...this.stats },
      seq: this._seq,
      devMode: this.devMode, cheated: this.cheated, devTimeScale: this.devTimeScale,
      logs: this.logs.slice(0, 120), achievements: [...this.achievements],
      gameOver: this.gameOver ? { ...this.gameOver } : null,
      nations: Object.fromEntries(Object.values(this.nations).map(n => [n.id, saveNation(n)])),
      provinces: this.world.landTiles.map(t => ({
        i: t.i, owner: t.owner, controller: t.controller,
        population: t.population, gdp: t.gdp,
        buildings: { ...(t.buildings || {}) }, fort: t.fort || 0,
        unrest: t.unrest || 0, supply: t.supply || 100, core: t.core
      })),
      divisions: this.allDivisions().map(d => ({ ...d })),
      wars: this.wars.filter(w => w.active).map(w => ({ ...w })),
      battles: this.battles.filter(b => b.active).map(b => ({ ...b })),
      pendingEvents: this.pendingEvents.map(x => ({ ...x }))
    };
  }

  static fromSave(data, world = null) {
    if (!data || data.version !== SAVE_VERSION) throw new Error('存档版本不兼容');
    const game = new Game({ countryId: data.playerId, difficulty: data.difficultyId, seed: data.seed, world });
    game.day = data.day;
    game.worldTension = data.worldTension;
    game.stats = { ...game.stats, ...data.stats };
    game.logs = data.logs || [];
    game.achievements = data.achievements || [];
    game.gameOver = data.gameOver || null;
    game.devMode = !!data.devMode;
    game.cheated = !!data.cheated;
    game.devTimeScale = data.devTimeScale || 1;
    game._seq = Math.max(1, Number(data.seq) || 1);
    for (const w of data.wars || []) {
      const n = Number(String(w.id || '').replace(/^war_/, ''));
      if (Number.isFinite(n)) game._seq = Math.max(game._seq, n + 1);
    }
    for (const [id, saved] of Object.entries(data.nations)) {
      const n = game.nations[id];
      if (!n) continue;
      Object.assign(n, {
        treasury: saved.treasury, debt: saved.debt, pp: saved.pp,
        base: { ...n.base, ...saved.base }, gdp: saved.gdp, population: saved.population,
        industry: saved.industry, laws: { ...n.laws, ...saved.laws },
        parties: saved.parties.map(p => ({ ...p })), rulingParty: saved.rulingParty,
        allies: [...saved.allies], atWar: [...saved.atWar], truce: { ...saved.truce },
        relation: { ...saved.relation }, permanent: { ...saved.permanent },
        research: {
          ...saved.research,
          active: (saved.research?.active || []).map(x => ({ ...x })),
          completed: [...(saved.research?.completed || [])]
        },
        focus: { ...saved.focus, completed: [...saved.focus.completed] },
        construction: saved.construction.map(x => ({ ...x })),
        military: { ...n.military, ...saved.military }, flags: { ...saved.flags },
        navyForce: saved.navyForce ? {
          ...n.navyForce,
          ships: (saved.navyForce.ships || []).map(s => ({ ...s })),
          patrols: (saved.navyForce.patrols || []).map(p => ({ ...p })),
          invasion: saved.navyForce.invasion ? { ...saved.navyForce.invasion } : null
        } : n.navyForce,
        airForce: saved.airForce ? {
          ...n.airForce,
          wings: (saved.airForce.wings || []).map(w => ({ ...w }))
        } : n.airForce,
        nukeState: saved.nukeState ? {
          ...n.nukeState, ...saved.nukeState,
          project: saved.nukeState.project ? { ...saved.nukeState.project } : null
        } : n.nukeState,
        petitions: (saved.petitions || []).map(p => ({ ...p })),
        tradeRoutes: (saved.tradeRoutes || []).map(r => ({ ...r })),
        advisors: (saved.advisors || []).map(a => ({ ...a })),
        advisorCooldown: { ...(saved.advisorCooldown || {}) },
        polity: saved.polity || n.polity,
        formal: saved.formal || n.formal,
        government: saved.government || n.government,
        leaderTitle: saved.leaderTitle || n.leaderTitle,
        leader: saved.leader ? { ...n.leader, ...saved.leader } : n.leader,
        ideology: saved.ideology || n.ideology,
        democratic: saved.democratic ?? n.democratic,
        electionCycle: saved.electionCycle ?? n.electionCycle,
        lastElection: saved.lastElection || n.lastElection || null,
        eventCooldowns: { ...saved.eventCooldowns }, score: saved.score,
        famine: saved.famine ? { ...saved.famine } : n.famine,
        foodRatio: typeof saved.foodRatio === 'number' ? saved.foodRatio : n.foodRatio
      });
      for (const g of GROUP_IDS) {
        if (saved.groups[g]) Object.assign(n.groups[g], saved.groups[g]);
      }
      if (saved.capitalTile !== null && saved.capitalTile !== undefined) {
        const ct = game.tile(saved.capitalTile);
        if (ct) n.capitalTile = ct;
      }
      n.divisions = [];
    }
    for (const p of data.provinces) {
      const t = game.tile(p.i);
      if (!t) continue;
      t.owner = p.owner; t.controller = p.controller;
      if (typeof p.population === 'number') t.population = p.population;
      if (typeof p.gdp === 'number') t.gdp = p.gdp;
      t.buildings = { ...p.buildings }; t.fort = p.fort;
      t.unrest = p.unrest; t.supply = p.supply; t.core = p.core;
    }
    // 重建国家 tile 引用；不信任存档中的 formal/title，全部按法律重算
    for (const n of Object.values(game.nations)) {
      const saved = data.nations[n.id];
      game.syncTerritory(n);
      n.alive = n.tiles.length > 0;
      n.annexed = !n.alive;
      game.updateIdentity(n);
      game.recompute(n);
      game.updateEconomy(n, true);
      game.updatePolitics(n, true);
      if (saved?.famine) n.famine = { ...saved.famine };
      if (typeof saved?.foodRatio === 'number') n.foodRatio = saved.foodRatio;
      if (n.id === game.playerId) game.player.score = game.computeScore(n);
    }
    for (const d of data.divisions) {
      const n = game.nations[d.country];
      if (n) n.divisions.push({ ...d });
    }
    game.wars = (data.wars || []).map(w => ({ ...w }));
    game.battles = (data.battles || []).map(b => ({ ...b }));
    game.pendingEvents = (data.pendingEvents || []).map(x => ({ ...x }));
    return game;
  }

  /* ---------------- 决策 ---------------- */
  canTakeDecision(n, decisionId) {
    const d = DECISIONS.find(x => x.id === decisionId);
    if (!d) return { ok: false, reason: '无效决策' };
    if ((n.flags[`dec_${d.id}`] || 0) > this.day) return { ok: false, reason: '仍在冷却' };
    if (n.pp < (d.cost.pp || 0)) return { ok: false, reason: '政治资本不足' };
    if (d.condition && !d.condition(n)) return { ok: false, reason: '条件不满足' };
    return { ok: true, decision: d };
  }

  takeDecision(n, decisionId) {
    const check = this.canTakeDecision(n, decisionId);
    if (!check.ok) return check;
    const d = check.decision;
    n.pp -= d.cost.pp || 0;
    if (d.cost.money) n.treasury = round(n.treasury - d.cost.money, 4);
    this.applyEffects(n, d.effects, `决策：${d.title}`);
    n.flags[`dec_${d.id}`] = this.day + d.cooldown;
    this.addLog(n.id, `${n.name} 推行决策「${d.title}」。`, 'decision');
    return { ok: true };
  }
}




