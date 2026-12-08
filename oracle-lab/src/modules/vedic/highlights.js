/** 印度占星亮點：本命格局命中、Vargottama、入旺與落陷數。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs，只讀確切生時、單一候選的命盤。 */
import { calculateVedic } from './engine.js';
import { chartReading } from './interpretation.js';
import { grahas } from './knowledge.js';
import { yogaNotes, yogaPatterns } from './techniques.js';

/** @typedef {import('./engine.js').VedicChart} VedicChart */
/** @typedef {import('../../core/rarity.js').Detector<VedicChart>} Detector */

export const highlightVersion = '1.0.0';

/** 格局編號與名稱：yogaPatterns 的 id，五大偉人格以星曜 id 表示。 */
export const yogaNames = /** @type {Record<string, string>} */ ({
  ...Object.fromEntries(Object.entries(yogaNotes).map(([id, [title]]) => [id, title])),
  Mars: 'Ruchaka · 火星偉人格', Mercury: 'Bhadra · 水星偉人格', Jupiter: 'Haṃsa · 木星偉人格',
  Venus: 'Mālavya · 金星偉人格', Saturn: 'Śaśa · 土星偉人格',
});

/** @param {VedicChart} chart */
const yogaIds = (chart) => [...new Set(yogaPatterns(chart).map(({ id }) => id))];

/** @param {string} label @param {'入旺' | '落陷' | '自守'} dignity @returns {Detector} */
const dignityCount = (label, dignity) => ({ id: `dignity:${dignity}`, name: label, mode: 'at-least', find(chart) {
  const list = chartReading(chart).positions.filter(({ dignities }) => dignities.includes(dignity));
  return list.length ? { title: list.map(({ id }) => grahas[id].name).join('、'), value: list.length, target: 'grahas' } : null;
} });

/** @type {Detector[]} */
export const detectors = [
  ...Object.entries(yogaNames).map(([id, name]) => /** @type {Detector} */ ({ id: `yoga:${id}`, name, mode: 'flag',
    find: (chart) => yogaIds(chart).includes(id) ? { title: '命中本頁所列的盤面條件', target: 'yoga' } : null })),
  { id: 'yoga-count', name: '命中格局數', mode: 'at-least', find(chart) {
    const count = yogaIds(chart).length;
    return count ? { title: `${count} 種格局條件成立`, value: count, target: 'yoga' } : null;
  } },
  { id: 'vargottama', name: 'Vargottama 星曜數', mode: 'at-least', find(chart) {
    const list = chart.positions.filter(({ sign, navamsa }) => sign === navamsa);
    return list.length ? { title: `D1／D9 同座：${list.map(({ id }) => grahas[id].name).join('、')}`, value: list.length, target: 'pair' } : null;
  } },
  dignityCount('入旺星曜數', '入旺'),
  dignityCount('落陷星曜數', '落陷'),
  dignityCount('自守星曜數', '自守'),
  { id: 'rising-vargottama', name: '上升 Vargottama', mode: 'flag', find: (chart) => chart.ascendant && chart.ascendant.sign === chart.ascendant.navamsa
    ? { title: '上升在 D1 與 D9 落同一星座', target: 'pair' } : null },
];

/** D1 與 D9 落座的指紋：偵測器只看這兩張盤。 @param {VedicChart} chart */
const d1d9 = (chart) => [chart.ascendant, ...chart.positions].map((body) => body ? `${body.sign}/${body.navamsa}` : '-').join(':');

/** 確切生時且 D1／D9 不受分鐘兩端影響時，回傳可計亮點的命盤。
 * @param {import('./engine.js').VedicResult} result */
export function certainChart(result) {
  if (result.kind !== 'chart' || result.repeatedTime || !result.charts[0].ascendant) return null;
  const key = d1d9(result.charts[0]);
  return result.charts.every((chart) => d1d9(chart) === key) ? result.charts[0] : null;
}

/** @param {import('../../core/contracts.js').Profile} profile */
export function sampleChart(profile) {
  return certainChart(calculateVedic(profile.birth));
}
