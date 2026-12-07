import { circle, eclipticPosition } from '../../core/astronomy.js';
import { civilSolar, convertDate, library, resolveCivilDate } from '../../core/chinese-calendar.js';
import { mansionBoundaries, mansionFor } from '../seven-luminaries/engine.js';
import { siderealFrame, zodiacPlacement } from '../vedic/engine.js';
import { dayMansion, shiftDate } from './engine.js';
import { mansions } from './knowledge.js';
import { ryohanTable, specialMansionByWeekday } from './calendar-rules.js';

const dayMs = 86_400_000;
const names28 = '角亢氐房心尾箕斗牛女虛危室壁奎婁胃昴畢觜參井鬼柳星張翼軫';
const six = { 0: '命宿', 3: '意宿', 9: '事宿', 12: '剋宿', 15: '聚宿', 19: '同宿' };
export const specialNotes = {
  甘露吉祥日: '按星期與農曆查表宿的組合選出，傳統多與修福、合作相聯。',
  金剛峯日: '按星期與農曆查表宿的組合選出，傳統多取堅定、破除障礙之象。',
  羅剎日: '按星期與農曆查表宿的組合選出，傳統多取守成與審慎之象。',
};

/** @param {string} date */
const weekday = (date) => new Date(date + 'T00:00:00Z').getUTCDay();

/** @param {string} date @param {'dou'|'nu'} [ox] */
export function dutyMansion(date, ox = 'dou') {
  const jdn = Math.floor(Date.parse(date) / dayMs) + 2_440_588;
  const index = (jdn + 11) % 28;
  const element = '木金土日月火水'[index % 7];
  const index27 = index === 8 ? (ox === 'dou' ? 7 : 8) : index < 8 ? index : index - 1;
  return { name: names28[index], index, element, index27, merged: mansions[index27].name };
}

/** @param {ReturnType<typeof dayMansion>} day @param {import('./engine.js').LeapPolicy} leap @param {number} natalIndex */
export function calendarTags(day, leap, natalIndex) {
  const { lunar, solar, effectiveMonth } = day;
  const actualFirst = shiftDate(solar, 1 - lunar.day);
  let ruleFirst = actualFirst;
  if (lunar.leap) {
    const ruleYear = effectiveMonth === 1 && lunar.month === 12 ? lunar.year + 1 : lunar.year;
    ruleFirst = library.Lunar.fromYmd(ruleYear, effectiveMonth, 1).getSolar().toYmd();
  }
  const rule = ryohanTable[effectiveMonth - 1].find(([w]) => w === weekday(ruleFirst));
  const dayStart = lunar.leap && leap === 'split' && lunar.day >= 16 ? 16 : 1;
  const count = civilSolar(shiftDate(actualFirst, 29)).getLunar().getDay() === 30 ? 30 : 29;
  const dayEnd = lunar.leap && leap === 'split' && lunar.day < 16 ? 15 : count;
  const start = rule ? Math.max(rule[1], dayStart) : 0;
  const end = rule ? Math.min(rule[2], dayEnd) : -1;
  const ryohan = start <= end ? { from: shiftDate(actualFirst, start - 1), to: shiftDate(actualFirst, end - 1),
    active: lunar.day >= start && lunar.day <= end } : null;
  const labels = /** @type {(keyof typeof specialNotes)[]} */ (Object.keys(specialNotes));
  const special = labels.filter((_, i) => specialMansionByWeekday[i][weekday(solar)] === day.index);
  const offset = (day.index - natalIndex + 27) % 27;
  return { special, ryohan, harm: ryohan?.active ? six[/** @type {keyof typeof six} */ (offset)] ?? null : null };
}

/** @param {number} instant */
export function skyMansions(instant) {
  const moon = eclipticPosition('Moon', instant).longitude;
  const sun = eclipticPosition('Sun', instant).longitude;
  const sidereal = circle(moon - siderealFrame(instant).ayanamsa);
  const { nakshatra, pada } = zodiacPlacement(sidereal);
  const index = (nakshatra + 14) % 27;
  const boundaries = mansionBoundaries(instant);
  return { index, name: mansions[index].name, nakshatra, pada, sidereal,
    sun28: mansionFor(sun, boundaries), moon28: mansionFor(moon, boundaries) };
}

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */

/** @param {BirthInput} birth */
export function natalSkyMansions(birth) {
  const { solar } = convertDate(birth.date);
  if (!birth.place.timeZone) return [];
  const civil = resolveCivilDate(solar, birth.place.timeZone);
  const clock = birth.time.precision === 'exact' ? birth.time.value : null;
  const instants = clock ? [...civil.at(clock), ...civil.at(clock, 59)] : civil.endpoints();
  if (!instants.length) return [];
  const start = Math.min(...instants);
  const end = Math.max(...instants);
  const step = 30 * 60_000;
  const samples = clock ? instants : [...Array.from({ length: Math.floor((end - start) / step) + 1 }, (_, i) => start + i * step), end];
  const values = new Map();
  for (const instant of samples.sort((a, b) => a - b)) {
    const item = skyMansions(instant);
    const key = [item.index, item.pada, item.sun28.mansion, item.moon28.mansion].join('/');
    if (!values.has(key)) values.set(key, item);
  }
  return /** @type {ReturnType<typeof skyMansions>[]} */ ([...values.values()]);
}
