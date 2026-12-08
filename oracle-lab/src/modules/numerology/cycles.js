import { reduceNumber } from './engine.js';

/** 個人日沿用 Hans Decoz 的口徑：個人月數加上公曆日數，再歸約為 1 至 9。 */
export const personalDayRule = '個人日採 Hans Decoz 口徑：個人月數 + 公曆日數 → 1 至 9，每日午夜換日。部分流派改用生日換年，結果會不同。';

/** 九年週期：以出生月、日加上公曆年歸約。回傳以查詢年為中心、個人年 1 至 9 各對應的公曆年。
 * @param {string} solar 已驗證的公曆生日 @param {number} year */
export function nineYearCycle(solar, year) {
  const [, month, day] = solar.split('-').map(Number);
  const current = reduceNumber(month + day + year).value;
  return Array.from({ length: 9 }, (_, i) => {
    const number = i + 1;
    return { number, year: year + number - current, current: number === current };
  });
}

/** 某公曆月份每一天的個人日。 @param {number} personalMonth @param {number} year @param {number} month */
export function personalDays(personalMonth, year, month) {
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return Array.from({ length }, (_, i) => ({ day: i + 1, number: reduceNumber(personalMonth + i + 1).value }));
}

/** 九宮格的計數摘要：最多的數字、出現次數與缺數。 @param {import('./engine.js').NumerologyResult['grid']} grid */
export function gridSummary(grid) {
  const cells = grid.rows.flat();
  const most = Math.max(...cells.map(({ count }) => count));
  return { lines: grid.lines.length, missing: grid.missing.length, most,
    mostDigits: cells.filter(({ count }) => count === most && most > 0).map(({ digit }) => digit).sort((a, b) => a - b) };
}
