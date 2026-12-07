import { angularDifference, ayanamsa, ayanamsaSystems, bodyIds, bodyPosition, circle, eclipticPosition, ephemeris, localFrame } from '../../core/astronomy.js';
import { convertDate, firstYear, lastYear, resolveCivilDate, sampleCivilWindow } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';
import { cuspsFor, houseCusps, houseLabels, insidePolarCircle, placidusCusps } from './houses.js';
import { aspectTypes, signs } from './knowledge.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../core/contracts.js').CalculationWarning} Warning */
/** @typedef {import('../../core/astronomy.js').BodyId} BodyId */
/** @typedef {import('./houses.js').HouseSystem} HouseSystem */
/** @typedef {'tropical' | import('../../core/astronomy.js').AyanamsaId} Zodiac */
/** @typedef {{ latitude: number | null, longitude: number | null }} ChartPlace */
/** @typedef {{ start: string, end: string }} TimeWindow */
/** @typedef {ReturnType<typeof natalChart>} NatalChart */
/** @typedef {ReturnType<typeof calculateNatal>} AstrologyResult */

export { houseCusps, houseLabels, placidusCusps };
export const zodiacLabels = /** @type {Record<Zodiac, string>} */ ({
  tropical: '熱帶黃道', lahiri: `恆星黃道 · ${ayanamsaSystems.lahiri.name}`, 'fagan-bradley': `恆星黃道 · ${ayanamsaSystems['fagan-bradley'].name}`,
});
export const references = [
  'https://github.com/cosinekitty/astronomy/tree/v2.1.19',
  'https://ssd-api.jpl.nasa.gov/doc/horizons.html',
  'https://github.com/vedika-io/xalen-ephemeris/blob/25603b73294b970b29c7e51bee7af00056977540/crates/xalen-houses/src/angles.rs',
  'https://github.com/vedika-io/xalen-ephemeris/blob/25603b73294b970b29c7e51bee7af00056977540/crates/xalen-houses/tests/swiss_houses_oracle.rs',
  'https://github.com/vedika-io/xalen-ephemeris/blob/25603b73294b970b29c7e51bee7af00056977540/crates/xalen-ayanamsa/src/lib.rs',
  'https://www.astro.com/astrowiki/en/Placidus_House_System',
];
const clockPattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

/** @param {number} instant @param {Zodiac} zodiac */
export const zodiacOffset = (instant, zodiac) => zodiac === 'tropical' ? 0 : ayanamsa(instant, zodiac);

/** @param {BodyId} id @param {number} instant @param {Zodiac} zodiac */
export function zodiacPosition(id, instant, zodiac) {
  const body = bodyPosition(id, instant);
  return { ...body, longitude: circle(body.longitude - zodiacOffset(instant, zodiac)) };
}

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

/** @param {number} longitude @param {import('./houses.js').Cusp[]} cusps */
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

/** @param {{ id: BodyId, longitude: number }[]} bodies */
export function natalAspects(bodies) {
  return bodies.flatMap((one, index) => bodies.slice(index + 1).flatMap((two) => {
    const aspect = aspectBetween(one.longitude, two.longitude);
    return aspect ? [{ from: one.id, to: two.id, ...aspect }] : [];
  })).sort((a, b) => a.deviation - b.deviation);
}

/** @param {{ sign: number }[]} bodies */
export function distributions(bodies) {
  return {
    elements: ['火', '土', '風', '水'].map((name) => ({ name, count: bodies.filter(({ sign }) => signs[sign].element === name).length })),
    modes: ['基本', '固定', '變動'].map((name) => ({ name, count: bodies.filter(({ sign }) => signs[sign].mode === name).length })),
  };
}

/** Chart for any instant and place: natal, return, relocated or progressed instants share this.
 * @param {number} instant @param {ChartPlace} place @param {HouseSystem} system @param {Zodiac} [zodiac] */
export function natalChart(instant, place, system, zodiac = 'tropical') {
  const offset = zodiacOffset(instant, zodiac);
  const frame = place.latitude !== null && place.longitude !== null ? localFrame(instant, place.latitude, place.longitude) : null;
  const shift = (/** @type {number} */ longitude) => circle(longitude - offset);
  const angles = frame ? { ascendant: shift(frame.ascendant), midheaven: shift(frame.midheaven) } : null;
  const tropicalCusps = !frame || place.latitude === null ? null
    : system === 'whole' ? null : cuspsFor(system, frame, place.latitude);
  const cusps = !angles ? [] : system === 'whole' ? houseCusps(angles.ascendant, 'whole')
    : tropicalCusps ? tropicalCusps.map((cusp) => ({ ...cusp, longitude: shift(cusp.longitude) })) : [];
  const polar = frame !== null && place.latitude !== null && insidePolarCircle(place.latitude, frame.obliquity);
  const bodies = bodyIds.map((id) => {
    const body = bodyPosition(id, instant);
    const longitude = shift(body.longitude);
    return { ...body, longitude, sign: signIndex(longitude), motion: motionLabel(body.speed),
      house: houseForLongitude(longitude, cusps) };
  });
  const aspects = natalAspects(bodies);
  return { utc: new Date(instant).toISOString(), zodiac, ayanamsa: zodiac === 'tropical' ? null : offset,
    angles, cusps, housesUnavailable: Boolean(angles) && !cusps.length, polar, bodies, aspects, ...distributions(bodies) };
}

/** @param {BirthInput} input @param {HouseSystem} system @param {TimeWindow | null} [window] @param {Zodiac} [zodiac] */
export function calculateNatal(input, system, window = null, zodiac = 'tropical') {
  const normalized = convertDate(input.date);
  if (!input.place.timeZone) throw new Error('請先在生辰卡填出生地時區，才能換算星曆所需的 UTC。');
  const civil = resolveCivilDate(normalized.solar, input.place.timeZone);
  const clock = input.time.precision === 'unknown' ? null : input.time.value;
  /** @type {Warning[]} */
  const warnings = [];
  const metadata = {
    schemaVersion: 1, engine: { id: 'oracle-lab.astrology', version: '1.2.0' }, ephemeris,
    ruleset: {
      id: zodiac === 'tropical' ? 'western-tropical-major-aspects' : 'western-sidereal-major-aspects', version: '1.2.0',
      zodiac: zodiacLabels[zodiac], houseSystem: houseLabels[system],
      ...(zodiac === 'tropical' ? {} : { ayanamsa: { id: zodiac, ...ayanamsaSystems[zodiac], model: 'IAU 2006 歲差 + 章動（視位置）' } }),
      aspectOrbs: aspectTypes.map(({ name, angle, orb }) => ({ name, angle, orb })), references,
    },
    calendar: { lunar: 'lunar-javascript 1.7.8', timeZone: 'Intl / 瀏覽器時區資料' },
    warnings, normalized,
  };

  if (!clock) {
    const range = window ?? { start: '00:00', end: '23:59' };
    const samples = sampleCivilWindow(civil, range, 20);
    warnings.push({ kind: 'input', code: 'time-window', message: '出生時間未確定。每隔至多約 20 分鐘及各時段邊界取樣，列出觀察到的星座。' });
    return {
      ...metadata, kind: /** @type {const} */ ('window'), range, sampleCount: samples.length,
      completeness: /** @type {const} */ ('partial'),
      placements: bodyIds.map((id) => ({
        id, signs: [...new Set(samples.map((instant) => signIndex(eclipticPosition(id, instant).longitude - zodiacOffset(instant, zodiac))))],
      })),
    };
  }

  const instants = civil.at(clock);
  if (!instants.length) throw new Error('這個時刻在出生地因時鐘跳時而不存在，請核對生辰卡。');
  if (instants.length > 1) warnings.push({
    kind: 'calendar', code: 'civil-fold', message: '出生地時鐘回撥，這個民用時分對應兩種 UTC。可切換比較兩張候選盤。',
  });
  const charts = instants.map((instant) => natalChart(instant, input.place, system, zodiac));
  const axesAvailable = charts.every(({ angles }) => angles !== null);
  if (!axesAvailable) warnings.push({
    kind: 'input', code: 'unavailable-angles',
    message: input.place.latitude === null || input.place.longitude === null
      ? '座標尚未填寫。本命星體及相位可照常查看，補上座標後可計算上升、天頂和宮位。'
      : '這組座標無法計算上升與天頂。這張盤顯示地心星體及相位。',
  });
  if (axesAvailable && charts.some(({ housesUnavailable }) => housesUnavailable)) warnings.push({
    kind: 'input', code: 'polar-houses',
    message: `出生地在極圈內，部分黃道度數整天不升不落，${houseLabels[system]}在這裡無法定義。上升取東方升起的交點，可改用整宮制或等宮制查看宮位。`,
  });
  if (axesAvailable && input.time.precision === 'approximate') {
    const { latitude, longitude } = input.place;
    // Sample every two minutes: at high latitudes a short-ascension sign can rise within half an hour.
    const spread = [...new Set(instants.flatMap((instant) => Array.from({ length: 31 }, (_, step) => {
      const at = instant + (step * 2 - 30) * 60_000;
      const frame = localFrame(at, /** @type {number} */ (latitude), /** @type {number} */ (longitude));
      return frame ? [signIndex(frame.ascendant - zodiacOffset(at, zodiac))] : [];
    }).flat()))];
    const names = spread.length === 1 ? signs[spread[0]].name : spread.map((index) => signs[index].name).join('、');
    warnings.push({
      kind: 'input', code: 'approximate-time',
      message: spread.length === 1
        ? `出生時間是約略值，前後 30 分鐘內上升都在${names}。宮位與天頂仍可能略有偏移。`
        : `出生時間是約略值，前後 30 分鐘內上升可能依序經過 ${names}。`,
    });
  }
  const completeness = /** @type {'complete' | 'partial' | 'candidates'} */ (
    charts.length > 1 ? 'candidates' : axesAvailable ? 'complete' : 'partial');
  return { ...metadata, kind: /** @type {const} */ ('instant'), completeness, charts };
}

/** @typedef {BodyId | 'Ascendant' | 'Midheaven'} PointId */

/** Natal bodies plus the two angles when the birth time and place allow them.
 * @param {{ bodies: { id: BodyId, longitude: number }[], angles: { ascendant: number, midheaven: number } | null }} chart
 * @returns {{ id: PointId, longitude: number }[]} */
export function chartPoints(chart) {
  return [...chart.bodies.map(({ id, longitude }) => ({ id: /** @type {PointId} */ (id), longitude })),
    ...(chart.angles ? [{ id: /** @type {PointId} */ ('Ascendant'), longitude: chart.angles.ascendant },
      { id: /** @type {PointId} */ ('Midheaven'), longitude: chart.angles.midheaven }] : [])];
}

/** @param {string} utcDate @param {string} utcClock @param {NatalChart} natal */
export function transitsAt(utcDate, utcClock, natal) {
  const year = Number(utcDate.slice(0, 4));
  if (!isGregorianDate(utcDate) || year < firstYear || year > lastYear || !clockPattern.test(utcClock)) {
    throw new Error(`請輸入 ${firstYear}–${lastYear} 年內的有效 UTC 日期及時分。`);
  }
  const date = new Date(`${utcDate}T${utcClock}:00Z`);
  const bodies = bodyIds.map((id) => {
    const body = zodiacPosition(id, date.getTime(), natal.zodiac ?? 'tropical');
    return { ...body, sign: signIndex(body.longitude), motion: motionLabel(body.speed) };
  });
  const aspects = bodies.flatMap((transit) => chartPoints(natal).flatMap((point) => {
    const aspect = aspectBetween(transit.longitude, point.longitude, 3);
    return aspect ? [{ from: transit.id, to: point.id, ...aspect }] : [];
  })).sort((a, b) => a.deviation - b.deviation);
  return { utc: date.toISOString(), bodies, aspects };
}
