/* 事件、国策、决策、成就与教程
 * 全部为架空世界内容；事件文本使用 {country}/{leader}/{capital} 占位符。
 */
import { EXTRA_EVENTS } from './content-more.js';

const O = (label, desc, effects) => ({ label, desc, effects });
const E = (id, title, category, weight, text, options, condition = () => true) =>
  ({ id, title, category, weight, text, options, condition });

export const FOCUS_GENERIC = [
  { id: 'ind_1', name: '工业普查', branch: 'industry', tier: 0, days: 45, desc: '摸清家底，统一工业标准。', effects: { factoryOutput: 0.04, constructionSpeed: 0.04 } },
  { id: 'ind_2', name: '港口现代化', branch: 'industry', tier: 1, days: 60, desc: '扩建深水泊位与自动化码头。', effects: { tradeCapacity: 0.08, infrastructure: 4 }, requires: ['ind_1'] },
  { id: 'ind_3', name: '产业走廊', branch: 'industry', tier: 2, days: 75, desc: '沿铁路与河流布局产业集群。', effects: { factoryOutput: 0.06, resourceOutput: 0.05 }, requires: ['ind_2'] },
  { id: 'ind_4', name: '未来工厂', branch: 'industry', tier: 3, days: 90, desc: '自动化、机器人与数字孪生。', effects: { factoryOutput: 0.08, researchSpeed: 0.05 }, requires: ['ind_3'] },

  { id: 'mil_1', name: '总参谋部改革', branch: 'military', tier: 0, days: 45, desc: '统一指挥、情报与后勤。', effects: { armyAttack: 0.03, armyDefense: 0.03, supplyRange: 0.04 } },
  { id: 'mil_2', name: '预备役体系', branch: 'military', tier: 1, days: 60, desc: '建立可快速动员的预备役。', effects: { manpower: 0.08, armyDefense: 0.04 }, requires: ['mil_1'] },
  { id: 'mil_3', name: '联合兵种', branch: 'military', tier: 2, days: 75, desc: '步兵、装甲、炮兵与航空协同。', effects: { armyAttack: 0.05, airSupport: 0.05 }, requires: ['mil_2'] },
  { id: 'mil_4', name: '国防工业自主', branch: 'military', tier: 3, days: 90, desc: '关键弹药与装备国产化。', effects: { armsOutput: 0.1, armyAttack: 0.04 }, requires: ['mil_3'] },

  { id: 'pol_1', name: '公务员考试', branch: 'politics', tier: 0, days: 45, desc: '以能力而非关系选拔文官。', effects: { corruption: -4, politicalPower: 0.2 } },
  { id: 'pol_2', name: '地方财政改革', branch: 'politics', tier: 1, days: 60, desc: '给地方稳定的税基与责任。', effects: { taxMult: 0.05, stability: 3 }, requires: ['pol_1'] },
  { id: 'pol_3', name: '社会契约', branch: 'politics', tier: 2, days: 75, desc: '政府、企业与工会的三方协商。', effects: { stability: 5, sol: 3, corruption: -2 }, requires: ['pol_2'] },
  { id: 'pol_4', name: '国家长期规划', branch: 'politics', tier: 3, days: 90, desc: '跨越选举周期的长期议程。', effects: { researchSpeed: 0.06, constructionSpeed: 0.06, legitimacy: 4 }, requires: ['pol_3'] }
];

export const DECISIONS = [
  { id: 'infra_push', title: '紧急基建计划', desc: '集中资源修建铁路、电网与港口，短期财政压力换长期增长。', cost: { pp: 40, money: 0.02 }, cooldown: 180, effects: { constructionSpeed: 0.08, infrastructure: 6, debt: 0.02 }, condition: n => n.treasury > 0 },
  { id: 'literacy', title: '全国扫盲', desc: '扩大基础教育，提升长期科研与劳动力素质。', cost: { pp: 35, money: 0.015 }, cooldown: 240, effects: { education: 5, researchSpeed: 0.05, sol: 2 } },
  { id: 'arms_drive', title: '军工扩张', desc: '扩大弹药与装备产能，准备长期冲突。', cost: { pp: 45, money: 0.02 }, cooldown: 180, effects: { armsOutput: 0.12, armyAttack: 0.03, warSupport: 4 } },
  { id: 'invest', title: '招商引资', desc: '以税收优惠与土地政策吸引外资。', cost: { pp: 30, money: 0.01 }, cooldown: 150, effects: { factoryOutput: 0.06, constructionSpeed: 0.05, taxMult: -0.02 } },
  { id: 'land_reform', title: '土地改革', desc: '重新分配土地，安抚农民，触动地主。', cost: { pp: 60, money: 0.01 }, cooldown: 999, effects: { sol: 4, stability: -2, groups: { peasants: 8, landowners: -10 } } },
  { id: 'anti_corruption', title: '反腐运动', desc: '清查官僚与国企，短期动荡换长期效率。', cost: { pp: 50, money: 0.005 }, cooldown: 240, effects: { corruption: -8, stability: -3, politicalPower: 0.2 } },
  { id: 'diplomatic_push', title: '外交攻势', desc: '开展密集首脑外交，改善国际环境。', cost: { pp: 40, money: 0.01 }, cooldown: 120, effects: { relationsAll: 6, legitimacy: 3 } },
  { id: 'oil_reserve', title: '战略储备', desc: '建立能源与粮食储备，增强抗冲击能力。', cost: { pp: 30, money: 0.015 }, cooldown: 180, effects: { supplyRange: 0.06, stability: 3 } },
  { id: 'health', title: '全民医保', desc: '扩大医疗覆盖，提升生活质量与合法性。', cost: { pp: 45, money: 0.02 }, cooldown: 300, effects: { sol: 5, legitimacy: 4, welfareCost: 0.05 } },
  { id: 'tech_park', title: '科技园区', desc: '在大学与港口之间建设创新走廊。', cost: { pp: 50, money: 0.02 }, cooldown: 240, effects: { researchSpeed: 0.1, factoryOutput: 0.03 } },
  { id: 'fortify', title: '边境筑垒', desc: '在关键方向修建永备工事。', cost: { pp: 35, money: 0.015 }, cooldown: 180, effects: { armyDefense: 0.08, warSupport: 3 } },
  { id: 'mobilize', title: '战时动员', desc: '征召预备役，转入战时经济。', cost: { pp: 60, money: 0.02 }, cooldown: 240, effects: { manpower: 0.12, warSupport: 8, sol: -5, factoryOutput: 0.05 }, condition: n => n.atWar.length > 0 }
];

export const EVENTS = [
  E('port_strike', '港口罢工', '经济', 10,
    '主要港口的装卸工人罢工，要求提高工资并限制自动化。码头停摆让出口商叫苦不迭。',
    [
      O('支持工人', '提高工资并暂缓自动化。', { sol: 3, stability: 2, groups: { workers: 8, capitalists: -6 }, tradeCapacity: -0.04 }),
      O('强制复工', '以紧急状态法强制复工。', { stability: -4, groups: { workers: -12, capitalists: 6 }, tradeCapacity: 0.02, legitimacy: -2 }),
      O('谈判妥协', '政府出面促成折中协议。', { treasury: -0.005, stability: 1, groups: { workers: 3, capitalists: 2 } })
    ]),
  E('drought', '长夏干旱', '危机', 9,
    '连续数月的少雨让主要产粮区减产，粮价上涨，城市居民开始囤积。',
    [
      O('紧急进口', '动用外汇进口粮食。', { treasury: -0.03, sol: 2, stability: 1 }),
      O('价格管制', '冻结粮价并打击囤积。', { sol: 1, stability: -2, groups: { peasants: -8, workers: 4 } }),
      O('听任市场', '让价格信号引导调整。', { sol: -4, stability: -3, groups: { capitalists: 4 } })
    ]),
  E('foreign_factory', '外资工厂', '经济', 8,
    '一家外国企业希望在沿海省份建设大型工厂，承诺就业与出口，但要求税收减免。',
    [
      O('批准', '给予五年免税与土地优惠。', { factoryOutput: 0.05, tradeCapacity: 0.04, taxMult: -0.02, groups: { capitalists: 6 } }),
      O('附加条件', '要求技术转让与本地采购。', { factoryOutput: 0.03, researchSpeed: 0.03, relations: -3 }),
      O('拒绝', '保护本地产业与战略安全。', { stability: 2, groups: { workers: 4, capitalists: -4 } })
    ]),
  E('student_protest', '校园请愿', '政治', 8,
    '大学生在首都集会，要求扩大教育投入、言论自由与就业机会。',
    [
      O('对话', '接见学生代表并承诺改革。', { legitimacy: 3, sol: 1, groups: { intellectuals: 6 } }),
      O('镇压', '清场并逮捕组织者。', { stability: -6, legitimacy: -5, groups: { intellectuals: -12 }, relations: -2 }),
      O('拖延', '成立委员会研究。', { stability: 1, groups: { intellectuals: -2 } })
    ]),
  E('energy_prices', '能源价格飙升', '经济', 9,
    '国际能源价格突然上涨，工厂与家庭同时感受到压力。',
    [
      O('补贴', '财政补贴油价与电价。', { treasury: -0.025, sol: 2, stability: 1 }),
      O('转嫁', '让市场承担成本。', { sol: -3, stability: -2, groups: { capitalists: 3 } }),
      O('限价', '设置价格上限。', { sol: 1, factoryOutput: -0.03, groups: { workers: 3 } })
    ]),
  E('border_incident', '边境摩擦', '军事', 7,
    '两国边防部队在争议地带发生交火，双方各有伤亡。国内舆论迅速升温。',
    [
      O('强硬回应', '增兵边境并发出最后通牒。', { warSupport: 6, relations: -12, armyDefense: 0.03 }),
      O('外交降温', '通过第三方调停。', { relations: 4, legitimacy: 2, warSupport: -3 }),
      O('有限报复', '进行精准打击后收手。', { warSupport: 3, relations: -6, armyAttack: 0.02 })
    ]),
  E('corruption', '采购丑闻', '政治', 9,
    '媒体披露国防采购中存在巨额回扣，牵涉多名高官与军官。',
    [
      O('彻查', '成立独立调查委员会。', { corruption: -6, stability: -2, legitimacy: 2, groups: { army: -6 } }),
      O('切割', '处理几名中层官员，保护高层。', { corruption: 2, legitimacy: -3, stability: 1 }),
      O('压下', '以国家安全为由限制报道。', { corruption: 4, legitimacy: -5, groups: { intellectuals: -6 } })
    ]),
  E('union_demand', '工会的最后通牒', '政治', 7,
    '全国工会联合会要求提高最低工资、缩短工时并扩大集体谈判权。',
    [
      O('接受', '与工会签署新协议。', { sol: 4, groups: { workers: 10, capitalists: -6 }, factoryOutput: -0.02 }),
      O('部分接受', '提高工资但不扩大谈判权。', { sol: 2, groups: { workers: 4, capitalists: -2 } }),
      O('拒绝', '强调竞争力与财政承受力。', { groups: { workers: -10, capitalists: 5 }, stability: -2 })
    ]),
  E('breakthrough', '实验室突破', '科技', 6,
    '国家实验室在材料科学上取得突破，可能带来新的产业优势。',
    [
      O('加大投入', '设立专项基金推动产业化。', { researchSpeed: 0.06, treasury: -0.01 }),
      O('专利授权', '向企业收取授权费。', { treasury: 0.01, groups: { capitalists: 5 } }),
      O('公开成果', '让学术界与中小企业共享。', { researchSpeed: 0.03, legitimacy: 2 })
    ]),
  E('separatism', '地方分离主义', '政治', 7,
    '一个边疆省份的分离主义政党在地方选举中取得突破，要求更大自治权。',
    [
      O('扩大自治', '给予财政与文化的更大自主。', { stability: 3, legitimacy: 2, groups: { landowners: -3 } }),
      O('强硬', '宣布该党非法并接管地方。', { stability: -5, legitimacy: -3, unrest: 0.05 }),
      O('经济安抚', '增加转移支付与基础设施。', { treasury: -0.02, stability: 2 })
    ]),
  E('refugees', '难民潮', '外交', 6,
    '邻国冲突导致大批难民涌入边境，地方收容能力接近极限。',
    [
      O('开放收容', '提供临时居留与安置。', { treasury: -0.02, legitimacy: 3, relations: 6, stability: -1 }),
      O('关闭边境', '加强管控并遣返。', { stability: 1, relations: -6, legitimacy: -2 }),
      O('国际分摊', '要求国际组织与邻国共同承担。', { relations: 3, treasury: -0.01 })
    ]),
  E('election_scandal', '选举丑闻', '政治', 6,
    '反对党公布录音，指控执政党在选举中滥用行政资源。',
    [
      O('独立调查', '接受司法审查。', { legitimacy: 3, stability: -2, politicalPower: -20 }),
      O('否认', '称录音系伪造。', { legitimacy: -4, stability: -1 }),
      O('反击', '调查反对党资金来源。', { legitimacy: -6, stability: -3, groups: { intellectuals: -4 } })
    ]),
  E('military_exercise', '大规模军演', '军事', 6,
    '邻国在边境附近举行大规模军演，国内要求展示决心。',
    [
      O('对等演习', '动员部队进行回应。', { warSupport: 3, relations: -8, treasury: -0.01 }),
      O('外交抗议', '通过国际场合施压。', { relations: 2, legitimacy: 1 }),
      O('低调', '避免升级，专注国内。', { warSupport: -3, stability: 1 })
    ]),
  E('market_crash', '市场震荡', '经济', 6,
    '资本市场出现恐慌性抛售，本币贬值，银行间流动性紧张。',
    [
      O('救市', '央行注入流动性。', { treasury: -0.03, stability: 1, debt: 0.01 }),
      O('加息', '捍卫本币与物价。', { factoryOutput: -0.03, sol: -2, stability: 1 }),
      O('资本管制', '限制资本外流。', { relations: -4, tradeCapacity: -0.05, stability: 1 })
    ]),
  E('harvest', '丰收年', '经济', 5,
    '风调雨顺带来粮食丰收，农村收入上升，粮价回落。',
    [
      O('出口剩余', '把余粮卖到国际市场。', { treasury: 0.015, tradeCapacity: 0.03, groups: { peasants: 4 } }),
      O('战略储备', '充实国家粮库。', { stability: 2, supplyRange: 0.03 }),
      O('补贴城市', '压低城市食品价格。', { sol: 2, groups: { workers: 4, peasants: -3 } })
    ]),
  E('epidemic', '边境疫病', '危机', 5,
    '一种新型呼吸道疾病在边境地区出现，卫生系统面临压力。',
    [
      O('严格防控', '封锁疫区并扩大检测。', { treasury: -0.02, stability: -2, sol: 1 }),
      O('有限措施', '重点保护高风险人群。', { sol: -2, stability: 1 }),
      O('隐瞒', '避免引发恐慌。', { legitimacy: -4, stability: -3, sol: -3 })
    ]),
  E('infra_accident', '基建事故', '危机', 5,
    '一座在建大桥垮塌，暴露出监管与工程质量问题。',
    [
      O('彻查问责', '追究承包商与监管者。', { corruption: -4, stability: -1, legitimacy: 2 }),
      O('赔偿家属', '快速赔付并恢复施工。', { treasury: -0.01, stability: 1 }),
      O('压热度', '限制报道。', { legitimacy: -3, groups: { intellectuals: -4 } })
    ]),
  E('cultural_renaissance', '文化复兴', '社会', 4,
    '电影、文学与音乐在国际上获得关注，国内掀起文化自信讨论。',
    [
      O('公共基金', '资助艺术家与海外交流。', { treasury: -0.005, legitimacy: 3, relations: 3 }),
      O('产业扶持', '把文化产业做成出口。', { tradeCapacity: 0.03, groups: { middle: 4 } }),
      O('审慎管理', '强调内容安全。', { stability: 1, groups: { intellectuals: -3 } })
    ]),
  E('religious_tension', '教派紧张', '社会', 6,
    '两座城市因宗教场所扩建发生冲突，地方警察难以控制局面。',
    [
      O('对话调解', '召集各教派领袖。', { stability: 2, legitimacy: 2 }),
      O('强制管理', '暂停所有扩建工程。', { stability: -2, groups: { conservatives: 0 } }),
      O('依法处理', '只追究暴力行为。', { stability: 1, corruption: -1 })
    ]),
  E('climate_summit', '气候峰会邀请', '外交', 5,
    '国际社会邀请你参加气候峰会，要求承诺更大幅度减排。',
    [
      O('积极承诺', '推动绿色转型并争取资金。', { relations: 8, energyOutput: 0.05, factoryOutput: -0.02, legitimacy: 3 }),
      O('有条件承诺', '要求技术与资金支持。', { relations: 4, researchSpeed: 0.03 }),
      O('拒绝', '优先增长与就业。', { relations: -6, factoryOutput: 0.03 })
    ]),
  E('spy_case', '间谍案', '外交', 5,
    '安全部门破获一个长期潜伏的情报网络，证据指向某个邻国。',
    [
      O('公开驱逐', '公布证据并驱逐外交官。', { relations: -10, legitimacy: 3, warSupport: 2 }),
      O('秘密交换', '用间谍换回被扣押人员。', { relations: 2, legitimacy: -1 }),
      O('内部清洗', '借机整顿安全部门。', { corruption: -3, groups: { army: -3 }, stability: -1 })
    ]),
  E('coup_rumor', '军中流言', '政治', 4,
    '退役军官与部分现役将领频繁会面，关于政变的传言在首都流传。',
    [
      O('安抚军队', '提高军费与退役待遇。', { treasury: -0.015, groups: { army: 8 }, warSupport: 2 }),
      O('清洗', '调离可疑将领。', { groups: { army: -10 }, stability: -2, armyAttack: -0.03 }),
      O('无视', '称流言毫无根据。', { stability: -2, groups: { army: -3 } })
    ]),
  E('mineral_find', '新矿发现', '经济', 5,
    '地质勘探队在偏远地区发现大型稀有金属矿藏。',
    [
      O('国家开发', '成立国有企业开采。', { resourceOutput: 0.08, treasury: 0.01, groups: { capitalists: -4 } }),
      O('国际招标', '引入外资与技术。', { resourceOutput: 0.06, relations: 4, corruption: 2 }),
      O('暂缓', '优先评估环境与社会影响。', { legitimacy: 2, resourceOutput: 0.02 })
    ]),
  E('brain_drain', '人才外流', '社会', 5,
    '越来越多工程师与医生选择移民，国内企业抱怨招不到人。',
    [
      O('提高待遇', '增加科研与医疗投入。', { treasury: -0.015, researchSpeed: 0.05, sol: 2 }),
      O('限制移民', '设置服务期与出境限制。', { researchSpeed: -0.03, legitimacy: -2, stability: -1 }),
      O('侨民网络', '用海外人才网络弥补。', { researchSpeed: 0.03, relations: 3 })
    ]),
  E('cyber_attack', '网络攻击', '危机', 5,
    '国家电网与港口系统遭到大规模网络攻击，部分城市停电。',
    [
      O('公开归因', '指责幕后国家并反制。', { relations: -8, warSupport: 2, stability: -1 }),
      O('紧急修复', '投入资金加固网络。', { treasury: -0.015, researchSpeed: 0.03, stability: 1 }),
      O('沉默处理', '避免恐慌与升级。', { legitimacy: -2, stability: -2 })
    ]),
  E('neighbor_exercise', '邻国军演', '军事', 4,
    '邻国在海上举行大规模登陆演习，明显针对你的海岸线。',
    [
      O('加强海防', '部署反舰与岸防系统。', { navy: 0.05, armyDefense: 0.05, treasury: -0.01 }),
      O('外交抗议', '要求国际社会关注。', { relations: 3, legitimacy: 1 }),
      O('无视', '避免陷入对方节奏。', { warSupport: -2, stability: 1 })
    ]),
  E('imf_loan', '国际贷款', '经济', 5,
    '国际金融机构愿意提供一笔低息贷款，但附带财政改革条件。',
    [
      O('接受', '用贷款稳定财政并推进改革。', { treasury: 0.04, debt: 0.02, taxMult: 0.03, stability: -1 }),
      O('拒绝', '避免外部干预。', { legitimacy: 2, treasury: -0.01 }),
      O('部分接受', '只接受无条件的部分。', { treasury: 0.02, debt: 0.01 })
    ]),
  E('green_protest', '环保抗议', '社会', 4,
    '大型工业项目引发环保抗议，地方政府与居民对峙。',
    [
      O('暂停项目', '重新评估环境影响。', { factoryOutput: -0.03, legitimacy: 3, relations: 3 }),
      O('继续推进', '强调就业与增长。', { factoryOutput: 0.03, stability: -3, groups: { capitalists: 4 } }),
      O('补偿搬迁', '给居民补偿并加强监管。', { treasury: -0.01, stability: 1, corruption: -1 })
    ]),
  E('tech_race', '技术竞赛', '科技', 4,
    '邻国宣布在人工智能与量子计算上取得突破，国内担心落后。',
    [
      O('国家专项', '集中资源追赶。', { researchSpeed: 0.08, treasury: -0.02 }),
      O('国际合作', '与友好国家联合研发。', { researchSpeed: 0.05, relations: 6 }),
      O('市场驱动', '让企业自行决定。', { factoryOutput: 0.03, researchSpeed: 0.02 })
    ]),
  E('border_boom', '边境贸易繁荣', '经济', 5,
    '边境口岸的转口贸易快速增长，地方财政与就业受益。',
    [
      O('扩建口岸', '投资基础设施。', { treasury: -0.01, tradeCapacity: 0.06, infrastructure: 2 }),
      O('加强监管', '打击走私与洗钱。', { corruption: -3, tradeCapacity: 0.02 }),
      O('收税', '提高关税与过境费。', { treasury: 0.01, relations: -2 })
    ]),
  E('veterans', '老兵请愿', '社会', 4,
    '退伍军人要求提高抚恤金与医疗待遇，部分人在首都搭起帐篷。',
    [
      O('满足', '提高抚恤与医疗。', { treasury: -0.015, groups: { army: 6 }, sol: 1 }),
      O('部分满足', '先解决最困难群体。', { treasury: -0.005, groups: { army: 2 } }),
      O('清场', '以秩序为由驱离。', { groups: { army: -8 }, stability: -2, legitimacy: -2 })
    ]),
  E('youth_unemployment', '青年失业', '经济', 7,
    '青年失业率创下新高，毕业生在招聘会外排起长队。',
    [
      O('公共就业计划', '政府直接创造岗位。', { treasury: -0.025, stability: 3, sol: 2 }),
      O('职业培训', '补贴企业学徒制。', { treasury: -0.01, researchSpeed: 0.02, factoryOutput: 0.02 }),
      O('灵活就业', '放松劳动保护，鼓励零工。', { factoryOutput: 0.03, sol: -2, groups: { workers: -4 } })
    ]),
  E('diplomatic_crisis', '外交危机', '外交', 6,
    '一场领事纠纷升级为外交危机，国内民族主义情绪高涨。',
    [
      O('强硬', '召回大使并制裁。', { relations: -10, warSupport: 4, legitimacy: 2 }),
      O('谈判', '通过第三方斡旋。', { relations: 3, legitimacy: 1, warSupport: -2 }),
      O('道歉', '承认部分责任以平息事态。', { relations: 6, legitimacy: -3, warSupport: -4 })
    ]),
  E('leader_health', '领袖健康', '政治', 3,
    '媒体注意到领袖在公开场合状态不佳，关于健康与继任的猜测蔓延。',
    [
      O('公开病情', '以透明赢得信任。', { legitimacy: 2, stability: -1 }),
      O('否认', '称一切正常。', { legitimacy: -3, stability: -1 }),
      O('指定接班人', '提前安排权力过渡。', { stability: 2, legitimacy: 1, politicalPower: -10 })
    ]),
  E('general_strike', '总罢工', '政治', 5,
    '多个行业同时罢工，公共交通与港口停摆，经济压力迅速上升。',
    [
      O('让步', '接受主要经济诉求。', { sol: 4, treasury: -0.02, groups: { workers: 10, capitalists: -8 } }),
      O('调解', '成立三方委员会。', { stability: 1, groups: { workers: 3, capitalists: -2 } }),
      O('镇压', '动用紧急权力。', { stability: -6, legitimacy: -4, groups: { workers: -14 } })
    ]),
  E('river_flood', '大河洪水', '危机', 4,
    '连续暴雨冲垮了上游堤坝，河谷城市与铁路同时受灾，地方官员请求紧急拨款。',
    [
      O('全力救灾', '动用国库与工程队修复堤坝。', { treasury: -0.02, stability: 2, infrastructure: 2 }),
      O('地方自救', '把责任交给地方与保险市场。', { treasury: -0.005, stability: -3, legitimacy: -1 }),
      O('借机重建', '以工代赈，升级防洪体系。', { treasury: -0.03, infrastructure: 5, sol: 1 })
    ]),
  E('census_dispute', '人口普查争议', '社会', 3,
    '最新人口普查显示，几个边疆省份的实际人口远高于登记数字，地方要求重新分配议会席位与财政拨款。',
    [
      O('承认结果', '按新数据重划选区。', { legitimacy: 2, stability: -1, politicalPower: 5 }),
      O('暂缓公布', '先完成复核。', { stability: 1, legitimacy: -2 }),
      O('只调财政', '不碰席位，只增加拨款。', { treasury: -0.01, stability: 1, corruption: 1 })
    ]),
  E('ally_request', '盟友求援', '外交', 4,
    '一个友好国家请求经济与军事援助，以应对国内叛乱与外部压力。',
    [
      O('援助', '提供资金与装备。', { treasury: -0.02, relations: 12, warSupport: 2 }),
      O('有限援助', '只提供人道物资。', { treasury: -0.005, relations: 5 }),
      O('拒绝', '优先国内。', { relations: -8, legitimacy: 1 })
    ], n => n.allies.length > 0)
];

/* 国家专属事件：每个国家一条，体现其独特困境 */
const COUNTRY_EVENT_DATA = {
  he: ['永城的抉择', '一家跨国财团提出把永城变成完全自由的离岸金融区，条件是国家放弃部分监管权。', { treasury: 0.03, taxMult: 0.06, corruption: 4, legitimacy: -2 }, { tradeCapacity: 0.1, stability: 2, groups: { capitalists: 6 } }],
  jin: ['绛的产业转向', '委员会内部就“继续投资旧产业还是全力押注新产业”爆发争论。', { factoryOutput: 0.06, constructionSpeed: 0.04, stability: -2 }, { researchSpeed: 0.08, factoryOutput: 0.02, sol: 2 }],
  rome: ['罗马的联盟账单', '盟友要求罗马增加安全承诺，国会则要求削减海外开支。', { relations: 8, armyDefense: 0.05, treasury: -0.02 }, { treasury: 0.02, warSupport: -4, legitimacy: 2 }],
  xue: ['薛城的旧账', '一份解密档案显示，旧帝国时代的一次边疆行动造成平民惨案，舆论要求正式道歉。', { legitimacy: 3, relations: 6, stability: -2 }, { stability: 2, relations: -4, legitimacy: -2 }],
  yan: ['蓟的继承问题', '皇帝健康状况恶化，安全部门与能源寡头开始争夺继承权。', { stability: -4, corruption: 4, politicalPower: 10 }, { stability: 3, legitimacy: 2, groups: { army: 5 } }],
  qin: ['咸阳的扩大', '一个东部国家申请加入共同体，支持者看到市场，反对者看到负担。', { tradeCapacity: 0.08, relations: 6, stability: -2 }, { stability: 2, constructionSpeed: 0.04 }],
  chu: ['郢的矿产谈判', '外国矿企的合同即将到期，政府内部对国有化与续约意见分裂。', { resourceOutput: 0.08, treasury: 0.02, corruption: 4 }, { resourceOutput: 0.03, relations: 6, legitimacy: 2 }],
  song: ['商丘的最后一桶油', '一份能源模型显示，石油收入将在十年内断崖式下跌。', { resourceOutput: 0.05, treasury: 0.02, stability: -2 }, { researchSpeed: 0.06, constructionSpeed: 0.05, sol: 2 }],
  ju: ['莒城的宪法之争', '国会就是否修改和平条款展开激烈辩论，社会分裂为两大阵营。', { warSupport: 8, armyAttack: 0.05, stability: -4 }, { legitimacy: 3, stability: 2, relations: 4 }],
  qi: ['临淄的边境公路', '一条战略公路将连接边境前哨，但会穿过原住民领地。', { armyDefense: 0.06, infrastructure: 4, stability: -3 }, { stability: 2, legitimacy: 2, relations: 3 }],
  ba: ['江州的雨林账本', '农业扩张与雨林保护之间的冲突达到临界点。', { farmOutput: 0.08, relations: -6, stability: -2 }, { relations: 8, legitimacy: 3, farmOutput: -0.02 }],
  shu: ['成都的锂矿合同', '一份锂矿合同将决定国家能否把资源变成产业。', { resourceOutput: 0.1, treasury: 0.02, corruption: 3 }, { resourceOutput: 0.04, researchSpeed: 0.05, legitimacy: 2 }],
  yue: ['会稽的同盟焦虑', '最大的贸易伙伴与最大的安全盟友关系恶化，国家被迫选边。', { relations: 6, navy: 0.05, treasury: -0.01 }, { tradeCapacity: 0.08, relations: -4, stability: 1 }],
  wei: ['朝歌的中立辩论', '邻国加入军事集团，国内就是否放弃中立展开辩论。', { armyDefense: 0.08, warSupport: 4, relations: -3 }, { legitimacy: 3, relations: 6, stability: 2 }],
  lu: ['曲阜的军工订单', '一笔巨额军火订单能带来就业，也会让国家更深地卷入大国对抗。', { factoryOutput: 0.06, treasury: 0.02, relations: -4 }, { relations: 4, stability: 2, corruption: -2 }],
  yu: ['虞城的管道博弈', '两条新管道让虞国成为能源棋局的关键，但必须选一个主要买家。', { resourceOutput: 0.08, treasury: 0.02, relations: 5 }, { tradeCapacity: 0.08, relations: -3, legitimacy: 2 }],
  wu: ['姑苏的海峡规则', '大国要求军舰自由通过海峡，沿岸国家则希望保留管控权。', { relations: 6, navy: 0.05, legitimacy: -2 }, { tradeCapacity: 0.08, stability: 2, warSupport: -2 }],
  cai: ['蔡城的移民潮', '一批移民船在近海遇险，国内对开放与封锁争论不休。', { relations: 6, legitimacy: 3, stability: -2 }, { stability: 2, treasury: 0.01, relations: -4 }],
  chen: ['宛丘的矿区停火', '一份地方停火协议可能结束矿区冲突，也可能只是下一轮争夺的开始。', { stability: 4, resourceOutput: 0.04, corruption: -2 }, { resourceOutput: 0.08, stability: -3, corruption: 4 }],
  huang: ['黄城的电力危机', '全国电网濒临崩溃，矿业与城市争夺有限电力。', { factoryOutput: -0.04, stability: -3, treasury: 0.01 }, { energyOutput: 0.12, constructionSpeed: 0.05, treasury: -0.02 }],
  dai: ['代城的北方航道', '气候变暖让北方航道通航，资源与主权争议随之而来。', { tradeCapacity: 0.08, resourceOutput: 0.05, relations: -3 }, { relations: 6, navy: 0.05, stability: 1 }],
  zheng: ['新郑的重建会议', '各教派与侨民团体就战后重建分配展开谈判。', { stability: 4, corruption: -3, legitimacy: 2 }, { constructionSpeed: 0.08, relations: 6, corruption: 2 }]
};

for (const [cid, [title, text, effectsA, effectsB]] of Object.entries(COUNTRY_EVENT_DATA)) {
  EVENTS.push(E(`unique_${cid}`, title, '国家', 3, text, [
    O('强硬路线', '以国家利益为先。', effectsA),
    O('妥协路线', '寻求更广泛的共识。', effectsB)
  ], n => n.id === cid));
}

// 事件扩充：30 条独立事件 + 10 条双段链
EVENTS.push(...EXTRA_EVENTS);

export const ACHIEVEMENTS = [
  { id: 'first_blood', name: '第一滴血', desc: '赢得第一场战斗。', icon: 'war', check: g => g.stats.battlesWon >= 1 },
  { id: 'conqueror', name: '征服者', desc: '控制 30 个敌方省份。', icon: 'war', check: g => g.stats.provincesCaptured >= 30 },
  { id: 'industrialist', name: '工业家', desc: '工业产出达到 100。', icon: 'factory', check: g => g.player.industry >= 100 },
  { id: 'rich', name: '富甲一方', desc: '国库达到 GDP 的 10%。', icon: 'coin', check: g => g.player.treasury >= g.player.gdp * 0.1 },
  { id: 'stable', name: '长治久安', desc: '稳定度连续一年高于 80。', icon: 'law', check: g => g.player.stability >= 80 && g.player.stableDays >= 365 },
  { id: 'popular', name: '民心所向', desc: '生活水平达到 70。', icon: 'people', check: g => g.player.sol >= 70 },
  { id: 'technocrat', name: '技术官僚', desc: '完成 20 项科技。', icon: 'research', check: g => g.player.research.completed.length >= 20 },
  { id: 'lawgiver', name: '立法者', desc: '通过 8 项法律改革。', icon: 'law', check: g => g.stats.lawsPassed >= 8 },
  { id: 'diplomat', name: '纵横家', desc: '与 5 个国家结盟。', icon: 'flag', check: g => g.player.allies.length >= 5 },
  { id: 'hegemon', name: '区域霸主', desc: '控制本区域 50% 的省份。', icon: 'star', check: g => g.stats.regionShare >= 0.5 },
  { id: 'survivor', name: '幸存者', desc: '在战争中失去首都后又夺回。', icon: 'shield', check: g => g.stats.capitalLost },
  { id: 'peacemaker', name: '和平缔造者', desc: '通过谈判结束三场战争。', icon: 'flag', check: g => g.stats.peaceTreaties >= 3 }
];

export const TUTORIAL_STEPS = [
  { id: 'welcome', title: '欢迎，大统领', text: '你将领导一个国家走过十年。先看地图：拖动平移，滚轮缩放。点击省份查看详情。', target: 'map' },
  { id: 'economy', title: '经济基础', text: '打开“经济”面板，查看预算、商品与建筑。国库为负时会自动借债，债务过高会引发危机。', target: 'economy' },
  { id: 'build', title: '建设国家', text: '点击一个己方省份，在建筑列表中选择项目。建造需要时间和资源，优先解决粮食、电力与就业。', target: 'province' },
  { id: 'politics', title: '政治联盟', text: '利益集团决定政策能否通过。打开“政治”面板，查看各集团的力量与诉求，推动法律改革。', target: 'politics' },
  { id: 'research', title: '科技与国策', text: '研究科技解锁建筑与生产方法；国策提供长期加成。两者都需要时间，提前规划。', target: 'research' },
  { id: 'military', title: '军队与战争', text: '在“军事”面板查看军、装备与补给。选中军后点击相邻省份移动；对敌国省份发起进攻会触发战斗。', target: 'military' },
  { id: 'diplomacy', title: '外交', text: '改善关系、结盟、贸易或宣战。战争会消耗财政与稳定度，胜利需要占领与谈判。', target: 'diplomacy' },
  { id: 'endgame', title: '十年之功', text: '游戏在 2045 年结束，也可在胜利条件达成时提前结算。祝你留下一个更好的国家。', target: 'end' }
];

export const NEWSPAPER_NAMES = ['永琅公报', '天枢日报', '罗马纪事', '星环观察', '南陆信使', '群岛之声'];
