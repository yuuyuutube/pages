import { library } from '../../core/chinese-calendar.js';
import { branches, elementOf, elements, stems } from './knowledge.js';

/** @typedef {import('./knowledge.js').Pillar} Pillar */
/** @typedef {'比劫' | '食傷' | '財' | '官殺' | '印'} Category */

export const schoolSources = {
  ziping: 'https://libokang.com/zh-hant/classics/bazi/the-true-explanation-of-ziping-original-text/',
  climate: 'https://zh.wikisource.org/w/index.php?title=穷通宝鉴&oldid=2294674',
  mingyu: 'https://github.com/Brhiza/mingyu/blob/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/bazi/climate-rules.json',
};

const categories = /** @type {const} */ (['比劫', '食傷', '財', '官殺', '印']);
const positionNames = ['年', '月', '日', '時'];
const levels = ['本氣', '中氣', '餘氣'];

/** 依日主五行把另一個字分成五類。 @param {string} dayStem @param {string} char @returns {Category} */
export function categoryOf(dayStem, char) {
  const offset = (elements.indexOf(/** @type {typeof elements[number]} */ (elementOf(char))) - elements.indexOf(/** @type {typeof elements[number]} */ (elementOf(dayStem))) + 5) % 5;
  return categories[offset];
}

/** @param {Category} category @param {string} dayStem */
export function elementForCategory(category, dayStem) {
  return elements[(elements.indexOf(/** @type {typeof elements[number]} */ (elementOf(dayStem))) + categories.indexOf(category)) % 5];
}

/** 本站旺衰口徑的權重：月支 30、日支與時支各 15、年支 10，年、月、時干各 10。 */
export const strengthWeights = { stems: [10, 10, 0, 10], branches: [10, 30, 15, 15] };
/** 地支權重依藏干分配：一藏全計，二藏七三分，三藏六三一分。 */
const hiddenShares = [[1], [0.7, 0.3], [0.6, 0.3, 0.1]];

/**
 * 日主旺衰：參照子平「得令、得地、得勢」，以固定權重計算生扶（印、比劫）所占比例。
 * 60 分以上列偏強候選，40 分以下列偏弱候選，其餘列中和候選。這是本站自訂的量化口徑。
 * @param {(Pillar | null)[]} pillars
 */
export function dayMasterStrength(pillars) {
  const day = pillars[2];
  if (!day) return null;
  const dayStem = day.stem;
  let support = 0;
  let total = 0;
  /** @type {{ position: number; char: string; part: string; category: Category; weight: number }[]} */
  const items = [];
  pillars.forEach((pillar, i) => {
    if (!pillar) return;
    if (i !== 2) {
      const weight = strengthWeights.stems[i];
      const category = categoryOf(dayStem, pillar.stem);
      total += weight;
      if (category === '比劫' || category === '印') support += weight;
      items.push({ position: i, char: pillar.stem, part: '天干', category, weight });
    }
    const hidden = library.LunarUtil.ZHI_HIDE_GAN[pillar.branch];
    hidden.forEach((stem, level) => {
      const weight = strengthWeights.branches[i] * hiddenShares[hidden.length - 1][level];
      const category = categoryOf(dayStem, stem);
      total += weight;
      if (category === '比劫' || category === '印') support += weight;
      items.push({ position: i, char: stem, part: `${pillar.branch}${levels[level]}`, category, weight });
    });
  });
  const month = pillars[1];
  const monthMain = month ? library.LunarUtil.ZHI_HIDE_GAN[month.branch][0] : null;
  const seasonCategory = monthMain ? categoryOf(dayStem, monthMain) : null;
  const roots = pillars.flatMap((pillar, i) => pillar ? library.LunarUtil.ZHI_HIDE_GAN[pillar.branch].flatMap((stem, level) =>
    elementOf(stem) === day.stemElement ? [{ position: i, branch: pillar.branch, stem, level: levels[level] }] : []) : []);
  const helpers = pillars.flatMap((pillar, i) => pillar && i !== 2 && ['比劫', '印'].includes(categoryOf(dayStem, pillar.stem))
    ? [{ position: i, stem: pillar.stem, category: categoryOf(dayStem, pillar.stem) }] : []);
  const score = total ? Math.round(support / total * 1000) / 10 : 0;
  const verdict = /** @type {'偏強' | '中和' | '偏弱'} */ (score >= 60 ? '偏強' : score <= 40 ? '偏弱' : '中和');
  return {
    dayStem, score, support: Math.round(support * 10) / 10, total, verdict, complete: pillars.every(Boolean),
    season: month && monthMain && seasonCategory ? { branch: month.branch, main: monthMain, category: seasonCategory, gained: seasonCategory === '比劫' || seasonCategory === '印' } : null,
    roots: roots.map((root) => ({ ...root, label: `${positionNames[root.position]}支${root.branch}藏${root.stem}（${root.level}）` })),
    helpers: helpers.map((helper) => ({ ...helper, label: `${positionNames[helper.position]}干${helper.stem}（${helper.category}）` })),
    items,
  };
}

const salary = { 甲: '寅', 乙: '卯', 丙: '巳', 丁: '午', 戊: '巳', 己: '午', 庚: '申', 辛: '酉', 壬: '亥', 癸: '子' };
const conversion = { 伤: '傷', 财: '財', 杀: '殺', 劫: '劫', 枭: '梟' };
/** @param {string} dayStem @param {string} stem */
export const tenGod = (dayStem, stem) => [...library.LunarUtil.SHI_SHEN[dayStem + stem]]
  .map((char) => conversion[/** @type {keyof typeof conversion} */ (char)] ?? char).join('');

/**
 * 子平正格：專看月令。月支為日干祿位稱建祿格，陽干月支為羊刃稱月刃格。
 * 其餘依本氣、中氣、餘氣的順序找透出年、月、時干者，跳過比劫；都不透時取本氣。
 * 《子平真詮》另有雜氣、從化、外格等細則，本站未自動判斷。
 * @param {(Pillar | null)[]} pillars
 */
export function monthPattern(pillars) {
  const [, month, day] = pillars;
  if (!month || !day) return null;
  const dayStem = day.stem;
  const hidden = library.LunarUtil.ZHI_HIDE_GAN[month.branch];
  const visible = [0, 1, 3].flatMap((i) => pillars[i] ? [{ position: i, stem: /** @type {Pillar} */ (pillars[i]).stem }] : []);
  const evidence = hidden.map((stem, level) => ({
    stem, level: levels[level], tenGod: tenGod(dayStem, stem),
    shown: visible.filter((item) => item.stem === stem).map((item) => `${positionNames[item.position]}干`),
  }));
  const blade = stems.indexOf(dayStem) % 2 === 0 ? branches[(branches.indexOf(salary[/** @type {keyof typeof salary} */ (dayStem)]) + 1) % 12] : null;
  if (salary[/** @type {keyof typeof salary} */ (dayStem)] === month.branch) {
    return { name: '建祿格', basis: `月支${month.branch}是日干${dayStem}的祿位。`, evidence, complete: Boolean(pillars[0] && pillars[3]) };
  }
  if (blade === month.branch) {
    return { name: '月刃格', basis: `月支${month.branch}是陽干${dayStem}的羊刃位（祿前一位）。`, evidence, complete: Boolean(pillars[0] && pillars[3]) };
  }
  const chosen = evidence.find((item) => item.shown.length && categoryOf(dayStem, item.stem) !== '比劫');
  if (chosen) {
    return { name: `${chosen.tenGod}格`, basis: `月支${month.branch}的${chosen.level}${chosen.stem}透出${chosen.shown.join('、')}，對日主是${chosen.tenGod}。`, evidence, complete: Boolean(pillars[0] && pillars[3]) };
  }
  const main = evidence[0];
  if (categoryOf(dayStem, main.stem) === '比劫') {
    return { name: '月令比劫', basis: `月支${month.branch}本氣${main.stem}和日主同屬${day.stemElement}，且沒有其他藏干透出；《子平真詮》把這類歸入建祿月劫，另看透干的財官。`, evidence, complete: Boolean(pillars[0] && pillars[3]) };
  }
  return { name: `${main.tenGod}格`, basis: `月支${month.branch}沒有藏干透出，取本氣${main.stem}，對日主是${main.tenGod}。`, evidence, complete: Boolean(pillars[0] && pillars[3]) };
}

/**
 * 《窮通寶鑑》調候表：日干 × 月支（寅到丑），每格依原文先後列出天干。
 * 無星號的 98 格取自 Mingyu 2.0.0 climate-rules.json 中沒有附加條件的規則，其餘 22 格由本站依原文各月首段補列。
 */
const climateTable = {
  甲: '丙癸 庚戊 庚 癸丁庚 癸丁庚 丁庚* 丁庚 丁 丁癸 庚丁丙 丁庚丙 庚丁',
  乙: '丙癸 丙癸 癸丙 癸丙 癸丙* 癸丙 丙癸 癸丙* 癸辛 丙戊 丙 丙',
  丙: '壬庚 壬 壬 壬庚* 壬* 壬庚* 壬 壬 甲壬 甲戊庚壬* 壬戊 壬',
  丁: '庚 庚甲 甲庚 甲庚 壬庚癸* 甲壬 甲庚 甲庚丙 甲庚 甲庚 甲庚 甲庚',
  戊: '丙甲 丙甲 甲丙癸* 甲丙癸 壬甲 癸丙甲 丙癸甲 丙癸 甲丙癸 甲丙 丙甲 丙甲',
  己: '丙 甲癸 丙癸甲 癸丙 癸丙 癸丙 癸丙辛 癸丙 癸丙甲 丙甲 丙甲 丙甲',
  庚: '丙甲丁 丁甲庚 甲丁 壬戊丙 壬癸 丁甲 丁甲 丁甲 甲壬 丁丙甲 丁甲丙 丙丁甲',
  辛: '己壬庚 壬 壬甲 壬甲* 壬己癸* 壬庚* 壬甲戊* 壬甲* 壬甲* 壬丙* 壬丙* 丙壬戊己*',
  壬: '庚丙戊 戊辛庚 甲庚 壬 癸庚 辛甲癸 戊丁 甲庚 甲丙 戊丙 戊丙 丙甲*',
  癸: '辛丙 庚辛 丙辛甲* 辛庚* 庚辛壬 庚辛 丁 辛丙 辛甲 庚辛 丙辛 丙*',
};
const monthOrder = '寅卯辰巳午未申酉戌亥子丑';

/** @param {string} dayStem @param {string} monthBranch */
export function climateLookup(dayStem, monthBranch) {
  const row = climateTable[/** @type {keyof typeof climateTable} */ (dayStem)];
  const index = monthOrder.indexOf(monthBranch);
  if (!row || index < 0) return null;
  const cell = row.split(' ')[index];
  return { stems: [...cell.replace('*', '')], supplemented: cell.endsWith('*') };
}

/** @param {(Pillar | null)[]} pillars */
export function climateNeeds(pillars) {
  const [, month, day] = pillars;
  if (!month || !day) return null;
  const found = climateLookup(day.stem, month.branch);
  if (!found) return null;
  const stemsShown = [0, 1, 3].flatMap((i) => pillars[i] ? [{ position: i, stem: /** @type {Pillar} */ (pillars[i]).stem }] : []);
  return {
    ...found, dayStem: day.stem, monthBranch: month.branch,
    items: found.stems.map((stem) => ({
      stem, element: elementOf(stem), tenGod: tenGod(day.stem, stem),
      shown: stemsShown.filter((item) => item.stem === stem).map((item) => `${positionNames[item.position]}干`),
      hidden: pillars.flatMap((pillar, i) => pillar && library.LunarUtil.ZHI_HIDE_GAN[pillar.branch].includes(stem) ? [`${positionNames[i]}支${pillar.branch}`] : []),
    })),
  };
}

/**
 * 喜用神候選：扶抑法依旺衰候選取五行，調候法依調候表取天干，兩者分開列出，不合併成單一答案。
 * @param {(Pillar | null)[]} pillars
 */
export function usefulCandidates(pillars) {
  const strength = dayMasterStrength(pillars);
  if (!strength) return null;
  const climate = climateNeeds(pillars);
  /** @type {Category[]} */
  const favoured = strength.verdict === '偏強' ? ['食傷', '財', '官殺'] : strength.verdict === '偏弱' ? ['印', '比劫'] : [];
  return {
    support: favoured.map((category) => ({ category, element: elementForCategory(category, strength.dayStem) })),
    supportReason: strength.verdict === '中和'
      ? `生扶占 ${strength.score} 分，落在 40–60 的中和範圍，扶抑法沒有明顯偏向。`
      : `生扶占 ${strength.score} 分，列${strength.verdict}候選，扶抑法取${favoured.join('、')}。`,
    climate: climate ? climate.items.map(({ stem, element }) => ({ stem, element })) : [],
  };
}

/** @param {(Pillar | null)[]} pillars */
export function analyzeChart(pillars) {
  return { strength: dayMasterStrength(pillars), pattern: monthPattern(pillars), climate: climateNeeds(pillars), useful: usefulCandidates(pillars) };
}
