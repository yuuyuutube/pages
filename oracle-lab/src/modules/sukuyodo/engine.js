import { convertDate, firstYear, lastYear } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';
import { mansions, references, weekdays } from './knowledge.js';

/** @typedef {import('../../core/contracts.js').BirthDate} BirthDate */
/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {'midnight' | 'lateZi'} Boundary */
/** @typedef {'base' | 'split'} LeapPolicy */
/** @typedef {ReturnType<typeof calculateSukuyodo>} SukuyodoResult */

export const beginning = `${firstYear}-01-01`;
export const end = `${lastYear}-12-31`;
export const boundaries = { midnight: '午夜', lateZi: '23:00' };
export const monthBeginnings = ['室', '奎', '胃', '畢', '參', '鬼', '張', '角', '氐', '心', '斗', '虛']
  .map((name) => mansions.findIndex((mansion) => mansion.name === name));
const steps = /** @type {const} */ (['榮', '衰', '安', '危', '成', '壞', '友', '親']);
const groups = /** @type {const} */ (['命', '業', '胎']);
const compatibilityByRole = /** @type {const} */ ({
  命: '命', 業: '業胎', 胎: '業胎', 榮: '榮親', 親: '榮親', 友: '友衰', 衰: '友衰',
  安: '安壞', 壞: '安壞', 危: '危成', 成: '危成',
});
const dayMs = 86_400_000;
export const ruleset = {
  id: 'lunar-month-27', version: '1.1.0', calendar: '共用農曆曆表',
  mansion: '對照農曆月初一的宿，依二十七宿順序前進日數減一格',
  leapMonth: '閏月沿用同名月份的朔日宿，從閏月初一重新查表',
  dayBoundary: '本命預設午夜換日。23:00 選項只用於生辰卡，查詢日期以所選民用日查表。',
  cycle: '自本命宿順數三組九宿，組首為命、業、胎；各月朔日重新查表。',
  sources: references.map(({ url }) => url),
};

/** @param {string} date @param {number} days */
export function shiftDate(date, days) {
  return new Date(Date.parse(date + 'T00:00:00Z') + days * dayMs).toISOString().slice(0, 10);
}

/** @param {BirthDate} date @param {LeapPolicy} [leap] */
export function dayMansion(date, leap = 'base') {
  const { solar, lunar } = convertDate(date);
  const effectiveMonth = lunar.leap && lunar.day >= 16 && leap === 'split' ? lunar.month % 12 + 1 : lunar.month;
  const start = monthBeginnings[effectiveMonth - 1];
  const index = (start + lunar.day - 1) % mansions.length;
  return { solar, lunar, start: mansions[start].name, effectiveMonth, index, name: mansions[index].name };
}

/** @param {number} natal @param {number} target */
export function roleFrom(natal, target) {
  const offset = (target - natal + mansions.length) % mansions.length;
  const group = Math.floor(offset / 9);
  const step = offset % 9;
  return { offset, round: group + 1, role: step === 0 ? groups[group] : steps[step - 1] };
}

/** @param {number} natal @param {number} target */
export function compatibilityFor(natal, target) {
  const { offset, role: fromNatal } = roleFrom(natal, target);
  const { offset: reverse, role: fromOther } = roleFrom(target, natal);
  const kind = compatibilityByRole[fromNatal];
  const stepsApart = Math.min(offset, reverse);
  const distance = kind === '命' || kind === '業胎' ? null : stepsApart <= 4 ? '近距離' : stepsApart <= 8 ? '中距離' : '遠距離';
  return { kind, distance, fromNatal, fromOther };
}

/** @param {string} solar Civil birthday before applying the late-Zi mansion rule. */
export const birthWeekday = (solar) => weekdays[new Date(solar + 'T00:00:00Z').getUTCDay()];

/** @param {BirthInput} birth @param {string} query @param {Boundary} [boundary] @param {LeapPolicy} [leap] */
export function calculateSukuyodo(birth, query, boundary = 'midnight', leap = 'base') {
  if (!isGregorianDate(query) || query < beginning || query > end) {
    throw new Error(`請選擇 ${firstYear} 至 ${lastYear} 年的查詢日期。`);
  }
  const original = dayMansion(birth.date, leap);
  const next = shiftDate(original.solar, 1);
  const birthTime = birth.time;
  const uncertain = boundary === 'lateZi' && birthTime.precision !== 'exact';
  const shifted = boundary === 'lateZi' && birthTime.precision === 'exact' && birthTime.value >= '23:00';
  if (shifted && next > end) throw new Error('23:00 換日後的本命日期超出曆表範圍。');
  const tomorrow = (shifted || uncertain) && next <= end ? dayMansion({ calendar: 'gregorian', date: next }, leap) : null;
  const candidates = shifted && tomorrow ? [tomorrow]
    : uncertain && tomorrow && tomorrow.index !== original.index ? [original, tomorrow] : [original];
  const warning = !uncertain ? ''
    : !tomorrow ? '出生時間未確定，23:00 後的日期超出曆表範圍。'
      : candidates.length > 1 ? '出生時間未確定，已列出 23:00 換日前後的兩個可能本命宿。'
        : '出生時間未確定，23:00 換日前後得到相同本命宿。';
  const days = [];
  for (let offset = 0; offset < mansions.length; offset++) {
    const date = shiftDate(query, offset);
    if (date > end) break;
    days.push(dayMansion({ calendar: 'gregorian', date }, leap));
  }
  return { schemaVersion: 1, engine: { id: 'oracle-lab.sukuyodo', version: '1.1.0' },
    ruleset: leap === 'base' ? ruleset : { ...ruleset, leapMonth: '閏月初一至十五沿用同名月份，十六日起套用下一常月的朔日宿，保留閏月原日序。' },
    boundary, leap, original, candidates, warning, days };
}
