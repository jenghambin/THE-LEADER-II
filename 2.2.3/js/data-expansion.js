/* 2.2.3 扩展数据：海军、空军、核、请愿、法律事件
 * 全部为架空设定；数值为游戏平衡参数。
 */

/* 海军/空军/核科技。effects 只使用模拟器认识的键；能力解锁在 sim 中按 completed 判断。 */
export const EXTRA_TECHS = {
  nav_0: {
    id: 'nav_0', name: '海军学院', branch: 'navy', tier: 0, cost: 120, icon: 'anchor',
    desc: '建立现代海军军官培养体系，提升舰队组织与操舰水平。',
    effects: { navalAttack: 0.04, navalDefense: 0.04 }
  },
  nav_1: {
    id: 'nav_1', name: '导弹驱逐舰', branch: 'navy', tier: 1, cost: 250, icon: 'ship',
    desc: '区域防空与反舰导弹上舰，使舰队具备远洋作战能力。',
    effects: { navalAttack: 0.06, navalDefense: 0.03 }, requires: ['nav_0']
  },
  nav_2: {
    id: 'nav_2', name: '航母战斗群', branch: 'navy', tier: 2, cost: 480, icon: 'ship',
    desc: '以航母为核心的远洋打击群，可把空中力量投送到敌岸。',
    effects: { navalAttack: 0.08, airAttack: 0.03 }, requires: ['nav_1']
  },
  nav_3: {
    id: 'nav_3', name: '核潜艇', branch: 'navy', tier: 3, cost: 820, icon: 'anchor',
    desc: '隐蔽巡航与二次打击能力，提升海上威慑与封锁能力。',
    effects: { navalAttack: 0.08, navalDefense: 0.05 }, requires: ['nav_2']
  },

  air_0: {
    id: 'air_0', name: '航空学院', branch: 'air', tier: 0, cost: 120, icon: 'plane',
    desc: '培养飞行员与地勤，建立统一的空战条令。',
    effects: { airAttack: 0.04, airDefense: 0.04 }
  },
  air_1: {
    id: 'air_1', name: '多用途战斗机', branch: 'air', tier: 1, cost: 250, icon: 'plane',
    desc: '兼顾制空与对地打击，提升前线支援效率。',
    effects: { airAttack: 0.06, airDefense: 0.04 }, requires: ['air_0']
  },
  air_2: {
    id: 'air_2', name: '战略轰炸机', branch: 'air', tier: 2, cost: 480, icon: 'plane',
    desc: '远程重型轰炸，可打击敌方工业与城市。',
    effects: { airAttack: 0.07, strategicBombing: 0.1 }, requires: ['air_1']
  },
  air_3: {
    id: 'air_3', name: '隐身无人机', branch: 'air', tier: 3, cost: 820, icon: 'plane',
    desc: '低成本隐身平台，执行侦察、诱饵与穿透打击。',
    effects: { airAttack: 0.08, airDefense: 0.06 }, requires: ['air_2']
  },

  nuc_0: {
    id: 'nuc_0', name: '核物理', branch: 'nuclear', tier: 0, cost: 300, icon: 'radiation',
    desc: '掌握可控核反应与同位素分离的基础理论。',
    effects: { researchSpeed: 0.03 }, requires: ['sci_2b']
  },
  nuc_1: {
    id: 'nuc_1', name: '反应堆小型化', branch: 'nuclear', tier: 1, cost: 600, icon: 'radiation',
    desc: '把反应堆装进潜艇与大型平台，打开核动力时代。',
    effects: { navalDefense: 0.04, energyOutput: 0.06 }, requires: ['nuc_0']
  },
  nuc_2: {
    id: 'nuc_2', name: '核弹头', branch: 'nuclear', tier: 2, cost: 1100, icon: 'radiation',
    desc: '完成武器化设计。此后可启动国家核计划。',
    effects: { warSupport: 6, relations: -8 }, requires: ['nuc_1']
  }
};

export const SHIP_TYPES = {
  destroyer: { id: 'destroyer', name: '驱逐舰', attack: 8, defense: 7, hp: 70, speed: 1.4, cost: 120, desc: '区域防空与反潜的多面手。' },
  cruiser: { id: 'cruiser', name: '巡洋舰', attack: 14, defense: 12, hp: 110, speed: 1.2, cost: 260, desc: '远洋编队的火力核心。' },
  carrier: { id: 'carrier', name: '航空母舰', attack: 18, defense: 10, hp: 160, speed: 1.0, cost: 620, desc: '把制空权投送到远海。' },
  submarine: { id: 'submarine', name: '潜艇', attack: 16, defense: 6, hp: 60, speed: 1.1, cost: 220, desc: '隐蔽破交与二次打击。' },
  transport: { id: 'transport', name: '运输舰', attack: 2, defense: 5, hp: 80, speed: 1.0, cost: 90, desc: '运送登陆部队与补给。' }
};

export const AIR_TYPES = {
  fighter: { id: 'fighter', name: '战斗机', attack: 8, defense: 10, hp: 70, speed: 1.8, cost: 100, desc: '争夺制空权，拦截敌机。' },
  bomber: { id: 'bomber', name: '轰炸机', attack: 16, defense: 5, hp: 90, speed: 1.2, cost: 220, desc: '打击工业、城市与后方。' },
  cas: { id: 'cas', name: '攻击机', attack: 12, defense: 6, hp: 70, speed: 1.4, cost: 140, desc: '近距离支援地面部队。' },
  transport: { id: 'transport', name: '运输机', attack: 1, defense: 4, hp: 60, speed: 1.6, cost: 80, desc: '空运补给与伞兵。' }
};

export const PETITIONS = [
  { id: 'workers_wage', group: 'workers', title: '工会要求提高最低工资', desc: '城市工会递交请愿，要求把最低工资提高一成，并恢复被冻结的集体谈判权。', minSupport: 48, effects: { accept: { sol: 4, stability: 2, factoryOutput: -0.03, groups: { workers: 8, capitalists: -6 } }, decline: { stability: -3, groups: { workers: -10, capitalists: 3 } } } },
  { id: 'peasants_land', group: 'peasants', title: '农户要求减租与水利投资', desc: '乡村合作社要求降低地租、清理旧债，并在两条河流之间修建灌溉渠。', minSupport: 45, effects: { accept: { sol: 3, farmOutput: 0.05, treasury: -0.01, groups: { peasants: 9, landowners: -7 } }, decline: { stability: -3, groups: { peasants: -8 } } } },
  { id: 'students_education', group: 'intellectuals', title: '学生要求扩大大学名额', desc: '几所大学的学生联合会要求增加公共教育经费，并公开招生标准。', minSupport: 46, effects: { accept: { education: 4, researchSpeed: 0.05, treasury: -0.012, groups: { intellectuals: 8, middle: 4 } }, decline: { legitimacy: -2, groups: { intellectuals: -7 } } } },
  { id: 'merchants_tariff', group: 'capitalists', title: '商会要求降低港口关税', desc: '商会认为高关税正在把转口贸易推向邻国，要求对关键设备与原料减税。', minSupport: 44, effects: { accept: { tradeCapacity: 0.1, tariffMult: -0.15, factoryOutput: 0.02, groups: { capitalists: 7, workers: -3 } }, decline: { groups: { capitalists: -6 } } } },
  { id: 'generals_budget', group: 'army', title: '军官团要求增加军费', desc: '总参谋部警告装备老化，要求追加预算，更新三个边境军团。', minSupport: 45, effects: { accept: { armyAttack: 0.03, armyDefense: 0.03, treasury: -0.015, groups: { army: 8, taxpayers: -4 } }, decline: { warSupport: -3, groups: { army: -8 } } } },
  { id: 'bureaucrats_reform', group: 'bureaucrats', title: '文官要求整顿地方编制', desc: '文官协会要求清理冗余机构、统一考绩，并给基层官员加薪。', minSupport: 42, effects: { accept: { corruption: -4, taxMult: 0.03, treasury: -0.008, groups: { bureaucrats: 6 } }, decline: { corruption: 2, groups: { bureaucrats: -5 } } } },
  { id: 'landowners_tariff', group: 'landowners', title: '地主反对土地调查', desc: '地方庄园联盟反对新的土地登记，担心税基扩大与租佃纠纷。', minSupport: 40, effects: { accept: { stability: 3, groups: { landowners: 7, peasants: -5 } }, decline: { groups: { landowners: -6 }, legitimacy: 2 } } },
  { id: 'veterans_pension', group: 'army', title: '退伍军人要求抚恤', desc: '长夏战争的老兵在首都集会，要求补发抚恤金与医疗待遇。', minSupport: 38, effects: { accept: { sol: 2, stability: 2, treasury: -0.01, groups: { army: 5, veterans: 5 } }, decline: { stability: -2, groups: { army: -5 } } } },
  { id: 'cities_housing', group: 'middle', title: '市民要求控制房租', desc: '港口与工业区的房租一年内上涨三成，市民团体要求冻结租金并建设公租房。', minSupport: 44, effects: { accept: { sol: 3, constructionSpeed: 0.03, groups: { middle: 7, capitalists: -4 } }, decline: { stability: -2, groups: { middle: -6 } } } },
  { id: 'environment_cleanup', group: 'intellectuals', title: '环保组织要求治理河流', desc: '下游渔民与环保组织出示水样，要求关闭违规排放的工厂。', minSupport: 42, effects: { accept: { sol: 2, farmOutput: 0.03, factoryOutput: -0.02, groups: { intellectuals: 5, workers: -3 } }, decline: { stability: -1, groups: { intellectuals: -4 } } } },
  { id: 'refugees', group: 'middle', title: '边境要求安置战争难民', desc: '邻国战乱带来数万难民，地方要求中央拨款安置，并明确公民权。', minSupport: 36, effects: { accept: { sol: 1, legitimacy: 3, treasury: -0.012, groups: { intellectuals: 4, middle: 2 } }, decline: { stability: -2, legitimacy: -2 } } },
  { id: 'tech_workers', group: 'workers', title: '港口工人要求自动化补偿', desc: '自动化码头让装卸工面临失业，工会要求转岗培训与收入保障。', minSupport: 43, effects: { accept: { education: 3, sol: 2, factoryOutput: 0.03, treasury: -0.01, groups: { workers: 6 } }, decline: { stability: -3, groups: { workers: -8 } } } }
];

/* 每部法律变动后的固定事件；文本用 {law}/{option}/{country}/{leader} 占位。 */
export const LAW_EVENTS = {
  constitution: {
    title: '国体更张',
    text: '{country}宣布政体改为「{option}」。{leader}在都城发表讲话，称这是“旧秩序与新秩序之间的契约”。支持者在广场燃灯，反对者在暗处集结。',
    options: [
      { label: '巩固新体制', desc: '投入政治资本，清洗旧官僚。', effects: { stability: 3, legitimacy: 3, corruption: 2, pp: -20 } },
      { label: '安抚旧势力', desc: '保留部分旧职位，换取和平过渡。', effects: { stability: 2, corruption: 2, pp: -10 } }
    ]
  },
  elections: {
    title: '选票的边界',
    text: '{country}修改选举制度为「{option}」。关于谁有权投票的争论从议会蔓延到街头，报纸连续三天以头版讨论“人民的范围”。',
    options: [
      { label: '扩大登记', desc: '让更多人参选，合法性上升。', effects: { legitimacy: 4, stability: 2, pp: -15 } },
      { label: '维持秩序', desc: '限制登记，避免动荡。', effects: { stability: 3, legitimacy: -2 } }
    ]
  },
  citizenship: {
    title: '谁属于我们',
    text: '{country}把公民权制度改为「{option}」。边境官员开始重新审查证件，城市里出现了关于“谁有资格被称为公民”的辩论。',
    options: [
      { label: '从宽认定', desc: '吸纳新公民，长期劳动力增加。', effects: { popGrowth: 0.02, legitimacy: 2, pp: -12 } },
      { label: '从严执行', desc: '强化边界与身份审查。', effects: { stability: 3, pp: -8 } }
    ]
  },
  religion: {
    title: '祭坛与讲坛',
    text: '{country}调整宗教政策为「{option}」。传统祭礼与国家仪式重新排列，教士、学者与地方绅士都在揣测新的边界。',
    options: [
      { label: '尊重多元', desc: '避免宗教冲突，研究略升。', effects: { researchSpeed: 0.03, stability: 2 } },
      { label: '扶植正统', desc: '借传统凝聚人心。', effects: { stability: 4, legitimacy: 2, researchSpeed: -0.02 } }
    ]
  },
  bureaucracy: {
    title: '衙门里的风',
    text: '{country}推行「{option}」的官僚制度改革。公文流转的速度变了，地方官开始重新计算自己的前程。',
    options: [
      { label: '严格考绩', desc: '清理冗员，短期得罪官僚。', effects: { corruption: -4, taxMult: 0.03, pp: -15 } },
      { label: '稳字当头', desc: '保留旧人，减少阻力。', effects: { stability: 2, corruption: 2 } }
    ]
  },
  army: {
    title: '兵从何来',
    text: '{country}把兵役制度改为「{option}」。征兵站、军营与港口同时忙碌起来，家庭开始计算谁会离开、离开多久。',
    options: [
      { label: '加强训练', desc: '提高军队质量，增加开支。', effects: { armyAttack: 0.03, armyDefense: 0.03, treasury: -0.01 } },
      { label: '控制规模', desc: '避免社会负担过重。', effects: { stability: 2, warSupport: -2 } }
    ]
  },
  education: {
    title: '课堂的方向',
    text: '{country}改革教育制度为「{option}」。教材、师资与入学考试随之调整，一代人的机会被重新分配。',
    options: [
      { label: '扩大公共教育', desc: '长期科研与识字率提升。', effects: { education: 3, researchSpeed: 0.04, treasury: -0.01 } },
      { label: '集中资源', desc: '优先培养高端人才。', effects: { researchSpeed: 0.05, sol: -1 } }
    ]
  },
  healthcare: {
    title: '病床前的政治',
    text: '{country}把医疗制度改为「{option}」。医院、药房与保险机构都在重新计算成本，普通家庭最关心的是下一次看病要花多少钱。',
    options: [
      { label: '扩大覆盖', desc: '生活质量上升，财政承压。', effects: { sol: 4, popGrowth: 0.02, treasury: -0.012 } },
      { label: '控制支出', desc: '保住预算，牺牲部分覆盖。', effects: { treasury: 0.01, sol: -2 } }
    ]
  },
  welfare: {
    title: '安全网',
    text: '{country}调整福利制度为「{option}」。有人称之为文明的一步，有人称之为财政的陷阱。',
    options: [
      { label: '扩大保障', desc: '稳定度与生活水平上升。', effects: { sol: 3, stability: 3, treasury: -0.015 } },
      { label: '收紧资格', desc: '节省开支，底层不满。', effects: { treasury: 0.012, stability: -2 } }
    ]
  },
  economy: {
    title: '谁来决定生产',
    text: '{country}把经济体制改为「{option}」。工厂主、工会与计划官员同时研究新规则，市场在观望中波动。',
    options: [
      { label: '保护就业', desc: '稳定优先，效率略降。', effects: { stability: 3, factoryOutput: -0.02, pp: -10 } },
      { label: '提高效率', desc: '增长优先，社会压力上升。', effects: { factoryOutput: 0.05, stability: -2, pp: -10 } }
    ]
  },
  trade: {
    title: '港口的旗帜',
    text: '{country}把贸易政策改为「{option}」。码头工人、商人与海关官员都在重新估算下一船货的成本。',
    options: [
      { label: '开放港口', desc: '贸易与消费受益。', effects: { tradeCapacity: 0.06, sol: 1, pp: -8 } },
      { label: '保护本土', desc: '产业受保护，消费者承压。', effects: { factoryOutput: 0.04, sol: -1, pp: -8 } }
    ]
  },
  land: {
    title: '土地问谁',
    text: '{country}把土地制度改为「{option}」。乡村的边界、租约与税册都要重写，地主与农户在田埂上争论不休。',
    options: [
      { label: '照顾耕者', desc: '农民支持，地主反对。', effects: { sol: 2, stability: 2, farmOutput: 0.03, pp: -12 } },
      { label: '保护产权', desc: '投资与秩序优先。', effects: { farmOutput: 0.04, stability: -1, pp: -8 } }
    ]
  },
  speech: {
    title: '声音的边界',
    text: '{country}调整言论与媒体制度为「{option}」。报社、平台与校园都在试探新的红线。',
    options: [
      { label: '放宽空间', desc: '创新与合法性上升。', effects: { researchSpeed: 0.04, legitimacy: 2, stability: -1 } },
      { label: '加强管理', desc: '稳定优先，舆论收紧。', effects: { stability: 4, researchSpeed: -0.03 } }
    ]
  },
  foreign: {
    title: '面向世界',
    text: '{country}把外交路线调整为「{option}」。使团、商船与边境军团同时收到新的训令。',
    options: [
      { label: '多边接触', desc: '改善关系，贸易上升。', effects: { relationsAll: 5, tradeCapacity: 0.05, pp: -10 } },
      { label: '自主优先', desc: '强化主权与战争支持。', effects: { warSupport: 5, relationsAll: -3, pp: -10 } }
    ]
  }
};

export const NUKE_PROJECT = {
  costPp: 180,
  costMoney: 0.04,
  days: 90,
  name: '国家核计划',
  desc: '完成武器化设计与投送准备。单局只能使用一次；使用后所有国家关系大幅恶化。'
};

