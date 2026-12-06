import { angularDifference, bodyIds, bodyPosition, chartAngles, circle, eclipticPosition, ephemeris } from '../../core/astronomy.js';
import { convertDate, firstYear, lastYear, resolveCivilDate } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';
import { aspectTypes, signs } from './knowledge.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../core/contracts.js').CalculationWarning} Warning */
/** @typedef {import('../../core/astronomy.js').BodyId} BodyId */
/** @typedef {'placidus' | 'whole' | 'equal'} HouseSystem */
/** @typedef {{ start: string, end: string }} TimeWindow */
/** @typedef {ReturnType<typeof natalChart>} NatalChart */
/** @typedef {ReturnType<typeof calculateNatal>} AstrologyResult */

export const houseLabels = { placidus: '普拉西德制', whole: '整宮制', equal: '等宮制' };
export const references = [
  'https://github.com/cosinekitty/astronomy/tree/v2.1.19',
  'https://ssd-api.jpl.nasa.gov/doc/horizons.html',
  'https://github.com/vedika-io/xalen-ephemeris/blob/25603b73294b970b29c7e51bee7af00056977540/crates/xalen-houses/src/angles.rs',
  'https://www.astro.com/astrowiki/en/Placidus_House_System',
];
const clockPattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const radians = Math.PI / 180;
const minuteMs = 60_000;
const orbitStep = 20 * minuteMs;

/** @param {number} longitude */
export const signIndex = (longitude) => Math.floor(circle(longitude) / 30);

/** @param {number} longitude */
export function longitudeLabel(longitude) {
  const minutes = Math.floor((circle(longitude) % 30) * 60);
  return `${signs[signIndex(longitude)].name} ${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, '0')}′`;
}

/** @param {number} speed */
export function motionLabel(speed) {
  return Math.abs(speed) < .005 ? '近停滯' : speed < 0 ? '逆行' : '順行';
}

/** @param {number[]} longitudes */
function describeCusps(longitudes) {
  return longitudes.map((longitude, index) => ({
    number: index + 1, longitude,
    span: circle(longitudes[(index + 1) % longitudes.length] - longitude),
  }));
}

/** @param {number} ascendant @param {'whole' | 'equal'} system */
export function houseCusps(ascendant, system) {
  const first = system === 'whole' ? signIndex(ascendant) * 30 : ascendant;
  return describeCusps(Array.from({ length: 12 }, (_, index) => circle(first + 30 * index)));
}

/** @param {NonNullable<ReturnType<typeof chartAngles>>} frame @param {number} latitude */
export function placidusCusps({ ascendant, midheaven, sidereal, obliquity }, latitude) {
  const upperWidth = circle(ascendant - midheaven);
  const sinObliquity = Math.sin(obliquity);
  const cosObliquity = Math.cos(obliquity);
  const tanLatitude = Math.tan(latitude * radians);

  /** Find the point whose hour angle and own semi-arc have the required ratio.
   * @param {number} fraction @param {boolean} aboveHorizon */
  function cusp(fraction, aboveHorizon) {
    let start = aboveHorizon ? 0 : upperWidth;
    let end = aboveHorizon ? upperWidth : 180;
    for (let i = 0; i < 40; i++) {
      const offset = (start + end) / 2;
      const longitude = (midheaven + offset) * radians;
      const declination = Math.asin(sinObliquity * Math.sin(longitude));
      const rightAscension = Math.atan2(cosObliquity * Math.sin(longitude), Math.cos(longitude));
      const hourOffset = circle(rightAscension / radians - sidereal) * radians;
      const ascensional = tanLatitude * Math.tan(declination);
      const target = aboveHorizon ? fraction * Math.acos(-ascensional) : Math.PI - fraction * Math.acos(ascensional);
      if (hourOffset < target) start = offset;
      else end = offset;
    }
    return circle(midheaven + (start + end) / 2);
  }

  const eleventh = cusp(1 / 3, true);
  const twelfth = cusp(2 / 3, true);
  const opposite = (/** @type {number} */ longitude) => circle(longitude + 180);
  const firstHalf = [ascendant, cusp(2 / 3, false), cusp(1 / 3, false), opposite(midheaven), opposite(eleventh), opposite(twelfth)];
  return describeCusps([...firstHalf, ...firstHalf.map(opposite)]);
}

/** @param {number} longitude @param {ReturnType<typeof describeCusps>} cusps */
export function houseForLongitude(longitude, cusps) {
  // Compare offsets from the same origin so shared boundaries belong to the following house.
  if (!cusps.length) return null;
  const first = cusps[0].longitude;
  const offset = circle(longitude - first);
  for (let index = cusps.length - 1; index >= 0; index--) {
    if (offset >= circle(cusps[index].longitude - first)) return cusps[index].number;
  }
  return null;
}

/** @param {number} one @param {number} two @param {number} [limit] */
export function aspectBetween(one, two, limit = Infinity) {
  const separation = Math.abs(angularDifference(one, two));
  const aspect = aspectTypes.find(({ angle, orb }) => Math.abs(separation - angle) <= Math.min(orb, limit));
  return aspect ? { ...aspect, separation, deviation: Math.abs(separation - aspect.angle) } : null;
}

/** @param {ReturnType<typeof bodyPosition>[]} bodies */
function natalAspects(bodies) {
  return bodies.flatMap((one, index) => bodies.slice(index + 1).flatMap((two) => {
    const aspect = aspectBetween(one.longitude, two.longitude);
    return aspect ? [{ from: one.id, to: two.id, ...aspect }] : [];
  })).sort((a, b) => a.deviation - b.deviation);
}

/** @param {number} instant @param {BirthInput['place']} place @param {HouseSystem} system */
function natalChart(instant, place, system) {
  const frame = place.latitude !== null && place.longitude !== null
    ? chartAngles(instant, place.latitude, place.longitude) : null;
  const angles = frame ? { ascendant: frame.ascendant, midheaven: frame.midheaven } : null;
  const cusps = !frame || place.latitude === null ? []
    : system === 'placidus' ? placidusCusps(frame, place.latitude) : houseCusps(frame.ascendant, system);
  const bodies = bodyIds.map((id) => {
    const body = bodyPosition(id, instant);
    return { ...body, sign: signIndex(body.longitude), motion: motionLabel(body.speed),
      house: houseForLongitude(body.longitude, cusps) };
  });
  const aspects = natalAspects(bodies);
  const elements = ['火', '土', '風', '水'].map((name) => ({ name, count: bodies.filter(({ sign }) => signs[sign].element === name).length }));
  const modes = ['基本', '固定', '變動'].map((name) => ({ name, count: bodies.filter(({ sign }) => signs[sign].mode === name).length }));
  return { utc: new Date(instant).toISOString(), angles, cusps, bodies, aspects, elements, modes };
}

/** @param {string} value */
const minuteOfDay = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));

/** @param {number} minute */
function localClock(minute) {
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

/** @param {ReturnType<typeof resolveCivilDate>} civil @param {TimeWindow} window */
function sampleRange(civil, { start, end }) {
  if (!clockPattern.test(start) || !clockPattern.test(end) || start > end) {
    throw new Error('請填同一出生日期的起訖時分，並讓結束時間晚於或等於開始時間。');
  }
  /** @type {Map<number, string>} */
  const minutes = new Map();
  for (let minute = minuteOfDay(start); minute <= minuteOfDay(end); minute++) {
    const clock = localClock(minute);
    for (const instant of civil.at(clock)) minutes.set(instant, clock);
  }
  const ordered = [...minutes.keys()].sort((a, b) => a - b);
  if (!ordered.length) throw new Error('這段民用時間沒有對應時點，請調整範圍。');
  const samples = new Set();
  let next = ordered[0];
  ordered.forEach((instant, index) => {
    if (instant >= next || instant - ordered[index - 1] > minuteMs) {
      samples.add(instant);
      next = instant + orbitStep;
    }
    if (ordered[index + 1] !== instant + minuteMs) {
      const clock = minutes.get(instant);
      if (clock && civil.at(clock, 59).includes(instant + 59_000)) samples.add(instant + 59_000);
      else samples.add(instant);
    }
  });
  return [...samples].sort((a, b) => a - b);
}

/** @param {BirthInput} input @param {HouseSystem} system @param {TimeWindow | null} [window] */
export function calculateNatal(input, system, window = null) {
  const normalized = convertDate(input.date);
  if (!input.place.timeZone) throw new Error('請先在生辰卡填出生地時區，才能換算星曆所需的 UTC。');
  const civil = resolveCivilDate(normalized.solar, input.place.timeZone);
  const clock = input.time.precision === 'exact' ? input.time.value : null;
  /** @type {Warning[]} */
  const warnings = [];
  const metadata = {
    schemaVersion: 1, engine: { id: 'oracle-lab.astrology', version: '1.1.0' }, ephemeris,
    ruleset: {
      id: 'western-tropical-major-aspects', version: '1.1.0', zodiac: '熱帶黃道', houseSystem: houseLabels[system],
      aspectOrbs: aspectTypes.map(({ name, angle, orb }) => ({ name, angle, orb })), references,
    },
    calendar: { lunar: 'lunar-javascript 1.7.8', timeZone: 'Intl / 瀏覽器時區資料' },
    warnings, normalized,
  };

  if (!clock) {
    const range = window ?? { start: '00:00', end: '23:59' };
    const samples = sampleRange(civil, range);
    warnings.push({ kind: 'input', code: 'time-window', message: '出生時間未確定。每隔至多約 20 分鐘及各時段邊界取樣，列出觀察到的星座。' });
    return {
      ...metadata, kind: /** @type {const} */ ('window'), range, sampleCount: samples.length,
      completeness: /** @type {const} */ ('partial'),
      placements: bodyIds.map((id) => ({
        id, signs: [...new Set(samples.map((instant) => signIndex(eclipticPosition(id, instant).longitude)))],
      })),
    };
  }

  const instants = civil.at(clock);
  if (!instants.length) throw new Error('這個時刻在出生地因時鐘跳時而不存在，請核對生辰卡。');
  if (instants.length > 1) warnings.push({
    kind: 'calendar', code: 'civil-fold', message: '出生地時鐘回撥，這個民用時分對應兩種 UTC。可切換比較兩張候選盤。',
  });
  const charts = instants.map((instant) => natalChart(instant, input.place, system));
  const axesAvailable = charts.every(({ angles }) => angles !== null);
  if (!axesAvailable) warnings.push({
    kind: 'input', code: 'unavailable-angles',
    message: input.place.latitude === null || input.place.longitude === null
      ? '座標尚未填寫。本命星體及相位可照常查看，補上座標後可計算上升、天頂和宮位。'
      : '目前上升、天頂和宮位的驗證範圍是南北緯 66° 以內。這張盤顯示地心星體及相位。',
  });
  const completeness = /** @type {'complete' | 'partial' | 'candidates'} */ (
    charts.length > 1 ? 'candidates' : axesAvailable ? 'complete' : 'partial');
  return { ...metadata, kind: /** @type {const} */ ('instant'), completeness, charts };
}

/** @param {string} utcDate @param {string} utcClock @param {NatalChart} natal */
export function transitsAt(utcDate, utcClock, natal) {
  const year = Number(utcDate.slice(0, 4));
  if (!isGregorianDate(utcDate) || year < firstYear || year > lastYear || !clockPattern.test(utcClock)) {
    throw new Error(`請輸入 ${firstYear}–${lastYear} 年內的有效 UTC 日期及時分。`);
  }
  const date = new Date(`${utcDate}T${utcClock}:00Z`);
  const bodies = bodyIds.map((id) => {
    const body = bodyPosition(id, date.getTime());
    return { ...body, sign: signIndex(body.longitude), motion: motionLabel(body.speed) };
  });
  const aspects = bodies.flatMap((transit) => natal.bodies.flatMap((body) => {
    const aspect = aspectBetween(transit.longitude, body.longitude, 3);
    return aspect ? [{ from: transit.id, to: body.id, ...aspect }] : [];
  })).sort((a, b) => a.deviation - b.deviation);
  return { utc: date.toISOString(), bodies, aspects };
}
