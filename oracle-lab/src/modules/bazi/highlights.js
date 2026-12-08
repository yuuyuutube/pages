/** 八字亮點：從已確定的柱位挑出可比較罕見度的傳統結構。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs 的隨機抽樣，兩邊判定一致。
 * 罕見度只描述「隨機生日出現這個結構的比例」，不是吉凶、強弱或格局高低。 */

import { calculateBazi } from './engine.js';

/** @typedef {import('./engine.js').BaziResult['data']} BaziChart */
/** @typedef {import('../../core/rarity.js').Detector<BaziChart>} Detector */

export const highlightVersion = '1.0.0';

const positionNames = ['年柱', '月柱', '日柱', '時柱'];
/** 魁罡日：《三命通會》論魁罡，庚辰、庚戌、壬辰、戊戌四日。 */
export const kuigangDays = ['庚辰', '庚戌', '壬辰', '戊戌'];
/** 日刃：《三命通會》論日刃，丙午、戊午、壬子三日（日支即日干羊刃）。 */
export const bladeDays = ['丙午', '戊午', '壬子'];
/** 子平月令格局名稱，與 analysis.js monthPattern 的輸出一致。 */
const patternNames = ['建祿格', '月刃格', '月令比劫', '正官格', '七殺格', '正財格', '偏財格', '正印格', '偏印格', '食神格', '傷官格'];

/** 所有柱位都確定時，結構才算確定。 @param {BaziChart} chart */
const complete = (chart) => chart.pillars.every(Boolean);

/** @param {string} kind @param {string} name @param {string} id @returns {Detector} */
function relationFlag(id, kind, name) {
  return { id, name, mode: 'flag', find(chart) {
    const hits = chart.relations.filter((item) => item.kind === kind);
    if (!hits.length) return null;
    return { title: hits.map(({ chars, positions }) => `${positions.map((i) => positionNames[i]).join('、')} ${chars}`).join('；'), target: `pillar:${hits[0].positions[0]}` };
  } };
}

/** @type {Detector[]} */
export const detectors = [
  ...patternNames.map((name) => /** @type {Detector} */ ({ id: `pattern:${name}`, name: `格局：${name}`, mode: 'flag', find(chart) {
    const pattern = chart.analysis.pattern;
    return pattern && pattern.complete && pattern.name === name ? { title: pattern.basis, target: 'analysis' } : null;
  } })),
  relationFlag('relation:triad', '三合', '地支三合'),
  relationFlag('relation:punish3', '三刑', '地支三刑'),
  relationFlag('relation:stem-combo', '天干五合', '天干五合'),
  {
    // 五行明面字數為零的行數，只在四柱齊全時計。
    id: 'missing-elements', name: '五行明面有缺', mode: 'at-least', find(chart) {
      if (!complete(chart)) return null;
      const missing = chart.counts.filter(({ count }) => count === 0).map(({ element }) => element);
      return missing.length ? { title: `明面八字不見${missing.join('、')}`, value: missing.length, target: 'elements' } : null;
    },
  },
  {
    // 進階神煞命中的項目數；數值越多，抽樣中「至少這麼多」的比例越低。
    id: 'shensha-count', name: '進階神煞項數', mode: 'at-least', find(chart) {
      if (!complete(chart) || !chart.advancedStars.length) return null;
      return { title: `對到 ${chart.advancedStars.length} 項：${chart.advancedStars.map(({ name }) => name).join('、')}`, value: chart.advancedStars.length, target: 'stars' };
    },
  },
  {
    id: 'day:kuigang', name: '魁罡日柱', mode: 'flag', find(chart) {
      const day = chart.pillars[2];
      return day && kuigangDays.includes(day.ganzhi) ? { title: `日柱${day.ganzhi}屬魁罡四日之一`, target: 'pillar:2' } : null;
    },
  },
  {
    id: 'day:blade', name: '日刃日柱', mode: 'flag', find(chart) {
      const day = chart.pillars[2];
      return day && bladeDays.includes(day.ganzhi) ? { title: `日柱${day.ganzhi}，日支是日干的羊刃位`, target: 'pillar:2' } : null;
    },
  },
];

/** 抽樣用：午夜換日、生辰卡時間排盤。四柱未全部確定的樣本不計入。
 * @param {import('../../core/contracts.js').Profile} profile */
export function sampleChart(profile) {
  const { data } = calculateBazi(profile.birth, 'same');
  return complete(data) ? data : null;
}
