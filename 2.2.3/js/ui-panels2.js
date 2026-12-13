/* =========================================================
   大统领2：春秋纪元 — 面板与交互 第二部分
   军事 / 外交 / 科技 / 国策 / 决策 / 成就 / 账簿 /
   设置 / 百科 / 制作名单 / 菜单 / 存档 / 事件 / 结局 / 教程
   ========================================================= */
import {
  APP_VERSION, clamp, round, sum, fmt, fmtMoney, fmtPop, fmtSigned,
  dateFromDay, formatDateShort, esc, attr, svgIcon, storage
} from './core.js';
import { COUNTRIES, COUNTRY_LIST, CHARACTERS, getCharactersOf, ADVISORS } from './data-countries.js';
import {
  GOODS, BUILDINGS, LAWS, LAW_IDS, TECHNOLOGIES, TECH_IDS,
  GROUPS, GROUP_IDS, IDEOLOGIES, DIFFICULTIES, BLOCS, REGIONS
} from './data-core.js';
import {
  FOCUS_GENERIC, DECISIONS, EVENTS, ACHIEVEMENTS, TUTORIAL_STEPS
} from './content.js';
import { TERRAIN } from './data-map.js';
import { Game, DIVISION_TEMPLATES } from './sim.js';
import { NUKE_PROJECT } from './data-expansion.js';
import { UI } from './ui.js';

const SLOT_KEY = 'dutongling2_slots_v3';
const SETTINGS_KEY = 'dutongling2_settings_v3';

const ALIAS = {
  book: 'ledger', landmark: 'politics', sword: 'war', flask: 'research',
  target: 'focus', handshake: 'diplo', truck: 'trade', gem: 'coin',
  mountain: 'map', coins: 'economy', people: 'people', law: 'law',
  flag: 'flag', star: 'star', shield: 'shield', factory: 'factory'
};
const icon = (name, size = 16) => svgIcon(ALIAS[name] || name || 'dot', size);
const flag = (c, lg = false) =>
  `<span class="flag${lg ? ' lg' : ''}" style="--c1:${c.color};--c2:${c.accent}"></span>`;
const tag = (text, cls = '') => `<span class="tag ${cls}">${esc(text)}</span>`;
const pct = v => `${Math.round(Number(v) || 0)}%`;

const TECH_BRANCH = {
  industry: ['工业', '工厂、基建与资源'],
  military: ['军事', '陆军、海军与后勤'],
  society: ['社会', '福利、教育与稳定'],
  science: ['科学', '科研、电子与核能'],
  navy: ['海军', '造舰、航母与潜艇'],
  air: ['空军', '战机、轰炸机与支援'],
  nuclear: ['核', '核物理、反应堆与核弹头'],
  nuclear: ['核', '核物理、反应堆与弹头']
};
const FOCUS_BRANCH = {
  industry: ['工业', '产业与基建'],
  military: ['军事', '军队与国防'],
  politics: ['政治', '制度与民心'],
  unique: ['专属', '本国独特议程']
};
const EFFECT_LABEL = {
  stability: '稳定', legitimacy: '合法性', corruption: '腐败', sol: '生活水平',
  warSupport: '战争支持', education: '教育', infrastructure: '基建',
  politicalPower: '政治资本', ppGain: '政治资本/月', factoryOutput: '工厂产出',
  constructionSpeed: '建造速度', researchSpeed: '科研速度', taxMult: '税收',
  tradeCapacity: '贸易容量', resourceOutput: '资源产出', armyAttack: '陆军攻击',
  armyDefense: '陆军防御', armySpeed: '行军速度', supplyRange: '补给范围',
  relations: '关系', relationsAll: '全体关系', debt: '债务', treasury: '国库',
  armsOutput: '军工产出', admin: '行政效率', lawCost: '法律成本',
  warPenalty: '战争惩罚', manpower: '人力', equipment: '装备', stabilityMonthly: '稳定/月',
  pp: '政治资本', gdp: 'GDP', industry: '工业', food: '粮食', unrest: '动乱',
  radicalism: '激进', support: '支持', clout: '力量'
};

function section(title, en = '') {
  return `<div class="section-title">${esc(title)}${en ? `<span class="en">${esc(en)}</span>` : ''}</div>`;
}
function kpi(k, v, sub = '') {
  return `<div class="kpi"><div class="k">${esc(k)}</div><div class="v">${v}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ''}</div>`;
}
function effectText(effects) {
  if (!effects) return '无';
  const parts = [];
  for (const [k, v] of Object.entries(effects)) {
    if (k === 'groups' && v && typeof v === 'object') {
      for (const [g, n] of Object.entries(v)) parts.push(`${GROUPS[g]?.name || g} ${n > 0 ? '+' : ''}${n}`);
      continue;
    }
    if (typeof v !== 'number') continue;
    const label = EFFECT_LABEL[k] || k;
    const val = Math.abs(v) < 1
      ? `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`
      : `${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}`;
    parts.push(`${label} ${val}`);
  }
  return parts.length ? parts.join(' · ') : '无';
}
function progress(v, color = 'var(--gold)') {
  const val = clamp(Number(v) || 0, 0, 100);
  return `<span class="progress"><i style="width:${val}%;background:${color}"></i></span>`;
}
function relationColor(v) {
  return v >= 40 ? 'var(--green)' : v >= 0 ? 'var(--gold)' : 'var(--red-bright)';
}
function saveStamp(raw) {
  const data = raw?.data || raw;
  if (!data) return '空';
  try {
    const d = dateFromDay(data.day || 0);
    return `${d.y} 年 ${d.m} 月 · ${data.playerId ? (COUNTRIES[data.playerId]?.name || data.playerId) : '未知'}`;
  } catch (e) { return '已保存'; }
}

Object.assign(UI.prototype, {
  /* =========================================================
     军事
     ========================================================= */
  _modalMilitary() {
    try {
      return this._modalMilitaryBody();
    } catch (err) {
      console.error('[军事面板]', err);
      return this._modalShell({
        title: '军事', sub: '战争数据读取失败',
        body: `<div class="pane main"><div class="empty">战争数据损坏或不兼容。</div>
          <div class="hint-text">${esc(err.message || String(err))}</div></div>`,
        footer: '<button class="btn" data-close>关闭</button>', narrow: true
      });
    }
  },

  _modalMilitaryBody() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '军事', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const n = g.player;
    const tabs = [['divisions', '军'], ['templates', '编制'], ['wars', '战争'], ['navy', '海军'], ['air', '空军'], ['nuke', '核']];
    let tab = this.modalTab || 'divisions';
    if (!['divisions', 'templates', 'wars', 'navy', 'air', 'nuke'].includes(tab)) tab = 'divisions';
    const activeWars = (g.wars || []).filter(w => w && w.active &&
      ((w.attackers || []).includes(n.id) || (w.defenders || []).includes(n.id)));

    let body = '';
    if (tab === 'divisions') {
      const rows = n.divisions.map(d => {
        const tpl = DIVISION_TEMPLATES[d.template] || DIVISION_TEMPLATES.infantry;
        const tile = g.tile(d.province);
        const gen = n.generals.find(x => x.id === d.general);
        const status = d.battle ? '交战中' : d.movingTo != null ? '移动中' : '驻防';
        const statusColor = d.battle ? 'var(--red-bright)' : d.movingTo != null ? 'var(--gold)' : 'var(--green)';
        return `<tr>
          <td><button class="link-btn" data-division="${d.id}">${esc(d.name)}</button><div class="tiny">${esc(tpl.name)}</div></td>
          <td>${esc(tile?.name || '—')}</td>
          <td><div class="tiny">兵员 ${pct(d.hp)}</div>${progress(d.hp, d.hp > 60 ? 'var(--green)' : 'var(--red-bright)')}
              <div class="tiny">组织 ${pct(d.org)}</div>${progress(d.org, 'var(--gold)')}</td>
          <td>${pct(d.supply)}<div class="tiny">堑壕 ${Math.round(d.entrench || 0)}</div></td>
          <td><span class="tag" style="color:${statusColor}">${status}</span></td>
          <td>${esc(gen?.name || '—')}</td>
        </tr>`;
      }).join('');
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('军总数', n.divisions.length, `上限约 ${Math.round(n.army)}`)}
          ${kpi('总兵员', fmtPop(n.divisions.length * 12000), '按满编估算')}
          ${kpi('交战', g.battles.filter(b => b.active).length, '全球战场')}
          ${kpi('战争', activeWars.length, activeWars.length ? '国家处于战时' : '和平时期')}
        </div>
        ${section('军列表', 'DIVISIONS')}
        <table class="data compact"><thead><tr><th>部队</th><th>驻地</th><th>状态</th><th>补给</th><th>态势</th><th>将领</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="6" class="empty">没有部队。</td></tr>'}</tbody></table>
        <div class="hint-text">提示：在列表中点选军，然后在地图上点击相邻省份移动；对敌国省份点击即发起进攻。部队移动需要数天，山地会减速。</div>
      </div>`;
    } else if (tab === 'templates') {
      body = `<div class="pane main">
        ${section('军编制', 'TEMPLATES')}
        <div class="tech-grid">${Object.values(DIVISION_TEMPLATES).map(t => `
          <div class="tech-card">
            <div class="tech-head"><div class="tech-icon">${icon('sword', 18)}</div><div><div class="tech-name">${esc(t.name)}</div><div class="tiny">宽度 ${t.width} · 速度 ${t.speed}</div></div></div>
            <div class="tech-desc">${esc(t.desc || '')}</div>
            <div class="stat-line"><span>攻击 ${t.attack}</span><span>防御 ${t.defense}</span><span>组织 ${t.org}</span></div>
            <div class="stat-line"><span>兵员 ${t.hp}</span><span>装备 ${t.equipment}</span></div>
          </div>`).join('')}</div>
        <div class="hint-text">编制决定部队的攻防、宽度与行军速度。当前版本以现成编制为主，后续可在军工体系中解锁更多模板。</div>
      </div>`;
    } else if (tab === 'navy') {
      const f = n.navyForce || { ships: [], patrols: [], invasion: null };
      const ships = f.ships || [];
      const seas = (g.world?.seaZones || []);
      const seaRows = seas.map(sea => {
        const patrol = (f.patrols || []).find(p => p.sea === sea.id);
        const enemy = g._seaEnemyStrength ? Math.round(g._seaEnemyStrength(sea.id, n)) : 0;
        return `<tr>
          <td><b>${esc(sea.name)}</b><div class="tiny">${sea.tiles?.length || 0} 格水域</div></td>
          <td>${patrol ? '<span class="tag good">巡航中</span>' : '<span class="tag">未部署</span>'}</td>
          <td>${enemy ? `<span style="color:var(--red-bright)">${enemy}</span>` : '—'}</td>
          <td class="actions">${patrol
            ? `<button class="btn small" data-naval-stop="${sea.id}">撤回</button>`
            : `<button class="btn small" data-naval-patrol="${sea.id}">巡航</button>`}</td>
        </tr>`;
      }).join('');
      const invasion = f.invasion;
      const targets = [];
      for (const eid of n.atWar || []) {
        const enemy = g.nations[eid];
        if (!enemy) continue;
        for (const t of enemy.tiles.filter(x => x.coastal && x.controller === eid).slice(0, 4)) {
          targets.push({ tile: t, enemy });
        }
      }
      const targetRows = targets.slice(0, 8).map(x => `
        <div class="slot-row"><div class="slot-main"><div class="slot-title">${esc(x.tile.name)}</div>
          <div class="tiny">${esc(x.enemy.name)} · 距首都 ${Math.round(Math.hypot((x.tile.x||0)-(n.capitalTile?.x||0),(x.tile.y||0)-(n.capitalTile?.y||0)))} 格</div></div>
          <button class="btn small" data-invasion="${x.tile.i}">登陆</button></div>`).join('');
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('海军力量', g.navalPower ? g.navalPower(n) : n.navy, `舰船 ${ships.length} 艘`)}
          ${kpi('运输舰', ships.filter(s => s.type === 'transport').length, '登陆与补给')}
          ${kpi('海上巡航', (f.patrols || []).length, '保护航线与登陆')}
          ${kpi('登陆计划', invasion ? `${invasion.days}/7 天` : '无', invasion ? '部队已上船' : '选择沿海目标')}
        </div>
        ${invasion ? `<div class="mini-card"><div class="mc-title">登陆准备中：${esc(g.tile(invasion.target)?.name || '目标')}</div>
          <p class="tiny">第 ${invasion.days} / 7 天 · ${invasion.divisions.length} 支部队 · 海域 ${esc(g._seaById(invasion.sea)?.name || '—')}</p>
          <button class="btn small danger" data-invasion-cancel="1">取消登陆</button></div>` : ''}
        ${section('海域态势', 'SEA ZONES')}
        <table class="data compact"><thead><tr><th>海域</th><th>本国</th><th>敌方</th><th>行动</th></tr></thead><tbody>${seaRows}</tbody></table>
        ${section('登陆目标', 'INVASION TARGETS')}
        ${invasion ? '<div class="empty">登陆船队已离港，等待靠岸。</div>' : (targetRows || '<div class="empty">没有可登陆的敌国沿海省份。先宣战，并确保目标沿海。</div>')}
        <div class="hint-text">海军以战役级舰队抽象：巡航争夺海域、保护贸易；登陆需要运输舰与 7 天准备，靠岸后自动发起战斗。 capitulation 需要占领首都并通过和谈。</div>
      </div>`;
    } else if (tab === 'air') {
      const wings = n.airForce?.wings || [];
      const enemies = (n.atWar || []).map(id => g.nations[id]).filter(Boolean);
      const rows = wings.map(w => {
        const st = w.status === 'destroyed' ? '损失' : w.mission !== 'standby' ? `任务：${w.mission}` : '待命';
        return `<tr>
          <td><b>${esc(w.name)}</b><div class="tiny">${esc(w.type)} · ${Math.round(w.strength)}/${Math.round(w.maxStrength)}</div></td>
          <td>${st}</td>
          <td>${esc(w.target ? g.nations[w.target]?.name || '—' : '—')}</td>
          <td class="actions">
            <button class="btn small" data-air-mission="${w.id}:superiority">制空</button>
            <button class="btn small" data-air-mission="${w.id}:cas">支援</button>
            <button class="btn small" data-air-mission="${w.id}:bombing">轰炸</button>
            <button class="btn small" data-air-mission="${w.id}:recon">侦察</button>
            <button class="btn small" data-air-mission="${w.id}:standby">待命</button>
          </td>
        </tr>`;
      }).join('');
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('空军力量', g.airPower ? g.airPower(n) : n.air, `机队 ${wings.length} 支`)}
          ${kpi('制空任务', wings.filter(w => w.mission === 'superiority').length, '争夺空域')}
          ${kpi('对地支援', wings.filter(w => w.mission === 'cas').length, '支援前线战斗')}
          ${kpi('战略轰炸', wings.filter(w => w.mission === 'bombing').length, '打击工业与稳定')}
        </div>
        ${section('机队与任务', 'AIR WINGS')}
        <table class="data compact"><thead><tr><th>机队</th><th>状态</th><th>目标</th><th>任务</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="4" class="empty">没有空军机队。</td></tr>'}</tbody></table>
        <div class="hint-text">制空任务争夺空域；近距支援（CAS）自动支援正在进行的战斗；战略轰炸削减敌国工业与稳定，但会损耗机队；侦察提升战争支持。轰炸目标默认为首个交战国。</div>
        ${enemies.length ? `<div class="tiny">当前交战国：${enemies.map(e => esc(e.name)).join('、')}</div>` : '<div class="tiny">当前没有交战国，轰炸任务不可用。</div>'}
      </div>`;
    } else if (tab === 'nuke') {
      const s = n.nukeState || { project: null, completed: false, used: false };
      const hasTech = (n.research.completed || []).includes('nuc_2');
      const selected = this.selectedTile;
      const selectedValid = selected && selected.land && selected.controller !== n.id && (n.atWar || []).includes(selected.controller);
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('核科技', hasTech ? '已解锁' : '未解锁', '需要「核弹头」')}
          ${kpi('国家核计划', s.completed ? '已完成' : s.project ? `${s.project.days}/90 天` : '未启动', s.used ? '已使用' : '单局一次')}
          ${kpi('世界紧张', Math.round(g.worldTension || 0), '核打击会大幅推高')}
          ${kpi('目标', selected ? esc(selected.name) : '未选择', selectedValid ? '可打击' : '需选中交战国省份')}
        </div>
        ${s.used ? '<div class="empty">本国已使用过核武器。核禁忌已经打破，世界不会再回到从前。</div>' : ''}
        ${!hasTech ? `<div class="empty">尚未完成「核弹头」科技。先研究核物理、反应堆小型化与核弹头。</div>` : ''}
        ${hasTech && !s.completed && !s.project && !s.used ? `<div class="mini-card"><div class="mc-title">启动国家核计划</div>
          <p class="p">消耗 ${NUKE_PROJECT.costPp} 政治资本与 ${Math.round(NUKE_PROJECT.costMoney * 100)}% GDP，90 天后完成。</p>
          <button class="btn" data-nuke-start="1">启动计划</button></div>` : ''}
        ${s.project ? `<div class="mini-card"><div class="mc-title">核计划进行中</div><div class="stat-line"><span>进度 ${s.project.days} / 90 天</span></div>${progress(s.project.days / 90 * 100, 'var(--red-bright)')}</div>` : ''}
        ${s.completed && !s.used ? `<div class="mini-card"><div class="mc-title">核弹头已就绪</div>
          <p class="p">选中一个与本国交战的敌方省份，然后发射。目标省及相邻省会遭受人员、建筑与部队损失；所有国家关系 -28，世界紧张 +30。</p>
          <button class="btn danger" data-nuke-launch="1" ${selectedValid ? '' : 'disabled'}>发射核弹</button></div>` : ''}
        <div class="hint-text">核武器是终局手段：单局只能使用一次，使用后无法撤销，且会永久改变外交环境。AI 不会主动使用核武器。</div>
      </div>`;
    } else {
      const warRows = activeWars.map(w => {
        const atk = g.nations[w.attacker], def = g.nations[w.defender];
        const attackers = w.attackers || [], defenders = w.defenders || [];
        const mine = attackers.includes(n.id) ? '进攻方' : defenders.includes(n.id) ? '防御方' : '第三方';
        const score = g.warScore ? g.warScore(n, attackers.includes(n.id) ? w.defender : w.attacker) : 0;
        return `<div class="war-row">
          <div class="war-side">${atk ? flag(atk) : ''}<b>${esc(atk?.name || '?')}</b><span>vs</span>${def ? flag(def) : ''}<b>${esc(def?.name || '?')}</b></div>
          <div class="tiny">${mine} · 第 ${w.startDay} 天爆发 · 战争分数 ${score > 0 ? '+' : ''}${Math.round(score)}</div>
          <div class="stat-line"><span>进攻方：${attackers.map(id => g.nations[id]?.name || id).join('、') || '—'}</span></div>
          <div class="stat-line"><span>防御方：${defenders.map(id => g.nations[id]?.name || id).join('、') || '—'}</span></div>
        </div>`;
      }).join('');
      const battleRows = (g.battles || []).filter(b => b && b.active).map(b => {
        const t = g.tile(b.province);
        return `<tr><td>${esc(t?.name || '—')}</td><td>${esc(g.nations[b.attacker]?.name || '?')}</td><td>${esc(g.nations[b.defender]?.name || '?')}</td><td>${b.days} 天</td><td>${(b.attackers || []).length} vs ${(b.defenders || []).length}</td></tr>`;
      }).join('');
      body = `<div class="pane main">
        ${section('当前战争', 'WARS')}
        ${warRows || '<div class="empty">当前没有战争。和平时期可以发展经济、改革法律、扩张影响力。</div>'}
        ${section('进行中的战斗', 'BATTLES')}
        <table class="data compact"><thead><tr><th>地点</th><th>进攻方</th><th>防御方</th><th>持续</th><th>兵力</th></tr></thead>
        <tbody>${battleRows || '<tr><td colspan="5" class="empty">没有正在进行的战斗。</td></tr>'}</tbody></table>
        <div class="hint-text">战争分数来自占领省份与战斗交换。分数不足时，对方可能拒绝和平；攻占首都并取得足够分数后，可迫使其投降。</div>
      </div>`;
    }
    return this._modalShell({
      title: '军事', sub: `${n.name} · 陆军 ${n.army} · 海军 ${n.navy} · 空军 ${n.air}`,
      tabs, body, footer: `<button class="btn" data-close>关闭</button>`
    });
  },

  /* =========================================================
     外交
     ========================================================= */
  _modalDiplomacy() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '外交', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const n = g.player;
    const tabs = [['relations', '双边关系'], ['world', '世界格局']];
    let tab = this.modalTab || 'relations';
    if (!['relations', 'world'].includes(tab)) tab = 'relations';
    let body = '';
    if (tab === 'relations') {
      const rows = COUNTRY_LIST.filter(c => c.id !== n.id).map(c => {
        const other = g.nations[c.id];
        if (!other) return '';
        const rel = Math.round(n.relation[c.id] || 0);
        const ally = n.allies.includes(c.id);
        const war = n.atWar.includes(c.id);
        const truce = Math.max(0, (n.truce[c.id] || 0) - g.day);
        let actions = `<button class="btn small" data-improve="${c.id}">改善 +5</button>`;
        if (ally) actions += `<span class="tag good">盟友</span>`;
        else if (war) actions += `<button class="btn small danger" data-peace="${c.id}">议和</button>`;
        else if (truce > 0) actions += `<span class="tag">停战 ${truce} 天</span>`;
        else {
          actions += `<button class="btn small" data-panel="alliance" data-country="${c.id}">结盟</button>`;
          actions += `<button class="btn small danger" data-war="${c.id}">宣战</button>`;
        }
        return `<tr>
          <td>${flag(c)} <b>${esc(c.name)}</b><div class="tiny">${esc(BLOCS[c.bloc]?.name || c.bloc)}</div></td>
          <td>${tag(IDEOLOGIES[other.ideology]?.name || other.ideology, '')}</td>
          <td><span style="color:${relationColor(rel)}">${rel > 0 ? '+' : ''}${rel}</span>${progress((rel + 100) / 2, relationColor(rel))}</td>
          <td>${esc(other.leader?.name || '—')}</td>
          <td class="actions">${actions}</td>
        </tr>`;
      }).join('');
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('盟友', n.allies.length, n.allies.map(id => g.nations[id]?.name).filter(Boolean).join('、') || '无')}
          ${kpi('交战', n.atWar.length, n.atWar.map(id => g.nations[id]?.name).filter(Boolean).join('、') || '无')}
          ${kpi('集团', BLOCS[n.bloc]?.name || n.bloc, '共同市场与安全承诺')}
          ${kpi('世界紧张', pct(g.worldTension || 0), g.worldTension > 50 ? '局势危险' : '相对缓和')}
        </div>
        ${section('双边关系', 'RELATIONS')}
        <table class="data compact"><thead><tr><th>国家</th><th>政体</th><th>关系</th><th>领袖</th><th>行动</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="5" class="empty">没有可交互的国家。</td></tr>'}</tbody></table>
        <div class="hint-text">关系达到 60 以上可结盟；宣战需要战争支持 ≥ 18。占领省份会提高战争分数，分数足够时可在对方国家页议和。</div>
      </div>`;
    } else {
      const rows = COUNTRY_LIST.map(c => {
        const other = g.nations[c.id];
        if (!other) return '';
        const score = g.computeScore ? Math.round(g.computeScore(other)) : 0;
        return `<tr class="${c.id === n.id ? 'self' : ''}">
          <td>${flag(c)} <b>${esc(c.name)}</b><div class="tiny">${esc(c.formal)}</div></td>
          <td>${esc(c.region)}</td>
          <td>${tag(BLOCS[c.bloc]?.name || c.bloc)}</td>
          <td>${fmtMoney(other.gdp)}</td>
          <td>${fmtPop(other.population)}</td>
          <td>${Math.round(other.army)}</td>
          <td>${score}</td>
        </tr>`;
      }).join('');
      body = `<div class="pane main">
        ${section('世界格局', 'WORLD')}
        <div class="two-col">
          <div class="mini-card"><div class="mc-title">${icon('flag', 16)} 五极秩序</div><p class="p">${esc('春秋大陆由五个集团与若干缓冲国构成。自由联盟掌握海权与金融，大陆公约控制陆路与能源，不结盟运动在夹缝中寻求自主，资源输出国组织以矿产与油气议价，中立国靠贸易与调停生存。')}</p></div>
          <div class="mini-card"><div class="mc-title">${icon('war', 16)} 紧张度</div><div class="big-num">${Math.round(g.worldTension || 0)}</div><p class="tiny">超过 60 时，AI 更可能结盟与扩军；超过 80 时，局部冲突可能升级为集团战争。</p></div>
        </div>
        <table class="data compact"><thead><tr><th>国家</th><th>区域</th><th>集团</th><th>GDP</th><th>人口</th><th>陆军</th><th>综合分</th></tr></thead>
        <tbody>${rows}</tbody></table>
      </div>`;
    }
    return this._modalShell({
      title: '外交', sub: `${n.name} · ${BLOCS[n.bloc]?.name || n.bloc}`,
      tabs, body, footer: `<button class="btn" data-close>关闭</button>`
    });
  },

  /* =========================================================
     科技
     ========================================================= */
  _modalResearch() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '科技', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const n = g.player;
    const tabs = Object.keys(TECH_BRANCH).map(k => [k, TECH_BRANCH[k][0]]);
    let branch = this.modalTab || 'industry';
    if (!TECH_BRANCH[branch]) branch = 'industry';
    const active = n.research.active || [];
    const list = (TECH_IDS || Object.keys(TECHNOLOGIES))
      .map(id => ({ id, ...TECHNOLOGIES[id] }))
      .filter(t => t.branch === branch)
      .sort((a, b) => a.tier - b.tier);
    const cards = list.map(t => {
      const done = n.research.completed.includes(t.id);
      const act = active.find(a => a.id === t.id);
      const locked = (t.requires || []).some(r => !n.research.completed.includes(r));
      const full = active.length >= n.research.slots;
      let cls = 'tech-card';
      let btn = '';
      if (done) { cls += ' done'; btn = '<span class="tag good">已完成</span>'; }
      else if (act) {
        cls += ' active';
        const p = clamp(act.progress / Math.max(1, t.cost) * 100, 0, 100);
        btn = `<div class="tiny">研究中 ${Math.round(p)}%</div>${progress(p)}`;
      } else if (locked) {
        cls += ' locked';
        btn = `<span class="tag">需要：${(t.requires || []).map(r => TECHNOLOGIES[r]?.name || r).join('、')}</span>`;
      } else {
        btn = `<button class="btn small primary" data-tech="${t.id}" ${full ? 'disabled' : ''}>开始研究</button>${full ? '<div class="tiny">研究槽已满</div>' : ''}`;
      }
      return `<div class="${cls}">
        <div class="tech-head"><div class="tech-icon">${icon(branch === 'military' ? 'sword' : branch === 'science' ? 'flask' : branch === 'society' ? 'people' : 'factory', 18)}</div>
          <div><div class="tech-name">${esc(t.name)}</div><div class="tiny">${t.tier + 1} 级 · ${t.cost} 研究点</div></div></div>
        <div class="tech-desc">${esc(t.desc || '')}</div>
        <div class="tech-effects">${esc(effectText(t.effects))}</div>
        <div class="tech-foot">${btn}</div>
      </div>`;
    }).join('');
    const activeRows = active.map(a => {
      const t = TECHNOLOGIES[a.id];
      if (!t) return '';
      const p = clamp(a.progress / Math.max(1, t.cost) * 100, 0, 100);
      return `<div class="research-active"><div>${icon('flask', 14)} ${esc(t.name)}</div><div class="tiny">${Math.round(p)}%</div>${progress(p)}</div>`;
    }).join('');
    const body = `<div class="pane main">
      <div class="kpi-grid">
        ${kpi('研究槽', `${active.length} / ${n.research.slots}`, '同时研究项目')}
        ${kpi('已完成', n.research.completed.length, `共 ${Object.keys(TECHNOLOGIES).length} 项`)}
        ${kpi('科研速度', `+${Math.round((n.modifiers.researchSpeed || 0) * 100)}%`, '来自教育、法律与国策')}
        ${kpi('教育水平', Math.round(n.education), '影响研究速度')}
      </div>
      ${activeRows ? section('正在研究', 'IN PROGRESS') + activeRows : ''}
      ${section(`${TECH_BRANCH[branch][0]}科技`, TECH_BRANCH[branch][1])}
      <div class="tech-grid">${cards || '<div class="empty">该分支暂无科技。</div>'}</div>
      <div class="hint-text">科技按层级解锁，完成前置科技后才能研究下一层。研究点来自教育、工业与科研类建筑。</div>
    </div>`;
    return this._modalShell({
      title: '科技', sub: `${n.name} · 研究槽 ${active.length}/${n.research.slots}`,
      tabs, body, footer: `<button class="btn" data-close>关闭</button>`
    });
  },

  /* =========================================================
     国策
     ========================================================= */
  _modalFocus() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '国策', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const n = g.player;
    const tree = g.getFocusTree(n);
    const tabs = [['industry', '工业'], ['military', '军事'], ['politics', '政治'], ['unique', '专属']];
    let branch = this.modalTab || 'industry';
    if (!FOCUS_BRANCH[branch]) branch = 'industry';
    const list = tree.filter(f => f.branch === branch).sort((a, b) => (a.tier || 0) - (b.tier || 0));
    const cards = list.map(f => {
      const done = n.focus.completed.includes(f.id);
      const active = n.focus.active === f.id;
      const locked = (f.requires || []).some(r => !n.focus.completed.includes(r));
      let cls = 'focus-card';
      let btn = '';
      if (done) { cls += ' done'; btn = '<span class="tag good">已完成</span>'; }
      else if (active) {
        cls += ' active';
        const p = clamp((n.focus.progress || 0) / Math.max(1, f.days) * 100, 0, 100);
        btn = `<div class="tiny">推进中 ${Math.round(p)}%</div>${progress(p)}`;
      } else if (locked) {
        cls += ' locked';
        btn = `<span class="tag">需要：${(f.requires || []).map(r => tree.find(x => x.id === r)?.name || r).join('、')}</span>`;
      } else {
        btn = `<button class="btn small primary" data-focus="${f.id}" ${n.focus.active ? 'disabled' : ''}>启动国策</button>`;
      }
      return `<div class="${cls}">
        <div class="focus-tier">${f.branch === 'unique' ? '专属' : `第 ${(f.tier || 0) + 1} 层`}</div>
        <div class="focus-name">${esc(f.name)}</div>
        <div class="focus-desc">${esc(f.desc || '')}</div>
        <div class="tech-effects">${esc(effectText(f.effects))}</div>
        <div class="focus-foot">${btn}<span class="tiny">${f.days} 天</span></div>
      </div>`;
    }).join('');
    const activeNode = tree.find(f => f.id === n.focus.active);
    const body = `<div class="pane main">
      <div class="kpi-grid">
        ${kpi('已完成国策', n.focus.completed.length, `共 ${tree.length} 项`)}
        ${kpi('当前国策', activeNode ? activeNode.name : '无', activeNode ? `还需约 ${Math.max(0, Math.ceil((activeNode.days - n.focus.progress) / 1.4))} 天` : '选择一个方向')}
        ${kpi('政治资本', Math.round(n.pp), '+ 每月 ' + (n.ppGain || 0))}
        ${kpi('执政党', n.rulingParty || '—', n.parties?.length ? `${n.parties.length} 个主要政党` : '')}
      </div>
      ${section(`${FOCUS_BRANCH[branch][0]}议程`, FOCUS_BRANCH[branch][1])}
      <div class="focus-column">${cards || '<div class="empty">此分支暂无国策。</div>'}</div>
      <div class="hint-text">同一时间只能推进一项国策。专属议程体现本国独特的历史路径，完成前置节点后解锁。</div>
    </div>`;
    return this._modalShell({
      title: '国策', sub: `${n.name} · ${IDEOLOGIES[n.ideology]?.name || n.ideology}`,
      tabs, body, footer: `<button class="btn" data-close>关闭</button>`
    });
  },

  /* =========================================================
     决策
     ========================================================= */
  _modalDecisions() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '决策', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const n = g.player;
    const cards = DECISIONS.map(d => {
      const check = g.canTakeDecision(n, d.id);
      const left = Math.max(0, (n.flags[`dec_${d.id}`] || 0) - g.day);
      const cost = [];
      if (d.cost?.pp) cost.push(`${d.cost.pp} 政治资本`);
      if (d.cost?.money) cost.push(`${fmtMoney(d.cost.money)}`);
      let btn = '';
      if (left > 0) btn = `<span class="tag">冷却 ${left} 天</span>`;
      else if (!check.ok) btn = `<span class="tag">${esc(check.reason)}</span>`;
      else btn = `<button class="btn small primary" data-decision="${d.id}">执行</button>`;
      return `<div class="decision-card">
        <div class="decision-head"><div class="decision-title">${esc(d.title)}</div><div class="tiny">${esc(d.cost ? cost.join(' · ') : '无直接成本')}</div></div>
        <div class="decision-desc">${esc(d.desc)}</div>
        <div class="tech-effects">${esc(effectText(d.effects))}</div>
        <div class="decision-foot">${btn}<span class="tiny">冷却 ${d.cooldown} 天</span></div>
      </div>`;
    }).join('');
    return this._modalShell({
      title: '国家决策', sub: `${n.name} · 政治资本 ${Math.round(n.pp)}`,
      body: `<div class="pane main">
        ${section('可执行决策', 'DECISIONS')}
        <div class="decision-grid">${cards}</div>
        <div class="hint-text">决策提供一次性或持续数月的强力效果，通常消耗政治资本或国库。冷却期内不能重复执行。</div>
      </div>`,
      footer: `<button class="btn" data-close>关闭</button>`
    });
  },

  /* =========================================================
     成就
     ========================================================= */
  _modalAchievements() {
    const g = this.game;
    const done = new Set(g?.achievements || []);
    const cards = ACHIEVEMENTS.map(a => {
      const achieved = done.has(a.id);
      let checked = achieved;
      if (!achieved && g) {
        try { checked = !!a.check(g); } catch (e) { checked = false; }
      }
      return `<div class="ach-card ${achieved ? 'done' : ''}">
        <div class="ach-icon">${icon(a.icon || 'star', 22)}</div>
        <div class="ach-body"><div class="ach-name">${esc(a.name)}</div><div class="tiny">${esc(a.desc)}</div></div>
        <div class="ach-state">${achieved ? '<span class="tag good">已达成</span>' : checked ? '<span class="tag">可达成</span>' : '<span class="tiny">未达成</span>'}</div>
      </div>`;
    }).join('');
    return this._modalShell({
      title: '成就', sub: `${done.size} / ${ACHIEVEMENTS.length} 已达成`,
      body: `<div class="pane main">
        <div class="big-num">${done.size}<span class="tiny"> / ${ACHIEVEMENTS.length}</span></div>
        <div class="ach-list">${cards}</div>
        <div class="hint-text">成就记录在本局中；重新开局会重置。部分成就只在特定政体或战争条件下可达成。</div>
      </div>`,
      footer: `<button class="btn" data-close>关闭</button>`
    });
  },

  /* =========================================================
     账簿 / 世界排名
     ========================================================= */
  _modalLedger() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '账簿', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const n = g.player;
    const rows = Object.values(g.nations)
      .map(x => ({ x, score: g.computeScore ? g.computeScore(x) : 0 }))
      .sort((a, b) => b.score - a.score);
    const rank = rows.findIndex(r => r.x.id === n.id) + 1;
    const trs = rows.map((r, i) => `<tr class="${r.x.id === n.id ? 'self' : ''}">
      <td>${i + 1}</td>
      <td>${flag(r.x)} <b>${esc(r.x.name)}</b></td>
      <td>${fmt(r.x.gdp, 0)}</td>
      <td>${fmtPop(r.x.population)}</td>
      <td>${Math.round(r.x.sol)}</td>
      <td>${Math.round(r.x.stability)}</td>
      <td>${Math.round(r.x.army)}</td>
      <td>${Math.round(r.score)}</td>
    </tr>`).join('');
    const body = `<div class="pane main">
      <div class="kpi-grid">
        ${kpi('综合排名', `#${rank}`, `共 ${rows.length} 国`)}
        ${kpi('GDP', fmtMoney(n.gdp), `人均 ${fmt(n.gdp / Math.max(1, n.population) * 1000, 0)}`)}
        ${kpi('生活水平', Math.round(n.sol), '0–100')}
        ${kpi('稳定度', Math.round(n.stability), `合法性 ${Math.round(n.legitimacy)}`)}
        ${kpi('工业产出', Math.round(n.industry), '工厂与资源加工')}
        ${kpi('科技', n.research.completed.length, `国策 ${n.focus.completed.length}`)}
      </div>
      ${section('世界排名', 'RANKING')}
      <table class="data compact"><thead><tr><th>#</th><th>国家</th><th>GDP</th><th>人口</th><th>生活</th><th>稳定</th><th>陆军</th><th>综合分</th></tr></thead>
      <tbody>${trs}</tbody></table>
      <div class="hint-text">综合分由经济、人均产出、生活水平、稳定度、科技、军力、盟友与成就共同决定。游戏结束时按此排名判定结局。</div>
    </div>`;
    return this._modalShell({ title: '账簿', sub: `${n.name} · 第 ${g.day} 天`, body, footer: `<button class="btn" data-close>关闭</button>` });
  },

  /* =========================================================
     设置
     ========================================================= */
  _modalSettings() {
    const s = this.settings || {};
    const row = (label, desc, key) => `<div class="setting-row">
      <div><div class="setting-name">${esc(label)}</div><div class="tiny">${esc(desc)}</div></div>
      <button class="btn small ${s[key] ? 'primary' : ''}" data-panel="toggle" data-key="${key}">${s[key] ? '开启' : '关闭'}</button>
    </div>`;
    const body = `<div class="pane main">
      ${section('游戏设置', 'SETTINGS')}
      ${row('悬停提示', '鼠标悬停省份时显示详细信息。', 'tooltips')}
      ${row('减少动效', '关闭部分界面动画，适合低性能设备。', 'reducedMotion')}
      ${row('开发者模式', '解锁作弊器；作弊局会标记为“已修改”，不记录成就。', 'devMode')}
      ${s.devMode && this.game ? `<div class="setting-row"><div><div class="setting-name">开发者面板</div><div class="tiny">金钱、政治资本、军力、建造、科技与时间加速。</div></div><button class="btn small primary" data-open="dev-panel">打开</button></div>` : ''}
      ${section('存档管理', 'SAVE DATA')}
      <div class="setting-row">
        <div><div class="setting-name">手动存档槽</div><div class="tiny">最多 3 个槽位，保存在浏览器本地。</div></div>
        <button class="btn small" data-open="save-slots">打开存档槽</button>
      </div>
      <div class="setting-row">
        <div><div class="setting-name">导出 / 导入</div><div class="tiny">导出 JSON 文件，可在其他浏览器导入。</div></div>
        <div class="actions"><button class="btn small" data-panel="export" ${this.game ? '' : 'disabled'}>导出</button><button class="btn small" data-panel="import">导入</button></div>
      </div>
      <div class="setting-row">
        <div><div class="setting-name">重置教程</div><div class="tiny">重新显示 8 步新手引导。</div></div>
        <button class="btn small" data-panel="tutorial-reset">重置</button>
      </div>
      <div class="setting-row">
        <div><div class="setting-name">清空本地数据</div><div class="tiny">删除手动档与设置，不可恢复。</div></div>
        <button class="btn small danger" data-panel="clear-saves">清空</button>
      </div>
      ${section('关于', 'ABOUT')}
      <p class="p">版本 ${esc(APP_VERSION)} · 《大统领2：春秋纪元》。所有国家、人物、地名与事件均为架空虚构，与现实无关。</p>
    </div>`;
    return this._modalShell({ title: '设置', body, footer: `<button class="btn" data-close>关闭</button>`, narrow: true });
  },

  /* =========================================================
     百科
     ========================================================= */
  _modalEncyclopedia() {
    const tabs = [['world', '世界'], ['countries', '国家'], ['characters', '人物'], ['mechanics', '机制'], ['events', '事件'], ['legend', '图例'], ['controls', '操作']];
    let tab = this.modalTab || 'world';
    if (!['world', 'countries', 'characters', 'mechanics', 'events', 'legend', 'controls'].includes(tab)) tab = 'world';
    let body = '';
    if (tab === 'world') {
      body = `<div class="pane main">
        ${section('春秋大陆', 'THE WORLD')}
        <p class="p">${esc('故事发生在另一个时间线。周室共主衰微，二十二个现代诸侯国在春秋大陆并立；西陆的罗马帝国带来工业与法典，古老的礼乐秩序与议会、央行、总参谋部同时存在。你将领导其中一国，在十年任期内决定它的命运。')}</p>
        <p class="p">${esc('这是一部架空历史作品：所有国家、人物、地名、组织与事件均为虚构，不对应任何现实国家或政治实体。')}</p>
        ${section('时间线', 'TIMELINE')}
        <div class="timeline">
          <div><b>2019 年</b><span>大断链：跨洋金融与供应链同时断裂，旧帝国体系瓦解。</span></div>
          <div><b>2027 年</b><span>长夏战争：尊王盟与西陆同盟在泗上、江汉与南海爆发持续三年的代理人战争。</span></div>
          <div><b>2031 年</b><span>永琅协定：赫国以中立港身份促成停火，成为东西贸易的缓冲地带。</span></div>
          <div><b>2033 年</b><span>算法公约：罗马提出 AI 军控框架，主要国家签署有限协议。</span></div>
          <div><b>2035 年 · 现在</b><span>旧秩序再次松动。新一届政府上任，十年倒计时开始。</span></div>
        </div>
      </div>`;
    } else if (tab === 'countries') {
      const cards = COUNTRY_LIST.map(c => `<div class="country-lore-card">
        <div class="cl-head">${flag(c, true)}<div><div class="cl-name">${esc(c.name)}</div><div class="tiny">${esc(c.formal)}</div></div></div>
        <div class="cl-meta">${esc(c.region)} · ${esc(c.capital)} · ${esc(BLOCS[c.bloc]?.name || c.bloc)}</div>
        <p class="p">${esc(c.blurb)}</p>
        <div class="cl-leader">领袖：${esc(c.leader?.name || '—')} · ${esc(IDEOLOGIES[c.ideology]?.name || c.ideology)}</div>
      </div>`).join('');
      body = `<div class="pane main">${section('国家档案', 'COUNTRIES')}<div class="lore-grid">${cards}</div></div>`;
    } else if (tab === 'characters') {
      const roleName = { leader: '元首', general: '将军', minister: '内阁' };
      const rows = CHARACTERS.map(c => `<tr>
        <td><b>${esc(c.name)}</b></td><td>${esc(c.countryName)}</td><td>${esc(roleName[c.role] || c.role)}</td>
        <td>${esc(c.title || '—')}</td><td>${esc(c.trait || c.bio || '')}</td>
      </tr>`).join('');
      body = `<div class="pane main">${section('人物志', `CHARACTERS · ${CHARACTERS.length}`)}
        <table class="data compact"><thead><tr><th>姓名</th><th>国家</th><th>身份</th><th>头衔</th><th>特征</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="hint-text">人物数值与头像为架空设定；领袖、将军与内阁可在国家面板查看。</div></div>`;
    } else if (tab === 'events') {
      const cats = {};
      for (const e of EVENTS) cats[e.category] = (cats[e.category] || 0) + 1;
      const catLine = Object.entries(cats).map(([k, v]) => `<span class="tag">${esc(k)} ${v}</span>`).join(' ');
      const rows = EVENTS.map(e => `<tr>
        <td><b>${esc(e.title)}</b><div class="tiny">${esc(e.id)}</div></td>
        <td>${esc(e.category || '—')}</td>
        <td>${e.hidden ? '<span class="tag">链</span>' : `权重 ${e.weight || 1}`}</td>
        <td>${(e.options || []).map(o => esc(o.label)).join(' / ')}</td>
      </tr>`).join('');
      body = `<div class="pane main">${section('事件库', `EVENTS · ${EVENTS.length}`)}
        <div class="tag-row">${catLine}</div>
        <table class="data compact"><thead><tr><th>事件</th><th>类别</th><th>触发</th><th>选项</th></tr></thead><tbody>${rows}</tbody></table>
        <div class="hint-text">链式事件由前一段解锁；隐藏事件不会进入随机池。全部事件文本可在 docs/EVENTS.md 查看。</div></div>`;
    } else if (tab === 'mechanics') {
      const items = [
        ['时间', '每天 1 tick，可暂停或 1–5 倍速。每月结算经济、政治与建设；民主国家每五年举行大选。'],
        ['经济', '商品有价格、供给与需求。建筑消耗原料、雇佣人口、产出商品；短缺会推高价格并降低生活水平。'],
        ['政治', '8 个利益集团按人口与财富分配影响力。法律改革需要政治资本，并会改变集团支持与稳定度。'],
        ['战争', '军在六边形省份间移动，战斗按攻击、防御、地形、组织度与补给逐日结算。攻占首都可直接决定战争。'],
        ['外交', '关系、集团、盟友、停战与战争分数共同决定外交空间。世界紧张度越高，AI 越倾向扩军与结盟。'],
        ['科技与国策', '科技提供长期产能与军事加成；国策提供一次性或持续的国家方向选择。'],
        ['胜利', '十年任期结束时按综合分排名。也可以谋求经济霸权、军事胜利或高生活水平的“模范国家”结局。']
      ];
      body = `<div class="pane main">${section('核心机制', 'MECHANICS')}<div class="mech-list">${items.map(([k, v]) => `<div class="mech-row"><div class="mech-k">${esc(k)}</div><div class="mech-v">${esc(v)}</div></div>`).join('')}</div></div>`;
    } else if (tab === 'legend') {
      const countryDots = COUNTRY_LIST.map(c => `<span class="legend-dot" style="background:${c.color}"></span><span class="legend-name">${esc(c.name)}</span>`).join('');
      const terrains = Object.values(TERRAIN).map(t => `<div class="legend-row"><span class="legend-swatch" style="background:${t.color}"></span><b>${esc(t.name)}</b><span>防御 +${Math.round(t.defense * 100)}% · 移动 ${t.move}</span></div>`).join('');
      body = `<div class="pane main">${section('图例', 'LEGEND')}
        ${section('国家颜色', 'COUNTRY COLORS')}<div class="legend-grid">${countryDots}</div>
        ${section('地形', 'TERRAIN')}<div class="legend-list">${terrains}</div>
        ${section('单位与标记', 'UNITS & MARKERS')}
        <div class="legend-list">
          <div class="legend-row"><span class="legend-triangle"></span><b>军</b><span>陆军战役单位；三角越大，兵力越多</span></div>
          <div class="legend-row"><span class="legend-star">★</span><b>首都</b><span>国家政治中心；被占领会重创战争支持</span></div>
          <div class="legend-row"><span class="legend-war">战</span><b>交战</b><span>该省份正在发生战斗，点击查看战斗详情</span></div>
          <div class="legend-row"><span class="legend-dot" style="background:#c9a45c"></span><b>金色</b><span>玩家控制 / 选中省份</span></div>
          <div class="legend-row"><span class="legend-dot" style="background:#b4483b"></span><b>红色</b><span>敌方控制 / 战斗警报</span></div>
        </div>
        <div class="hint-text">地图模式：政治、地形、补给、资源、动乱、外交。边界线表示实际控制；省份详情同时显示法理所有者与控制者。</div></div>`;
    } else {
      body = `<div class="pane main">${section('操作', 'CONTROLS')}
        <table class="data compact"><tbody>
          <tr><td>左键拖拽</td><td>平移地图</td></tr>
          <tr><td>滚轮</td><td>以鼠标为中心缩放</td></tr>
          <tr><td>全屏</td><td>点击入口进入；Esc 退出时自动暂停</td></tr>
          <tr><td>点击省份</td><td>查看详情 / 选中部队后移动</td></tr>
          <tr><td>空格</td><td>暂停 / 继续</td></tr>
          <tr><td>1–5</td><td>切换速度</td></tr>
          <tr><td>Esc</td><td>关闭面板</td></tr>
          <tr><td>W A S D</td><td>平移镜头</td></tr>
        </tbody></table>
        <div class="hint-text">移动端支持单指拖拽、双指缩放；建议横屏游玩。</div>
      </div>`;
    }
    return this._modalShell({ title: '百科', sub: '春秋大陆 · 设定与规则', tabs, body, footer: `<button class="btn" data-close>关闭</button>` });
  },

  /* =========================================================
     制作名单
     ========================================================= */
  _modalCredits() {
    return this._modalShell({
      title: '制作名单', sub: '大统领2：春秋纪元',
      body: `<div class="pane main credits">
        <div class="big-num">永琅</div>
        <p class="credits-role">一名高中生</p>
        <p class="tiny">版本 ${esc(APP_VERSION)} · 本作完全虚构。国家、人物、地名、事件与组织均不对应现实。</p>
      </div>`,
      footer: `<button class="btn" data-close>关闭</button>`, narrow: true
    });
  },

  /* =========================================================
     游戏菜单
     ========================================================= */
  _modalGameMenu() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '菜单', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    return this._modalShell({
      title: '游戏菜单', sub: `${esc(g.player.name)} · ${formatDateShort(g.day)}`,
      body: `<div class="pane main menu-pane">
        <button class="menu-btn primary" data-close>${icon('play', 18)} 继续游戏</button>
        <button class="menu-btn" data-panel="save-now">${icon('save', 18)} 立即保存</button>
        <button class="menu-btn" data-open="save-slots">${icon('folder', 18)} 存档槽</button>
        <button class="menu-btn" data-open="settings">${icon('cog', 18)} 设置</button>
        <button class="menu-btn" data-open="encyclopedia">${icon('book', 18)} 百科</button>
        <button class="menu-btn" data-panel="open-tutorial">${icon('help', 18)} 教程</button>
        <button class="menu-btn" data-open="credits">${icon('star', 18)} 制作名单</button>
        <div class="menu-sep"></div>
        <button class="menu-btn danger" data-panel="main-menu">${icon('back', 18)} 返回主菜单</button>
      </div>`,
      footer: `<button class="btn" data-close>关闭</button>`, narrow: true
    });
  },

  /* =========================================================
     存档槽
     ========================================================= */
  _modalSlots() {
    const raw = storage.get(SLOT_KEY, []);
    const slots = Array.isArray(raw) ? raw.slice(0, 3) : [];
    while (slots.length < 3) slots.push(null);
    const slotRow = (i, entry) => `<div class="slot-row">
      <div class="slot-index">${i + 1}</div>
      <div class="slot-main"><div class="slot-title">${entry ? saveStamp(entry.data) : '空存档槽'}</div>
        <div class="tiny">${entry?.savedAt ? new Date(entry.savedAt).toLocaleString('zh-CN') : '尚未使用'}</div></div>
      <div class="actions">
        ${entry ? `<button class="btn small" data-slot="${i}">读取</button>` : ''}
        ${this.game ? `<button class="btn small ${entry ? '' : 'primary'}" data-panel="save-slot" data-slot-index="${i}">${entry ? '覆盖' : '保存'}</button>` : ''}
        ${entry ? `<button class="btn small danger" data-del-slot="${i}">删除</button>` : ''}
      </div>
    </div>`;
    return this._modalShell({
      title: '存档槽', sub: '本地浏览器存储 · 建议定期导出',
      body: `<div class="pane main">
        ${section('手动存档', 'SLOTS')}
        ${slots.map((e, i) => slotRow(i, e)).join('')}
        <div class="hint-text">存档包含完整世界状态（约 350KB）。如果浏览器清理站点数据，本地存档会丢失；可用设置中的“导出”备份。</div>
      </div>`,
      footer: `<button class="btn" data-close>关闭</button>`
    });
  },

  /* =========================================================
     事件
     ========================================================= */
  _proposePeace(id) {
    const g = this.game;
    if (!g) return;
    const info = g.peaceTerms(g.player, id);
    if (!info) { this.toast('和谈失败', '没有进行中的战争', 'warn'); return; }
    this.peaceTarget = id;
    this.openModal('peace');
  },

  _modalPeace() {
    const g = this.game;
    const target = g?.nations?.[this.peaceTarget];
    const info = g && target ? g.peaceTerms(g.player, target.id) : null;
    if (!info) {
      return this._modalShell({
        title: '和平谈判', narrow: true,
        body: '<div class="pane main">这场战争已经结束。</div>',
        footer: '<button class="btn" data-close>关闭</button>'
      });
    }
    const rows = info.occupied.slice(0, 12).map(t => `<tr><td>${esc(t.name)}</td><td>${t.capital ? '首都' : '省'} </td></tr>`).join('');
    return this._modalShell({
      title: `和平谈判 · ${target.name}`,
      sub: `战争分数 ${Math.round(info.score)} · 战争支持度 ${Math.round(g.player.warSupport)}/35`,
      body: `<div class="pane main">
        <div class="kpi-grid">
          <div class="kpi"><div class="k-label">可割让</div><div class="k-value">${info.maxCede} 省</div><div class="k-sub">仅限已占领、与我国接壤的省</div></div>
          <div class="kpi"><div class="k-label">可索要赔款</div><div class="k-value">${info.reparations ? fmtMoney(info.reparations) : '不可'}</div><div class="k-sub">需战争分数≥15</div></div>
          <div class="kpi"><div class="k-label">谈判权</div><div class="k-value">${info.canDemand ? '可提条件' : '只能白和'}</div><div class="k-sub">支持度≥35 才能主动提条件</div></div>
        </div>
        ${rows ? `<div class="section-title">已占领省份</div><table class="data"><thead><tr><th>省份</th><th>类型</th></tr></thead><tbody>${rows}</tbody></table>` : '<div class="empty">尚未占领对方省份。</div>'}
        <div class="hint-text" style="margin-top:10px">「割地」按当前战争分数取最多 ${info.maxCede} 个已占领、非首都的省份；「赔款」一次性转移对方 3% GDP；「白和」结束战争并归还双方占领地；攻占首都且战争分数≥40 时可迫使对方投降、吞并全国。</div>
      </div>`,
      footer: `<button class="btn" data-panel="peace" data-white="1" ${info.canWhite ? '' : 'disabled'}>白和</button>
        <button class="btn" data-panel="peace" data-capitulate="1" ${info.canCapitulate ? '' : 'disabled'}>迫使其投降（吞并）</button>
        <button class="btn primary" data-panel="peace" data-white="0" data-cede="${info.maxCede}" data-reparations="${info.reparations ? 1 : 0}" ${info.canDemand ? '' : 'disabled'}>提出条件</button>`
    });
  },

  _modalBattle() {
    const g = this.game;
    const b = g?.battles?.find(x => x.id === this.battleId);
    if (!b) {
      return this._modalShell({
        title: '战斗详情', narrow: true,
        body: '<div class="pane main">这场战斗已经结束，或不存在。</div>',
        footer: '<button class="btn" data-close>关闭</button>'
      });
    }
    const tile = g.tile(b.province);
    const atk = g.nations[b.attacker], def = g.nations[b.defender];
    const rows = ids => (ids || []).map(id => g.findDivision(id)).filter(Boolean).map(d => {
      const n = g.nations[d.country];
      return `<tr><td>${esc(n?.name || '')}</td><td>${esc(d.name)}</td><td class="num">${Math.round(d.hp)}</td><td class="num">${Math.round(d.org)}</td></tr>`;
    }).join('');
    return this._modalShell({
      title: `战斗 · ${tile?.name || '未知地块'}`,
      sub: `第 ${Math.min(b.maxDays || 10, (b.days || 0) + 1)} / ${b.maxDays || 10} 天 · ${atk?.name || ''} 进攻 ${def?.name || ''}`,
      body: `<div class="pane main">
        <div class="kpi-grid">
          <div class="kpi"><div class="k-label">进攻方</div><div class="k-value">${esc(atk?.name || '')}</div><div class="k-sub">${(b.attackers || []).length} 个军 · 伤亡 ${fmt(b.atkLoss || 0)}</div></div>
          <div class="kpi"><div class="k-label">防守方</div><div class="k-value">${esc(def?.name || '')}</div><div class="k-sub">${(b.defenders || []).length} 个军 · 伤亡 ${fmt(b.defLoss || 0)}</div></div>
          <div class="kpi"><div class="k-label">地形</div><div class="k-value">${esc(TERRAIN[tile?.terrain]?.name || tile?.terrain || '—')}</div><div class="k-sub">堡垒 ${tile?.fort || 0} · 补给 ${Math.round(tile?.supply || 0)}</div></div>
        </div>
        <div class="section-title">参战部队</div>
        <table class="data"><thead><tr><th>国家</th><th>部队</th><th>兵力</th><th>组织度</th></tr></thead>
        <tbody>${rows(b.attackers)}${rows(b.defenders)}</tbody></table>
        <div class="hint-text" style="margin-top:10px">战斗固定持续 10 天。第 10 天结束时按剩余兵力与组织度判定胜负；胜方占领地块。若占领首都，将迫使对方投降并结束战争。</div>
      </div>`,
      footer: '<button class="btn" data-close>关闭</button>'
    });
  },

  _modalEvent() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '事件', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const item = g.pendingEvents[this.eventIndex];
    if (!item) {
      return this._modalShell({
        title: '事件', body: '<div class="pane main">没有待处理事件。</div>', narrow: true,
        footer: `<button class="btn" data-close>关闭</button>`
      });
    }
    const ev = item.event || EVENTS.find(e => e.id === item.eventId);
    const n = g.nations[item.nationId] || g.player;
    if (!ev) {
      return this._modalShell({
        title: '事件', body: '<div class="pane main">事件数据缺失。</div>', narrow: true,
        footer: `<button class="btn" data-close>关闭</button>`
      });
    }
    const opts = (ev.options || []).map((o, i) => `<button class="event-option" data-event-opt="${i}">
      <div class="eo-label">${esc(o.label)}</div>
      ${o.desc ? `<div class="eo-desc">${esc(o.desc)}</div>` : ''}
      <div class="eo-effects">${esc(effectText(o.effects))}</div>
    </button>`).join('');
    return this._modalShell({
      title: ev.title, sub: `${n.name} · ${ev.category || '事件'}`,
      event: true,
      body: `<div class="event-art"><div class="event-seal">${icon('flag', 28)}</div><div class="event-cat">${esc(ev.category || '国家事件')}</div></div>
        <div class="event-content"><p class="event-text">${esc(g.getEventText(ev, n))}</p>
        <div class="event-options">${opts || '<div class="empty">此事件没有可选方案。</div>'}</div></div>`,
      footer: `<div class="tiny">事件会暂停时间。选择将立即生效。</div>`
    });
  },

  /* =========================================================
     结局
     ========================================================= */
  _modalGameOver() {
    const g = this.game;
    const go = g?.gameOver;
    if (!g || !go) return this._modalShell({ title: '结局', body: '<div class="pane main">尚未结束。</div>', narrow: true });
    const scores = (go.scores || []).slice(0, 6);
    const rows = scores.map((s, i) => `<tr class="${s.id === g.playerId ? 'self' : ''}"><td>${i + 1}</td><td>${esc(s.name)}</td><td>${Math.round(s.score)}</td></tr>`).join('');
    return this._modalShell({
      title: go.title || '任期结束', sub: `${formatDateShort(go.day || g.day)} · ${go.type === 'defeat' ? '失败' : '结算'}`,
      body: `<div class="pane main gameover">
        <div class="gameover-seal">${icon(go.type === 'defeat' ? 'shield' : 'star', 44)}</div>
        <p class="p">${esc(go.text || '你的任期结束了。')}</p>
        <div class="kpi-grid">
          ${kpi('综合分', Math.round(go.score || g.player.score || 0), `排名 #${go.rank || '—'} / ${go.total || 22}`)}
          ${kpi('GDP', fmtMoney(g.player.gdp), '')}
          ${kpi('生活水平', Math.round(g.player.sol), '')}
          ${kpi('成就', (g.achievements || []).length, '')}
        </div>
        ${rows ? section('最终排名', 'FINAL RANKING') + `<table class="data compact"><thead><tr><th>#</th><th>国家</th><th>综合分</th></tr></thead><tbody>${rows}</tbody></table>` : ''}
        <div class="actions" style="justify-content:center;margin-top:18px">
          <button class="btn primary" data-panel="restart">再来一局</button>
          <button class="btn" data-panel="main-menu">返回主菜单</button>
        </div>
      </div>`,
      footer: `<div class="tiny">历史会记住你的选择。</div>`
    });
  },

  /* =========================================================
     教程
     ========================================================= */
  _modalTutorial() {
    const idx = clamp(this.tutorialIndex < 0 ? 0 : this.tutorialIndex, 0, TUTORIAL_STEPS.length - 1);
    const step = TUTORIAL_STEPS[idx];
    if (!step) return this._modalShell({ title: '教程', body: '<div class="pane main">教程已完成。</div>', narrow: true });
    const list = TUTORIAL_STEPS.map((s, i) => `<div class="tutorial-step ${i === idx ? 'active' : ''} ${i < idx ? 'done' : ''}">
      <span class="ts-num">${i + 1}</span><span>${esc(s.title)}</span></div>`).join('');
    return this._modalShell({
      title: '新手指引', sub: `${idx + 1} / ${TUTORIAL_STEPS.length}`,
      body: `<div class="pane main tutorial-pane">
        <div class="tutorial-list">${list}</div>
        <div class="tutorial-content">
          <div class="tutorial-step-title">${esc(step.title)}</div>
          <p class="p">${esc(step.text)}</p>
          <div class="tiny">目标区域：${esc(step.target || '界面')}</div>
        </div>
      </div>`,
      footer: `<div class="actions" style="width:100%;justify-content:space-between">
        <button class="btn" data-tut="prev" ${idx === 0 ? 'disabled' : ''}>上一步</button>
        <button class="btn primary" data-tut="${idx >= TUTORIAL_STEPS.length - 1 ? 'close' : 'next'}">${idx >= TUTORIAL_STEPS.length - 1 ? '完成' : '下一步'}</button>
      </div>`
    });
  },

  startTutorial() {
    this.tutorialIndex = 0;
    this._renderTutorialBox();
    if (this.modalOpen && this.modalType === 'tutorial') this._refreshModal();
  },

  showTutorial() { this.startTutorial(); },

  _tutorialStep(dir) {
    if (dir === 'open') { this.startTutorial(); return; }
    if (dir === 'close') { this._finishTutorial(); return; }
    if (dir === 'next') this.tutorialIndex++;
    else if (dir === 'prev') this.tutorialIndex--;
    else if (Number.isFinite(Number(dir))) this.tutorialIndex = Number(dir);
    if (this.tutorialIndex < 0) this.tutorialIndex = 0;
    if (this.tutorialIndex >= TUTORIAL_STEPS.length) { this._finishTutorial(); return; }
    this._renderTutorialBox();
    if (this.modalOpen && this.modalType === 'tutorial') this._refreshModal();
  },

  _finishTutorial() {
    this.tutorialIndex = -1;
    this.settings.tutorialDone = true;
    storage.set(SETTINGS_KEY, this.settings);
    this._renderTutorialBox();
    if (this.modalOpen && this.modalType === 'tutorial') this.closeModal();
    this.toast('教程完成', '可以随时在菜单中重新打开。');
  },

  _renderTutorialBox() {
    const root = document.getElementById('tutorial-box-root');
    if (!root) return;
    const idx = this.tutorialIndex;
    const step = TUTORIAL_STEPS[idx];
    if (!step) { root.innerHTML = ''; return; }
    root.innerHTML = `<div class="tutorial-box">
      <div class="tb-head"><div class="tb-step">指引 ${idx + 1} / ${TUTORIAL_STEPS.length}</div><button class="icon-btn" data-tut="close" title="关闭教程">${icon('close', 14)}</button></div>
      <div class="tb-title">${esc(step.title)}</div>
      <div class="tb-text">${esc(step.text)}</div>
      <div class="tb-foot">
        <button class="btn small" data-tut="prev" ${idx === 0 ? 'disabled' : ''}>上一步</button>
        <button class="btn small primary" data-tut="${idx >= TUTORIAL_STEPS.length - 1 ? 'close' : 'next'}">${idx >= TUTORIAL_STEPS.length - 1 ? '完成' : '下一步'}</button>
      </div>
    </div>`;
  },

  /* =========================================================
     动作
     ========================================================= */
  _enactLaw(key, opt) {
    const g = this.game;
    if (!g) return;
    const r = g.enactLaw(g.player, key, opt);
    if (!r.ok) { this.toast('改革受阻', r.reason || '条件不满足', 'warn'); return; }
    this.toast('法律改革通过', `${LAWS[key]?.name || key} 已更新`, 'good');
    this._commitUI();
  },

  _startResearch(id) {
    const g = this.game;
    if (!g) return;
    const n = g.player;
    if (n.research.active.length >= n.research.slots) { this.toast('研究槽已满', '等待现有项目完成', 'warn'); return; }
    if (!g.startResearch(n, id)) { this.toast('无法研究', '前置科技未完成或已研究', 'warn'); return; }
    this.toast('开始研究', TECHNOLOGIES[id]?.name || id, 'good');
    this._commitUI();
  },

  _startFocus(id) {
    const g = this.game;
    if (!g) return;
    if (g.player.focus.active) { this.toast('已有国策在推进', '同一时间只能推进一项', 'warn'); return; }
    if (!g.startFocus(g.player, id)) { this.toast('无法启动', '前置国策未完成', 'warn'); return; }
    this.toast('国策启动', g.getFocusTree(g.player).find(f => f.id === id)?.name || id, 'good');
    this._commitUI();
  },

  _takeDecision(id) {
    const g = this.game;
    if (!g) return;
    const r = g.takeDecision(g.player, id);
    if (!r.ok) { this.toast('无法执行', r.reason || '条件不满足', 'warn'); return; }
    const d = DECISIONS.find(x => x.id === id);
    this.toast('决策已执行', d?.title || id, 'good');
    this._commitUI();
  },

  _build(type) {
    const g = this.game;
    if (!g || !this.selectedTile) { this.toast('先选择一个省份', '点击地图上的己方省份', 'warn'); return; }
    const r = g.startConstruction(g.player, this.selectedTile.i, type);
    if (!r.ok) { this.toast('无法建造', r.reason || '条件不满足', 'warn'); return; }
    this.toast('开始建造', BUILDINGS[type]?.name || type, 'good');
    this._renderLeftPanel();
  },

  _selectDivision(id) {
    const g = this.game;
    if (!g) return;
    const d = g.findDivision(id);
    const n = g.findNationOfDivision(id);
    if (!d || !n || n.id !== g.playerId) { this.toast('无法选中', '这不是你的部队', 'warn'); return; }
    this.closeModal();
    this.selectedDivision = id;
    this.selectedTile = g.tile(d.province);
    this._renderLeftPanel();
    this.toast('已选中 ' + d.name, '点击相邻省份下达移动命令', 'good');
  },

  _moveDivision(target) {
    const g = this.game;
    if (!g || !this.selectedDivision) { this.toast('未选中部队', '先在右栏或军事面板选择军', 'warn'); return; }
    const d = g.findDivision(this.selectedDivision);
    if (!d) { this.selectedDivision = null; return; }
    const r = g.moveDivision(g.player, d.id, target);
    if (!r.ok) { this.toast('无法移动', r.reason || '目标无效', 'warn'); return; }
    this.toast(r.battle ? '战斗爆发' : '部队开拔', r.battle ? '进攻部队已投入战斗' : '预计数日后抵达', 'good');
    this.selectedDivision = null;
    this._renderAll();
  },

  _declareWar(id) {
    const g = this.game;
    if (!g) return;
    const r = g.declareWar(g.player, id);
    if (!r.ok) { this.toast('无法宣战', r.reason || '条件不满足', 'warn'); return; }
    this.toast('战争爆发', `对 ${g.nations[id]?.name || id} 宣战`, 'bad');
    this._commitUI();
  },

  _navalPatrol(seaId) {
    const g = this.game;
    if (!g) return;
    const r = g.startNavalPatrol(g.player, seaId);
    if (!r.ok) { this.toast('无法巡航', r.reason || '条件不满足', 'warn'); return; }
    this.toast('舰队出航', `${g._seaById(seaId)?.name || seaId} 开始巡航`, 'good');
    this._commitUI();
  },

  _navalStop(seaId) {
    const g = this.game;
    if (!g) return;
    g.stopNavalPatrol(g.player, seaId);
    this.toast('舰队返航', '已撤回巡航舰队', 'good');
    this._commitUI();
  },

  _planInvasion(tileIdx) {
    const g = this.game;
    if (!g) return;
    const r = g.planInvasion(g.player, Number(tileIdx));
    if (!r.ok) { this.toast('无法登陆', r.reason || '条件不满足', 'warn'); return; }
    this.toast('登陆准备', `${r.divisions} 支部队开始登船，预计 7 天`, 'good');
    this._commitUI();
  },

  _cancelInvasion() {
    const g = this.game;
    if (!g) return;
    g.cancelInvasion(g.player);
    this.toast('登陆取消', '部队返回驻地', 'warn');
    this._commitUI();
  },

  _airMission(raw) {
    const g = this.game;
    if (!g) return;
    const [wingId, mission] = String(raw || '').split(':');
    const target = mission === 'bombing' ? (g.player.atWar || [])[0] : null;
    const r = g.startAirMission(g.player, wingId, mission, target);
    if (!r.ok) { this.toast('任务失败', r.reason || '条件不满足', 'warn'); return; }
    this.toast('空军任务', `机队转为 ${mission === 'superiority' ? '制空' : mission === 'cas' ? '近距支援' : mission === 'bombing' ? '战略轰炸' : mission === 'recon' ? '侦察' : '待命'}`, 'good');
    this._commitUI();
  },

  _nukeStart() {
    const g = this.game;
    if (!g) return;
    const r = g.startNukeProject(g.player);
    if (!r.ok) { this.toast('无法启动核计划', r.reason || '条件不满足', 'warn'); return; }
    this.toast('核计划启动', `${NUKE_PROJECT.days} 天后完成，世界将从此不同`, 'bad');
    this._commitUI();
  },

  _nukeLaunch() {
    const g = this.game;
    if (!g) return;
    if (!this.selectedTile) { this.toast('未选择目标', '先在地图上选中一个交战国省份', 'warn'); return; }
    const r = g.launchNuke(g.player, this.selectedTile.i);
    if (!r.ok) { this.toast('无法发射', r.reason || '条件不满足', 'bad'); return; }
    this.toast('核打击', `${this.selectedTile.name} 已被摧毁。世界再也回不到从前。`, 'bad');
    this._commitUI();
  },

  _createTrade() {
    const g = this.game;
    if (!g) return;
    const partner = document.getElementById('trade-partner')?.value;
    const good = document.getElementById('trade-good')?.value;
    const amount = Number(document.getElementById('trade-amount')?.value) || 2;
    if (!partner || !good) { this.toast('无法签署', '先选择伙伴与商品', 'warn'); return; }
    const r = g.proposeTrade(g.player, partner, good, amount);
    if (!r.ok) { this.toast('贸易谈判失败', r.reason || '条件不满足', 'warn'); return; }
    this.toast('贸易路线签署', `${g.nations[partner]?.name || partner} · ${GOODS[good]?.name || good}`, 'good');
    this._commitUI();
  },

  _cancelTrade(id) {
    const g = this.game;
    if (!g) return;
    const r = g.cancelTrade(g.player, id);
    if (!r.ok) { this.toast('无法终止', r.reason || '路线不存在', 'warn'); return; }
    this.toast('路线终止', '贸易协定已废止', 'warn');
    this._commitUI();
  },

  _resolvePetition(raw) {
    const g = this.game;
    if (!g) return;
    const [idx, accept] = String(raw || '').split(':');
    const r = g.resolvePetition(g.player, Number(idx), accept === '1');
    if (!r.ok) { this.toast('无法处理请愿', '请愿已经失效', 'warn'); return; }
    this.toast(accept === '1' ? '请愿获准' : '请愿被拒', accept === '1' ? '相关集团获得安抚' : '相关集团更加不满', accept === '1' ? 'good' : 'warn');
    this._commitUI();
  },

  _proposePeaceDirect(id) {
    const g = this.game;
    if (!g) return;
    const r = g.proposePeace(g.player, id);
    if (!r.ok) { this.toast('和谈失败', r.reason || '对方拒绝', 'warn'); return; }
    this.toast('和平协议', r.take ? `获得 ${r.take} 个省份` : '战争结束', 'good');
    this._commitUI();
  },

  _improveRelations(id) {
    const g = this.game;
    if (!g) return;
    const r = g.improveRelations(g.player, id);
    if (!r.ok) { this.toast('外交受挫', r.reason || '政治资本不足', 'warn'); return; }
    this.toast('关系改善', `${g.nations[id]?.name || id} +${r.gain || 5}`, 'good');
    this._commitUI();
  },

  _formAlliance(id) {
    const g = this.game;
    if (!g) return;
    if (!g.formAlliance) { this.toast('暂不可用', '当前版本未开放结盟', 'warn'); return; }
    const r = g.formAlliance(g.player, id);
    if (!r.ok) { this.toast('结盟失败', r.reason || '条件不满足', 'warn'); return; }
    this.toast('同盟成立', `与 ${g.nations[id]?.name || id} 结盟`, 'good');
    this._commitUI();
  },

  _resolveEvent(opt) {
    const g = this.game;
    if (!g) return;
    const ok = g.resolveEvent(this.eventIndex, opt);
    if (!ok) { this.toast('事件处理失败', '数据可能已过期', 'warn'); return; }
    this.eventIndex = 0;
    if (g.pendingEvents.length) this._commitUI();
    else { this.closeModal(); this.game.paused = true; this.toast('事件已处理', '时间仍然暂停，确认后继续', 'good'); }
  },

  showEvent(index = 0) {
    const g = this.game;
    if (!g || !g.pendingEvents.length) return;
    this.eventIndex = clamp(index, 0, g.pendingEvents.length - 1);
    g.paused = true;
    this.openModal('event');
  },

  showGameOver() {
    const g = this.game;
    if (!g || !g.gameOver || this._gameOverShown) return;
    this._gameOverShown = true;
    g.paused = true;
    this.openModal('game-over');
  },

  /* =========================================================
     存档
     ========================================================= */
  _saveToSlot(index) {
    const g = this.game;
    if (!g) { this.toast('尚未开局', '无法保存', 'warn'); return; }
    const raw = storage.get(SLOT_KEY, []);
    const slots = Array.isArray(raw) ? raw.slice(0, 3) : [];
    while (slots.length < 3) slots.push(null);
    slots[index] = { savedAt: Date.now(), data: g.serialize() };
    if (!storage.set(SLOT_KEY, slots)) { this.toast('保存失败', '浏览器存储空间不足', 'warn'); return; }
    this.toast('已保存', `存档槽 ${index + 1}`);
    this._commitUI();
  },

  _loadSlot(index) {
    const raw = storage.get(SLOT_KEY, []);
    const entry = Array.isArray(raw) ? raw[index] : null;
    if (!entry) { this.toast('空存档槽', '该槽位没有存档', 'warn'); return; }
    this._loadSaveData(entry.data || entry, `存档槽 ${index + 1}`);
  },

  _deleteSlot(index) {
    const raw = storage.get(SLOT_KEY, []);
    const slots = Array.isArray(raw) ? raw.slice(0, 3) : [];
    while (slots.length < 3) slots.push(null);
    slots[index] = null;
    storage.set(SLOT_KEY, slots);
    this.toast('已删除', `存档槽 ${index + 1}`);
    this._commitUI();
  },

  _loadSaveData(raw, label) {
    try {
      const data = raw?.data || raw;
      const g = Game.fromSave(data, this.world);
      this.game = g;
      this.world = g.world;
      this._gameOverShown = false;
      this.selectedDivision = null;
      this.selectedTile = null;
      this._showScreen('game');
      this._afterStart();
      this.toast('已读取', label || '存档', 'good');
    } catch (err) {
      console.error(err);
      this.toast('读档失败', err.message || '存档版本不兼容', 'warn');
    }
  },

  _exportSave() {
    const g = this.game;
    if (!g) { this.toast('尚未开局', '无法导出', 'warn'); return; }
    const blob = new Blob([JSON.stringify(g.serialize(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dutongling-${g.playerId}-${g.day}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    this.toast('已导出', a.download, 'good');
  },

  _importSave() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const g = Game.fromSave(data);
        this.game = g;
        this._gameOverShown = false;
        this._showScreen('game');
        this._afterStart();
        this.toast('已导入', file.name, 'good');
      } catch (err) {
        console.error(err);
        this.toast('导入失败', '文件不是有效存档', 'warn');
      }
    };
    input.click();
  },

  _returnToMenu() {
    if (this.game && !window.confirm('返回主菜单将结束当前局（未保存的进度会丢失）。确定吗？')) return;
    this.closeModal();
    this.game = null;
    this._gameOverShown = false;
    this.selectedDivision = null;
    this.selectedTile = null;
    this.showMainMenu();
  },

  _restart() {
    const id = this.game?.playerId || this.selectedCountryId || 'he';
    const diff = this.difficultyId || 'politician';
    this.closeModal();
    this.startGame(id, diff);
  },

  /* =========================================================
     设置
     ========================================================= */
  _toggleSetting(key) {
    this.settings[key] = !this.settings[key];
    storage.set(SETTINGS_KEY, this.settings);
    this._applySettings();
    this._commitUI();
  },

  _applySettings() {
    document.body.classList.toggle('reduced-motion', !!this.settings.reducedMotion);
  },

  openSettings() { this._applySettings(); this.openModal('settings'); },
  openEncyclopedia() { this.openModal('encyclopedia'); },
  openCredits() { this.openModal('credits'); },
  openGameMenu() { this.openModal('game-menu'); },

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
});

/* =========================================================
   面板内的特殊按钮（不占用 UI 的通用 data-* 委托）
   ========================================================= */
if (typeof document !== 'undefined' && !window.__dutongPanelBound) {
  window.__dutongPanelBound = true;
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-panel]');
    if (!el) return;
    const ui = window.__dutongUI;
    if (!ui) return;
    const act = el.dataset.panel;
    switch (act) {
      case 'save-slot': ui._saveToSlot(Number(el.dataset.slotIndex)); break;
      case 'export': ui._exportSave(); break;
      case 'import': ui._importSave(); break;
      case 'main-menu': ui._returnToMenu(); break;
      case 'restart': ui._restart(); break;
      case 'toggle': ui._toggleSetting(el.dataset.key); break;
      case 'open-tutorial': ui.startTutorial(); break;
      case 'tutorial-reset':
        ui.settings.tutorialDone = false;
        storage.set(SETTINGS_KEY, ui.settings);
        ui.startTutorial();
        break;
      case 'clear-saves':
        if (window.confirm('确定清空所有本地存档与设置吗？此操作不可恢复。')) {
          storage.remove(SLOT_KEY);
          storage.remove(SETTINGS_KEY);
          ui.settings = { tooltips: true, reducedMotion: false, scale: 1 };
          ui.toast('已清空', '本地存档与设置已删除');
          ui._refreshModal();
        }
        break;
      case 'alliance': ui._formAlliance(el.dataset.country); break;
      case 'appoint-advisor': {
        const r = ui.game?.appointAdvisor(ui.game.player, el.dataset.advisor);
        ui.toast(r?.ok ? '已聘用' : '无法聘用', r?.reason || r?.advisor?.name || '', r?.ok ? 'good' : 'warn');
        ui._commitUI();
        break;
      }
      case 'dismiss-advisor': {
        const r = ui.game?.dismissAdvisor(ui.game.player, el.dataset.advisor);
        ui.toast(r?.ok ? '已解聘' : '无法解聘', r?.reason || '', r?.ok ? 'good' : 'warn');
        ui._commitUI();
        break;
      }
      case 'peace': {
        if (!ui.game) break;
        const terms = {
          white: el.dataset.white === '1',
          capitulate: el.dataset.capitulate === '1',
          cede: Number(el.dataset.cede || 0),
          reparations: el.dataset.reparations === '1'
        };
        const r = ui.game.proposePeace(ui.game.player, ui.peaceTarget, terms);
        ui.toast(r.ok ? '和平协议签署' : '和谈失败', r.ok ? (r.capitulated ? '对方已投降，全国并入' : r.white ? '白和，占领地已归还' : r.take ? `获得 ${r.take} 个省` : '战争结束') : (r.reason || ''), r.ok ? 'good' : 'warn');
        if (r.ok) ui.closeModal();
        ui._afterAction();
        break;
      }
      case 'dev-cheat':
        if (ui.game) { const r = ui.game.devCheat(el.dataset.kind); ui.toast(r?.ok ? '已执行' : '无法执行', r?.reason || '作弊已生效', r?.ok ? 'good' : 'warn'); ui._commitUI(); }
        break;
      case 'dev-annex':
        if (ui.game && ui.selectedTile) { const r = ui.game.devAnnex(ui.selectedTile.i); ui.toast(r?.ok ? '已吞并' : '无法吞并', r?.reason || ui.selectedTile.name, r?.ok ? 'good' : 'warn'); ui._commitUI(); }
        break;
      default: break;
    }
  });
}

