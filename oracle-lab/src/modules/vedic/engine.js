import astronomy from '../../../vendor/astronomy/astronomy.js';
import { angularDifference, bodyPosition, chartAngles, circle, eclipticPosition, ephemeris } from '../../core/astronomy.js';
import { convertDate, resolveCivilDate } from '../../core/chinese-calendar.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {ReturnType<typeof atInstant>} VedicChart */
/** @typedef {ReturnType<typeof calculateVedic>} VedicResult */

const dayMs = 86_400_000;
const degree = Math.PI / 180;
const padaWidth = 10 / 3;
const nakshatraWidth = 40 / 3;
const classicalBodies = /** @type {const} */ (['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']);
const lords = /** @type {const} */ (['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']);
const years = [7, 20, 6, 10, 7, 18, 16, 19, 17];
const dashaYearDays = 365.25;
const cycleYears = 120;

export const ruleset = {
  id: 'lahiri-whole-sign-vimshottari', version: '1.0.0',
  zodiac: 'Lahiri 恆星黃道，以 J2000 平歲差值及 IAU 2006 歲差推至當天，再加入章動。',
  nodes: '平均羅睺，計都在羅睺正對面。',
  houses: '整宮制。上升點所處星座為第一宮，每宮占完整的 30° 星座。',
  navamsa: 'D9 九分盤按每 3°20′ 分段，活動、固定、變動星座各從本座、第九座、第五座起算。',
  dasha: 'Vimshottari 依出生月亮月宿的剩餘弧度起運。每年按 365.25 日換算，子運依主星年數比例分配。',
  time: '確切時間以所填出生分鐘的 00 秒成盤，若 59 秒時跨宮或換宿則列出該分鐘兩端。夏令時間回撥列出兩種 UTC 對應。約略或未知時間列當天可能的月宿。',
  ephemeris,
};

/** @param {number} time UTC instant in milliseconds */
export function siderealFrame(time) {
  const centuries = astronomy.MakeTime(new Date(time)).tt / 36525;
  const t = centuries;
  const precession = t * (5028.796195 + t * (1.1054348 + t * (0.00007964 + t * (-0.000023857 - t * 0.0000000383))));
  const node = 125.0445479 + t * (-1934.1362891 + t * (0.0020754 + t / 467441 - t * t / 60616000));
  const sun = 280.4665 + 36000.7698 * t;
  const moon = 218.3165 + 481267.8813 * t;
  const nutation = -17.20 * Math.sin(node * degree) - 1.32 * Math.sin(2 * sun * degree)
    - 0.23 * Math.sin(2 * moon * degree) + 0.21 * Math.sin(2 * node * degree);
  const meanAyanamsa = 23.857092 + precession / 3600;
  return { ayanamsa: meanAyanamsa + nutation / 3600, rahu: circle(node - meanAyanamsa) };
}

/** @param {number} longitude */
export function zodiacPlacement(longitude) {
  // Use integer divisions along the full zodiac so signs and padas share exact boundaries.
  const degrees = longitude >= 0 && longitude < 360 ? longitude : circle(longitude);
  const segment = Math.floor(degrees * 3 / 10);
  const nakshatra = Math.floor(segment / 4);
  return { sign: Math.floor(segment / 9), navamsa: segment % 12, nakshatra,
    pada: segment % 4 + 1, lord: lords[nakshatra % lords.length] };
}

/** @param {number} moon @param {number} birth */
export function vimshottari(moon, birth) {
  const { nakshatra } = zodiacPlacement(moon);
  const firstLord = nakshatra % lords.length;
  const elapsed = Math.max(0, (circle(moon) - nakshatra * nakshatraWidth) / nakshatraWidth);
  const yearMs = dashaYearDays * dayMs;
  let start = birth - elapsed * years[firstLord] * yearMs;
  return lords.map((_, index) => {
    const step = (firstLord + index) % lords.length;
    const duration = years[step] * yearMs;
    const end = start + duration;
    let subStart = start;
    const subperiods = lords.map((_, subIndex) => {
      const subLord = (step + subIndex) % lords.length;
      const subEnd = subIndex === lords.length - 1 ? end : subStart + duration * years[subLord] / cycleYears;
      const period = { lord: lords[subLord], start: Math.round(Math.max(subStart, birth)), end: Math.round(subEnd) };
      subStart = subEnd;
      return period;
    }).filter((period) => period.end > period.start);
    const period = { lord: lords[step], start: Math.round(Math.max(start, birth)), end: Math.round(end), subperiods };
    start = end;
    return period;
  });
}

/** @param {number} instant @param {BirthInput['place']} place */
function atInstant(instant, place) {
  const { ayanamsa, rahu } = siderealFrame(instant);
  const angles = place.latitude != null && place.longitude != null ? chartAngles(instant, place.latitude, place.longitude) : null;
  const ascLongitude = angles ? circle(angles.ascendant - ayanamsa) : null;
  const ascendant = ascLongitude == null ? null : { longitude: ascLongitude, ...zodiacPlacement(ascLongitude) };
  const bodies = classicalBodies.map((id) => {
    const position = bodyPosition(id, instant);
    return { id, longitude: circle(position.longitude - ayanamsa), speed: position.speed };
  });
  const nodeSpeed = angularDifference(siderealFrame(instant + dayMs / 2).rahu, siderealFrame(instant - dayMs / 2).rahu);
  const positions = [...bodies,
    { id: /** @type {const} */ ('Rahu'), longitude: rahu, speed: nodeSpeed },
    { id: /** @type {const} */ ('Ketu'), longitude: circle(rahu + 180), speed: nodeSpeed },
  ].map((body) => {
    const placement = zodiacPlacement(body.longitude);
    return { ...body, ...placement, house: ascendant ? (placement.sign - ascendant.sign + 12) % 12 + 1 : null };
  });
  const moon = positions[1];
  return { utc: new Date(instant).toISOString(), ayanamsa, ascendant, positions, periods: vimshottari(moon.longitude, instant) };
}

/** @param {VedicChart} chart */
function boundaries(chart) {
  return [chart.ascendant?.navamsa ?? '', ...chart.positions.map(({ sign, navamsa, nakshatra, pada }) =>
    `${sign}/${navamsa}/${nakshatra}/${pada}`)].join(':');
}

/** @param {BirthInput} birth */
export function calculateVedic(birth) {
  const { solar } = convertDate(birth.date);
  const { timeZone } = birth.place;
  if (!timeZone) throw new Error('請在生辰卡補上出生地時區，例如 Asia/Taipei。');
  const civil = resolveCivilDate(solar, timeZone);
  const metadata = { schemaVersion: 1, ruleset, solar, timeZone };
  if (birth.time.precision === 'exact') {
    const instants = civil.at(birth.time.value);
    if (!instants.length) throw new Error('出生時分落在當地時鐘跳過的區間，請核對生辰卡。');
    const ends = civil.at(birth.time.value, 59);
    const charts = instants.flatMap((instant) => {
      const first = atInstant(instant, birth.place);
      if (!ends.includes(instant + 59_000)) return [first];
      const last = atInstant(instant + 59_000, birth.place);
      return boundaries(first) === boundaries(last) ? [first] : [first, last];
    });
    return { ...metadata, kind: /** @type {const} */ ('chart'), charts,
      repeatedTime: instants.length > 1, minuteBoundary: charts.length > instants.length };
  }

  const endpoints = civil.endpoints();
  if (!endpoints.length) throw new Error('這個出生日期在所選時區沒有對應的民用時間。');
  const earliest = endpoints[0];
  const latest = endpoints.at(-1) ?? earliest;
  const first = circle(eclipticPosition('Moon', earliest).longitude - siderealFrame(earliest).ayanamsa);
  const last = circle(eclipticPosition('Moon', latest).longitude - siderealFrame(latest).ayanamsa);
  const firstPada = Math.floor(first / padaWidth);
  const lastPada = Math.floor((first + circle(last - first)) / padaWidth);
  const moonCandidates = Array.from({ length: lastPada - firstPada + 1 }, (_, i) =>
    zodiacPlacement((firstPada + i + 0.5) * padaWidth));
  return { ...metadata, kind: /** @type {const} */ ('moon-candidates'), moonCandidates };
}
