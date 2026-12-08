/** 七政四餘亮點：本命格局命中、入垣與升殿數、命度落在最窄的宿。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs，只讀確切生時、單一候選且有命宮的命盤。 */
import { calculateSevenLuminaries } from './engine.js';
import { bodies, dignityFor } from './knowledge.js';
import { natalPatterns } from './relations.js';

/** @typedef {import('./engine.js').SevenChart} SevenChart */
/** @typedef {import('../../core/rarity.js').Detector<SevenChart>} Detector */

export const highlightVersion = '1.0.0';

export const patternNames = ['日月夾命', '日月拱命', '金水輔陽', '四星聚會', '五星聚會', '天祿、天貴夾命', '天祿、天貴三合拱命',
  '天祿、天福夾命', '天祿、天福三合拱命', '命主得位'];

/** 當日宿寬最窄的宿。 @param {SevenChart} chart */
export const narrowest = (chart) => chart.boundaries.reduce((least, item) => item.width < least.width ? item : least);

/** @param {string} id @param {string} name @param {'inPalace' | 'inMansion'} key @param {string} target @returns {Detector} */
const dignityCount = (id, name, key, target) => ({ id, name, mode: 'at-least', find(chart) {
  const list = chart.positions.filter((body) => dignityFor(body)[key]);
  return list.length ? { title: list.map(({ id: body }) => bodies[body].name).join('、'), value: list.length, target } : null;
} });

/** @type {Detector[]} */
export const detectors = [
  ...patternNames.map((name) => /** @type {Detector} */ ({ id: `pattern:${name}`, name, mode: 'flag',
    find: (chart) => natalPatterns(chart).some((item) => item.name === name) ? { title: '符合本站收錄的盤面條件', target: 'tradition' } : null })),
  dignityCount('in-palace', '入垣星曜數', 'inPalace', 'positions'),
  dignityCount('in-mansion', '升殿星曜數', 'inMansion', 'positions'),
  { id: 'narrow-mansion', name: '命度落在最窄的宿', mode: 'flag', find(chart) {
    const least = narrowest(chart);
    return chart.ascendant?.mansion === least.mansion ? { title: `${least.mansion}宿當日寬 ${least.width.toFixed(2)}°`, target: 'widths' } : null;
  } },
];

/** @param {import('./engine.js').NatalResult} result */
export function certainChart(result) {
  return result.kind === 'chart' && result.charts.length === 1 && result.charts[0].ascendant ? result.charts[0] : null;
}

/** @param {import('../../core/contracts.js').Profile} profile */
export function sampleChart(profile) {
  return certainChart(calculateSevenLuminaries(profile.birth));
}
