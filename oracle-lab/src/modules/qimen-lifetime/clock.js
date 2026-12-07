import { beijingSolar, civilSolar } from '../../core/chinese-calendar.js';

const dayMs = 86_400_000;
const hourMs = 3_600_000;
const offset = 8 * hourMs;

/** @param {number} instant @param {number} longitude */
export function solarClock(instant, longitude) {
  const utc = new Date(instant);
  const year = utc.getUTCFullYear();
  const days = (Date.UTC(year + 1, 0) - Date.UTC(year, 0)) / dayMs;
  const gamma = 2 * Math.PI * ((instant - Date.UTC(year, 0)) / dayMs - 0.5) / days;
  const equation = 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
  const shift = longitude * 4 + equation;
  return { clock: Math.floor((instant + shift * 60_000 - offset) / 1000) * 1000, equation };
}

/** @param {number} clock @param {'same' | 'next'} zi */
export function effectiveDay(clock, zi) {
  return Math.floor((clock + offset + (zi === 'next' ? hourMs : 0)) / dayMs);
}

/** @param {number} day */
export function dayGanzhi(day) {
  return civilSolar(new Date(day * dayMs).toISOString().slice(0, 10)).getLunar().getDayInGanZhiExact2();
}

/** @param {number} instant @param {number} clock @param {string} zone */
export function clockComparison(instant, clock, zone) {
  const format = new Intl.DateTimeFormat('sv-SE', { timeZone: zone, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const local = format.format(instant);
  const apparent = beijingSolar(clock).toYmdHms();
  const delta = (Date.parse(apparent.replace(' ', 'T') + 'Z') - Date.parse(local.replace(' ', 'T') + 'Z')) / 60_000;
  return { local, apparent, correction: Math.round(delta * 100) / 100 };
}
