/** 宿曜亮點：本命宿頻率、出生日的特殊日與凌犯期、查表宿與天文宿是否一致。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs。只讀單一本命宿（午夜換日、閏月沿用同名月份）。 */
import { calendarTags, natalSkyMansions, specialNotes } from './astronomy.js';
import { dayMansion } from './engine.js';
import { mansions } from './knowledge.js';

/** @typedef {ReturnType<typeof dayMansion>} MansionDay */
/** 頁面與抽樣共用的本命資料。sky 是出生時刻可判定的恆星月亮宿，判定不了時為 null。
 * @typedef {{ natal: MansionDay; tags: ReturnType<typeof calendarTags>; sky: number | null }} SukuyodoChart */
/** @typedef {import('../../core/rarity.js').Detector<SukuyodoChart>} Detector */

export const highlightVersion = '1.0.0';

/** @param {MansionDay} natal @param {import('../../core/contracts.js').BirthInput} birth @param {import('./engine.js').LeapPolicy} [leap] @returns {SukuyodoChart} */
export function sukuyodoChart(natal, birth, leap = 'base') {
  const skies = birth.time.precision === 'exact' ? [...new Set(natalSkyMansions(birth).map(({ index }) => index))] : [];
  return { natal, tags: calendarTags(natal, leap, natal.index), sky: skies.length === 1 ? skies[0] : null };
}

/** @type {Detector[]} */
export const detectors = [
  ...mansions.map(({ name }, index) => /** @type {Detector} */ ({ id: `mansion:${name}`, name: `本命${name}宿`, mode: 'flag',
    find: (chart) => chart.natal.index === index ? { title: '農曆查表的本命宿', target: 'summary' } : null })),
  ...Object.keys(specialNotes).map((label) => /** @type {Detector} */ ({ id: `birth-special:${label}`, name: `生於${label}`, mode: 'flag',
    find: (chart) => chart.tags.special.includes(/** @type {keyof typeof specialNotes} */ (label)) ? { title: '出生那天的特殊日標記', target: 'birthday' } : null })),
  { id: 'birth-ryohan', name: '生於凌犯期', mode: 'flag',
    find: (chart) => chart.tags.ryohan?.active ? { title: `凌犯區間 ${chart.tags.ryohan.from} 至 ${chart.tags.ryohan.to}`, target: 'birthday' } : null },
  { id: 'sky-same', name: '查表宿與天文宿相同', mode: 'flag',
    find: (chart) => chart.sky !== null && chart.sky === chart.natal.index ? { title: `兩種口徑都是${chart.natal.name}宿`, target: 'birthday' } : null },
  { id: 'sky-differs', name: '查表宿與天文宿不同', mode: 'flag',
    find: (chart) => chart.sky !== null && chart.sky !== chart.natal.index
      ? { title: `查表${chart.natal.name}宿 · 恆星月亮${mansions[chart.sky].name}宿`, target: 'birthday' } : null },
];

/** @param {import('../../core/contracts.js').Profile} profile */
export function sampleChart(profile) {
  return sukuyodoChart(dayMansion(profile.birth.date), profile.birth);
}
