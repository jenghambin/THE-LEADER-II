/* 厄亚世界地图种子：陆地块、国家播撒点、地形/山脉/河流、命名库
 * 完全架空的原创世界；所有地名、国家名、山脉河流名均为虚构。
 * 采用 58×36 的 odd-r 六边形网格，实际陆地约 850–900 省。
 */

export const MAP = {
  width: 58,
  height: 36,
  seed: 20350101,
  hexRadius: 1,
  seaLevel: 0.0
};

/* 陆地块：椭圆场叠加，阈值 0.9。rot 为弧度。 */
export const LAND_BLOBS = [
  // 北陆
  { x: 8, y: 9, rx: 9, ry: 8, rot: -0.2, s: 1.00 },
  { x: 13, y: 6, rx: 6, ry: 4.5, rot: 0.2, s: 0.95 },
  { x: 6, y: 17, rx: 4.5, ry: 5, rot: 0.1, s: 0.95 },
  { x: 14, y: 18, rx: 4, ry: 4.5, rot: -0.2, s: 0.90 },
  { x: 17, y: 2.5, rx: 4, ry: 2.8, rot: 0, s: 0.9 }, // 北境冰岛
  // 南陆西岸
  { x: 8, y: 28, rx: 6, ry: 7.5, rot: -0.15, s: 1.00 },
  { x: 14, y: 29, rx: 4.5, ry: 5, rot: 0.2, s: 0.95 },
  { x: 7, y: 34, rx: 3, ry: 3.5, rot: 0, s: 0.9 },
  // 西陆
  { x: 21, y: 10, rx: 8, ry: 6.5, rot: -0.1, s: 1.00 },
  { x: 27, y: 8, rx: 5.5, ry: 4.5, rot: 0.2, s: 0.95 },
  { x: 17, y: 13, rx: 4.5, ry: 5, rot: 0.1, s: 0.95 },
  { x: 24, y: 5, rx: 5, ry: 3.5, rot: 0, s: 0.9 }, // 北陆南缘
  // 南陆中部与东岸
  { x: 19, y: 25, rx: 9, ry: 8.5, rot: 0.1, s: 1.00 },
  { x: 25, y: 21, rx: 6, ry: 5.5, rot: -0.2, s: 0.95 },
  { x: 15, y: 30, rx: 5, ry: 5, rot: 0, s: 0.95 },
  { x: 27, y: 31, rx: 4, ry: 4.5, rot: 0.2, s: 0.9 },
  { x: 23, y: 31, rx: 5, ry: 4, rot: 0, s: 0.95 },
  { x: 29, y: 29, rx: 3.5, ry: 4, rot: 0.2, s: 0.9 },
  // 东陆
  { x: 41, y: 10, rx: 12, ry: 8.5, rot: 0, s: 1.00 },
  { x: 48, y: 15, rx: 7, ry: 6.5, rot: 0.1, s: 0.98 },
  { x: 35, y: 18, rx: 7, ry: 7, rot: -0.1, s: 0.95 },
  { x: 42, y: 23, rx: 6, ry: 6, rot: 0, s: 0.95 },
  { x: 50, y: 9, rx: 6, ry: 4.5, rot: 0, s: 0.92 },
  { x: 29, y: 20, rx: 5, ry: 5.5, rot: 0.2, s: 0.95 }, // 中陆南岸
  // 东海半岛
  { x: 33, y: 25, rx: 4, ry: 5, rot: 0.1, s: 0.95 },
  // 吴越群岛
  { x: 44, y: 28, rx: 6, ry: 4.5, rot: 0.2, s: 0.95 },
  { x: 48, y: 31, rx: 4, ry: 3.5, rot: 0, s: 0.9 },
  // 越地
  { x: 51, y: 33, rx: 5, ry: 3.2, rot: 0.1, s: 0.95 },
  // 岛屿
  { x: 15, y: 10, rx: 2, ry: 2.8, rot: 0, s: 0.9 }, // 白崖岛
  { x: 53, y: 16, rx: 1.7, ry: 5, rot: 0.15, s: 0.9 }, // 莒列岛
  { x: 19, y: 4, rx: 1.4, ry: 1.4, rot: 0, s: 0.8 }, // 北境小岛
  { x: 28, y: 33, rx: 1.5, ry: 2.8, rot: 0.1, s: 0.85 }, // 南岬岛
  { x: 56, y: 35, rx: 1.4, ry: 2, rot: 0, s: 0.8 }, // 南十字群岛
  { x: 36, y: 31, rx: 1.3, ry: 1.8, rot: 0, s: 0.8 }, // 莲花岛
  { x: 50, y: 24, rx: 1.8, ry: 3.5, rot: 0.2, s: 0.85 }, // 吴越东岛
  { x: 12, y: 18, rx: 1.8, ry: 0.9, rot: 0, s: 0.75 }, // 北陆湾岛
  { x: 48, y: 22, rx: 0.9, ry: 1.8, rot: 0, s: 0.75 } // 海峡岛
];

/* 国家播撒点：每国 1–5 个，w 为权重；同一国多个点用于塑造国土形状。
 * 只使用 data-countries.js 中的 22 个虚构国家 key。 */
export const COUNTRY_SEEDS = [
  // 东陆：晋国是大陆工业联邦；赫国是晋国东海岸的海洋共和邦
  { c: 'he', x: 47, y: 17, w: 2.4 },
  { c: 'jin', x: 40, y: 12, w: 1.0 },
  { c: 'jin', x: 44, y: 15, w: 1.0 },
  { c: 'jin', x: 42, y: 20, w: 1.0 },
  { c: 'jin', x: 48, y: 10, w: 1.0 },
  { c: 'jin', x: 38, y: 18, w: 1.0 },
  { c: 'ju', x: 53, y: 15, w: 2.2 },
  { c: 'ju', x: 54, y: 19, w: 2.2 },
  { c: 'wu', x: 44, y: 27, w: 1.7 },
  { c: 'wu', x: 48, y: 30, w: 1.7 },
  { c: 'qi', x: 33, y: 24, w: 1.25 },
  { c: 'qi', x: 36, y: 27, w: 1.25 },
  { c: 'qi', x: 31, y: 28, w: 1.25 },
  // 中陆北缘与腹地
  { c: 'yan', x: 34, y: 5, w: 1.0 },
  { c: 'yan', x: 42, y: 4, w: 1.0 },
  { c: 'yan', x: 50, y: 5, w: 1.0 },
  { c: 'yan', x: 38, y: 9, w: 1.0 },
  { c: 'yan', x: 54, y: 7, w: 1.0 },
  { c: 'yu', x: 37, y: 14, w: 1.5 },
  { c: 'yu', x: 41, y: 16, w: 1.5 },
  // 西陆
  { c: 'qin', x: 19, y: 10, w: 1.1 },
  { c: 'qin', x: 23, y: 9, w: 1.1 },
  { c: 'qin', x: 26, y: 11, w: 1.1 },
  { c: 'qin', x: 22, y: 14, w: 1.1 },
  { c: 'qin', x: 29, y: 11, w: 1.1 },
  { c: 'xue', x: 15, y: 10, w: 2.8 },
  { c: 'wei', x: 22, y: 5, w: 2.0 },
  { c: 'wei', x: 26, y: 5, w: 2.0 },
  { c: 'lu', x: 28, y: 13, w: 1.6 },
  { c: 'lu', x: 31, y: 14, w: 1.6 },
  // 中陆南岸与南陆北岸
  { c: 'song', x: 31, y: 21, w: 1.25 },
  { c: 'song', x: 34, y: 22, w: 1.25 },
  { c: 'song', x: 28, y: 25, w: 1.25 },
  { c: 'zheng', x: 27, y: 19, w: 2.4 },
  { c: 'cai', x: 14, y: 23, w: 1.2 },
  { c: 'cai', x: 17, y: 24, w: 1.2 },
  { c: 'cai', x: 13, y: 26, w: 1.2 },
  { c: 'chen', x: 24, y: 29, w: 1.4 },
  { c: 'chen', x: 22, y: 31, w: 1.4 },
  { c: 'huang', x: 26, y: 33, w: 1.8 },
  { c: 'huang', x: 25, y: 34, w: 1.8 },
  { c: 'chu', x: 17, y: 27, w: 1.0 },
  { c: 'chu', x: 19, y: 30, w: 1.0 },
  { c: 'chu', x: 16, y: 32, w: 1.0 },
  // 北陆
  { c: 'dai', x: 6, y: 5, w: 1.3 },
  { c: 'dai', x: 12, y: 6, w: 1.3 },
  { c: 'dai', x: 8, y: 10, w: 1.3 },
  { c: 'rome', x: 6, y: 14, w: 1.05 },
  { c: 'rome', x: 11, y: 14, w: 1.05 },
  { c: 'rome', x: 8, y: 18, w: 1.05 },
  { c: 'rome', x: 14, y: 18, w: 1.05 },
  // 南陆西岸
  { c: 'ba', x: 13, y: 28, w: 1.2 },
  { c: 'ba', x: 16, y: 30, w: 1.2 },
  { c: 'ba', x: 12, y: 33, w: 1.2 },
  { c: 'shu', x: 4, y: 28, w: 1.5 },
  { c: 'shu', x: 7, y: 31, w: 1.5 },
  { c: 'shu', x: 5, y: 34, w: 1.5 },
  // 南境群岛
  { c: 'yue', x: 51, y: 32, w: 1.7 },
  { c: 'yue', x: 54, y: 34, w: 1.7 }
];

export const COUNTRY_TARGET = {
  jin: 85, rome: 66, yan: 62, qin: 55, chu: 55, qi: 50, ba: 38,
  dai: 35, song: 32, cai: 32, wu: 30, chen: 30, shu: 28, lu: 26,
  huang: 22, yue: 20, yu: 20, wei: 18, ju: 16, xue: 13, zheng: 13, he: 10
};

export const TERRAIN = {
  plains: { id: 'plains', name: '平原', color: '#7d8f56', color2: '#9aa86a', height: 0.18, defense: 0.0, move: 1.0, supply: 1.15, attack: 1.0, desc: '开阔平坦，适合大规模机动与农业。' },
  hills: { id: 'hills', name: '丘陵', color: '#8a8a5a', color2: '#a8a878', height: 0.42, defense: 0.15, move: 1.35, supply: 0.92, attack: 0.92, desc: '起伏地形，利于防御与伏击。' },
  mountain: { id: 'mountain', name: '山地', color: '#8a8078', color2: '#b8b0a8', height: 0.95, defense: 0.35, move: 2.1, supply: 0.55, attack: 0.75, desc: '险峻山脉，补给困难，易守难攻。' },
  forest: { id: 'forest', name: '森林', color: '#4f7a4a', color2: '#6f9a62', height: 0.35, defense: 0.2, move: 1.55, supply: 0.85, attack: 0.88, desc: '密林遮蔽，适合步兵渗透。' },
  taiga: { id: 'taiga', name: '针叶林', color: '#4a6a5a', color2: '#6a8a72', height: 0.32, defense: 0.18, move: 1.65, supply: 0.7, attack: 0.86, desc: '寒带针叶林，冬季严酷。' },
  jungle: { id: 'jungle', name: '热带雨林', color: '#3f7a4a', color2: '#5f9a5a', height: 0.4, defense: 0.25, move: 1.95, supply: 0.6, attack: 0.8, desc: '湿热丛林，疾病与补给问题严重。' },
  desert: { id: 'desert', name: '沙漠', color: '#c9ab6a', color2: '#e0c88a', height: 0.12, defense: 0.05, move: 1.2, supply: 0.45, attack: 0.9, desc: '干旱少水，装甲机动快但补给脆弱。' },
  tundra: { id: 'tundra', name: '苔原', color: '#8a9a8a', color2: '#aab8a8', height: 0.2, defense: 0.1, move: 1.5, supply: 0.5, attack: 0.85, desc: '永久冻土，人烟稀少。' },
  marsh: { id: 'marsh', name: '沼泽', color: '#5a7a6a', color2: '#7a9a82', height: 0.08, defense: 0.15, move: 2.35, supply: 0.6, attack: 0.78, desc: '泥泞湿地，重装备难以展开。' },
  urban: { id: 'urban', name: '城市', color: '#9a8a7a', color2: '#b8a898', height: 0.3, defense: 0.3, move: 1.2, supply: 1.0, attack: 0.82, desc: '密集城区，巷战消耗巨大。' }
};

export const RESOURCE_RULES = {
  coal: { name: '煤田', icon: 'fire', terrains: ['hills', 'mountain', 'plains', 'tundra'], base: 0.18 },
  iron: { name: '铁矿', icon: 'factory', terrains: ['hills', 'mountain', 'plains'], base: 0.14 },
  oil: { name: '油田', icon: 'fire', terrains: ['desert', 'plains', 'jungle', 'tundra'], base: 0.10 },
  arable: { name: '耕地', icon: 'leaf', terrains: ['plains', 'marsh', 'hills'], base: 0.45 },
  pasture: { name: '牧场', icon: 'leaf', terrains: ['plains', 'hills', 'desert', 'tundra'], base: 0.22 },
  forest: { name: '林地', icon: 'leaf', terrains: ['forest', 'taiga', 'jungle', 'hills'], base: 0.40 },
  rare: { name: '稀有矿', icon: 'star', terrains: ['mountain', 'hills', 'jungle', 'desert'], base: 0.06 }
};

export const MOUNTAIN_RIDGES = [
  { name: '昆仑', width: 1.8, height: 0.55, points: [[4, 6], [7, 11], [8, 16], [6, 20]] },
  { name: '秦岭', width: 1.6, height: 0.7, points: [[4, 24], [5, 28], [7, 32], [8, 35]] },
  { name: '太行', width: 1.1, height: 0.45, points: [[20, 11], [23, 12], [26, 13]] },
  { name: '吕梁', width: 0.8, height: 0.3, points: [[16, 14], [19, 14]] },
  { name: '阴山', width: 0.9, height: 0.35, points: [[21, 3], [23, 7]] },
  { name: '燕山', width: 1.2, height: 0.4, points: [[33, 4], [34, 9], [33, 13]] },
  { name: '河套', width: 1.0, height: 0.45, points: [[30, 16], [33, 17]] },
  { name: '桐柏', width: 1.6, height: 0.8, points: [[31, 21], [35, 21], [39, 20]] },
  { name: '伏牛', width: 1.0, height: 0.5, points: [[36, 15], [40, 15]] },
  { name: '大别', width: 1.1, height: 0.55, points: [[36, 19], [38, 23]] },
  { name: '函谷', width: 1.0, height: 0.4, points: [[47, 12], [49, 16]] },
  { name: '会稽', width: 0.7, height: 0.35, points: [[53, 14], [53, 18]] },
  { name: '陇山', width: 1.1, height: 0.4, points: [[13, 22], [18, 23], [22, 23]] },
  { name: '武陵', width: 1.3, height: 0.45, points: [[24, 27], [27, 28]] },
  { name: '五岭', width: 0.9, height: 0.35, points: [[23, 33], [25, 35]] },
  { name: '武夷', width: 1.0, height: 0.3, points: [[52, 31], [54, 34]] }
];

export const RIVERS = [
  { name: '渭水', points: [[24, 30], [24, 26], [23, 23], [22, 21]] },
  { name: '岷江', points: [[7, 29], [11, 29], [14, 28], [16, 27]] },
  { name: '黄河', points: [[39, 16], [42, 17], [45, 18], [47, 19]] },
  { name: '汾水', points: [[38, 13], [42, 14], [46, 15]] },
  { name: '洛水', points: [[9, 8], [9, 13], [10, 17]] },
  { name: '漳水', points: [[22, 12], [25, 14], [28, 15]] },
  { name: '淮水', points: [[34, 23], [37, 24], [39, 25]] },
  { name: '汉水', points: [[38, 21], [41, 24], [44, 27]] },
  { name: '湘水', points: [[22, 29], [25, 30], [27, 31]] },
  { name: '辽水', points: [[30, 9], [31, 13], [32, 16]] },
  { name: '济水', points: [[29, 18], [31, 20], [33, 22]] },
  { name: '泗水', points: [[20, 9], [21, 12]] }
];

export const SEA_LABELS = [
  { name: '东 海', x: 52, y: 6 },
  { name: '西 海', x: 16, y: 18 },
  { name: '南 海', x: 42, y: 32 },
  { name: '北 海', x: 42, y: 1.5 },
  { name: '渤 海', x: 24, y: 20 },
  { name: '黄 海', x: 46, y: 24 },
  { name: '沧 海', x: 12, y: 20 },
  { name: '涨 海', x: 30, y: 17 }
];

export const REGION_LABELS = [
  { name: '中 原', x: 31, y: 19, color: '#c9a24a' },
  { name: '河 东', x: 28, y: 15, color: '#c8443c' },
  { name: '关 中', x: 22, y: 12, color: '#8a3a32' },
  { name: '齐 鲁', x: 33, y: 18, color: '#4f9a7a' },
  { name: '燕 代', x: 38, y: 7, color: '#4f8a6d' },
  { name: '荆 楚', x: 30, y: 26, color: '#d08a3e' },
  { name: '吴 越', x: 44, y: 27, color: '#4fa6a0' },
  { name: '巴 蜀', x: 20, y: 27, color: '#5fa65a' },
  { name: '西 域', x: 8, y: 14, color: '#5b8fd6' },
  { name: '东 海', x: 47, y: 18, color: '#d6a84f' }
];

/* 名字生成库：首都/大城市优先，其余从音节库组合。
 * 只使用 22 个虚构国家 key。 */
export const NAME_BANK = {
  rome: { first: ['罗马', '奥斯提亚', '卡普阿', '拉文纳', '米兰', '叙拉古', '那不勒斯', '布林迪西'], second: ['城', '港', '堡', '道', '镇', '关'] },
  jin: { first: ['绛', '曲沃', '平阳', '安邑', '晋阳', '上党', '长子', '邯郸'], second: ['城', '邑', '关', '郡', '川', '原'] },
  chu: { first: ['郢', '鄢', '陈', '寿春', '江陵', '长沙', '鄂', '随'], second: ['城', '邑', '关', '泽', '川', '陵'] },
  qi: { first: ['临淄', '即墨', '莒', '谭', '高唐', '琅琊', '阿', '平陆'], second: ['城', '邑', '港', '关', '原', '津'] },
  yan: { first: ['蓟', '下都', '渔阳', '辽东', '辽西', '右北平', '涿', '易'], second: ['城', '关', '塞', '郡', '原', '津'] },
  qin: { first: ['咸阳', '雍', '栎阳', '洛阳', '汉中', '陇西', '陈仓', '蓝田'], second: ['城', '关', '邑', '郡', '原', '道'] },
  ba: { first: ['江州', '垫江', '阆中', '枳', '朐忍', '宕渠', '涪陵', '万'], second: ['城', '关', '峡', '邑', '津', '原'] },
  wu: { first: ['姑苏', '吴', '延陵', '毗陵', '嘉兴', '松江', '娄', '海盐'], second: ['城', '港', '邑', '关', '浦', '湾'] },
  dai: { first: ['代城', '平城', '马邑', '雁门', '云中', '五原', '朔', '楼烦'], second: ['城', '关', '塞', '原', '郡', '津'] },
  song: { first: ['商丘', '睢阳', '彭城', '陶', '相城', '砀', '蒙', '萧'], second: ['城', '邑', '关', '原', '津', '郡'] },
  cai: { first: ['蔡城', '新蔡', '上蔡', '下蔡', '汝阳', '项城', '房', '郎'], second: ['城', '邑', '关', '原', '郡', '津'] },
  chen: { first: ['宛丘', '陈城', '项', '阳夏', '苦', '柘', '郸', '宁平'], second: ['城', '邑', '关', '原', '津', '陵'] },
  shu: { first: ['成都', '郫', '临邛', '广都', '绵竹', '巴郡', '雒', '葭萌'], second: ['城', '关', '邑', '原', '津', '道'] },
  lu: { first: ['曲阜', '奄', '郈', '费', '郕', '薛', '汶阳', '卞'], second: ['城', '邑', '关', '原', '津', '陵'] },
  yue: { first: ['会稽', '诸暨', '余姚', '甬东', '姑蔑', '琅琊', '山阴', '句章'], second: ['城', '港', '邑', '关', '浦', '湾'] },
  huang: { first: ['黄城', '弋阳', '期思', '弦', '息', '光州', '潢川', '固始'], second: ['城', '邑', '关', '原', '津', '陵'] },
  wei: { first: ['朝歌', '楚丘', '帝丘', '濮阳', '戚', '漕', '淇', '共'], second: ['城', '邑', '关', '原', '津', '陵'] },
  zheng: { first: ['新郑', '郑', '京', '制', '颍谷', '虎牢', '许', '鄢'], second: ['城', '邑', '关', '原', '津', '陵'] },
  yu: { first: ['虞城', '下阳', '颠軨', '茅津', '盐池', '垣曲', '平陆', '虢'], second: ['城', '关', '邑', '原', '津', '坂'] },
  ju: { first: ['莒城', '渠丘', '郓', '密', '向', '海曲', '诸', '根牟'], second: ['城', '邑', '关', '港', '原', '山'] },
  xue: { first: ['薛城', '邳', '滕', '戚', '留', '沛', '奚', '常'], second: ['城', '邑', '关', '原', '津', '陵'] },
  he: { first: ['永城', '青屿', '白沙', '北岬', '新岚', '东港', '望海', '安平'], second: ['港', '湾', '屿', '城', '岬', '津'] }
};

export const CITY_SUFFIX = ['城', '邑', '关', '港', '津', '原', '郡', '陵'];
export const PROVINCE_SUFFIX = ['省', '州', '郡', '区', '道', '府'];

export const WEATHER = {
  clear: { id: 'clear', name: '晴朗', color: '#f0e0b0', attack: 1.0, move: 1.0, supply: 1.0, desc: '能见度良好，适合空中支援。' },
  rain: { id: 'rain', name: '降雨', color: '#7a9ab0', attack: 0.95, move: 0.9, supply: 0.95, desc: '道路泥泞，进攻与补给变慢。' },
  storm: { id: 'storm', name: '风暴', color: '#5a6a8a', attack: 0.85, move: 0.8, supply: 0.85, desc: '海空行动受阻，士气下降。' },
  snow: { id: 'snow', name: '降雪', color: '#d8e8f0', attack: 0.9, move: 0.75, supply: 0.8, desc: '严寒与积雪削弱机动与补给。' },
  heat: { id: 'heat', name: '酷热', color: '#e0a060', attack: 0.92, move: 0.9, supply: 0.9, desc: '高温消耗体力与水源。' },
  fog: { id: 'fog', name: '大雾', color: '#a8b0b0', attack: 0.9, move: 0.95, supply: 1.0, desc: '能见度低，空袭效果差。' }
};
