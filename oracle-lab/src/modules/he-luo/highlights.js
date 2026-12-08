/** 河洛亮點：只讀引擎已排出的先天卦、後天卦與元堂。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs 的抽樣，判定一致。罕見度只描述結構出現的比例，不代表吉凶。 */

import { calculateHeLuo } from './engine.js';
import { describeHexagram, lineName } from './hexagrams.js';
import { relatedHexagrams } from './month-day.js';

/** @typedef {ReturnType<typeof calculateHeLuo>['data']['candidates'][number]} Chart */
/** @typedef {import('../../core/rarity.js').Detector<Chart>} Detector */

export const highlightVersion = '1.0.0';

/** @param {number} bits @param {'互卦' | '錯卦' | '綜卦'} name */
const relatedOf = (bits, name) => relatedHexagrams(bits).find((item) => item.name === name)?.bits ?? -1;

/** 六十四卦依卦序排列，每卦一個「先天卦為此卦」的偵測器。 */
const allHexagrams = Array.from({ length: 64 }, (_, bits) => describeHexagram(bits)).sort((a, b) => a.number - b.number);

/** @type {Detector[]} */
export const detectors = [
  ...allHexagrams.map((hexagram) => /** @type {Detector} */ ({
    id: `pre:${hexagram.number}`, name: `先天卦 ${hexagram.fullName}`, mode: 'flag',
    find: (chart) => chart.earlier.bits === hexagram.bits
      ? { title: `第 ${hexagram.number} 卦 · ${hexagram.reading}`, target: 'earlier' } : null,
  })),
  { id: 'pure-qian-kun', name: '先天卦為乾或坤', mode: 'flag',
    find: (chart) => chart.earlier.bits === 63 || chart.earlier.bits === 0
      ? { title: `${chart.earlier.fullName}，六爻同為${chart.earlier.bits ? '陽' : '陰'}，元堂另按冬夏至與排盤參數定位`, target: 'earlier' } : null },
  { id: 'pure-eight', name: '先天卦為八純卦', mode: 'flag',
    find: (chart) => chart.earlier.upper === chart.earlier.lower
      ? { title: `${chart.earlier.fullName}，上下同為${chart.earlier.upper.trigram}`, target: 'earlier' } : null },
  { id: 'origin-top', name: '元堂在上爻', mode: 'flag',
    find: (chart) => chart.earlier.origin === 5
      ? { title: `先天卦${chart.earlier.fullName}的元堂在${lineName(chart.earlier.bits, 5)}`, target: 'earlier' } : null },
  { id: 'origin-first', name: '元堂在初爻', mode: 'flag',
    find: (chart) => chart.earlier.origin === 0
      ? { title: `先天卦${chart.earlier.fullName}的元堂在${lineName(chart.earlier.bits, 0)}`, target: 'earlier' } : null },
  // 卷一通例「變一爻再互換上下卦」下，後天卦不可能是先天卦的錯卦或綜卦（窮舉 64 卦 × 6 爻驗證），故只偵測互卦。
  { id: 'later-mutual', name: '後天卦是先天卦的互卦', mode: 'flag',
    find: (chart) => chart.later.bits === relatedOf(chart.earlier.bits, '互卦')
      ? { title: `${chart.earlier.fullName}取二至五爻成${chart.later.fullName}`, target: 'pair' } : null },
  { id: 'later-pure', name: '後天卦為八純卦', mode: 'flag',
    find: (chart) => chart.later.upper === chart.later.lower
      ? { title: `${chart.later.fullName}，上下同為${chart.later.upper.trigram}`, target: 'later' } : null },
];

/** 抽樣：固定午夜換日、不套至尊卦另法，與頁面預設一致；只取唯一候選盤。
 * @param {import('../../core/contracts.js').Profile} profile @returns {Chart | null} */
export function sampleChart(profile) {
  const { data } = calculateHeLuo(profile.birth, 'same', false);
  return data.candidates.length === 1 ? data.candidates[0] : null;
}

/** 一生歲卦計數：只數排出的每一個節年，不做加權。 @param {Chart} chart */
export function lifeCounts(chart) {
  /** @type {Map<number, number>} */
  const tally = new Map();
  let years = 0;
  for (const period of chart.periods) {
    for (const entry of period.years) {
      years += 1;
      tally.set(entry.bits, (tally.get(entry.bits) ?? 0) + 1);
    }
  }
  const top = Math.max(...tally.values());
  const most = [...tally].filter(([, count]) => count === top).map(([bits]) => describeHexagram(bits))
    .sort((a, b) => a.number - b.number);
  return { years, distinct: tally.size, top, most };
}
