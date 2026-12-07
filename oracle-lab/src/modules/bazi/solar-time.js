import { civilSolar } from '../../core/chinese-calendar.js';

/** @typedef {import('./engine.js').BaziResult} BaziResult */
/** @typedef {import('./engine.js').ZiRule} ZiRule */

export const noaaSource = 'https://gml.noaa.gov/grad/solcalc/solareqns.PDF';
const dayMs = 86_400_000;

/**
 * NOAA General Solar Position Calculations 的均時差近似式，單位為分鐘。
 * γ 以 UTC 當年第幾日及時刻換算成弧度。
 * @param {number} instant
 */
export function equationOfTime(instant) {
  const year = new Date(instant).getUTCFullYear();
  const days = (Date.UTC(year + 1, 0) - Date.UTC(year, 0)) / dayMs;
  const gamma = 2 * Math.PI / days * ((instant - Date.UTC(year, 0)) / dayMs - 0.5);
  return 229.18 * (0.000075 + 0.001868 * Math.cos(gamma) - 0.032077 * Math.sin(gamma)
    - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
}

/** 真太陽時 = UTC + 經度 × 4 分 + 均時差，回傳以 UTC 欄位表示的牆上時間。
 * @param {number} instant @param {number} longitude */
export function apparentSolarTime(instant, longitude) {
  const equation = equationOfTime(instant);
  return { wall: instant + (longitude * 4 + equation) * 60_000, equation, longitudeMinutes: longitude * 4 };
}

/** @param {number} wall */
const text = (wall) => new Date(wall).toISOString().slice(0, 19).replace('T', ' ');

/** @param {string} stamp @param {ZiRule} zi */
function dayAndHour(stamp, zi) {
  const lunar = civilSolar(stamp.slice(0, 10), stamp.slice(11)).getLunar();
  return { day: zi === 'next' ? lunar.getDayInGanZhiExact() : lunar.getDayInGanZhiExact2(), hour: lunar.getTimeInGanZhi() };
}

/**
 * 並列出生地鐘錶時間與真太陽時，只比較日、時柱；年、月柱仍以交節瞬間判斷，主盤不會被改寫。
 * @param {BaziResult} result @param {number | null} longitude @param {ZiRule} zi
 */
export function solarTimeComparison(result, longitude, zi) {
  const { normalized } = result;
  if (longitude == null || !normalized.civilTime || normalized.utcCandidates.length !== 1) return null;
  const instant = Date.parse(normalized.utcCandidates[0]);
  const { wall, equation, longitudeMinutes } = apparentSolarTime(instant, longitude);
  const clock = `${normalized.solarDate} ${normalized.civilTime}:00`;
  const apparent = text(wall);
  const before = dayAndHour(clock, zi);
  const after = dayAndHour(apparent, zi);
  const offset = (wall - Date.parse(`${clock.replace(' ', 'T')}Z`)) / 60_000;
  return {
    longitude, clock, apparent,
    equation: Math.round(equation * 100) / 100,
    longitudeMinutes: Math.round(longitudeMinutes * 100) / 100,
    offset: Math.round(offset * 100) / 100,
    before, after,
    hourChanged: before.hour !== after.hour,
    dayChanged: before.day !== after.day,
  };
}
