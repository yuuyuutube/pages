import { civilSolar, firstYear, lastYear } from '../../core/chinese-calendar.js';
import { branches, sexagenaryName, stems } from './knowledge.js';
import { firstHourStem, firstMonthStem, sexagenaryIndex, termStarts } from './periods.js';

/** @typedef {import('./engine.js').ZiRule} ZiRule */

const minuteMs = 60_000;
const dayMs = 86_400_000;

/** 以 UTC 毫秒表示固定 UTC+8 的牆上時間，避免受執行環境時區影響。 @param {string} text */
const wall = (text) => Date.parse(`${text.replace(' ', 'T')}Z`);
/** @param {number} value */
const format = (value) => new Date(value).toISOString().slice(0, 16).replace('T', ' ');

/** @param {string} date */
const dayName = (date) => civilSolar(date).getLunar().getDayInGanZhiExact2();

/**
 * 檢查四柱彼此是否可能同時出現：月干須合五虎遁，時干須合五鼠遁。
 * 23:00 後的晚子時依換日設定取當日或次日日干，所以時干在午夜換日時另有一種可能。
 * @param {string[]} pillars
 */
export function pillarConsistency(pillars) {
  const problems = [];
  if (pillars.some((item) => sexagenaryIndex(item) < 0)) return ['請為四柱各選一組六十甲子。'];
  const [year, month, day, hour] = pillars;
  const monthOffset = (branches.indexOf(month[1]) + 10) % 12;
  const expectedMonth = stems[(stems.indexOf(firstMonthStem(year[0])) + monthOffset) % 10];
  if (expectedMonth !== month[0]) problems.push(`${year[0]}年的${month[1]}月依五虎遁為${expectedMonth}${month[1]}，${month}不會出現在這一年。`);
  const hourOffset = branches.indexOf(hour[1]);
  const expectedHour = stems[(stems.indexOf(firstHourStem(day[0])) + hourOffset) % 10];
  const lateHour = hour[1] === '子' ? firstHourStem(stems[(stems.indexOf(day[0]) + 1) % 10]) : null;
  if (expectedHour !== hour[0] && lateHour !== hour[0]) problems.push(`${day[0]}日的${hour[1]}時依五鼠遁為${expectedHour}${hour[1]}，${hour}不會出現在這一日。`);
  return problems;
}

/**
 * 在 1901–2099 年內反查四柱對應的出生時段，時間一律是 UTC+8 鐘錶時間。
 * 年、月柱依 UTC+8 交節時刻切開，日柱依換日設定，時柱用兩小時一個時辰。
 * 回傳每個連續時段的起點與終點（含終點那一分鐘）。
 * @param {string[]} pillars @param {ZiRule} zi
 */
export function reverseSearch(pillars, zi) {
  if (pillarConsistency(pillars).length) return [];
  const [year, month, day, hour] = pillars;
  const yearIndex = sexagenaryIndex(year);
  const monthSlot = (branches.indexOf(month[1]) + 10) % 12;
  const hourBranch = branches.indexOf(hour[1]);
  const windows = [];
  // 立春年 Y 的年柱是第 (Y - 4) mod 60 組；從 1900 起找，才能涵蓋 1901 年 1 月的丑月。
  for (let solarYear = firstYear - 1 + ((yearIndex + 5 - firstYear) % 60 + 60) % 60; solarYear <= lastYear; solarYear += 60) {
    const starts = termStarts(solarYear);
    const from = wall(starts[monthSlot]);
    const to = wall(starts[monthSlot + 1]);
    // 子時跨兩個民用日，從節前一日一併檢查。
    for (let date = Math.floor(from / dayMs) * dayMs - dayMs; date < to; date += dayMs) {
      const text = new Date(date).toISOString().slice(0, 10);
      const ranges = hourBranch === 0 ? [[date, date + 60 * minuteMs], [date + 23 * 60 * minuteMs, date + dayMs]]
        : [[date + (hourBranch * 2 - 1) * 60 * minuteMs, date + (hourBranch * 2 + 1) * 60 * minuteMs]];
      for (const [start, end] of ranges) {
        const late = start - date === 23 * 60 * minuteMs;
        const dayPillar = late && zi === 'next' ? dayName(new Date(date + dayMs).toISOString().slice(0, 10)) : dayName(text);
        if (dayPillar !== day) continue;
        const hourStemDay = late ? dayName(new Date(date + dayMs).toISOString().slice(0, 10)) : dayName(text);
        const hourPillar = stems[(stems.indexOf(firstHourStem(hourStemDay[0])) + hourBranch) % 10] + hour[1];
        if (hourPillar !== hour) continue;
        const left = Math.max(start, from);
        const right = Math.min(end, to);
        if (left >= right || left < wall(`${firstYear}-01-01 00:00`) || left >= wall(`${lastYear + 1}-01-01 00:00`)) continue;
        windows.push({ start: format(left), end: format(right - minuteMs), cut: left !== start || right !== end });
      }
    }
  }
  return windows;
}

/** 測試與 UI 共用：六十甲子選項。 */
export const sexagenaryOptions = Array.from({ length: 60 }, (_, i) => sexagenaryName(i));
