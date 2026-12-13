/* v2.1 UI additions: country intro + developer panel */
import { UI } from './ui.js';
import { COUNTRIES } from './data-countries.js';
import { BLOCS, POLITIES, IDEOLOGIES } from './data-core.js';
import { esc, fmtPop, fmtMoney } from './core.js';

const flag = (c, lg = false) =>
  `<span class="flag${lg ? ' lg' : ''}" style="--c1:${c.color};--c2:${c.accent}"></span>`;
const section = (title, en = '') =>
  `<div class="section-title">${esc(title)}${en ? `<span class="en">${esc(en)}</span>` : ''}</div>`;
const kpi = (k, v, sub = '') =>
  `<div class="kpi"><div class="k">${esc(k)}</div><div class="v">${v}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ''}</div>`;
const tag = (text) => `<span class="tag">${esc(text)}</span>`;

Object.assign(UI.prototype, {
  openCountryIntro(id) {
    const c = COUNTRIES[id] || COUNTRIES[this.game?.playerId] || COUNTRIES.he;
    this.introCountryId = c.id;
    this.openModal('country-intro');
  },

  _modalCountryIntro() {
    const c = COUNTRIES[this.introCountryId] || COUNTRIES.he;
    const n = this.game?.nations?.[c.id];
    const d = n || c;
    const leader = n?.leader || c.leader || {};
    const polity = n?.polity || c.polity || 'presidential';
    const title = n?.leaderTitle || c.leaderTitle || '总统';
    const spirits = ((n?.def?.spirits) || c.spirits || []).map(sp =>
      `<div class="mini-card"><div class="mc-top"><b>${esc(sp.name)}</b></div><div class="tiny">${esc(sp.desc || '')}</div></div>`
    ).join('');
    const cities = (c.cities || []).slice(0, 8).join(' · ');
    const tags = (c.tags || []).map(t => tag(t)).join('');
    const blocId = n?.bloc || c.bloc;
    return this._modalShell({
      title: `${d.name} · ${d.formal}`,
      sub: `${c.region} · ${d.capital} · ${BLOCS[blocId]?.name || blocId || ''}`,
      body: `<div class="pane main">
        <div class="country-intro-head">${flag(d, true)}<div><div class="big-num" style="text-align:left;margin:0">${esc(d.name)}</div><div class="tiny">${esc(d.formal)}</div></div></div>
        <div class="tags" style="margin-top:8px">${tags}</div>
        <p class="p">${esc(c.blurb || '')}</p>
        <div class="kpi-grid">
          ${kpi('人口', fmtPop(d.population))}
          ${kpi('GDP', fmtMoney(d.gdp))}
          ${kpi('政体', POLITIES[polity]?.name || d.government || '—')}
          ${kpi('领袖', `${leader.name || '—'} · ${title}`)}
        </div>
        ${section('历史', 'HISTORY')}
        <p class="p">${esc(c.history || '')}</p>
        ${spirits ? section('国家精神', 'NATIONAL SPIRITS') + `<div class="mini-grid">${spirits}</div>` : ''}
        ${cities ? section('主要城邑', 'CITIES') + `<p class="p">${esc(cities)}</p>` : ''}
        ${section('政治', 'POLITICS')}
        <div class="two-col">
          <div><div class="tiny">执政党</div><div class="p">${esc(typeof d.rulingParty === 'string' ? d.rulingParty : (d.rulingParty?.name || c.parties?.[0]?.name || '—'))}</div></div>
          <div><div class="tiny">集团</div><div class="p">${esc(BLOCS[blocId]?.name || '—')}</div></div>
        </div>
        ${section('政党', 'PARTIES')}
        <table class="data"><thead><tr><th>政党</th><th>意识形态</th><th class="num">支持率</th><th>领袖</th></tr></thead><tbody>
          ${(d.parties || c.parties || []).slice().sort((a, b) => b.support - a.support).map(p => `<tr><td>${esc(p.name)}</td><td>${esc(IDEOLOGIES[p.ideology]?.name || p.ideology)}</td><td class="num">${Math.round(p.support)}%</td><td>${esc(p.leader || '—')}</td></tr>`).join('')}
        </tbody></table>
      </div>`,
      footer: `<button class="btn" data-close>关闭</button>`
    });
  },

  _modalDevPanel() {
    const g = this.game;
    if (!g) {
      return this._modalShell({
        title: '开发者面板',
        body: '<div class="pane main"><div class="empty">请先开始一局游戏。</div></div>',
        footer: `<button class="btn" data-close>关闭</button>`,
        narrow: true
      });
    }
    const btn = (kind, label, desc = '') =>
      `<button class="dev-cheat" data-panel="dev-cheat" data-kind="${kind}"><b>${esc(label)}</b>${desc ? `<span>${esc(desc)}</span>` : ''}</button>`;
    return this._modalShell({
      title: '开发者模式',
      sub: '作弊会标记存档 · 不影响正常开局',
      body: `<div class="pane main">
        <div class="dev-warning">当前游戏${g.cheated ? '已被标记为“已修改”' : '尚未修改'}。开启作弊后，本局不记录成就，并在存档卡显示标记。</div>
        <div class="dev-grid">
          ${btn('money', '增加 1000 亿金元', '立即写入国库')}
          ${btn('pp', '增加 100 政治资本', '可用于法律/顾问')}
          ${btn('army', '军队战斗力 +50%', '持续到本局结束')}
          ${btn('construction', '建造速度 ×5', '持续到本局结束')}
          ${btn('research', '立即完成当前研究', '每个研究槽')}
          ${btn('focus', '立即完成当前国策', '当前议程')}
          ${btn('stability', '稳定与合法性 100', '立即生效')}
          ${btn('time', `时间加速 ×${g.devTimeScale || 1}`, '点击切换加速倍率')}
        </div>
        <div class="setting-row" style="margin-top:12px">
          <div><div class="setting-name">吞并选中省份</div><div class="tiny">${this.selectedTile ? esc(this.selectedTile.name) : '先在地图上选择一个陆地省份'}</div></div>
          <button class="btn small danger" data-panel="dev-annex" ${this.selectedTile ? '' : 'disabled'}>吞并</button>
        </div>
        <div class="hint-text">开发者模式只用于调试与沙盒体验。关闭设置中的开关不会清除“已修改”标记。</div>
      </div>`,
      footer: `<button class="btn" data-close>关闭</button>`,
      narrow: true
    });
  }
});
