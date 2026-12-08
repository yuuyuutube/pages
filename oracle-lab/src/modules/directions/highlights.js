/** 八宅亮點：命卦、東西四命與五寄。偵測器同時用於頁面與 scripts/unit-rarity.mjs 抽樣。
 * 命卦比例另可由九年一輪直接推算（analyticShares），抽樣結果可拿來對照。 */
import { directions } from '../../core/directions.js';
import { calculateDirections } from './engine.js';

/** @typedef {import('./engine.js').DirectionsResult['data']['charts'][number]} DirectionChart */
/** @typedef {import('../../core/rarity.js').Detector<DirectionChart>} Detector */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {'male' | 'female'} Parameter */

export const highlightVersion = '1.0.0';

/** @type {Detector[]} */
export const detectors = [
  ...directions.map(({ trigram, id }) => /** @type {Detector} */ ({
    id: `gua:${trigram}`, name: `${trigram}卦命`, mode: 'flag',
    find: (chart) => chart.home.trigram === trigram ? { title: `命卦為${trigram}，伏位在${chart.home.label}方`, target: id } : null,
  })),
  { id: 'five-lodged', name: '洛書五寄宮', mode: 'flag',
    find: (chart) => chart.raw === 5 ? { title: `原數五在中宮，${chart.parameter === 'male' ? '男命五寄坤' : '女命五寄艮'}`, target: chart.home.id } : null },
  { id: 'group:east', name: '東四命', mode: 'flag',
    find: (chart) => chart.home.group === '東四命' ? { title: '坎、離、震、巽四卦之一', target: chart.home.id } : null },
  { id: 'group:west', name: '西四命', mode: 'flag',
    find: (chart) => chart.home.group === '西四命' ? { title: '乾、坤、艮、兌四卦之一', target: chart.home.id } : null },
];

/** 抽樣只取立春年與排盤參數都確定的命盤。 @param {Profile} profile */
export function sampleChart(profile) {
  const { charts } = calculateDirections(profile.birth).data;
  return charts.length === 1 ? charts[0] : null;
}

/**
 * 命卦的理論比例：洛書數每九年一輪，1–9 各占 1/9；五寄坤（男）或艮（女），所以該卦占 2/9。
 * 這是由排法直接推得的比例，不是抽樣。
 * @param {Parameter} parameter
 */
export function analyticShares(parameter) {
  const lodged = parameter === 'male' ? 2 : 8;
  return directions.map(({ trigram, number, id }) => ({ trigram, id, ninths: number === lodged ? 2 : 1, share: (number === lodged ? 2 : 1) / 9 }));
}
