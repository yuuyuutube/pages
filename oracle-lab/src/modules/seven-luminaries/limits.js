import { circle } from '../../core/astronomy.js';
import { beijingSolar, resolveCivilDate } from '../../core/chinese-calendar.js';
import { branches, houseForSector, houses, mansionFor } from './engine.js';
import { mansionRulers } from './knowledge.js';

const spans = [15, 5, 5, 4.5, 4.5, 4.5, 11, 7, 8, 15, 11, 10];
const zodiac = '子丑寅卯辰巳午未申酉戌亥';

/** @typedef {import('./engine.js').SevenChart} SevenChart */

/** @param {number} elapsed @param {number[]} years @param {number} sector */
function scheduleAt(elapsed, years, sector) {
  let cursor = 0;
  const schedule = years.map((_, i) => {
    const index = (houses.length - i) % houses.length;
    const span = years[index];
    const start = cursor;
    cursor += span;
    const sign = (sector + index) % houses.length;
    return { house: houses[index], sign, branch: branches[sign], span, start, end: cursor };
  });
  const cycle = Math.floor(elapsed / cursor);
  const startCycle = cycle * cursor;
  const current = schedule.find(({ end }) => elapsed < startCycle + end) ?? schedule[schedule.length - 1];
  return { schedule, current: { ...current, start: startCycle + current.start, end: startCycle + current.end }, cycle: cycle + 1 };
}

/** @param {string} zone */
function birthdayClock(zone) {
  const formatter = new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  return (/** @type {number} */ instant) => formatter.format(instant).replace(' ', 'T');
}

/** @param {SevenChart} chart @param {number} flow @param {string} zone */
export function calculateLimits(chart, flow, zone) {
  const asc = chart.ascendant;
  const birth = Date.parse(chart.utc);
  if (!asc) throw new Error('計算行限需要生辰卡的出生地經緯度。');
  if (flow < birth) throw new Error('行限查詢時刻須在出生之後。');
  const civilAt = birthdayClock(zone);
  const localBirth = civilAt(birth);
  const utcWall = new Date(localBirth + 'Z');
  const birthYear = utcWall.getUTCFullYear();
  const flowYear = Number(civilAt(flow).slice(0, 4));
  /** @param {number} year */
  const anniversary = (year) => {
    const month = utcWall.getUTCMonth();
    const day = Math.min(utcWall.getUTCDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate());
    const wall = new Date(Date.UTC(year, month, day, utcWall.getUTCHours(), utcWall.getUTCMinutes(), utcWall.getUTCSeconds())).toISOString();
    const nominal = Date.parse(wall);
    const exact = resolveCivilDate(wall.slice(0, 10), zone).at(wall.slice(11, 16), utcWall.getUTCSeconds());
    const possible = [-36, 36].map((hour) => {
      const probe = nominal + hour * 3600000;
      return nominal - (Date.parse(civilAt(probe) + 'Z') - probe);
    });
    return exact[0] ?? Math.max(...possible);
  };
  const completed = Math.max(0, flowYear - birthYear - Number(flow < anniversary(flowYear)));
  const last = completed === 0 ? birth : anniversary(birthYear + completed);
  const next = anniversary(birthYear + completed + 1);
  const elapsed = completed + (flow - last) / (next - last);
  const annual = beijingSolar(flow).getLunar().getYearInGanZhiExact();
  const natalYear = beijingSolar(birth).getLunar().getYearInGanZhiExact();
  const delta = (zodiac.indexOf(annual[1]) - zodiac.indexOf(natalYear[1]) + 12) % 12;
  const birthSmall = (asc.sector + completed) % 12;
  const yearSmall = (asc.sector + delta) % 12;
  const span = 10 + asc.sectorDegree / 3;
  const limit = scheduleAt(elapsed, [span, ...spans.slice(1)], asc.sector);
  const { current } = limit;
  const startDegree = current.house === '命宮' ? asc.sectorDegree : 30;
  const limitDegree = startDegree * (1 - (elapsed - current.start) / current.span);
  const longitude = circle(current.sign * 30 + limitDegree);
  const atMansion = mansionFor(longitude, chart.boundaries);
  /** @param {number} sector */
  const palace = (sector) => ({ branch: branches[sector], house: houseForSector(sector, asc.sector) });
  return {
    elapsed, childEndAge: span, childEndNominalAge: Math.round(span + 1), limit,
    longitude, limitDegree, ...atMansion, ruler: mansionRulers[atMansion.mansion],
    birthdaySmall: palace(birthSmall), annualSmall: palace(yearSmall), annual,
    annualPalace: palace(branches.indexOf(/** @type {typeof branches[number]} */ (annual[1]))),
    standard: scheduleAt(flowYear - birthYear, spans, asc.sector),
  };
}
