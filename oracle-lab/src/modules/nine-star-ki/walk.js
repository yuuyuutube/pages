import { directions } from '../../core/directions.js';
import { starBoard, yearStar } from './engine.js';
import { travelDirections, yearBranch } from './travel.js';

/** @typedef {ReturnType<typeof import('./engine.js').calculateQuery>} Query */
/** @typedef {ReturnType<typeof import('./engine.js').monthSchedule>[number]} Period */

/** 本命星九年走宮：逐年把年星入中宮，看本命星落在哪一宮。落中宮的年份傳統稱「八方塞」。
 * @param {number} natal @param {number} startYear @param {number} [count] */
export function natalWalk(natal, startYear, count = 9) {
  return Array.from({ length: count }, (_, i) => {
    const year = startYear + i;
    const annual = yearStar(year);
    const palace = starBoard(annual).find(({ star }) => star === natal);
    if (!palace) throw new Error('九宮盤缺少本命星。');
    return { year, annual, palace, center: palace.id === 'C' };
  });
}

/** 某一層盤的方位標記，依宮位 id 索引。「破」依層換成歲破、月破或日破。
 * @param {number} center @param {string} branch @param {'歲破' | '月破' | '日破'} broken @param {number} natal @param {number} monthly */
export function boardMarkers(center, branch, broken, natal, monthly) {
  /** @type {Map<string, { markers: string[]; supportive: boolean }>} */
  const marks = new Map();
  for (const { palace, markers, supportive } of travelDirections(center, branch, natal, monthly)) {
    marks.set(palace.id, { markers: markers.map((marker) => marker === '破' ? broken : marker), supportive });
  }
  return marks;
}

/** 三盤並看：查詢的年、月、日三盤中，各方位有幾盤列為「相生或同氣」（入星與本命、月命相生或同五行，且無凶方標記）。
 * @param {Query} query @param {number} natal @param {number} monthly */
export function threeBoardCounts(query, natal, monthly) {
  const layers = [
    travelDirections(query.period.annual, yearBranch(query.period.year), natal, monthly),
    travelDirections(query.period.monthly, query.period.branch, natal, monthly),
    travelDirections(query.day.star, query.day.branch, natal, monthly),
  ];
  return directions.map((palace) => {
    const flags = layers.map((layer) => layer.find((entry) => entry.palace.id === palace.id)?.supportive ?? false);
    return { palace, flags, count: flags.filter(Boolean).length };
  });
}
