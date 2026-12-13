/* =========================================================
   大统领2：春秋纪元 — 面板与交互（安装到 UI.prototype）
   ========================================================= */
import {
  clamp, round, fmt, fmtMoney, fmtPop, fmtSigned, fmtPct, sum,
  dateFromDay, formatDate, formatDateShort, esc, attr, svgIcon, storage
} from './core.js';
import { COUNTRIES, COUNTRY_LIST, getCharactersOf, ADVISORS } from './data-countries.js';
import {
  GOODS, GOOD_IDS, BUILDINGS, BUILDING_IDS, LAWS, LAW_IDS,
  TECHNOLOGIES, TECH_IDS, GROUPS, GROUP_IDS, IDEOLOGIES, TRAITS,
  DIFFICULTIES, BLOCS, REGIONS
} from './data-core.js';
import {
  FOCUS_GENERIC, DECISIONS, EVENTS, ACHIEVEMENTS, TUTORIAL_STEPS
} from './content.js';
import { Game, DIVISION_TEMPLATES } from './sim.js';
import { UI } from './ui.js';

const ALIAS = {
  book: 'ledger', landmark: 'politics', sword: 'war', flask: 'research',
  target: 'focus', handshake: 'diplo', truck: 'trade', gem: 'coin',
  mountain: 'map', coins: 'economy', 'chevron-right': 'chevron',
  'arrow-right': 'arrow', 'chevron-left': 'back'
};
const TEMPLATE_ICON = {
  infantry: 'army', motorized: 'speed', armor: 'war',
  marine: 'ship', mountain: 'map', garrison: 'flag'
};
const GOOD_ICON = {
  grain: 'leaf', livestock: 'leaf', wood: 'tree', coal: 'fire',
  iron: 'gem', oil: 'drop', cotton: 'leaf', steel: 'factory',
  cloth: 'shirt', clothes: 'shirt', furniture: 'home',
  machinery: 'cog', arms: 'war', electricity: 'bolt'
};
const EFFECT_LABEL = {
  stability: '稳定', legitimacy: '合法性', corruption: '腐败', sol: '生活水平',
  warSupport: '战争支持', education: '教育', infrastructure: '基建',
  politicalPower: '政治资本', factoryOutput: '工厂产出', constructionSpeed: '建造速度',
  researchSpeed: '科研速度', taxMult: '税收', tradeCapacity: '贸易容量',
  resourceOutput: '资源产出', armyAttack: '陆军攻击', armyDefense: '陆军防御',
  supplyRange: '补给范围', relations: '关系', debt: '债务', ppGain: '政治资本/月',
  armsOutput: '军工产出', admin: '行政效率', lawCost: '法律成本', warPenalty: '战争惩罚'
};
const icon = (name, size = 16) => svgIcon(ALIAS[name] || name || 'dot', size);
const flag = (c, lg = false) => `<span class="flag${lg ? ' lg' : ''}" style="--c1:${c.color};--c2:${c.accent}"></span>`;
const tag = (text, cls = '') => `<span class="tag ${cls}">${esc(text)}</span>`;
const pct = v => `${Math.round(Number(v) || 0)}%`;
const money = v => fmtMoney(v);
const signedMoney = v => `${v >= 0 ? '+' : ''}${fmtMoney(v)}`;
const traitName = id => TRAITS[id]?.name || id || '—';
const stars = n => '★'.repeat(clamp(Math.round(n), 1, 5)) + '☆'.repeat(5 - clamp(Math.round(n), 1, 5));
const pctColor = v => v >= 55 ? 'var(--green)' : v >= 30 ? 'var(--gold)' : 'var(--red-bright)';

function section(title, en = '') {
  return `<div class="section-title">${esc(title)}${en ? `<span class="en">${esc(en)}</span>` : ''}</div>`;
}
function kpi(k, v, sub = '') {
  return `<div class="kpi"><div class="k">${esc(k)}</div><div class="v">${v}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ''}</div>`;
}
function effText(effects) {
  if (!effects) return '无';
  const parts = [];
  for (const [k, v] of Object.entries(effects)) {
    if (k === 'groups' && v && typeof v === 'object') {
      for (const [g, n] of Object.entries(v)) parts.push(`${GROUPS[g]?.name || g} ${n > 0 ? '+' : ''}${n}`);
      continue;
    }
    if (typeof v !== 'number') continue;
    const label = EFFECT_LABEL[k] || k;
    const val = Math.abs(v) < 1 ? `${v > 0 ? '+' : ''}${Math.round(v * 100)}%` : `${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}`;
    parts.push(`${label} ${val}`);
  }
  return parts.length ? parts.join(' · ') : '无';
}
function activeTab(ui, id, label) {
  return `<button class="modal-tab ${ui.modalTab === id ? 'active' : ''}" data-mtab="${id}">${esc(label)}</button>`;
}

Object.assign(UI.prototype, {
  /* =========================================================
     通用模态框
     ========================================================= */
  toast(title, desc = '', type = '') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<div class="t">${esc(title)}</div>${desc ? `<div class="d">${esc(desc)}</div>` : ''}`;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 3200);
    setTimeout(() => el.remove(), 3600);
  },

  openModal(type, tab = null) {
    this.modalType = type;
    this.modalTab = tab || this.modalTab || null;
    if (this.game) this.game.paused = true;
    this.modalOpen = true;
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.add('open');
    root.innerHTML = this._renderModal();
    this._hydrateIcons(root);
  },

  closeModal() {
    this.modalOpen = false;
    this.modalType = null;
    const root = document.getElementById('modal-root');
    if (root) { root.classList.remove('open'); root.innerHTML = ''; }
    if (this.game) this._renderAll();
  },

  _refreshModal() {
    if (!this.modalOpen) return;
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.innerHTML = this._renderModal();
    this._hydrateIcons(root);
  },

  _modalShell({ title, sub = '', tabs = null, body = '', footer = '', narrow = false, event = false }) {
    const tabHtml = tabs && tabs.length
      ? `<div class="modal-tabs">${tabs.map(([id, label]) => activeTab(this, id, label)).join('')}</div>` : '';
    return `<div class="modal-backdrop" data-close></div>
      <section class="modal ${narrow ? 'narrow' : ''} ${event ? 'event-modal' : ''}">
        <div class="modal-head">
          <div><div class="mt">${esc(title)}</div>${sub ? `<div class="ms">${esc(sub)}</div>` : ''}</div>
          <div class="mx"><button class="icon-btn" data-close title="关闭">${icon('close', 17)}</button></div>
        </div>
        ${tabHtml}
        <div class="modal-body">${body}</div>
        ${footer ? `<div class="modal-foot">${footer}</div>` : ''}
      </section>`;
  },

  _renderModal() {
    const g = this.game;
    switch (this.modalType) {
      case 'battle': return this._modalBattle();
      case 'peace': return this._modalPeace();
      case 'economy': return this._modalEconomy();
      case 'politics': return this._modalPolitics();
      case 'military': return this._modalMilitary();
      case 'diplomacy': return this._modalDiplomacy();
      case 'research': return this._modalResearch();
      case 'focus': return this._modalFocus();
      case 'decisions': return this._modalDecisions();
      case 'achievements': return this._modalAchievements();
      case 'ledger': return this._modalLedger();
      case 'settings': return this._modalSettings();
      case 'encyclopedia': return this._modalEncyclopedia();
      case 'credits': return this._modalCredits();
      case 'game-menu': return this._modalGameMenu();
      case 'save-slots': return this._modalSlots();
      case 'event': return this._modalEvent();
      case 'game-over': return this._modalGameOver();
      case 'tutorial': return this._modalTutorial();
      case 'dev-panel': return this._modalDevPanel();
      case 'country-intro': return this._modalCountryIntro();
      default: return this._modalShell({ title: '未知面板', body: '<div class="pane main">面板不存在。</div>', narrow: true });
    }
  },

  /* =========================================================
     经济
     ========================================================= */
  _modalEconomy() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '经济', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const n = g.player;
    const eco = n.economy || {};
    const b = eco.budget || {};
    const tab = this.modalTab || 'overview';
    const tabs = [['overview', '概览'], ['goods', '商品'], ['buildings', '建筑'], ['trade', '贸易'], ['budget', '预算']];
    let body = '';
    if (tab === 'overview') {
      const topGoods = GOOD_IDS.filter(id => (eco.demand?.[id] || 0) > 0.05)
        .sort((a, z) => (eco.supplyRatio?.[a] ?? 1) - (eco.supplyRatio?.[z] ?? 1)).slice(0, 6);
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('国内生产总值', fmtMoney(n.gdp), `月增长 ${fmtSigned(eco.gdpGrowth || 0, 2)}%`)}
          ${kpi('国库', money(n.treasury), `债务 ${pct(n.debt * 100)}`)}
          ${kpi('月收支', signedMoney(b.balance || 0), `收入 ${money(b.revenue || 0)}`)}
          ${kpi('工业指数', Math.round(n.industry), `生活水平 ${Math.round(n.sol)}`)}
        </div>
        ${section((eco.shortages || []).length ? '供应紧张' : '关键商品')}
        <table class="data"><thead><tr><th>商品</th><th class="num">生产</th><th class="num">进口</th><th class="num">需求</th><th class="num">满足率</th></tr></thead><tbody>
        ${topGoods.map(id => {
          const r = eco.supplyRatio?.[id] ?? 1;
          return `<tr><td>${esc(GOODS[id]?.name || id)}</td><td class="num">${fmt(eco.production?.[id] || 0, 1)}</td>
            <td class="num">${fmt(eco.imports?.[id] || 0, 1)}</td>
            <td class="num">${fmt(eco.demand?.[id] || 0, 1)}</td>
            <td class="num ${r < 0.85 ? 'neg' : r > 1.2 ? 'pos' : ''}">${Math.round(r * 100)}%</td></tr>`;
        }).join('')}
        </tbody></table>
        ${section('建造队列')}
        ${(n.construction || []).length ? (n.construction).map(x => {
          const t = g.tile(x.tile);
          return `<div class="outline-item"><span class="ico">${icon('factory', 14)}</span>
            <span class="txt"><span class="t">${esc(BUILDINGS[x.type]?.name || x.type)}</span><span class="s">${esc(t?.name || '')} · ${Math.round(x.progress)}/${x.cost}</span></span>
            <span class="v">${Math.round((x.progress / Math.max(1, x.cost)) * 100)}%</span></div>`;
        }).join('') : '<div class="empty">队列为空。在地图上选择己方省份，然后在左栏建造。</div>'}
        ${section('税收与贸易')}
        <div class="two-col">
          <div class="mini-card"><b>税收体系</b><span>${esc(LAWS.economy?.options.find(o => o.id === n.laws.economy)?.name || '')} · 腐败 ${Math.round(n.corruption)}</span></div>
          <div class="mini-card"><b>贸易政策</b><span>${esc(LAWS.trade?.options.find(o => o.id === n.laws.trade)?.name || '')} · 关税与配额</span></div>
        </div>
      </div>
      <div class="pane side">
        ${section('经济概况')}
        <div class="stat-line"><span>GDP 增速</span><b>${fmtSigned(eco.gdpGrowth || 0, 2)}% / 月</b></div>
        <div class="stat-line"><span>就业人口</span><b>${fmtPop(n.population * 0.46)}</b></div>
        <div class="stat-line"><span>工业产能</span><b>${Math.round(n.industry)}</b></div>
        <div class="stat-line"><span>债务上限</span><b>${pct(n.debt * 100)} / 250%</b></div>
        <div style="margin-top:14px">${section('快捷操作')}
          <button class="btn" data-open="politics">改革税法</button>
          <button class="btn" data-open="research">研究科技</button>
          <button class="btn" data-open="decisions">经济决策</button>
        </div>
      </div>`;
    } else if (tab === 'goods') {
      body = `<div class="pane main">
        <table class="data"><thead><tr><th>商品</th><th>等级</th><th class="num">生产</th><th class="num">需求</th><th class="num">满足率</th><th class="num">价格</th></tr></thead><tbody>
        ${GOOD_IDS.map(id => {
          const r = eco.supplyRatio?.[id] ?? 1;
          return `<tr><td>${esc(GOODS[id]?.name || id)}</td><td>${GOODS[id]?.tier || 0}</td>
            <td class="num">${fmt(eco.production?.[id] || 0, 1)}</td><td class="num">${fmt(eco.demand?.[id] || 0, 1)}</td>
            <td class="num ${r < 0.85 ? 'neg' : r > 1.2 ? 'pos' : ''}">${Math.round(r * 100)}%</td>
            <td class="num">${fmt(eco.prices?.[id] ?? GOODS[id]?.basePrice ?? 0, 1)}</td></tr>`;
        }).join('')}
        </tbody></table>
      </div><div class="pane side">${section('商品说明')}
        ${GOOD_IDS.slice(0, 8).map(id => `<div class="mini-card"><b>${esc(GOODS[id]?.name || id)}</b><span>${esc(GOODS[id]?.desc || '')}</span></div>`).join('')}
      </div>`;
    } else if (tab === 'buildings') {
      const counts = {};
      for (const t of n.tiles) for (const [k, v] of Object.entries(t.buildings || {})) counts[k] = (counts[k] || 0) + v;
      body = `<div class="pane main">
        <table class="data"><thead><tr><th>建筑</th><th>类型</th><th class="num">造价</th><th class="num">岗位</th><th class="num">全国数量</th></tr></thead><tbody>
        ${BUILDING_IDS.map(id => {
          const d = BUILDINGS[id];
          return `<tr><td>${esc(d.name)}</td><td>${esc(d.catName || '—')}</td><td class="num">${fmt(d.cost)}</td>
            <td class="num">${fmt(d.jobs || 0)}</td><td class="num">${counts[id] || 0}</td></tr>`;
        }).join('')}
        </tbody></table>
      </div><div class="pane side">${section('建造提示')}
        <div class="hint-text">在地图上点击己方省份，左栏会列出该省可建造的项目。资源类建筑必须建在对应资源省份；港口必须沿海；大学与行政中心适合高人口省份。</div>
      </div>`;
    } else if (tab === 'trade') {
      const partners = Object.values(g.nations)
        .filter(x => x.alive && x.id !== n.id && !n.atWar.includes(x.id))
        .sort((a, b) => (n.relation[b.id] || 0) - (n.relation[a.id] || 0));
      const routes = n.tradeRoutes || [];
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('贸易路线', routes.length, '每月结算')}
          ${kpi('贸易伙伴', partners.length, '可谈判国家')}
          ${kpi('贸易政策', LAWS.trade?.options.find(o => o.id === n.laws.trade)?.name || '—', '影响关税与路线容量')}
          ${kpi('国库', money(n.treasury), `政治资本 ${Math.round(n.pp)}`)}
        </div>
        ${section('已签署路线', 'ACTIVE ROUTES')}
        <table class="data"><thead><tr><th>伙伴</th><th>商品</th><th class="num">数量</th><th class="num">状态</th><th>操作</th></tr></thead><tbody>
        ${routes.length ? routes.map(r => `<tr>
          <td>${esc(g.nations[r.partner]?.name || r.partner)}</td>
          <td>${esc(GOODS[r.good]?.name || r.good)}</td>
          <td class="num">${r.amount}</td>
          <td class="num">${r.active ? '<span class="tag good">执行中</span>' : '<span class="tag">已中断</span>'}</td>
          <td><button class="btn small" data-trade-cancel="${r.id}">终止</button></td>
        </tr>`).join('') : '<tr><td colspan="5" class="empty">尚未签署贸易路线。</td></tr>'}
        </tbody></table>
        ${section('签署新路线', 'NEW ROUTE')}
        <div class="mini-card">
          <div class="two-col">
            <label class="field-label">伙伴
              <select id="trade-partner">${partners.map(x => `<option value="${x.id}">${esc(x.name)} · 关系 ${Math.round(n.relation[x.id] || 0)}</option>`).join('')}</select>
            </label>
            <label class="field-label">商品
              <select id="trade-good">${GOOD_IDS.slice(0, 10).map(id => `<option value="${id}">${esc(GOODS[id]?.name || id)}</option>`).join('')}</select>
            </label>
          </div>
          <label class="field-label">数量（1–5）
            <input id="trade-amount" type="number" min="1" max="5" value="2" />
          </label>
          <button class="btn primary" data-trade-create="1" ${partners.length ? '' : 'disabled'}>签署路线（10 政治资本）</button>
        </div>
        <div class="hint-text">贸易路线每月带来关税与财政收入，并缓慢改善关系；战争会立即中断路线。路线数量与贸易法、行政效率相关。</div>
      </div>`;
    } else {
      const rows = [
        ['税收', b.revenue || 0, 'var(--gold)'], ['军队', b.army || 0, 'var(--red)'],
        ['官僚', b.bureaucracy || 0, 'var(--muted)'], ['教育', b.education || 0, 'var(--blue)'],
        ['医疗', b.health || 0, 'var(--green)'], ['福利', b.welfare || 0, 'var(--green)'],
        ['基建', b.infrastructure || 0, 'var(--gold-dim)'], ['补贴', b.subsidies || 0, 'var(--gold)'],
        ['进口', b.trade || 0, 'var(--blue)'], ['利息', b.interest || 0, 'var(--red-bright)']
      ];
      const total = Math.max(1, sum(rows.map(r => r[1])));
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('月收入', money(b.revenue || 0))}
          ${kpi('月支出', money(b.expense || 0))}
          ${kpi('净收支', signedMoney(b.balance || 0), (b.balance || 0) < 0 ? '赤字' : '盈余')}
          ${kpi('债务', pct(n.debt * 100), `利息 ${money(b.interest || 0)}`)}
        </div>
        ${section('支出结构')}
        <div class="budget-bar">${rows.map(r => `<i style="width:${(r[1] / total) * 100}%;background:${r[2]}"></i>`).join('')}</div>
        <div class="budget-legend">${rows.map(r => `<span><i class="sw" style="background:${r[2]}"></i>${esc(r[0])} ${money(r[1])}</span>`).join('')}</div>
        ${section('财政说明')}
        <div class="hint-text">收入主要来自所得税、贸易与国企利润；腐败会侵蚀税基。支出中的军队维护费随军数量增长。国库为负会自动转为债务，债务超过 GDP 的 115% 将拖累稳定与信用。</div>
      </div><div class="pane side">${section('预算杠杆')}
        <div class="stat-line"><span>税率</span><b>${esc(LAWS.economy?.options.find(o => o.id === n.laws.economy)?.name || '')}</b></div>
        <div class="stat-line"><span>福利</span><b>${esc(LAWS.welfare?.options.find(o => o.id === n.laws.welfare)?.name || '')}</b></div>
        <div class="stat-line"><span>医疗</span><b>${esc(LAWS.healthcare?.options.find(o => o.id === n.laws.healthcare)?.name || '')}</b></div>
        <button class="btn" data-open="politics">调整法律</button>
      </div>`;
    }
    return this._modalShell({
      title: '国家经济', sub: `${n.name} · ${formatDateShort(g.day)}`,
      tabs, body, footer: `<button class="btn" data-open="ledger">各国账簿</button><button class="btn" data-close>关闭</button>`
    });
  },

  /* =========================================================
     政治
     ========================================================= */
  _modalPolitics() {
    const g = this.game;
    if (!g) return this._modalShell({ title: '政治', body: '<div class="pane main">尚未开局。</div>', narrow: true });
    const n = g.player;
    const tab = this.modalTab || 'overview';
    const tabs = [['overview', '概览'], ['groups', '利益集团'], ['laws', '法律'], ['characters', '人物']];
    let body = '';
    if (tab === 'overview') {
      const parties = (n.parties || []).slice().sort((a, b) => b.support - a.support);
      const ruling = (n.parties || []).find(p => p.name === n.rulingParty) || parties[0];
      body = `<div class="pane main">
        <div class="kpi-grid">
          ${kpi('稳定度', Math.round(n.stability) + '%', '低于 30 可能爆发动乱')}
          ${kpi('合法性', Math.round(n.legitimacy) + '%', '选举与改革会改变')}
          ${kpi('腐败', Math.round(n.corruption), '侵蚀税收与效率')}
          ${kpi('生活水平', Math.round(n.sol), '商品短缺会压低')}
        </div>
        ${section('执政联盟')}
        <div class="two-col">
          <div class="mini-card"><b>${esc(ruling?.name || '—')}</b><span>执政党 · 支持 ${Math.round(ruling?.support || 0)}%</span></div>
          <div class="mini-card"><b>${esc(n.leader?.name || '')}</b><span>${esc(n.leader?.title || '')} · ${esc(IDEOLOGIES[n.ideology]?.name || '')}</span></div>
        </div>
        ${section('议会席位')}
        <table class="data"><thead><tr><th>政党</th><th>意识形态</th><th class="num">支持率</th><th>领袖</th></tr></thead><tbody>
        ${parties.map(p => `<tr><td>${esc(p.name)}</td><td>${esc(IDEOLOGIES[p.ideology]?.name || p.ideology)}</td>
          <td class="num">${Math.round(p.support)}%</td><td>${esc(p.leader || '—')}</td></tr>`).join('')}
        </tbody></table>
        ${section('国家精神')}
        <div class="two-col">${(n.def.spirits || []).map(s => `<div class="mini-card"><b>${esc(s.name)}</b><span>${esc(s.desc || '')}</span></div>`).join('')}</div>
        ${(n.petitions || []).length ? section('待处理请愿') + (n.petitions || []).map((p, i) => `<div class="mini-card">
          <b>${esc(p.title)}</b><span>${esc(p.desc || '')}</span>
          <div class="tiny">来自 ${esc(GROUPS[p.group]?.name || p.group)}</div>
          <div class="actions" style="margin-top:8px">
            <button class="btn small primary" data-petition="${i}:1">接受</button>
            <button class="btn small" data-petition="${i}:0">拒绝</button>
          </div></div>`).join('') : ''}
      </div><div class="pane side">
        ${section('政治资本')}
        <div class="big-num">${Math.round(n.pp)}</div>
        <div class="hint-text">每月 +${fmt(n.ppGain || 1, 1)}。改革法律、改善关系、推行决策都会消耗政治资本。</div>
        ${section('下一次选举')}
        <div class="stat-line"><span>倒计时</span><b>${this._nextElectionIn() ?? '—'} 天</b></div>
        <div class="stat-line"><span>制度</span><b>${esc(LAWS.elections?.options.find(o => o.id === n.laws.elections)?.name || '')}</b></div>
        <button class="btn" data-mtab="laws">推动改革</button>
      </div>`;
    } else if (tab === 'groups') {
      body = `<div class="pane main">
        <table class="data"><thead><tr><th>集团</th><th>诉求</th><th class="num">力量</th><th class="num">支持</th><th class="num">激进</th></tr></thead><tbody>
        ${GROUP_IDS.map(id => {
          const gr = n.groups[id] || {};
          return `<tr><td>${esc(GROUPS[id]?.name || id)}</td><td style="max-width:280px">${esc(GROUPS[id]?.desc || '')}</td>
            <td class="num">${Math.round(gr.clout || 0)}</td><td class="num">${Math.round(gr.support || 0)}</td>
            <td class="num ${(gr.radicalism || 0) > 25 ? 'neg' : ''}">${Math.round(gr.radicalism || 0)}</td></tr>`;
        }).join('')}
        </tbody></table>
        <div class="hint-text" style="margin-top:12px">集团力量来自其代表的经济部门与法律地位。改革若触怒强势集团，会推高激进情绪；激进超过 60 可能触发罢工、政变或革命。</div>
      </div><div class="pane side">${section('最大集团')}
        ${GROUP_IDS.slice().sort((a, b) => (n.groups[b].clout || 0) - (n.groups[a].clout || 0)).slice(0, 4).map(id => {
          const gr = n.groups[id];
          return `<div class="stat-line"><span>${esc(GROUPS[id]?.name || id)}</span><b>${Math.round(gr.clout)} / ${Math.round(gr.support)}</b></div>`;
        }).join('')}
      </div>`;
    } else if (tab === 'laws') {
      body = `<div class="pane main">
        ${LAW_IDS.map(key => {
          const law = LAWS[key];
          const cur = law.options.find(o => o.id === n.laws[key]) || law.options[0];
          const alts = law.options.filter(o => o.id !== n.laws[key]);
          return `<div class="law-block"><div class="law-head"><b>${esc(law.name)}</b><span>${esc(cur.name)}</span></div>
            <div class="hint-text">${esc(law.desc || '')}</div>
            <div class="law-opts">
              ${alts.map(o => `<button class="btn law-opt" data-law-key="${key}" data-law-opt="${o.id}" title="${attr(o.desc || '')}">
                ${esc(o.name)} <span class="cost">${o.cost} PP</span></button>`).join('')}
            </div></div>`;
        }).join('')}
      </div><div class="pane side">${section('改革说明')}
        <div class="hint-text">每项法律消耗政治资本。支持改革的集团会提高支持，反对者会提高激进。改革没有回头路，除非再次支付成本。</div>
        <div class="stat-line"><span>当前政治资本</span><b>${Math.round(n.pp)}</b></div>
      </div>`;
    } else {
      const chars = getCharactersOf(n.id);
      body = `<div class="pane main">
        ${section('国家元首')}
        <div class="char-card"><span class="portrait lg">${esc((n.leader?.name || '？').slice(0, 1))}</span>
          <div><b>${esc(n.leader?.name || '')}</b><div class="hint-text">${esc(n.leader?.bio || '')}</div>
          <div class="tags">${(n.leader?.traits || []).map(t => tag(traitName(t), 'gold')).join('')}</div></div></div>
        ${section('内阁')}
        <div class="char-card"><span class="portrait">${esc((n.minister?.name || '？').slice(0, 1))}</span>
          <div><b>${esc(n.minister?.name || '')}</b><div class="hint-text">${esc(n.minister?.bio || '')}</div>
          <div class="tags">${(n.minister?.traits || []).map(t => tag(traitName(t))).join('')}</div></div></div>
        ${section('将领')}
        <div class="two-col">${(n.generals || []).map(gen => `<div class="mini-card"><b>${esc(gen.name)}</b>
          <span>${esc(gen.title || '将领')} · 攻 ${gen.attack} / 防 ${gen.defense} / 机动 ${gen.maneuver}</span>
          <span>${esc(gen.bio || '')}</span></div>`).join('')}</div>
        ${section('顾问席')}
        <div class="two-col">
          ${(n.advisors || []).map(a => `<div class="mini-card"><b>${esc(a.name)} · ${esc(a.title)}</b>
            <span>${esc(GROUPS[a.group]?.name || a.group)} · ${esc(a.desc || '')}</span>
            <div class="actions" style="margin-top:8px"><button class="btn small danger" data-panel="dismiss-advisor" data-advisor="${a.id}">解聘</button></div></div>`).join('') || '<div class="empty">尚未聘用顾问。每个顾问占用一个席位，最多 3 人。</div>'}
        </div>
        ${section('可聘用顾问')}
        <div class="two-col">${ADVISORS.filter(a => !(n.advisors || []).some(x => x.id === a.id)).map(a => `<div class="mini-card"><b>${esc(a.name)} · ${esc(a.title)}</b>
          <span>${esc(GROUPS[a.group]?.name || a.group)} · ${esc(a.desc || '')}</span>
          <span class="tiny">任命成本 ${a.cost} PP · 集团支持 +4 / 力量 +2</span>
          <div class="actions" style="margin-top:8px"><button class="btn small primary" data-panel="appoint-advisor" data-advisor="${a.id}" ${(n.advisors || []).length >= 3 ? 'disabled' : ''}>聘用</button></div></div>`).join('')}</div>
      </div><div class="pane side">${section('人物关系')}
        <div class="hint-text">领袖与内阁的特质会影响国家修正；将领的特质只在战斗中生效。当前版本人物不会死亡或叛逃，但事件会改变其声望。</div>
      </div>`;
    }
    return this._modalShell({
      title: '政治与权力', sub: `${n.name} · ${formatDateShort(g.day)}`,
      tabs, body, footer: `<button class="btn" data-open="decisions">国家决策</button><button class="btn" data-close>关闭</button>`
    });
  },
});
