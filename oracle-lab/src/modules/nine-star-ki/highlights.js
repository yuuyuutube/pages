/** 九星氣學亮點：本命、月命、日命三星的重合與交節當日，罕見度來自 scripts/unit-rarity.mjs 的抽樣。 */
import { resolveCivilDate } from '../../core/chinese-calendar.js';
import { calculateNineStarKi, cycleAt } from './engine.js';
import { star } from './knowledge.js';

/** @typedef {ReturnType<typeof calculateNineStarKi>} Result */
/** @typedef {import('../../core/rarity.js').Detector<Result>} Detector */

export const highlightVersion = '1.0.0';

/** 只取唯一確定的出生節月；落在交節候選時不算。 @param {Result} result */
const single = (result) => result.data.candidates.length === 1 ? result.data.candidates[0] : null;

/** 出生地民用日內是否跨過節氣交界（與出生時分無關）。 @param {Result} result */
export function bornOnTermDay(result) {
  const points = resolveCivilDate(result.normalized.solarDate, result.original.place.timeZone).endpoints();
  const start = points[0];
  const end = points.at(-1);
  if (start === undefined || end === undefined) return null;
  const before = cycleAt(start);
  const after = cycleAt(end);
  return before.start === after.start ? null : after;
}

/** @type {Detector[]} */
export const detectors = [
  { id: 'same-month', name: '本命星與月命星同星', mode: 'flag', find: (result) => {
    const period = single(result);
    return period && period.annual === period.monthly
      ? { title: `兩者都是${star(period.annual).name}，傾斜宮因此落在中宮` } : null;
  } },
  { id: 'same-day', name: '本命星與日命星同星', mode: 'flag', find: (result) => {
    const period = single(result);
    return period && period.annual === result.data.day.star ? { title: `兩者都是${star(period.annual).name}` } : null;
  } },
  { id: 'triple', name: '本命、月命、日命三星相同', mode: 'flag', find: (result) => {
    const period = single(result);
    return period && period.annual === period.monthly && period.monthly === result.data.day.star
      ? { title: `三者都是${star(period.annual).name}` } : null;
  } },
  { id: 'term-day', name: '生於交節當日', mode: 'flag', find: (result) => {
    const period = bornOnTermDay(result);
    return period ? { title: `出生當地日期內交${period.term}，日內前後分屬兩個節月` } : null;
  } },
  { id: 'leap', name: '日命星落在九星閏的調整期', mode: 'flag', find: (result) =>
    result.data.day.leap ? { title: '出生日位於置閏前後的調整期，日星依曆例接續' } : null },
];

/** @param {import('../../core/contracts.js').Profile} profile */
export const sampleChart = (profile) => calculateNineStarKi(profile.birth);
