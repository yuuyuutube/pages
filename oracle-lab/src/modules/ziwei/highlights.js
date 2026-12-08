/** 紫微亮點：從本命盤已安的星曜、生年四化、格局與宮干飛化挑出可比較罕見度的結構。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs 的隨機抽樣，兩邊判定一致。
 * 罕見度只描述「隨機生日出現這個結構的比例」，不是吉凶或強弱。 */

import { calculateZiwei, threeSidesAndOpposite } from './engine.js';
import { patternRules } from './patterns.js';
import { palaceLabel } from './knowledge.js';

/** @typedef {import('./engine.js').ZiweiResult['data']} ZiweiChart */
/** @typedef {import('../../core/rarity.js').Detector<ZiweiChart>} Detector */

export const highlightVersion = '1.0.0';

/** @param {ZiweiChart} chart @param {string} branch */
const nameAt = (chart, branch) => palaceLabel(chart.palaces.find((palace) => palace.branch === branch)?.name ?? branch);
/** @param {ZiweiChart} chart @param {string} branch */
const majorsAt = (chart, branch) => chart.palaces.find((palace) => palace.branch === branch)?.stars.filter(({ category }) => category === '主星') ?? [];

/** 每一條格局規則各一個偵測器，直接讀引擎已判定的格局。 @type {Detector[]} */
const patternDetectors = patternRules.map(({ id, name, rule }) => ({
  id: `pattern:${id}`, name, mode: 'flag',
  find(chart) {
    const hit = chart.patterns.find((item) => item.id === id);
    return hit ? { title: `${hit.stars.join('・')}`, detail: rule, target: hit.palaces[0] } : null;
  },
}));

/** 生年四化落入命宮，各化分開計。 @type {Detector[]} */
const natalInSoul = ['化祿', '化權', '化科', '化忌'].map((type) => ({
  id: `natal:${type}-soul`, name: `生年${type}入命宮`, mode: /** @type {const} */ ('flag'),
  find(/** @type {ZiweiChart} */ chart) {
    const mark = chart.natalTransformations.find((item) => item.type === type && item.branch === chart.soulBranch);
    return mark ? { title: `${mark.star}${type}`, target: chart.soulBranch } : null;
  },
}));

/** @type {Detector[]} */
export const detectors = [
  ...patternDetectors,
  ...natalInSoul,
  {
    id: 'soul-empty', name: '命無正曜', mode: 'flag',
    find(chart) {
      if (majorsAt(chart, chart.soulBranch).length) return null;
      const { opposite } = threeSidesAndOpposite(chart.soulBranch);
      const borrowed = majorsAt(chart, opposite).map(({ name }) => name);
      return { title: borrowed.length ? `借對宮${opposite}的${borrowed.join('、')}` : '命宮沒有十四主星', target: chart.soulBranch };
    },
  },
  {
    id: 'soul-body-same', name: '命身同宮', mode: 'flag',
    find: (chart) => chart.soulBranch === chart.bodyBranch ? { title: `命宮與身宮同在${chart.soulBranch}`, target: chart.soulBranch } : null,
  },
  {
    id: 'double-lu', name: '祿存與生年化祿同宮', mode: 'flag',
    find(chart) {
      const lu = chart.natalTransformations.find((item) => item.type === '化祿');
      const palace = lu && chart.palaces.find((item) => item.branch === lu.branch);
      return palace && palace.stars.some(({ name }) => name === '祿存')
        ? { title: `${lu.star}化祿與祿存同在${nameAt(chart, palace.branch)}`, target: palace.branch } : null;
    },
  },
  {
    // 自化計數：離心（本宮宮干化本宮星）與向心（對宮宮干化入本宮星）合計。
    id: 'self-count', name: '自化數', mode: 'at-least',
    find(chart) {
      const value = chart.flights.reduce((sum, flight) => sum + flight.outward.length + flight.inward.length, 0);
      const most = [...chart.flights].sort((a, b) => (b.outward.length + b.inward.length) - (a.outward.length + a.inward.length))[0];
      return value >= 2 ? { title: `全盤自化 ${value} 處`, value, target: most?.branch } : null;
    },
  },
  {
    id: 'empty-palaces', name: '空宮數', mode: 'at-least',
    find(chart) {
      const empty = chart.palaces.filter((palace) => !palace.stars.some(({ category }) => category === '主星'));
      return empty.length ? { title: `${empty.length} 個宮位沒有主星`, value: empty.length, target: empty[0].branch } : null;
    },
  },
];

/** 抽樣用：預設四化表、依生辰卡時間排本命盤。沒有時辰或參數時不計入。
 * @param {import('../../core/contracts.js').Profile} profile */
export function sampleChart(profile) {
  if (!profile.birth.traditionalParameter || profile.birth.time.precision === 'unknown') return null;
  return calculateZiwei(profile.birth).result.data;
}
