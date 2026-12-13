/* 静态规则数据：意识形态、利益集团、商品、建筑、法律、科技、特质
 * 所有数值均为游戏平衡参数，可独立调整。
 */

export const IDEOLOGIES = {
  liberal: {
    id: 'liberal', name: '自由主义', short: '自由', color: '#5b8fd6',
    desc: '相信市场、个人权利与开放社会。增长快，但贫富差距与外部冲击也更直接。',
    affinity: { capitalists: 1.2, middle: 1.15, intellectuals: 1.05, workers: 0.9, landowners: 0.75, army: 0.8, peasants: 0.85, bureaucrats: 0.8 },
    laws: { constitution: 'presidential', elections: 'universal', citizenship: 'civic', religion: 'secular', bureaucracy: 'merit', army: 'volunteer', education: 'public', healthcare: 'insurance', welfare: 'social', economy: 'market', trade: 'free', land: 'private', speech: 'free', foreign: 'collective' }
  },
  conservative: {
    id: 'conservative', name: '保守主义', short: '保守', color: '#8a6fb0',
    desc: '重视秩序、传统、家庭与强军。稳定，但改革阻力大，创新活力较弱。',
    affinity: { landowners: 1.2, army: 1.2, middle: 1.1, bureaucrats: 1.0, capitalists: 0.95, peasants: 0.95, intellectuals: 0.8, workers: 0.8 },
    laws: { constitution: 'parliamentary', elections: 'universal', citizenship: 'civic', religion: 'favored', bureaucracy: 'merit', army: 'volunteer', education: 'public', healthcare: 'insurance', welfare: 'poor', economy: 'intervention', trade: 'protected', land: 'private', speech: 'licensed', foreign: 'collective' }
  },
  socdem: {
    id: 'socdem', name: '社会民主主义', short: '社民', color: '#d06b7a',
    desc: '市场经济加高福利，强调工会、教育与再分配。社会稳，但税负与官僚成本高。',
    affinity: { workers: 1.25, peasants: 1.1, middle: 1.15, intellectuals: 1.1, capitalists: 0.9, bureaucrats: 0.95, army: 0.8, landowners: 0.7 },
    laws: { constitution: 'parliamentary', elections: 'universal', citizenship: 'civic', religion: 'secular', bureaucracy: 'merit', army: 'volunteer', education: 'universal', healthcare: 'universal', welfare: 'social', economy: 'social', trade: 'free', land: 'reform', speech: 'free', foreign: 'collective' }
  },
  socialist: {
    id: 'socialist', name: '公有社会主义', short: '社会主义', color: '#c8443c',
    desc: '公有制与计划调节，强调平等与重工业。动员力强，但价格信号弱、消费不足。',
    affinity: { workers: 1.35, peasants: 1.15, intellectuals: 0.9, bureaucrats: 1.1, army: 0.95, middle: 0.75, capitalists: 0.35, landowners: 0.3 },
    laws: { constitution: 'one_party', elections: 'none', citizenship: 'universal', religion: 'secular', bureaucracy: 'party', army: 'conscript', education: 'universal', healthcare: 'universal', welfare: 'social', economy: 'planned', trade: 'import_sub', land: 'collective', speech: 'licensed', foreign: 'sovereign' }
  },
  nationalist: {
    id: 'nationalist', name: '民族主义', short: '民族', color: '#7d8f46',
    desc: '主权、工业化与强军优先。动员快、凝聚力强，但外交孤立、少数群体压力大。',
    affinity: { army: 1.3, peasants: 1.15, middle: 1.1, bureaucrats: 1.0, capitalists: 0.9, workers: 0.95, landowners: 0.9, intellectuals: 0.7 },
    laws: { constitution: 'presidential', elections: 'qualified', citizenship: 'national', religion: 'favored', bureaucracy: 'merit', army: 'conscript', education: 'public', healthcare: 'insurance', welfare: 'poor', economy: 'state_cap', trade: 'protected', land: 'private', speech: 'licensed', foreign: 'sovereign' }
  },
  monarchist: {
    id: 'monarchist', name: '君主主义', short: '君主', color: '#c9a24a',
    desc: '王权、等级与传统秩序。合法性来自王朝，稳定但现代化动力不足。',
    affinity: { landowners: 1.35, army: 1.15, bureaucrats: 1.05, peasants: 1.05, middle: 0.9, capitalists: 0.85, intellectuals: 0.65, workers: 0.7 },
    laws: { constitution: 'monarchy', elections: 'qualified', citizenship: 'subject', religion: 'state', bureaucracy: 'noble', army: 'conscript', education: 'elite', healthcare: 'charity', welfare: 'poor', economy: 'intervention', trade: 'protected', land: 'private', speech: 'licensed', foreign: 'sovereign' }
  },
  technocrat: {
    id: 'technocrat', name: '技术官僚主义', short: '技术', color: '#4fa6a0',
    desc: '专家治理、数据决策与现代化。效率高，但民主合法性弱，容易脱离基层。',
    affinity: { middle: 1.3, intellectuals: 1.3, bureaucrats: 1.2, capitalists: 1.0, army: 0.9, workers: 0.85, peasants: 0.8, landowners: 0.7 },
    laws: { constitution: 'technocratic', elections: 'qualified', citizenship: 'civic', religion: 'secular', bureaucracy: 'digital', army: 'volunteer', education: 'stem', healthcare: 'universal', welfare: 'social', economy: 'state_cap', trade: 'free', land: 'private', speech: 'licensed', foreign: 'collective' }
  }
};

export const GROUPS = {
  landowners: { id: 'landowners', name: '地主', color: '#9a7a4a', icon: 'land', desc: '土地、农业与地方秩序。要求低土地税、保护传统，反对土改与工业化剥夺。' },
  capitalists: { id: 'capitalists', name: '资本家', color: '#c9a24a', icon: 'coin', desc: '工业、金融与贸易。要求低税、自由贸易、私有产权，反对高福利与国有化。' },
  middle: { id: 'middle', name: '中产', color: '#6fa3c8', icon: 'people', desc: '专业人士、城市白领与中小企业主。要求法治、稳定、教育与公共服务。' },
  workers: { id: 'workers', name: '工人', color: '#c8443c', icon: 'factory', desc: '工厂、港口与城市劳动者。要求工资、福利、工会权利与安全。' },
  peasants: { id: 'peasants', name: '农民', color: '#7d8f46', icon: 'leaf', desc: '农村人口与粮食生产者。要求粮价、土地、减税与基础设施。' },
  army: { id: 'army', name: '军队', color: '#6b7a5a', icon: 'army', desc: '军官团与退伍军人。要求军费、荣誉、强硬外交与扩军。' },
  bureaucrats: { id: 'bureaucrats', name: '官僚', color: '#8a6fb0', icon: 'law', desc: '文官、地方行政与国企管理者。要求编制、预算、集权与秩序。' },
  intellectuals: { id: 'intellectuals', name: '知识分子', color: '#4fa6a0', icon: 'research', desc: '大学、媒体、科研与文化界。要求教育、言论、改革与国际交流。' }
};
export const GROUP_IDS = Object.keys(GROUPS);

export const GOODS = {
  grain: { id: 'grain', name: '粮食', tier: 0, basePrice: 20, icon: 'leaf', desc: '所有人口的基本需求。短缺会迅速推高生活成本。' },
  livestock: { id: 'livestock', name: '牲畜', tier: 0, basePrice: 30, icon: 'leaf', desc: '提供肉奶与皮革，改善饮食结构。' },
  wood: { id: 'wood', name: '木材', tier: 0, basePrice: 25, icon: 'leaf', desc: '建筑与家具的基础材料。' },
  coal: { id: 'coal', name: '煤炭', tier: 0, basePrice: 30, icon: 'fire', desc: '钢铁、电力与冬季取暖的能源。' },
  iron: { id: 'iron', name: '铁矿', tier: 0, basePrice: 35, icon: 'factory', desc: '钢铁工业的原料。' },
  oil: { id: 'oil', name: '石油', tier: 0, basePrice: 50, icon: 'fire', desc: '交通、化工与战争机器的血液。' },
  cotton: { id: 'cotton', name: '棉花', tier: 0, basePrice: 40, icon: 'leaf', desc: '纺织业的原料。' },
  steel: { id: 'steel', name: '钢铁', tier: 1, basePrice: 80, icon: 'factory', desc: '重工业与军工的骨架。' },
  cloth: { id: 'cloth', name: '布料', tier: 1, basePrice: 60, icon: 'factory', desc: '服装的半成品。' },
  clothes: { id: 'clothes', name: '衣物', tier: 2, basePrice: 100, icon: 'people', desc: '人口的基本消费品，也是体面生活的标志。' },
  furniture: { id: 'furniture', name: '家具', tier: 2, basePrice: 90, icon: 'factory', desc: '中产与富裕家庭的核心消费品。' },
  machinery: { id: 'machinery', name: '机械', tier: 1, basePrice: 120, icon: 'settings', desc: '工业、建筑与军工的关键投入。' },
  arms: { id: 'arms', name: '军火', tier: 2, basePrice: 150, icon: 'war', desc: '军队的装备与弹药。短缺会直接削弱前线。' },
  electricity: { id: 'electricity', name: '电力', tier: 1, basePrice: 70, icon: 'focus', desc: '现代工业与城市生活的必需品。' }
};
export const GOOD_IDS = Object.keys(GOODS);

export const BUILDINGS = {
  farm: {
    id: 'farm', name: '农场', cat: 'extraction', catName: '采集', desc: '粮食与棉花。受可耕地与气候限制。',
    cost: 120, buildGoods: { wood: 20 }, jobs: 9000, maxLevel: 10, terrain: ['plains', 'forest', 'marsh', 'desert', 'hills'],
    output: { grain: 22, cotton: 4 }, input: {}, resource: 'arable', unlock: null
  },
  ranch: {
    id: 'ranch', name: '牧场', cat: 'extraction', catName: '采集', desc: '牲畜与皮革。适合草原与丘陵。',
    cost: 140, buildGoods: { wood: 25 }, jobs: 6000, maxLevel: 8, terrain: ['plains', 'hills', 'desert', 'tundra'],
    output: { livestock: 16 }, input: { grain: 2 }, resource: 'pasture', unlock: null
  },
  logging: {
    id: 'logging', name: '伐木场', cat: 'extraction', catName: '采集', desc: '木材。森林省份效率更高。',
    cost: 110, buildGoods: { wood: 10 }, jobs: 5000, maxLevel: 8, terrain: ['forest', 'taiga', 'jungle', 'hills'],
    output: { wood: 18 }, input: {}, resource: 'forest', unlock: null
  },
  coal_mine: {
    id: 'coal_mine', name: '煤矿', cat: 'extraction', catName: '采集', desc: '煤炭。只能建在煤田上。',
    cost: 180, buildGoods: { wood: 30 }, jobs: 7000, maxLevel: 10, terrain: ['plains', 'hills', 'mountain', 'tundra'],
    output: { coal: 16 }, input: {}, resource: 'coal', unlock: null
  },
  iron_mine: {
    id: 'iron_mine', name: '铁矿', cat: 'extraction', catName: '采集', desc: '铁矿。只能建在铁矿脉上。',
    cost: 190, buildGoods: { wood: 35 }, jobs: 7000, maxLevel: 10, terrain: ['hills', 'mountain', 'plains'],
    output: { iron: 13 }, input: {}, resource: 'iron', unlock: null
  },
  oil_well: {
    id: 'oil_well', name: '油井', cat: 'extraction', catName: '采集', desc: '石油。只能建在油田上。',
    cost: 240, buildGoods: { steel: 20 }, jobs: 5000, maxLevel: 10, terrain: ['desert', 'plains', 'coast', 'jungle'],
    output: { oil: 10 }, input: {}, resource: 'oil', unlock: null
  },
  steel_mill: {
    id: 'steel_mill', name: '钢铁厂', cat: 'industry', catName: '工业', desc: '把铁与煤炼成钢。重工业的起点。',
    cost: 320, buildGoods: { steel: 20, machinery: 10 }, jobs: 12000, maxLevel: 10, terrain: ['plains', 'hills', 'coast', 'urban'],
    output: { steel: 12 }, input: { iron: 8, coal: 4 }, resource: null, unlock: null
  },
  textile_mill: {
    id: 'textile_mill', name: '纺织厂', cat: 'industry', catName: '工业', desc: '棉花纺成布料。轻工业与出口的起点。',
    cost: 220, buildGoods: { wood: 30, machinery: 5 }, jobs: 11000, maxLevel: 10, terrain: ['plains', 'hills', 'coast', 'urban'],
    output: { cloth: 11 }, input: { cotton: 8 }, resource: null, unlock: null
  },
  clothing_factory: {
    id: 'clothing_factory', name: '服装厂', cat: 'industry', catName: '工业', desc: '布料制成衣物。吸纳大量劳动力。',
    cost: 240, buildGoods: { machinery: 8 }, jobs: 13000, maxLevel: 10, terrain: ['plains', 'coast', 'urban'],
    output: { clothes: 9 }, input: { cloth: 8 }, resource: null, unlock: null
  },
  furniture_factory: {
    id: 'furniture_factory', name: '家具厂', cat: 'industry', catName: '工业', desc: '木材制成家具。中产消费的晴雨表。',
    cost: 200, buildGoods: { machinery: 5 }, jobs: 8000, maxLevel: 8, terrain: ['plains', 'forest', 'urban'],
    output: { furniture: 9 }, input: { wood: 8 }, resource: null, unlock: null
  },
  machine_works: {
    id: 'machine_works', name: '机械厂', cat: 'industry', catName: '工业', desc: '钢铁制成机械。工业升级与军工的核心。',
    cost: 360, buildGoods: { steel: 30, machinery: 10 }, jobs: 12000, maxLevel: 10, terrain: ['plains', 'hills', 'coast', 'urban'],
    output: { machinery: 8 }, input: { steel: 8 }, resource: null, unlock: null
  },
  arms_factory: {
    id: 'arms_factory', name: '军工厂', cat: 'industry', catName: '工业', desc: '钢铁与机械制成军火。战争时期优先保障。',
    cost: 420, buildGoods: { steel: 30, machinery: 20 }, jobs: 10000, maxLevel: 10, terrain: ['plains', 'hills', 'urban'],
    output: { arms: 8 }, input: { steel: 6, machinery: 4 }, resource: null, unlock: null
  },
  power_plant: {
    id: 'power_plant', name: '发电站', cat: 'industry', catName: '工业', desc: '烧煤或油发电。现代工业与城市的基础。',
    cost: 300, buildGoods: { steel: 25, machinery: 10 }, jobs: 6000, maxLevel: 10, terrain: ['plains', 'hills', 'coast', 'urban'],
    output: { electricity: 14 }, input: { coal: 6 }, resource: null, unlock: null
  },
  railroad: {
    id: 'railroad', name: '铁路', cat: 'infra', catName: '基建', desc: '提升市场接入、补给与部队调动。',
    cost: 260, buildGoods: { steel: 25, machinery: 10 }, jobs: 6000, maxLevel: 5, terrain: ['plains', 'hills', 'desert', 'forest', 'tundra', 'marsh'],
    output: {}, input: {}, resource: null, effects: { infrastructure: 8, supply: 0.06, armySpeed: 0.04 }, unlock: null
  },
  port: {
    id: 'port', name: '港口', cat: 'infra', catName: '基建', desc: '贸易容量、海军与远征能力。必须沿海。',
    cost: 300, buildGoods: { steel: 30, machinery: 15 }, jobs: 5000, maxLevel: 5, terrain: ['coast'],
    output: {}, input: {}, resource: null, effects: { tradeCapacity: 12, supply: 0.05, navalCapacity: 8 }, unlock: null
  },
  university: {
    id: 'university', name: '大学', cat: 'infra', catName: '基建', desc: '研究点与人才。受人口与教育水平影响。',
    cost: 280, buildGoods: { wood: 20, machinery: 10 }, jobs: 3000, maxLevel: 5, terrain: ['plains', 'coast', 'urban', 'hills'],
    output: {}, input: { electricity: 2 }, resource: null, effects: { research: 2.5, education: 4 }, unlock: null
  },
  administration: {
    id: 'administration', name: '行政中心', cat: 'infra', catName: '基建', desc: '行政容量、税收效率与地方控制。',
    cost: 240, buildGoods: { wood: 25, furniture: 10 }, jobs: 4000, maxLevel: 5, terrain: ['plains', 'coast', 'urban', 'hills'],
    output: {}, input: { electricity: 1 }, resource: null, effects: { admin: 10, tax: 0.03 }, unlock: null
  },
  fort: {
    id: 'fort', name: '堡垒', cat: 'military', catName: '军事', desc: '提升省份防御，阻碍敌军推进。',
    cost: 260, buildGoods: { steel: 25 }, jobs: 2000, maxLevel: 5, terrain: ['plains', 'hills', 'mountain', 'desert', 'forest', 'urban', 'coast'],
    output: {}, input: {}, resource: null, effects: { defense: 0.12 }, unlock: null
  },
  barracks: {
    id: 'barracks', name: '兵营', cat: 'military', catName: '军事', desc: '训练与驻扎部队，提升人力动员。',
    cost: 220, buildGoods: { wood: 20, furniture: 5 }, jobs: 2500, maxLevel: 5, terrain: ['plains', 'hills', 'desert', 'forest', 'urban'],
    output: {}, input: {}, resource: null, effects: { manpower: 0.04, training: 0.08 }, unlock: null
  }
};
export const BUILDING_IDS = Object.keys(BUILDINGS);

/* 法律：effects 为全国修正；support/oppose 为集团支持度变化 */
export const LAWS = {
  constitution: {
    id: 'constitution', name: '政体', icon: 'law', desc: '国家权力的根本安排。',
    options: [
      { id: 'presidential', name: '总统制', desc: '强行政、直接民意。效率高，但容易滑向个人化。', effects: { politicalPower: 0.5, stability: 3, legitimacy: 3 }, support: { middle: 6, army: 3 }, oppose: { bureaucrats: -4 }, cost: 60 },
      { id: 'parliamentary', name: '议会制', desc: '内阁对议会负责。共识强，但组阁与决策慢。', effects: { stability: 6, legitimacy: 5, politicalPower: -0.2 }, support: { middle: 8, workers: 5, intellectuals: 5 }, oppose: { army: -5 }, cost: 60 },
      { id: 'monarchy', name: '君主制', desc: '王权象征与议会治理。传统合法性高，改革受宫廷牵制。', effects: { stability: 8, legitimacy: 4, researchSpeed: -0.05 }, support: { landowners: 12, army: 6, peasants: 3 }, oppose: { intellectuals: -6, workers: -4 }, cost: 70 },
      { id: 'council', name: '委员会共和制', desc: '由选举产生的常设委员会集体领导，强调协商与计划。', effects: { stability: 4, politicalPower: 0.4, legitimacy: 2, constructionSpeed: 0.06 }, support: { workers: 8, intellectuals: 6, bureaucrats: 5 }, oppose: { landowners: -4, army: -2 }, cost: 65 },
      { id: 'one_party', name: '一党制', desc: '单一政党领导国家。动员力强，但纠错机制弱。', effects: { stability: 4, politicalPower: 1, corruption: 4, researchSpeed: -0.03 }, support: { bureaucrats: 10, army: 5, workers: 4 }, oppose: { capitalists: -8, intellectuals: -10, middle: -6 }, cost: 80 },
      { id: 'technocratic', name: '技术官僚制', desc: '专家委员会治理。效率与长期规划强，民主授权弱。', effects: { researchSpeed: 0.12, constructionSpeed: 0.08, legitimacy: -4, stability: 2 }, support: { intellectuals: 12, middle: 8, bureaucrats: 6 }, oppose: { peasants: -6, workers: -5, landowners: -4 }, cost: 75 },
      { id: 'military_junta', name: '军事委员会', desc: '军队直接执政。战争动员强，经济与外交代价高。', effects: { warSupport: 15, armyAttack: 0.06, stability: -4, tradeCapacity: -0.15 }, support: { army: 18, landowners: 4 }, oppose: { workers: -12, intellectuals: -15, middle: -10, capitalists: -8 }, cost: 90 }
    ]
  },
  elections: {
    id: 'elections', name: '选举制度', icon: 'politics', desc: '谁有权投票，以及选票如何变成席位。',
    options: [
      { id: 'none', name: '无选举', desc: '不举行全国选举。稳定但合法性来源单一。', effects: { politicalPower: 0.8, legitimacy: -6, stability: -2 }, support: { army: 6, bureaucrats: 6, landowners: 4 }, oppose: { middle: -10, workers: -8, intellectuals: -12 }, cost: 50 },
      { id: 'qualified', name: '资格选举', desc: '财产、教育或身份限制投票权。保守但排除多数人。', effects: { stability: 2, legitimacy: -3, taxMult: 0.03 }, support: { landowners: 8, capitalists: 5, middle: 3 }, oppose: { workers: -10, peasants: -8 }, cost: 45 },
      { id: 'universal', name: '普选', desc: '成年公民普遍投票。合法性高，但再分配压力大。', effects: { legitimacy: 8, stability: 3, welfareCost: 0.05 }, support: { workers: 10, peasants: 6, middle: 4 }, oppose: { landowners: -6, capitalists: -5 }, cost: 55 },
      { id: 'proportional', name: '比例代表制', desc: '按得票比例分配席位。代表性强，但组阁碎片化。', effects: { legitimacy: 6, stability: -2, politicalPower: -0.2 }, support: { middle: 6, intellectuals: 5, workers: 4 }, oppose: { army: -4, landowners: -3 }, cost: 60 }
    ]
  },
  citizenship: {
    id: 'citizenship', name: '公民权', icon: 'people', desc: '谁属于这个国家，谁享有权利。',
    options: [
      { id: 'subject', name: '臣民制度', desc: '身份等级分明，权利来自君主。', effects: { stability: 2, researchSpeed: -0.05, legitimacy: -4 }, support: { landowners: 10, army: 4 }, oppose: { workers: -8, intellectuals: -10, middle: -6 }, cost: 60 },
      { id: 'national', name: '民族公民', desc: '以血缘、语言、文化界定公民。凝聚力强，排斥外来者。', effects: { stability: 3, warSupport: 4, researchSpeed: -0.03 }, support: { army: 8, peasants: 6, landowners: 4 }, oppose: { intellectuals: -6, middle: -3 }, cost: 55 },
      { id: 'civic', name: '公民共和', desc: '以法律与出生地界定公民。包容、开放。', effects: { researchSpeed: 0.05, legitimacy: 3, popGrowth: 0.02 }, support: { middle: 8, intellectuals: 6, capitalists: 4 }, oppose: { army: -4, landowners: -4 }, cost: 50 },
      { id: 'universal', name: '普世公民', desc: '居住即公民，权利普及。理想主义，治安与福利压力大。', effects: { researchSpeed: 0.08, popGrowth: 0.04, welfareCost: 0.08, stability: -2 }, support: { intellectuals: 12, workers: 6 }, oppose: { army: -8, landowners: -8, middle: -4 }, cost: 70 }
    ]
  },
  religion: {
    id: 'religion', name: '宗教', icon: 'politics', desc: '国家与信仰的关系。',
    options: [
      { id: 'state', name: '国教', desc: '国家扶植单一宗教。传统凝聚力强。', effects: { stability: 4, legitimacy: 3, researchSpeed: -0.04 }, support: { landowners: 10, peasants: 6, army: 3 }, oppose: { intellectuals: -8, middle: -4 }, cost: 45 },
      { id: 'favored', name: '宗教优先', desc: '国家偏袒传统宗教，但容许其它信仰。', effects: { stability: 2, legitimacy: 2 }, support: { landowners: 6, peasants: 4 }, oppose: { intellectuals: -4 }, cost: 40 },
      { id: 'secular', name: '世俗国家', desc: '政教分离，公共领域中立。', effects: { researchSpeed: 0.05, legitimacy: 2 }, support: { middle: 8, intellectuals: 8, workers: 4 }, oppose: { landowners: -8, peasants: -3 }, cost: 50 },
      { id: 'atheist', name: '无神论国家', desc: '国家主动推行世俗化与科学教育。', effects: { researchSpeed: 0.08, stability: -2 }, support: { intellectuals: 10, workers: 4 }, oppose: { peasants: -10, landowners: -12 }, cost: 65 }
    ]
  },
  bureaucracy: {
    id: 'bureaucracy', name: '官僚制度', icon: 'law', desc: '国家如何招募、考核与监督官员。',
    options: [
      { id: 'noble', name: '贵族任命', desc: '以出身与关系任命。忠诚，但效率低。', effects: { stability: 3, corruption: 6, taxMult: -0.05 }, support: { landowners: 10, army: 3 }, oppose: { middle: -6, intellectuals: -6 }, cost: 50 },
      { id: 'merit', name: '考试取士', desc: '以考试与功绩选拔。效率与合法性兼顾。', effects: { taxMult: 0.06, researchSpeed: 0.04, corruption: -2 }, support: { middle: 8, intellectuals: 6, bureaucrats: 4 }, oppose: { landowners: -5 }, cost: 55 },
      { id: 'party', name: '政党任命', desc: '以政治忠诚分配职位。控制力强，腐败风险高。', effects: { politicalPower: 0.6, taxMult: 0.02, corruption: 8 }, support: { bureaucrats: 8, army: 4 }, oppose: { middle: -8, intellectuals: -8, capitalists: -5 }, cost: 60 },
      { id: 'digital', name: '数字治理', desc: '数据驱动的行政体系。效率高，隐私与误判风险。', effects: { taxMult: 0.1, constructionSpeed: 0.05, corruption: -4, stability: -1 }, support: { intellectuals: 8, middle: 6, bureaucrats: 2 }, oppose: { peasants: -5, workers: -4 }, cost: 70 }
    ]
  },
  army: {
    id: 'army', name: '兵役制度', icon: 'army', desc: '军队如何获得兵员。',
    options: [
      { id: 'volunteer', name: '募兵制', desc: '职业化军队。质量高，规模有限。', effects: { armyAttack: 0.04, armyDefense: 0.04, manpower: -0.05, warSupport: -2 }, support: { middle: 5, army: 4, capitalists: 3 }, oppose: { peasants: -3 }, cost: 45 },
      { id: 'conscript', name: '义务兵役', desc: '全民服役。规模大，经济与人力成本高。', effects: { manpower: 0.12, armyDefense: 0.05, factoryOutput: -0.04, warSupport: 3 }, support: { army: 10, peasants: 4 }, oppose: { workers: -6, middle: -5, capitalists: -4 }, cost: 55 },
      { id: 'levy', name: '全民皆兵', desc: '战时总动员。防御极强，社会承受巨大压力。', effects: { manpower: 0.22, armyDefense: 0.1, factoryOutput: -0.08, stability: -3 }, support: { army: 12, peasants: 6 }, oppose: { workers: -10, intellectuals: -8, middle: -8 }, cost: 75 },
      { id: 'mercenary', name: '雇佣军', desc: '用金钱换兵员。灵活，但忠诚与声誉存疑。', effects: { armyAttack: 0.03, manpower: 0.05, corruption: 5, stability: -1 }, support: { capitalists: 5, army: 2 }, oppose: { workers: -4, peasants: -4 }, cost: 65 }
    ]
  },
  education: {
    id: 'education', name: '教育', icon: 'research', desc: '教育资源的分配方式。',
    options: [
      { id: 'elite', name: '精英教育', desc: '资源集中于少数学校。高端人才强，普及率低。', effects: { researchSpeed: 0.06, literacy: 0.02, sol: -1 }, support: { landowners: 5, capitalists: 5, middle: 3 }, oppose: { workers: -6, peasants: -6 }, cost: 50 },
      { id: 'public', name: '公共教育', desc: '国家提供基础义务教育。', effects: { researchSpeed: 0.08, literacy: 0.05, educationCost: 0.04 }, support: { middle: 8, workers: 6, peasants: 4 }, oppose: { landowners: -5, capitalists: -3 }, cost: 55 },
      { id: 'universal', name: '全民义务教育', desc: '从小学到高中免费。长期回报高，短期财政压力大。', effects: { researchSpeed: 0.12, literacy: 0.08, educationCost: 0.08, popGrowth: 0.02 }, support: { workers: 10, peasants: 8, middle: 6 }, oppose: { capitalists: -6, landowners: -8 }, cost: 70 },
      { id: 'stem', name: '产学研一体', desc: '大学、实验室与企业深度结合。', effects: { researchSpeed: 0.16, factoryOutput: 0.04, educationCost: 0.05 }, support: { intellectuals: 10, capitalists: 6, middle: 4 }, oppose: { peasants: -4 }, cost: 75 }
    ]
  },
  healthcare: {
    id: 'healthcare', name: '医疗', icon: 'people', desc: '疾病与健康由谁承担。',
    options: [
      { id: 'charity', name: '慈善医疗', desc: '依靠教会与私人慈善。覆盖有限。', effects: { sol: -3, stability: -2, healthcareCost: 0 }, support: { landowners: 5, capitalists: 3 }, oppose: { workers: -8, middle: -5 }, cost: 40 },
      { id: 'insurance', name: '社会保险', desc: '雇主与个人缴费，国家兜底。', effects: { sol: 2, popGrowth: 0.03, healthcareCost: 0.05 }, support: { middle: 8, workers: 6, capitalists: 3 }, oppose: { landowners: -3 }, cost: 55 },
      { id: 'universal', name: '全民医保', desc: '国家提供基本医疗服务。', effects: { sol: 5, popGrowth: 0.05, healthcareCost: 0.09, stability: 3 }, support: { workers: 12, peasants: 8, middle: 6 }, oppose: { capitalists: -8, landowners: -5 }, cost: 70 }
    ]
  },
  welfare: {
    id: 'welfare', name: '福利', icon: 'people', desc: '国家如何保障失业、养老与贫困。',
    options: [
      { id: 'none', name: '无福利', desc: '个人与家庭自负其责。', effects: { sol: -4, stability: -3, welfareCost: 0 }, support: { capitalists: 8, landowners: 5 }, oppose: { workers: -10, middle: -6 }, cost: 35 },
      { id: 'poor', name: '济贫法', desc: '仅救济最贫困者。', effects: { sol: 1, stability: 1, welfareCost: 0.03 }, support: { middle: 4, landowners: 2 }, oppose: { workers: -5 }, cost: 45 },
      { id: 'social', name: '社会保险', desc: '养老、失业、工伤与生育保险。', effects: { sol: 5, stability: 4, welfareCost: 0.08 }, support: { workers: 12, middle: 8, peasants: 4 }, oppose: { capitalists: -8, landowners: -6 }, cost: 65 },
      { id: 'ubi', name: '全民基本收入', desc: '无条件发放现金。消除极端贫困，财政负担重。', effects: { sol: 9, stability: 5, welfareCost: 0.16, factoryOutput: -0.03 }, support: { workers: 12, peasants: 8, intellectuals: 6 }, oppose: { capitalists: -12, landowners: -10 }, cost: 85 }
    ]
  },
  economy: {
    id: 'economy', name: '经济体制', icon: 'economy', desc: '国家与市场的关系。',
    options: [
      { id: 'market', name: '自由放任', desc: '市场决定资源配置。效率高，波动大。', effects: { factoryOutput: 0.1, constructionSpeed: 0.08, taxMult: -0.03, stability: -2 }, support: { capitalists: 12, middle: 6 }, oppose: { workers: -8, peasants: -4 }, cost: 55 },
      { id: 'intervention', name: '国家干预', desc: '市场为主，国家调节。', effects: { factoryOutput: 0.06, constructionSpeed: 0.04, stability: 2 }, support: { middle: 6, bureaucrats: 6, capitalists: 3 }, oppose: { landowners: -4 }, cost: 50 },
      { id: 'social', name: '社会市场经济', desc: '市场加福利与劳工保护。', effects: { factoryOutput: 0.04, sol: 3, stability: 3, constructionSpeed: -0.02 }, support: { workers: 8, middle: 8, peasants: 4 }, oppose: { capitalists: -4 }, cost: 60 },
      { id: 'state_cap', name: '国家资本主义', desc: '国企主导战略产业，私企受引导。', effects: { factoryOutput: 0.08, constructionSpeed: 0.06, corruption: 4, researchSpeed: 0.02 }, support: { bureaucrats: 10, army: 4, capitalists: 3 }, oppose: { middle: -6, intellectuals: -5 }, cost: 70 },
      { id: 'planned', name: '计划经济', desc: '国家制定生产与投资计划。动员强，消费弱。', effects: { factoryOutput: 0.12, constructionSpeed: 0.1, consumerGoods: -0.15, researchSpeed: -0.04, corruption: 5 }, support: { workers: 6, bureaucrats: 12, army: 5 }, oppose: { capitalists: -18, middle: -10, landowners: -8 }, cost: 85 }
    ]
  },
  trade: {
    id: 'trade', name: '贸易政策', icon: 'trade', desc: '国门开多大，如何保护本国产业。',
    options: [
      { id: 'free', name: '自由贸易', desc: '低关税、开放市场。消费者受益，本土产业承压。', effects: { tradeCapacity: 0.18, tariffMult: -0.6, factoryOutput: 0.02, sol: 2 }, support: { capitalists: 10, middle: 6, workers: -3 }, oppose: { peasants: -6, army: -4 }, cost: 50 },
      { id: 'protected', name: '保护主义', desc: '关税与配额保护本土产业。', effects: { tariffMult: 0.25, factoryOutput: 0.05, tradeCapacity: -0.08, sol: -1 }, support: { peasants: 8, army: 5, workers: 4 }, oppose: { capitalists: -8, middle: -5 }, cost: 50 },
      { id: 'import_sub', name: '进口替代', desc: '用本国制造替代进口。', effects: { factoryOutput: 0.07, tradeCapacity: -0.12, researchSpeed: 0.02 }, support: { army: 6, bureaucrats: 6, workers: 4 }, oppose: { capitalists: -6, middle: -4 }, cost: 60 },
      { id: 'export', name: '出口导向', desc: '以出口与外资驱动增长。', effects: { tradeCapacity: 0.22, factoryOutput: 0.08, tariffMult: -0.2, sol: 1 }, support: { capitalists: 10, workers: 6, middle: 4 }, oppose: { peasants: -5, army: -3 }, cost: 60 }
    ]
  },
  land: {
    id: 'land', name: '土地制度', icon: 'leaf', desc: '土地归谁，农民如何生活。',
    options: [
      { id: 'private', name: '土地私有', desc: '大地产与自由买卖。效率高，失地农民多。', effects: { farmOutput: 0.08, stability: -2, sol: -2 }, support: { landowners: 12, capitalists: 5 }, oppose: { peasants: -12, workers: -4 }, cost: 50 },
      { id: 'reform', name: '土地改革', desc: '把土地分给耕者。', effects: { farmOutput: 0.04, stability: 4, sol: 3, legitimacy: 3 }, support: { peasants: 14, workers: 5, middle: 3 }, oppose: { landowners: -18, army: -4 }, cost: 70 },
      { id: 'collective', name: '集体农庄', desc: '土地集体所有，规模化经营。', effects: { farmOutput: 0.1, factoryOutput: 0.03, sol: -2, stability: 1 }, support: { workers: 4, bureaucrats: 8, peasants: 2 }, oppose: { landowners: -20, capitalists: -8 }, cost: 80 },
      { id: 'market', name: '土地市场化', desc: '允许流转与抵押，发展现代农业。', effects: { farmOutput: 0.12, constructionSpeed: 0.04, sol: -3, stability: -3 }, support: { capitalists: 8, middle: 4 }, oppose: { peasants: -10, workers: -4 }, cost: 60 }
    ]
  },
  speech: {
    id: 'speech', name: '言论与媒体', icon: 'radio', desc: '信息流通与舆论空间。',
    options: [
      { id: 'strict', name: '严格审查', desc: '媒体与网络高度管控。稳定，但创新与信任受损。', effects: { stability: 5, researchSpeed: -0.06, legitimacy: -5, corruption: 4 }, support: { army: 8, bureaucrats: 8, landowners: 4 }, oppose: { intellectuals: -16, middle: -10, workers: -6 }, cost: 55 },
      { id: 'licensed', name: '有限许可', desc: '媒体需许可，批评有边界。', effects: { stability: 3, researchSpeed: -0.02, legitimacy: -2 }, support: { army: 5, bureaucrats: 5 }, oppose: { intellectuals: -7, middle: -5 }, cost: 45 },
      { id: 'free', name: '新闻自由', desc: '媒体独立，舆论开放。', effects: { researchSpeed: 0.06, legitimacy: 4, stability: -2, corruption: -3 }, support: { intellectuals: 12, middle: 8, workers: 4 }, oppose: { army: -6, landowners: -5 }, cost: 50 },
      { id: 'platform', name: '平台共治', desc: '政府、平台与用户共同治理信息。', effects: { researchSpeed: 0.04, legitimacy: 2, stability: -1, corruption: -2 }, support: { middle: 6, intellectuals: 5, bureaucrats: 3 }, oppose: { army: -3, landowners: -3 }, cost: 60 }
    ]
  },
  foreign: {
    id: 'foreign', name: '外交路线', icon: 'diplo', desc: '国家在世界上的位置。',
    options: [
      { id: 'isolation', name: '孤立主义', desc: '少管外部事务，专注国内。', effects: { stability: 4, warSupport: -8, tradeCapacity: -0.08, relations: 3 }, support: { peasants: 6, workers: 5, army: -4 }, oppose: { capitalists: -6, intellectuals: -4 }, cost: 50 },
      { id: 'non_aligned', name: '不结盟', desc: '在大国之间保持自主。', effects: { tradeCapacity: 0.05, legitimacy: 3, warSupport: -4 }, support: { middle: 6, army: 4, intellectuals: 4 }, oppose: { capitalists: -3 }, cost: 55 },
      { id: 'collective', name: '集体安全', desc: '通过同盟与规则维护安全。', effects: { warSupport: 4, tradeCapacity: 0.1, relations: 6, armyDefense: 0.03 }, support: { middle: 8, intellectuals: 6, capitalists: 4 }, oppose: { army: -3, peasants: -3 }, cost: 60 },
      { id: 'sovereign', name: '主权优先', desc: '以实力与自主为第一原则。', effects: { warSupport: 10, armyAttack: 0.04, relations: -8, tradeCapacity: -0.05 }, support: { army: 12, peasants: 4, landowners: 4 }, oppose: { intellectuals: -8, middle: -5 }, cost: 65 }
    ]
  }
};
export const LAW_IDS = Object.keys(LAWS);

export const TECHNOLOGIES = {
  ind_0a: { id: 'ind_0a', name: '标准化生产', branch: 'industry', tier: 0, cost: 100, icon: 'factory', desc: '统一零件与流程，降低制造成本。', effects: { factoryOutput: 0.05, constructionSpeed: 0.03 } },
  ind_0b: { id: 'ind_0b', name: '模块化建筑', branch: 'industry', tier: 0, cost: 100, icon: 'factory', desc: '预制件与快速装配，提升建造效率。', effects: { constructionSpeed: 0.08 } },
  ind_1a: { id: 'ind_1a', name: '工业机器人', branch: 'industry', tier: 1, cost: 220, icon: 'settings', desc: '自动化产线，减少对低端劳动力的依赖。', effects: { factoryOutput: 0.1, researchSpeed: 0.02 }, requires: ['ind_0a'] },
  ind_1b: { id: 'ind_1b', name: '精益供应链', branch: 'industry', tier: 1, cost: 220, icon: 'trade', desc: '降低库存与浪费，提高市场效率。', effects: { tradeCapacity: 0.12, factoryOutput: 0.04 }, requires: ['ind_0b'] },
  ind_2a: { id: 'ind_2a', name: '数字孪生', branch: 'industry', tier: 2, cost: 420, icon: 'stats', desc: '用虚拟模型优化工厂与基础设施。', effects: { factoryOutput: 0.12, constructionSpeed: 0.08 }, requires: ['ind_1a'] },
  ind_2b: { id: 'ind_2b', name: '柔性制造', branch: 'industry', tier: 2, cost: 420, icon: 'settings', desc: '小批量、多品种的敏捷生产。', effects: { factoryOutput: 0.08, consumerGoods: 0.08 }, requires: ['ind_1b'] },
  ind_3a: { id: 'ind_3a', name: '自主工厂', branch: 'industry', tier: 3, cost: 760, icon: 'factory', desc: '几乎无人化的黑灯工厂。', effects: { factoryOutput: 0.16, factoryOutputPerWorker: 0.1 }, requires: ['ind_2a'] },
  ind_3b: { id: 'ind_3b', name: '循环经济', branch: 'industry', tier: 3, cost: 760, icon: 'leaf', desc: '材料回收与再制造，降低资源消耗。', effects: { resourceOutput: 0.1, pollution: -0.15 }, requires: ['ind_2b'] },
  ind_4a: { id: 'ind_4a', name: '聚变工业', branch: 'industry', tier: 4, cost: 1300, icon: 'fire', desc: '近乎无限的清洁电力。', effects: { energyOutput: 0.25, factoryOutput: 0.1 }, requires: ['ind_3a'] },
  ind_4b: { id: 'ind_4b', name: '纳米制造', branch: 'industry', tier: 4, cost: 1300, icon: 'settings', desc: '原子级制造，材料性能跃升。', effects: { factoryOutput: 0.2, constructionSpeed: 0.12 }, requires: ['ind_3b'] },

  mil_0a: { id: 'mil_0a', name: '精确制导', branch: 'military', tier: 0, cost: 100, icon: 'war', desc: '提高弹药命中率与远程打击能力。', effects: { armyAttack: 0.05 } },
  mil_0b: { id: 'mil_0b', name: '无人机侦察', branch: 'military', tier: 0, cost: 100, icon: 'plane', desc: '战场态势感知与目标指示。', effects: { armyDefense: 0.03, armyAttack: 0.02 } },
  mil_1a: { id: 'mil_1a', name: '无人机蜂群', branch: 'military', tier: 1, cost: 220, icon: 'plane', desc: '低成本饱和攻击，改变前线密度。', effects: { armyAttack: 0.08, armySpeed: 0.03 }, requires: ['mil_0b'] },
  mil_1b: { id: 'mil_1b', name: '主动防护', branch: 'military', tier: 1, cost: 220, icon: 'army', desc: '拦截反坦克导弹与无人机。', effects: { armyDefense: 0.08 }, requires: ['mil_0a'] },
  mil_2a: { id: 'mil_2a', name: '战场 AI', branch: 'military', tier: 2, cost: 420, icon: 'research', desc: '辅助指挥与目标分配。', effects: { armyAttack: 0.08, armyOrg: 0.05 }, requires: ['mil_1a'] },
  mil_2b: { id: 'mil_2b', name: '高超声速', branch: 'military', tier: 2, cost: 420, icon: 'war', desc: '难以拦截的远程打击。', effects: { armyAttack: 0.1 }, requires: ['mil_1b'] },
  mil_3a: { id: 'mil_3a', name: '自主作战集群', branch: 'military', tier: 3, cost: 760, icon: 'plane', desc: '多平台协同的无人作战网络。', effects: { armyAttack: 0.12, armySpeed: 0.05 }, requires: ['mil_2a'] },
  mil_3b: { id: 'mil_3b', name: '定向能武器', branch: 'military', tier: 3, cost: 760, icon: 'focus', desc: '激光与微波拦截，重塑防御。', effects: { armyDefense: 0.13 }, requires: ['mil_2b'] },
  mil_4a: { id: 'mil_4a', name: '量子指挥', branch: 'military', tier: 4, cost: 1300, icon: 'radio', desc: '不可破解的战场通信与指挥。', effects: { armyOrg: 0.1, armyAttack: 0.1 }, requires: ['mil_3a'] },
  mil_4b: { id: 'mil_4b', name: '轨道支援', branch: 'military', tier: 4, cost: 1300, icon: 'star', desc: '天基侦察与打击支援。', effects: { armyAttack: 0.12, armyDefense: 0.06 }, requires: ['mil_3b'] },

  soc_0a: { id: 'soc_0a', name: '公共教育', branch: 'society', tier: 0, cost: 100, icon: 'research', desc: '扩大基础教育覆盖。', effects: { researchSpeed: 0.05, literacy: 0.03 } },
  soc_0b: { id: 'soc_0b', name: '全民医保', branch: 'society', tier: 0, cost: 100, icon: 'people', desc: '基本医疗服务普及。', effects: { sol: 2, popGrowth: 0.02 } },
  soc_1a: { id: 'soc_1a', name: '平台治理', branch: 'society', tier: 1, cost: 220, icon: 'radio', desc: '规范数字平台与数据权利。', effects: { stability: 3, researchSpeed: 0.03, corruption: -2 }, requires: ['soc_0a'] },
  soc_1b: { id: 'soc_1b', name: '城市更新', branch: 'society', tier: 1, cost: 220, icon: 'factory', desc: '住房、交通与公共空间改造。', effects: { constructionSpeed: 0.05, sol: 2 }, requires: ['soc_0b'] },
  soc_2a: { id: 'soc_2a', name: '全民基本收入', branch: 'society', tier: 2, cost: 420, icon: 'coin', desc: '无条件现金保障，应对自动化失业。', effects: { sol: 5, welfareCost: 0.06, stability: 2 }, requires: ['soc_1a'] },
  soc_2b: { id: 'soc_2b', name: '代际公平', branch: 'society', tier: 2, cost: 420, icon: 'people', desc: '养老金与教育资源跨代平衡。', effects: { sol: 3, stability: 3, popGrowth: 0.02 }, requires: ['soc_1b'] },
  soc_3a: { id: 'soc_3a', name: '神经教育', branch: 'society', tier: 3, cost: 760, icon: 'research', desc: '个性化学习与认知增强。', effects: { researchSpeed: 0.12, literacy: 0.06 }, requires: ['soc_2a'] },
  soc_3b: { id: 'soc_3b', name: '社会信任网络', branch: 'society', tier: 3, cost: 760, icon: 'people', desc: '社区互助与数字信任体系。', effects: { stability: 5, corruption: -3 }, requires: ['soc_2b'] },
  soc_4a: { id: 'soc_4a', name: '全民创造力', branch: 'society', tier: 4, cost: 1300, icon: 'star', desc: '教育、艺术与科研的全面开放。', effects: { researchSpeed: 0.15, sol: 6 }, requires: ['soc_3a'] },
  soc_4b: { id: 'soc_4b', name: '后稀缺社会', branch: 'society', tier: 4, cost: 1300, icon: 'leaf', desc: '基本需求由自动化与公共供给保障。', effects: { sol: 10, welfareCost: -0.1, stability: 4 }, requires: ['soc_3b'] },

  sci_0a: { id: 'sci_0a', name: '材料科学', branch: 'science', tier: 0, cost: 100, icon: 'research', desc: '新材料提升工业与军工性能。', effects: { factoryOutput: 0.04, armyDefense: 0.02 } },
  sci_0b: { id: 'sci_0b', name: '量子通信', branch: 'science', tier: 0, cost: 100, icon: 'radio', desc: '安全通信与指挥网络。', effects: { researchSpeed: 0.04, armyOrg: 0.03 } },
  sci_1a: { id: 'sci_1a', name: '合成生物', branch: 'science', tier: 1, cost: 220, icon: 'leaf', desc: '生物制造与精准农业。', effects: { farmOutput: 0.08, researchSpeed: 0.03 }, requires: ['sci_0a'] },
  sci_1b: { id: 'sci_1b', name: '储能技术', branch: 'science', tier: 1, cost: 220, icon: 'focus', desc: '电网级储能，提升能源效率。', effects: { energyOutput: 0.12, factoryOutput: 0.03 }, requires: ['sci_0b'] },
  sci_2a: { id: 'sci_2a', name: '通用人工智能', branch: 'science', tier: 2, cost: 420, icon: 'research', desc: '跨领域智能系统，重塑科研与行政。', effects: { researchSpeed: 0.12, constructionSpeed: 0.05, stability: -2 }, requires: ['sci_1a'] },
  sci_2b: { id: 'sci_2b', name: '核聚变', branch: 'science', tier: 2, cost: 420, icon: 'fire', desc: '清洁、廉价的基荷电力。', effects: { energyOutput: 0.2, pollution: -0.15 }, requires: ['sci_1b'] },
  sci_3a: { id: 'sci_3a', name: '脑机接口', branch: 'science', tier: 3, cost: 760, icon: 'research', desc: '人机协同与认知增强。', effects: { researchSpeed: 0.12, armyOrg: 0.05 }, requires: ['sci_2a'] },
  sci_3b: { id: 'sci_3b', name: '气候工程', branch: 'science', tier: 3, cost: 760, icon: 'leaf', desc: '大规模碳移除与气候调节。', effects: { sol: 3, farmOutput: 0.06, stability: 2 }, requires: ['sci_2b'] },
  sci_4a: { id: 'sci_4a', name: '量子引力', branch: 'science', tier: 4, cost: 1300, icon: 'star', desc: '基础物理突破，带来未知可能。', effects: { researchSpeed: 0.18, armyAttack: 0.05 }, requires: ['sci_3a'] },
  sci_4b: { id: 'sci_4b', name: '生命延长', branch: 'science', tier: 4, cost: 1300, icon: 'people', desc: '延寿技术改变人口与劳动力结构。', effects: { popGrowth: 0.05, sol: 4, welfareCost: 0.05 }, requires: ['sci_3b'] }
};
export const TECH_IDS = Object.keys(TECHNOLOGIES);

export const TRAITS = {
  pragmatic: { id: 'pragmatic', name: '务实', desc: '稳定度 +4，建造速度 +4%', effects: { stability: 4, constructionSpeed: 0.04 } },
  orator: { id: 'orator', name: '善辩', desc: '政治资本 +0.3/月，合法性 +3', effects: { politicalPower: 0.3, legitimacy: 3 } },
  technocrat: { id: 'technocrat', name: '技术官僚', desc: '研究速度 +8%', effects: { researchSpeed: 0.08 } },
  hawk: { id: 'hawk', name: '鹰派', desc: '战争支持 +8，陆军攻击 +4%', effects: { warSupport: 8, armyAttack: 0.04 } },
  dove: { id: 'dove', name: '鸽派', desc: '稳定度 +5，战争支持 -5', effects: { stability: 5, warSupport: -5 } },
  corrupt: { id: 'corrupt', name: '贪腐', desc: '腐败 +8，税收 -4%', effects: { corruption: 8, taxMult: -0.04 } },
  incorruptible: { id: 'incorruptible', name: '清廉', desc: '腐败 -6，合法性 +3', effects: { corruption: -6, legitimacy: 3 } },
  organizer: { id: 'organizer', name: '组织者', desc: '政治资本 +0.2/月，稳定度 +2', effects: { politicalPower: 0.2, stability: 2 } },
  generalist: { id: 'generalist', name: '通才', desc: '所有产出 +2%', effects: { factoryOutput: 0.02, researchSpeed: 0.02 } },
  nationalist: { id: 'nationalist', name: '民族主义者', desc: '战争支持 +6，外交关系 -3', effects: { warSupport: 6, relations: -3 } },
  reformer: { id: 'reformer', name: '改革者', desc: '法律通过成本 -10%，研究速度 +4%', effects: { lawCost: -0.1, researchSpeed: 0.04 } },
  traditionalist: { id: 'traditionalist', name: '传统主义者', desc: '稳定度 +5，研究速度 -4%', effects: { stability: 5, researchSpeed: -0.04 } },
  logistician: { id: 'logistician', name: '后勤专家', desc: '补给范围 +15%，陆军速度 +5%', effects: { supplyRange: 0.15, armySpeed: 0.05 } },
  offensive: { id: 'offensive', name: '攻势大师', desc: '陆军攻击 +8%，组织度 +3%', effects: { armyAttack: 0.08, armyOrg: 0.03 } },
  defensive: { id: 'defensive', name: '防御大师', desc: '陆军防御 +10%', effects: { armyDefense: 0.1 } },
  popular: { id: 'popular', name: '民望', desc: '合法性 +5，稳定度 +3', effects: { legitimacy: 5, stability: 3 } },
  ruthless: { id: 'ruthless', name: '铁腕', desc: '稳定度 +6，合法性 -4，腐败 +4', effects: { stability: 6, legitimacy: -4, corruption: 4 } },
  scientist: { id: 'scientist', name: '科学家', desc: '研究速度 +12%', effects: { researchSpeed: 0.12 } },
  merchant: { id: 'merchant', name: '商人', desc: '贸易容量 +15%，税收 +3%', effects: { tradeCapacity: 0.15, taxMult: 0.03 } },
  soldier: { id: 'soldier', name: '老兵', desc: '陆军防御 +5%，战争支持 +4', effects: { armyDefense: 0.05, warSupport: 4 } },
  idealist: { id: 'idealist', name: '理想主义者', desc: '合法性 +4，稳定度 -2', effects: { legitimacy: 4, stability: -2 } },
  opportunist: { id: 'opportunist', name: '机会主义者', desc: '政治资本 +0.4/月，忠诚 -10', effects: { politicalPower: 0.4, loyalty: -10 } }
};

export const DIFFICULTIES = {
  apprentice: { id: 'apprentice', name: '学徒', desc: 'AI 温和，资源充裕，适合第一次接触。', aiBonus: 0.85, playerBonus: 1.15, warPenalty: 0.8 },
  politician: { id: 'politician', name: '政治家', desc: '标准难度，AI 会抓住明显机会。', aiBonus: 1.0, playerBonus: 1.0, warPenalty: 1.0 },
  president: { id: 'president', name: '大统领', desc: 'AI 更积极，经济与外交压力更大。', aiBonus: 1.12, playerBonus: 0.95, warPenalty: 1.1 },
  legend: { id: 'legend', name: '传奇', desc: 'AI 全力竞争，容错率极低。', aiBonus: 1.25, playerBonus: 0.88, warPenalty: 1.2 }
};

export const REGIONS = ['中原', '河东', '关中', '齐鲁', '燕代', '荆楚', '吴越', '巴蜀', '西域', '东海'];

export const BLOCS = {
  royal: { id: 'royal', name: '尊王盟', color: '#c9a24a', desc: '以周室共主为旗帜的中原诸侯网络，强调礼制、秩序与共同防御。' },
  west: { id: 'west', name: '西陆同盟', color: '#5b8fd6', desc: '罗马与西海沿岸国家的军团—商路同盟，重视海权与法典。' },
  south: { id: 'south', name: '南方商盟', color: '#4fa6a0', desc: '楚、吴、越、黄等南方国家的水网与海贸网络。' },
  mountain: { id: 'mountain', name: '山海盟', color: '#5fa65a', desc: '巴、蜀等山地国家组成的防御性联盟，控制江河上游与盐铁。' },
  neutral: { id: 'neutral', name: '礼乐中立', color: '#8a8a8a', desc: '以贸易、调停与金融为生存之道的中小国家。' }
};

export const POLITIES = {
  monarchy: { id: 'monarchy', name: '君主制', leaderTitle: '国王', empireTitle: '皇帝', suffix: '王国', empireSuffix: '帝国', democratic: false, electionCycle: 0, desc: '王权与贵族共治；疆域超过六十省可称帝国。' },
  parliamentary: { id: 'parliamentary', name: '议会制', leaderTitle: '总理', suffix: '联邦', democratic: true, electionCycle: 5, desc: '内阁对议会负责，联合政府常见，决策较慢但合法性高。' },
  presidential: { id: 'presidential', name: '总统制', leaderTitle: '总统', suffix: '共和国', democratic: true, electionCycle: 5, desc: '强行政、直选总统；效率高，但容易滑向个人化。' },
  council: { id: 'council', name: '委员会共和制', leaderTitle: '主席', suffix: '人民共和国', democratic: true, electionCycle: 5, desc: '常设委员会集体领导，强调协商、计划与群众动员；委员会由五年一届的代表大会选举。' },
  one_party: { id: 'one_party', name: '一党制', leaderTitle: '主席', suffix: '人民共和国', democratic: false, electionCycle: 0, desc: '单一执政党领导国家；动员力强，但缺乏竞争性选举。' },
  technocratic: { id: 'technocratic', name: '技术官僚制', leaderTitle: '首席执政官', suffix: '技术共和国', democratic: false, electionCycle: 0, desc: '由技术专家与计划官僚治理；重视产业与教育，政治参与受限。' },
  military: { id: 'military', name: '军政府', leaderTitle: '大元帅', suffix: '军政府', democratic: false, electionCycle: 0, desc: '军队直接执政；战争动员强，经济与外交代价高。' }
};

export const PARTIES = {
  republican: { id: 'republican', name: '共和党', ideology: 'conservative', color: '#c9a24a', groups: ['middle', 'bureaucrats'], desc: '中产与文官集团，主张秩序、宪政与渐进改革。' },
  liberal: { id: 'liberal', name: '自由党', ideology: 'liberal', color: '#5b8fd6', groups: ['capitalists', 'middle'], desc: '商人与自由职业者，主张市场、贸易与地方自治。' },
  labor: { id: 'labor', name: '工人党', ideology: 'socdem', color: '#c8443c', groups: ['workers', 'peasants'], desc: '工会与农会，主张再分配、社保与公共教育。' },
  royalist: { id: 'royalist', name: '保王党', ideology: 'monarchist', color: '#8a6fb0', groups: ['landowners', 'army'], desc: '旧贵族与军官团，主张王权、礼制与强军。' },
  science: { id: 'science', name: '科学联合会', ideology: 'technocrat', color: '#4fa6a0', groups: ['intellectuals', 'bureaucrats'], desc: '工程师、学者与技术官僚，主张专家治理与产业升级。' }
};

export const SEAS = ['东海', '西海', '南海', '北海', '渤海', '黄海', '沧海', '涨海'];

export const ADVISOR_SLOTS = 3;
export const ELECTION_INTERVAL = 5;
export const EMPIRE_THRESHOLD = 60;
