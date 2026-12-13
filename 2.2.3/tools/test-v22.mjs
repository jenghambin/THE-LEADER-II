import assert from 'node:assert/strict';
import { Game } from '../js/sim.js';
import { generateWorld } from '../js/world.js';
import { fmtMoney, fmtPeople } from '../js/core.js';

const results = [];
const ok = (name, extra = '') => { results.push([name, extra]); console.log('PASS', name, extra); };

// 1. 单世界
{
  const world = generateWorld({ seed: 20350101 });
  const g = new Game({ countryId: 'he', world });
  assert.equal(g.world, world);
  assert.equal(g.tile(13), world.tiles[13]);
  assert.equal(g.player.alive, true);
  ok('single-world', `${world.landTiles.length} land`);
}

// 2. 政体切换
{
  const g = new Game({ countryId: 'he' });
  g.player.pp = 500;
  const expected = {
    monarchy: ['大赫王国', '国王'],
    parliamentary: ['大赫联邦', '总理'],
    council: ['大赫人民共和国', '主席'],
    one_party: ['大赫人民共和国', '主席'],
    technocratic: ['大赫技术共和国', '首席执政官'],
    presidential: ['大赫共和国', '总统']
  };
  for (const [opt, [formal, title]] of Object.entries(expected)) {
    const r = g.enactLaw(g.player, 'constitution', opt);
    assert.equal(r.ok, true, `${opt} failed`);
    assert.equal(g.player.formal, formal);
    assert.equal(g.player.leaderTitle, title);
  }
  ok('polity-transitions', '6 forms');
}

// 3. 所有国家 60 天
{
  const ids = ['he','jin','chu','qi','yan','qin','ba','wu','dai','song','cai','chen','shu','lu','yue','huang','wei','zheng','yu','ju','xue','rome'];
  for (const id of ids) {
    const g = new Game({ countryId: id });
    for (let i = 0; i < 60; i++) g.tick();
    const n = g.player;
    assert.ok(Number.isFinite(n.gdp) && Number.isFinite(n.population) && Number.isFinite(n.stability), id);
    assert.ok(n.tiles.length > 0, id);
    assert.ok(!n.tiles.some(t => !Number.isFinite(t.population)), id);
  }
  ok('22-countries-60d');
}

// 4. 十年结局
{
  const g = new Game({ countryId: 'he' });
  let guard = 0;
  while (!g.gameOver && guard++ < 5000) g.tick();
  assert.ok(g.gameOver, 'no game over');
  assert.equal(g.day, 3653);
  assert.equal(g.gameOver.type, 'time');
  assert.ok(Number.isFinite(g.player.score));
  ok('ten-year-end', `score=${g.player.score.toFixed(1)}`);
}

// 5. 七个民主国选举
{
  const demos = ['he','jin','qi','song','lu','huang','zheng'];
  const out = [];
  for (const id of demos) {
    const g = new Game({ countryId: id });
    for (let i = 0; i < 1826 && !g.gameOver; i++) g.tick();
    assert.ok(g.player.lastElection, `${id} no election`);
    assert.equal(g.player.lastElection.year, 2040, id);
    out.push(`${id}:${g.player.lastElection.winner}`);
  }
  ok('elections-2040', out.join(' '));
}

// 6. 战争：首都只占领，迫降才吞并
{
  const g = new Game({ countryId: 'he' });
  const r = g.declareWar(g.player, 'cai');
  assert.equal(r.ok, true);
  const cap = g.nations.cai.capitalTile;
  assert.ok(cap);
  g.captureTile(g.player, cap);
  assert.equal(cap.controller, 'he');
  assert.equal(cap.owner, 'cai');
  assert.equal(g.nations.cai.alive, true);
  const war = g.wars.find(w => w.active && w.defenders.includes('cai'));
  war.score.he = 45;
  war.score.cai = -45;
  const terms = g.peaceTerms(g.player, 'cai');
  assert.equal(terms.capitalOccupied, true);
  assert.equal(terms.canCapitulate, true);
  const p = g.proposePeace(g.player, 'cai', { capitulate: true });
  assert.equal(p.ok, true);
  assert.equal(g.nations.cai.alive, false);
  assert.equal(cap.owner, 'he');
  ok('capital-occupy-capitulate', `transferred=${p.take}`);
}

// 7. 白和归还占领地
{
  const g = new Game({ countryId: 'he' });
  g.declareWar(g.player, 'cai');
  const target = g.nations.cai.tiles.find(t => !t.capital);
  assert.ok(target);
  g.captureTile(g.player, target);
  assert.equal(target.controller, 'he');
  const p = g.proposePeace(g.player, 'cai', { white: true });
  assert.equal(p.ok, true);
  assert.equal(target.controller, 'cai');
  assert.equal(target.owner, 'cai');
  ok('white-peace-restores');
}

// 8. 存档：首都/饥荒/序列号/世界
{
  const g = new Game({ countryId: 'he' });
  g.player.famine = { level: 2, months: 3 };
  g.player.foodRatio = 0.72;
  g._seq = 77;
  const data = g.serialize();
  const g2 = Game.fromSave(data, g.world);
  assert.equal(g2.world, g.world);
  assert.equal(g2.player.capitalTile.name, '永城');
  assert.equal(g2.player.famine.level, 2);
  assert.equal(g2.player.foodRatio, 0.72);
  assert.equal(g2._seq, 77);
  assert.equal(g2.player.tiles.length, 13);
  ok('save-roundtrip', `capital=${g2.player.capitalTile.name}`);
}

// 9. 格式
{
  assert.equal(fmtPeople(29200000), '2920万');
  assert.equal(fmtMoney(0.52), '5亿');
  assert.equal(fmtMoney(3.4), '34亿');
  assert.equal(fmtMoney(15.2), '152亿');
  assert.equal(fmtMoney(320.5), '3205亿');
  ok('format-money-people');
}

console.log('\nALL V22 NODE TESTS PASS');
console.log(results.map(r => `- ${r[0]} ${r[1] || ''}`).join('\n'));
