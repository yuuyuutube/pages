/** 人類圖亮點：類型、權威、人生角色、定義數與開放中心數的抽樣比例。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs，只讀出生分鐘兩端相同的確定圖。 */
import { authorities, definitions, types } from './data.js';
import { calculateHumanDesign } from './engine.js';

/** @typedef {import('./engine.js').Chart} Chart */
/** @typedef {import('../../core/rarity.js').Detector<Chart>} Detector */

export const highlightVersion = '1.0.0';

/** 人生角色的 36 種排列，實際只會出現其中一部分。 */
export const profileKeys = Array.from({ length: 36 }, (_, i) => `${Math.floor(i / 6) + 1}/${i % 6 + 1}`);

/** @type {Detector[]} */
export const detectors = [
  ...Object.entries(types).map(([id, { name }]) => /** @type {Detector} */ ({ id: `type:${id}`, name: `類型 · ${name}`, mode: 'flag',
    find: (chart) => chart.type === id ? { title: name, target: 'type' } : null })),
  ...Object.entries(authorities).map(([id, { name }]) => /** @type {Detector} */ ({ id: `authority:${id}`, name: `權威 · ${name}`, mode: 'flag',
    find: (chart) => chart.authority === id ? { title: name, target: 'authority' } : null })),
  ...profileKeys.map((key) => /** @type {Detector} */ ({ id: `profile:${key}`, name: `人生角色 ${key}`, mode: 'flag',
    find: (chart) => chart.profile.join('/') === key ? { title: `人格 ${chart.profile[0]} 爻 · 設計 ${chart.profile[1]} 爻`, target: 'profile' } : null })),
  ...definitions.map((label, count) => /** @type {Detector} */ ({ id: `definition:${count}`, name: `定義 · ${label}`, mode: 'flag',
    find: (chart) => chart.groups.length === count ? { title: `${count} 組彼此相連的有定義中心`, target: 'centers' } : null })),
  { id: 'open-centers', name: '開放中心數', mode: 'at-least', find(chart) {
    const open = 9 - chart.definedCenters.length;
    return open ? { title: `九個中心有 ${open} 個未定義`, value: open, target: 'centers' } : null;
  } },
];

/** @param {import('../../core/contracts.js').Profile} profile */
export function sampleChart(profile) {
  const result = calculateHumanDesign(profile.birth);
  return result.completeness === 'complete' ? result.candidates[0].chart : null;
}
