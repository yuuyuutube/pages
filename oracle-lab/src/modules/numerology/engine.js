import { convertDate } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';
import { references } from './knowledge.js';

/** @typedef {import('../../core/contracts.js').BirthDate} BirthDate */
/** @typedef {ReturnType<typeof reduceNumber>} Reduction */
/** @typedef {ReturnType<typeof calculateNumerology>} NumerologyResult */

export const ruleset = {
  id: 'gregorian-component-life-path', version: '1.1.0',
  lifePath: '出生公曆的年、月、日分別加總歸約，再合計歸約；途中與最後都保留主數 11、22、33。',
  birthday: '直接使用公曆生日的日數（1 至 31），另顯示單位數的根數。',
  personalYear: '出生月 + 出生日 + 查詢公曆年 → 1 至 9，從 1 月 1 日開始。',
  personalMonth: '個人年 + 所選公曆月份 → 1 至 9，每月 1 日開始。',
  grid: '九宮格由上到下排為 1、4、7／2、5、8／3、6、9。只計公曆生日的原始數字，略過 0，記錄重複次數。缺數是未出現的數字，橫、直、斜三格都有數字時算一條連線。',
  colors: '代表色採《Vogue Taiwan》介紹的數字色彩配法。主數 11、22、33 的色彩沿用各自根數 2、4、6 的代表色。',
  calendar: '公曆；農曆生辰依本站共用曆表換算，保留原有閏月設定。',
  sources: references.map(({ url }) => url),
};

const masterNumbers = new Set([11, 22, 33]);
const gridRows = [[1, 4, 7], [2, 5, 8], [3, 6, 9]];
const gridLines = [[1, 4, 7], [2, 5, 8], [3, 6, 9], [1, 2, 3], [4, 5, 6], [7, 8, 9], [1, 5, 9], [3, 5, 7]];

/** @param {string} solar Validated Gregorian date */
function birthGrid(solar) {
  const counts = Array.from({ length: 10 }, () => 0);
  for (const character of solar) {
    const digit = Number(character);
    if (digit > 0) counts[digit] += 1;
  }
  return {
    rows: gridRows.map((row) => row.map((digit) => ({ digit, count: counts[digit] }))),
    missing: Array.from({ length: 9 }, (_, index) => index + 1).filter((digit) => counts[digit] === 0),
    lines: gridLines.filter((line) => line.every((digit) => counts[digit] > 0)).map((line) => [...line]),
  };
}

/** @param {number} initial @param {boolean} [keepMaster] */
export function reduceNumber(initial, keepMaster = false) {
  if (!Number.isSafeInteger(initial) || initial <= 0) throw new Error('歸約需要正整數。');
  let value = initial;
  const steps = [];
  while (value >= 10 && !(keepMaster && masterNumbers.has(value))) {
    const digits = String(value).split('').map(Number);
    value = digits.reduce((sum, digit) => sum + digit, 0);
    steps.push({ digits, sum: value });
  }
  return { initial, value, steps, master: keepMaster && masterNumbers.has(value) };
}

/** @param {BirthDate} birth @param {number} year @param {number} month */
export function calculateNumerology(birth, year, month) {
  if (!Number.isInteger(year) || year < 1 || year > 9999 || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('請選擇有效的查詢年份和月份。');
  }
  const solar = birth.calendar === 'gregorian' ? birth.date : convertDate(birth).solar;
  if (!isGregorianDate(solar)) throw new Error('這張生辰卡的公曆日期無效。');
  const [birthYear, birthMonth, birthDay] = solar.split('-').map(Number);
  const components = [birthYear, birthMonth, birthDay].map((value) => reduceNumber(value, true));
  const lifePath = reduceNumber(components.reduce((sum, { value }) => sum + value, 0), true);
  const birthday = { value: birthDay, root: reduceNumber(birthDay) };
  const personalYear = reduceNumber(birthMonth + birthDay + year);
  const months = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1, number: reduceNumber(personalYear.value + i + 1),
  }));
  return { schemaVersion: 1, engine: { id: 'oracle-lab.numerology', version: '1.1.0' }, ruleset, solar,
    components, lifePath, birthday, grid: birthGrid(solar), year, month, personalYear, personalMonth: months[month - 1].number, months };
}

/** @param {Reduction} reduction */
export function describeReduction({ initial, steps }) {
  return [initial, ...steps.map(({ digits, sum }) => digits.join(' + ') + ' = ' + sum)].join(' → ');
}
