import { convertDate } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';

/** @typedef {import('../../core/contracts.js').BirthDate} BirthDate */
/** @typedef {{year: number; month: number; day: number}} Gregorian The internal year uses astronomical numbering. */

const dayMs = 86_400_000;
const unixEpochJdn = 2_440_588;
export const correlation = 584_283;
const endJdn = 5_373_484; // 9999-12-31
export const maxKin = endJdn - correlation;

export const dayNames = [
  'Imix', 'Ik’', 'Ak’b’al', 'K’an', 'Chikchan', 'Kimi', 'Manik’', 'Lamat', 'Muluk', 'Ok',
  'Chuwen', 'Eb’', 'B’en', 'Ix', 'Men', 'K’ib’', 'Kab’an', 'Etz’nab’', 'Kawak', 'Ajaw',
];
export const haabMonths = [
  'Pop', 'Wo', 'Sip', 'Sotz’', 'Sek', 'Xul', 'Yaxk’in', 'Mol', 'Ch’en', 'Yax',
  'Sak', 'Keh', 'Mak', 'K’ank’in', 'Muwan', 'Pax', 'K’ayab’', 'Kumk’u', 'Wayeb’',
];
export const units = /** @type {const} */ ([
  ['B’ak’tun', 144_000], ['K’atun', 7_200], ['Tun', 360], ['Winal', 20], ['K’in', 1],
]);
export const cycles = /** @type {const} */ ([
  { label: '同一 Tzolk’in 日數與日名', length: 260 },
  { label: '同一 Haab’ 月與日', length: 365 },
  { label: '同一曆輪組合', length: 18_980 },
]);

export const references = [
  { title: 'Smithsonian · Living Maya Time 的曆法說明', url: 'https://maya.nmai.si.edu/calendar/calendar-system' },
  { title: 'FAMSI · 三套紀日規則與公曆盤例', url: 'https://research.famsi.org/research/calendrics/index.html' },
  { title: 'Susan Milbrath · 萊頓玉牌與長紀曆研究', url: 'https://doi.org/10.1017/laq.2016.4' },
  { title: 'Smithsonian · Quiriguá 銘文與創世紀日', url: 'https://maya.nmai.si.edu/sites/default/files/resources/The%20Maya%20Calendar%20System.pdf#page=9' },
  { title: 'Smithsonian · 瑪雅曆的當代傳承', url: 'https://maya.nmai.si.edu/sites/default/files/transcripts/tzolkin.pdf' },
];
export const ruleset = {
  id: 'maya-historical-gmt-584283', version: '1.0.0', correlation,
  dayBoundary: '按所選民用日期於午夜換日。以回推格里曆換算，生辰先取出生地所記日期。',
  origin: '換算零點 0.0.0.0.0 為西元前 3114 年 8 月 11 日，曆輪為 4 Ajaw · 8 Kumk’u。',
  sources: references.map(({ url }) => url),
};

/** @param {Gregorian} date */
function jdnFor({ year, month, day }) {
  const at = new Date(0);
  at.setUTCFullYear(year, month - 1, day);
  return at.getTime() / dayMs + unixEpochJdn;
}

/** @param {number} jdn @returns {Gregorian} */
function gregorianAt(jdn) {
  const date = new Date((jdn - unixEpochJdn) * dayMs);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

/** @param {Gregorian} date */
export function dateStamp({ year, month, day }) {
  if (year < 1) return `西元前 ${1 - year} 年 ${month} 月 ${day} 日`;
  return [year, month, day].map((value, i) => String(value).padStart(i === 0 ? 4 : 2, '0')).join('-');
}

/** @param {number} kin */
export function fromKin(kin) {
  if (!Number.isInteger(kin) || kin < 0 || kin > maxKin) {
    throw new Error('可換算西元前 3114 年 8 月 11 日至西元 9999 年 12 月 31 日的紀日。');
  }
  const jdn = kin + correlation;
  const gregorian = gregorianAt(jdn);
  const tzNumber = (kin + 3) % 13 + 1;
  const tzIndex = (kin + 19) % 20;
  const haabIndex = (kin + 348) % 365;
  const monthIndex = Math.floor(haabIndex / 20);
  const monthDay = haabIndex % 20;
  let rest = kin;
  const longCount = units.map(([, days]) => {
    const value = Math.floor(rest / days);
    rest %= days;
    return value;
  });
  return {
    kin, jdn, gregorian, stamp: dateStamp(gregorian), longCount, countLabel: longCount.join('.'),
    tzolkin: { number: tzNumber, index: tzIndex, name: dayNames[tzIndex], label: `${tzNumber} ${dayNames[tzIndex]}` },
    haab: { index: haabIndex, day: monthDay, monthIndex, month: haabMonths[monthIndex],
      monthLength: monthIndex === 18 ? 5 : 20, label: `${monthDay} ${haabMonths[monthIndex]}` },
  };
}

/** @typedef {ReturnType<typeof fromKin>} MayaDay */

/** @param {string} civil An unsigned ISO date from the shared picker. */
export function fromGregorian(civil) {
  if (!isGregorianDate(civil)) throw new Error('請選擇一個有效的公曆日期。');
  const [year, month, day] = civil.split('-').map(Number);
  return fromKin(jdnFor({ year, month, day }) - correlation);
}

/** @param {string} input */
export function fromLongCount(input) {
  const value = input.trim().replaceAll('．', '.');
  if (!/^\d{1,3}(?:\.\d{1,2}){4}$/.test(value)) throw new Error('請輸入五段長紀曆數字，例如 13.0.0.0.0。');
  const parts = value.split('.').map(Number);
  const limits = [Math.floor(maxKin / units[0][1]) + 1, 20, 20, 18, 20];
  if (parts.some((part, index) => part >= limits[index])) {
    throw new Error('Winal 必須是 0 至 17，其餘低位須是 0 至 19。請同時確認 B’ak’tun 在可查年份內。');
  }
  return fromKin(parts.reduce((total, part, i) => total + part * units[i][1], 0));
}

/** @param {BirthDate} date */
export function fromBirthDate(date) {
  return fromGregorian(date.calendar === 'lunar' ? convertDate(date).solar : date.date);
}
