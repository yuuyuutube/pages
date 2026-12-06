import { library } from '../../core/chinese-calendar.js';

export const stems = '甲乙丙丁戊己庚辛壬癸';
export const branches = '子丑寅卯辰巳午未申酉戌亥';
export const elements = /** @type {const} */ (['木', '火', '土', '金', '水']);
const branchElements = '水土木木土火火土金金土水';
const conversion = { 伤: '傷', 财: '財', 杀: '殺', 劫: '劫', 枭: '梟', 长: '長', 带: '帶', 临: '臨', 绝: '絕', 沐: '沐', 剑: '劍', 锋: '鋒', 炉: '爐', 雳: '靂', 驿: '驛', 钗: '釵', 钏: '釧', 泉: '泉', 涧: '澗', 霹: '霹', 灯: '燈', 头: '頭', 壁: '壁', 蜡: '蠟', 杨: '楊', 金: '金' };

/** @param {string} word */
function traditional(word) {
  return [...word].map((char) => conversion[/** @type {keyof typeof conversion} */ (char)] ?? char).join('');
}

/** @param {number} index */
export function sexagenaryName(index) {
  const mod = (index % 60 + 60) % 60;
  return stems[mod % 10] + branches[mod % 12];
}

/** @param {string} char */
export function elementOf(char) {
  const stem = stems.indexOf(char);
  return stem === -1 ? branchElements[branches.indexOf(char)] : elements[Math.floor(stem / 2)];
}

/** @param {string} ganzhi @param {string | undefined} dayStem */
export function describePillar(ganzhi, dayStem) {
  const [stem, branch] = ganzhi;
  const lunar = library.LunarUtil;
  /** @param {string} target */
  const god = (target) => dayStem ? traditional(lunar.SHI_SHEN[dayStem + target]) : null;
  const phase = dayStem
    ? lunar.CHANG_SHENG[(lunar.CHANG_SHENG_OFFSET[dayStem] + (stems.indexOf(dayStem) % 2 === 0 ? 1 : -1) * branches.indexOf(branch) + 12) % 12]
    : null;
  return {
    ganzhi, stem, branch,
    stemElement: elementOf(stem), branchElement: elementOf(branch),
    tenGod: god(stem),
    hidden: lunar.ZHI_HIDE_GAN[branch].map((hidden) => ({ stem: hidden, tenGod: god(hidden) })),
    nayin: traditional(lunar.NAYIN[ganzhi]), phase: phase ? traditional(phase) : null,
  };
}

const stemPairs = [['天干五合', '甲己 乙庚 丙辛 丁壬 戊癸']];
const branchPairs = [
  ['六合', '子丑 寅亥 卯戌 辰酉 巳申 午未'],
  ['六沖', '子午 丑未 寅申 卯酉 辰戌 巳亥'],
  ['六害', '子未 丑午 寅巳 卯辰 申亥 酉戌'],
  ['六破', '子酉 丑辰 寅亥 卯午 巳申 未戌'],
  ['刑', '子卯 寅巳 巳申 寅申 丑戌 戌未 丑未 辰辰 午午 酉酉 亥亥'],
];
const triples = [
  ['三合', '申子辰 亥卯未 寅午戌 巳酉丑'],
  ['三刑', '寅巳申 丑戌未'],
];

/** @typedef {ReturnType<typeof describePillar>} Pillar */
/** @param {(Pillar | null)[]} pillars */
export function relationships(pillars) {
  const relations = [];
  for (const [i, first] of pillars.entries()) {
    if (!first) continue;
    for (let j = i + 1; j < pillars.length; j++) {
      const second = pillars[j];
      if (!second) continue;
      for (const [rules, chars] of /** @type {[string[][], string][]} */ ([[stemPairs, first.stem + second.stem], [branchPairs, first.branch + second.branch]])) {
        for (const [kind, pairs] of rules) {
          const codes = pairs.split(' ');
          const key = chars;
          if (codes.includes(key) || codes.includes([...key].reverse().join(''))) relations.push({ kind, positions: [i, j], chars: key });
        }
      }
      for (let k = j + 1; k < pillars.length; k++) {
        const third = pillars[k];
        if (!third) continue;
        const chars = first.branch + second.branch + third.branch;
        const key = [...chars].sort().join('');
        for (const [kind, groups] of triples) {
          if (groups.split(' ').some((group) => [...group].sort().join('') === key)) relations.push({ kind, positions: [i, j, k], chars });
        }
      }
    }
  }
  return relations;
}

const horses = { '申子辰': '寅', '寅午戌': '申', '巳酉丑': '亥', '亥卯未': '巳' };
const blossoms = { '申子辰': '酉', '寅午戌': '卯', '巳酉丑': '午', '亥卯未': '子' };

/** @param {(Pillar | null)[]} pillars */
export function symbolicStars(pillars) {
  const day = pillars[2];
  if (!day) return [];
  const stars = [];
  for (const [kind, table] of /** @type {[string, Record<string,string>][]} */ ([['驛馬', horses], ['桃花（咸池）', blossoms]])) {
    const group = Object.keys(table).find((item) => item.includes(day.branch));
    const branch = group ? table[group] : '';
    const positions = pillars.flatMap((pillar, i) => pillar?.branch === branch ? [i] : []);
    if (positions.length) stars.push({ kind, branch, positions });
  }
  const empty = library.LunarUtil.getXunKong(day.ganzhi);
  const positions = pillars.flatMap((pillar, i) => pillar && empty.includes(pillar.branch) ? [i] : []);
  if (positions.length) stars.push({ kind: '旬空', branch: empty, positions });
  return stars;
}

export const glossary = {
  日主: '日柱的天干。十神與十二長生皆以這個天干為參照。',
  十神: '依日主與其他天干的五行生剋及陰陽關係分類。包含比肩、劫財、食神、傷官、偏財、正財、七殺、正官、偏印與正印。',
  藏干: '按傳統對照表配置在各地支內的天干。點柱位可查看藏干與各自的十神。',
  納音: '六十甲子的傳統名稱及五行對照，各相鄰兩組干支共用一個納音。',
  十二長生: '日主對照各地支的傳統十二階段。',
  五行: '此圖清點已確定的天干與地支，每字計一次。藏干可在柱位查看。',
  關係: '從已確定的柱位比對合、沖、刑、害及破。三合與三刑需三個對應地支同時成立。',
  驛馬: '依日支所屬三合組查對應地支。',
  桃花: '此處指咸池神煞，依日支所屬三合組查對應地支。',
  旬空: '由日柱所屬甲子旬查兩個空亡地支。',
  大運: '以出生年干陰陽及傳統排盤參數決定順逆，從月柱順推或逆推。交運採三日折一年。',
  流年: '指定立春年對應的干支，每年以立春交節瞬間分界。',
};
