/** 奇門終身局亮點：只讀本命盤已算好的格局與盤面結構。
 * 偵測器同時用於頁面與 scripts/unit-rarity.mjs 的抽樣，罕見度只描述「隨機生日出現這個結構的比例」，不是吉凶。 */
import { palaceAnalysis } from './analysis.js';
import { calculateQimen } from './engine.js';
import { palaceName } from './plate.js';

/** @typedef {import('./engine.js').Candidate} Candidate */
/** @typedef {import('../../core/rarity.js').Detector<Candidate>} Detector */

export const highlightVersion = '1.0.0';

/** 某宮由 palaceAnalysis 判出的格局名稱。 @param {Candidate} chart @param {number} palace */
export function palacePatterns(chart, palace) {
  return palaceAnalysis(chart.plate.cells[palace - 1], chart.plate, chart.pillars[3]).patterns;
}

/** 年命宮出現某個既有格局。 @param {string} id @param {string} name @param {string} pattern @returns {Detector} */
function yearLife(id, name, pattern) {
  return { id, name, mode: 'flag', find(chart) {
    const palace = chart.yearLife.sky;
    const hit = palacePatterns(chart, palace).find((item) => item.name === pattern);
    return hit ? { title: `${palaceName(palace)} · ${hit.evidence}`, target: String(palace) } : null;
  } };
}

/** @type {Detector[]} */
export const detectors = [
  yearLife('year-sanqi', '年命宮見三奇配吉門', '三奇配吉門'),
  yearLife('year-strike', '年命宮六儀擊刑', '六儀擊刑'),
  yearLife('year-tomb', '年命宮天盤干入墓', '天盤干入墓'),
  { id: 'plate-star-fuyin', name: '全盤星伏吟', mode: 'flag', find: ({ plate }) => plate.starAlignment === '伏吟'
    ? { title: `值符${plate.leadingStar.name}回本位${palaceName(plate.leadingStar.palace)}`, target: String(plate.leadingStar.palace) } : null },
  { id: 'plate-star-fanyin', name: '全盤星反吟', mode: 'flag', find: ({ plate }) => plate.starAlignment === '反吟'
    ? { title: `值符${plate.leadingStar.name}落本位對宮${palaceName(plate.leadingStar.palace)}`, target: String(plate.leadingStar.palace) } : null },
  { id: 'plate-door-fuyin', name: '全盤門伏吟', mode: 'flag', find: ({ plate }) => plate.doorAlignment === '伏吟'
    ? { title: `值使${plate.leadingDoor.name}回本位${palaceName(plate.leadingDoor.palace)}`, target: String(plate.leadingDoor.palace) } : null },
  { id: 'plate-door-fanyin', name: '全盤門反吟', mode: 'flag', find: ({ plate }) => plate.doorAlignment === '反吟'
    ? { title: `值使${plate.leadingDoor.name}落本位對宮${palaceName(plate.leadingDoor.palace)}`, target: String(plate.leadingDoor.palace) } : null },
  { id: 'leading-same', name: '值符與值使同宮', mode: 'flag', find: ({ plate }) => plate.leadingStar.palace === plate.leadingDoor.palace
    ? { title: `${plate.leadingStar.name}、${plate.leadingDoor.name}同在${palaceName(plate.leadingStar.palace)}`, target: String(plate.leadingStar.palace) } : null },
  { id: 'year-day-same', name: '年命與日干同宮', mode: 'flag', find: (chart) => chart.yearLife.sky === chart.dayLife.sky
    ? { title: `年干${chart.yearLife.stem}、日干${chart.dayLife.stem}同落${palaceName(chart.yearLife.sky)}天盤`, target: String(chart.yearLife.sky) } : null },
];

/** 抽樣用：與頁面相同的引擎與預設口徑，取第一張候選盤。不帶傳統參數，免去八字大運的計算，盤面不受影響。
 * @param {import('../../core/contracts.js').Profile} profile */
export function sampleChart(profile) {
  const result = calculateQimen({ ...profile.birth, traditionalParameter: null });
  return result.data.candidates[0] ?? null;
}
