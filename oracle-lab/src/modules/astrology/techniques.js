import { angularDifference, bodyIds, circle, eclipticPosition, eclipticToEquatorial, localFrame } from '../../core/astronomy.js';
import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';
import { anglesFor, describeCusps } from './houses.js';
import { aspectBetween, chartPoints, distributions, houseForLongitude, motionLabel, natalAspects, natalChart, signIndex,
  zodiacOffset, zodiacPosition } from './engine.js';
import { aspectTypes } from './knowledge.js';

/** @typedef {import('./engine.js').NatalChart} NatalChart */
/** @typedef {import('./engine.js').ChartPlace} ChartPlace */
/** @typedef {import('./engine.js').Zodiac} Zodiac */
/** @typedef {import('./engine.js').PointId} PointId */
/** @typedef {import('./houses.js').HouseSystem} HouseSystem */
/** @typedef {import('../../core/astronomy.js').BodyId} BodyId */
/** @typedef {'Midheaven' | 'Ascendant' | 'IC' | 'Descendant'} DirectionAngle */

const day = 86_400_000;
/** Mean tropical year in days, the "year" of the day-for-a-year key and of directed arcs. */
export const tropicalYear = 365.24219;
/** Naibod key: the Sun's mean daily motion in right ascension, 0°59′08.33″ per year of life. */
export const naibodRate = 59 / 60 + 8.33 / 3600;
/** Earth's rotation in sidereal degrees per solar day (IAU 1982 GMST rate). */
export const siderealRate = 360.98564736629;

/** @param {number} from @param {number} to @param {number} initial @param {(time: number) => number} measure @param {number} [precision] */
function bisect(from, to, initial, measure, precision = 1000) {
  let lo = from;
  let hi = to;
  while (hi - lo > precision) {
    const mid = (lo + hi) / 2;
    if (Math.sign(measure(mid)) === Math.sign(initial)) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** @param {number} first @param {number} second */
const crosses = (first, second) => (first < 0 && second >= 0) || (first > 0 && second <= 0);

/** @param {string} value */
function utcDay(value) {
  const year = Number(value.slice(0, 4));
  if (!isGregorianDate(value) || year < firstYear || year > lastYear) throw new Error(`請選 ${firstYear}–${lastYear} 年內的有效日期。`);
  return Date.parse(`${value}T00:00:00Z`);
}

/**
 * First instant in [start, end] where a body reaches the target longitude while moving forward.
 * @param {'Sun' | 'Moon'} id @param {number} target @param {number} start @param {number} end @param {Zodiac} zodiac
 */
function forwardCrossing(id, target, start, end, zodiac) {
  const step = id === 'Moon' ? day / 4 : day / 2;
  const offset = (/** @type {number} */ time) => angularDifference(zodiacPosition(id, time, zodiac).longitude, target);
  let left = start;
  let before = offset(left);
  while (left < end) {
    const right = Math.min(left + step, end);
    const after = offset(right);
    if (before < 0 && after >= 0 && after - before < 90) return bisect(left, right, before, offset);
    left = right;
    before = after;
  }
  return null;
}

/**
 * Solar return: the instant in a calendar year when the Sun returns to its natal longitude in the chart's zodiac.
 * @param {NatalChart} natal @param {number} year
 */
export function solarReturn(natal, year) {
  if (!Number.isInteger(year) || year < firstYear || year > lastYear) throw new Error(`請選 ${firstYear}–${lastYear} 年內的年份。`);
  const birth = new Date(natal.utc);
  const anniversary = Date.UTC(year, birth.getUTCMonth(), Math.min(birth.getUTCDate(), 28), birth.getUTCHours(), birth.getUTCMinutes());
  const sun = /** @type {NatalChart['bodies'][number]} */ (natal.bodies.find(({ id }) => id === 'Sun'));
  const instant = forwardCrossing('Sun', sun.longitude, anniversary - 6 * day, anniversary + 9 * day, natal.zodiac);
  if (instant === null) throw new Error('在這一年找不到太陽回歸時刻。');
  return instant;
}

/** Lunar return: the first instant at or after `from` when the Moon returns to its natal longitude.
 * @param {NatalChart} natal @param {number} from */
export function lunarReturn(natal, from) {
  const moon = /** @type {NatalChart['bodies'][number]} */ (natal.bodies.find(({ id }) => id === 'Moon'));
  const instant = forwardCrossing('Moon', moon.longitude, from, from + 29 * day, natal.zodiac);
  if (instant === null) throw new Error('找不到這段期間的月亮回歸時刻。');
  return instant;
}

/** @param {'solar' | 'lunar'} kind @param {NatalChart} natal @param {number | string} when year for solar, UTC date for lunar
 * @param {ChartPlace} place @param {HouseSystem} system */
export function returnChart(kind, natal, when, place, system) {
  const instant = kind === 'solar' ? solarReturn(natal, Number(when)) : lunarReturn(natal, utcDay(String(when)));
  return natalChart(instant, place, system, natal.zodiac);
}

/** Same instant, another place: angles and houses move, the planets stay.
 * @param {NatalChart} natal @param {ChartPlace} place @param {HouseSystem} system */
export function relocatedChart(natal, place, system) {
  return natalChart(Date.parse(natal.utc), place, system, natal.zodiac);
}

/** @param {{ id: PointId | BodyId, longitude: number }[]} moving @param {{ id: PointId, longitude: number }[]} fixed @param {number} orb */
function contacts(moving, fixed, orb) {
  return moving.flatMap((one) => fixed.flatMap((two) => {
    const aspect = aspectBetween(one.longitude, two.longitude, orb);
    return aspect ? [{ from: one.id, to: two.id, ...aspect }] : [];
  })).sort((a, b) => a.deviation - b.deviation);
}

/** Years of life elapsed by a UTC date, measured in mean tropical years.
 * @param {NatalChart} natal @param {string} date */
function lifeSpan(natal, date) {
  const target = utcDay(date) + day / 2;
  const birth = Date.parse(natal.utc);
  if (target < birth) throw new Error('請選出生之後的日期。');
  return { birth, target, years: (target - birth) / (tropicalYear * day) };
}

/**
 * Secondary progressions (a day for a year) and solar-arc directions for a UTC date.
 * Progressed angles use the solar arc on the MC (in longitude) and the birth latitude for the ascendant.
 * @param {NatalChart} natal @param {ChartPlace} place @param {string} date
 */
export function progressions(natal, place, date) {
  const { birth, years } = lifeSpan(natal, date);
  const instant = birth + years * day;
  const bodies = bodyIds.map((id) => {
    const body = zodiacPosition(id, instant, natal.zodiac);
    return { ...body, sign: signIndex(body.longitude), motion: motionLabel(body.speed) };
  });
  const arc = circle(bodies[0].longitude - natal.bodies[0].longitude);
  const frame = natal.angles && place.latitude !== null && place.longitude !== null
    ? localFrame(birth, place.latitude, place.longitude) : null;
  /** @type {{ ascendant: number, midheaven: number } | null} */
  let angles = null;
  if (natal.angles && frame) {
    const offset = zodiacOffset(birth, natal.zodiac);
    const midheaven = circle(natal.angles.midheaven + arc);
    const ramc = eclipticToEquatorial(midheaven + offset, 0, frame.obliquity).rightAscension;
    angles = { midheaven, ascendant: circle(anglesFor(ramc, frame.obliquity, /** @type {number} */ (place.latitude)).ascendant - offset) };
  }
  const natalPoints = chartPoints(natal);
  const directed = natalPoints.map(({ id, longitude }) => ({ id, longitude: circle(longitude + arc) }));
  return {
    date, age: years, utc: new Date(instant).toISOString(), arc, bodies, angles,
    progressedContacts: contacts(chartPoints({ bodies, angles }), natalPoints, 1),
    directed, directedContacts: contacts(directed, natalPoints, 1),
  };
}

/** Traditional (pre-modern) sign rulers from Aries to Pisces. */
export const signRulers = /** @type {const} */ (['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']);

/**
 * Annual profections: each birthday moves the year one whole sign onward from the rising sign.
 * @param {NatalChart} natal @param {string} birthDate civil birth date (Gregorian) @param {string} date civil date in the year to read
 */
export function profection(natal, birthDate, date) {
  if (!natal.angles) throw new Error('年限法需要上升星座，請先補上出生時間與座標。');
  utcDay(date);
  const [year, month, dayOfMonth] = date.split('-').map(Number);
  const [birthYear, birthMonth, birthDay] = birthDate.split('-').map(Number);
  const age = year - birthYear - (month * 100 + dayOfMonth < birthMonth * 100 + birthDay ? 1 : 0);
  if (age < 0) throw new Error('請選出生之後的日期。');
  const rising = signIndex(natal.angles.ascendant);
  return Array.from({ length: 12 }, (_, step) => {
    const years = age + step;
    const sign = (rising + years) % 12;
    const lord = signRulers[sign];
    const placement = natal.bodies.find(({ id }) => id === lord);
    return { age: years, house: years % 12 + 1, sign, lord, lordSign: placement?.sign ?? null, lordHouse: placement?.house ?? null };
  });
}

/** Minor years of the sign rulers (Valens, Anthology IV): Sun 19, Moon 25, Mercury 20, Venus 8, Mars 15, Jupiter 12, Saturn 30/27. */
export const minorYears = /** @type {const} */ ([15, 8, 20, 25, 19, 20, 8, 15, 12, 27, 30, 12]);

/** Lots of Fortune and Spirit with sect from the Sun above or below the horizon.
 * @param {NatalChart} natal */
export function hellenisticLots(natal) {
  if (!natal.angles) throw new Error('黃道釋放需要上升點，請先補上出生時間與座標。');
  const { ascendant } = natal.angles;
  const sun = natal.bodies[0].longitude;
  const moon = natal.bodies[1].longitude;
  const diurnal = circle(sun - ascendant) >= 180;
  const forward = circle(ascendant + moon - sun);
  const backward = circle(ascendant + sun - moon);
  return { diurnal, fortune: diurnal ? forward : backward, spirit: diurnal ? backward : forward };
}

/**
 * Zodiacal releasing, levels 1 and 2, with 360-day years and 30-day months (Valens, Anthology IV).
 * Level 2 starts in the level 1 sign; after a full round of twelve signs it looses the bond and jumps to
 * the sign opposite the level 1 sign.
 * @param {number} lotLongitude @param {number} birth @param {number} [span] years of life to cover
 */
export function zodiacalReleasing(lotLongitude, birth, span = 100) {
  const year = 360 * day;
  const month = 30 * day;
  const end = birth + span * tropicalYear * day;
  const periods = [];
  let sign = signIndex(lotLongitude);
  for (let start = birth; start < end; sign = (sign + 1) % 12) {
    const finish = start + minorYears[sign] * year;
    const subperiods = [];
    let sub = sign;
    let at = start;
    for (let count = 0; at < finish; count++) {
      // Loosing of the bond: the thirteenth sub-period jumps to the sign opposite the level 1 sign.
      const loosing = count === 12;
      if (loosing) sub = (sign + 6) % 12;
      const stop = Math.min(finish, at + minorYears[sub] * month);
      subperiods.push({ sign: sub, start: at, end: stop, loosing });
      at = stop;
      sub = (sub + 1) % 12;
    }
    periods.push({ sign, start, end: finish, subperiods });
    start = finish;
  }
  return periods;
}

/**
 * Primary directions of the planets to the four angles: zodiacal (ecliptic latitude ignored), direct motion,
 * semi-arc / oblique ascension under the birth latitude, timed with the Naibod key.
 * @param {NatalChart} natal @param {ChartPlace} place @param {number} [maxYears]
 */
export function primaryDirections(natal, place, maxYears = 90) {
  if (!natal.angles || place.latitude === null || place.longitude === null) throw new Error('主限向運需要出生時間與座標。');
  const birth = Date.parse(natal.utc);
  const frame = localFrame(birth, place.latitude, place.longitude);
  if (!frame) throw new Error('主限向運需要有效的出生地座標。');
  const offset = zodiacOffset(birth, natal.zodiac);
  const tanLatitude = Math.tan(place.latitude * Math.PI / 180);
  const ramc = frame.sidereal;
  return natal.bodies.flatMap(({ id, longitude }) => {
    const { rightAscension, declination } = eclipticToEquatorial(longitude + offset, 0, frame.obliquity);
    const product = tanLatitude * Math.tan(declination * Math.PI / 180);
    const difference = Math.abs(product) < 1 ? Math.asin(product) * 180 / Math.PI : null;
    /** @type {[DirectionAngle, number | null][]} */
    const arcs = [
      ['Midheaven', circle(rightAscension - ramc)],
      ['Ascendant', difference === null ? null : circle(rightAscension - difference - ramc - 90)],
      ['IC', circle(rightAscension - ramc - 180)],
      ['Descendant', difference === null ? null : circle(rightAscension + difference - ramc + 90)],
    ];
    return arcs.flatMap(([angle, arc]) => {
      if (arc === null) return [];
      const years = arc / naibodRate;
      return years <= maxYears ? [{ promissor: id, angle, arc, years, at: birth + years * tropicalYear * day }] : [];
    });
  }).sort((a, b) => a.arc - b.arc);
}

/** Midpoint on the shorter arc.
 * @param {number} one @param {number} two */
export const midpoint = (one, two) => circle(two + angularDifference(one, two) / 2);

/** Synastry between two charts: inter-aspects and each person's planets in the other's houses.
 * @param {NatalChart} first @param {NatalChart} second @param {number} [orb] */
export function synastry(first, second, orb = 6) {
  const overlay = (/** @type {NatalChart} */ guest, /** @type {NatalChart} */ host) =>
    guest.bodies.map(({ id, longitude }) => ({ id, house: houseForLongitude(longitude, host.cusps) }));
  return {
    aspects: contacts(chartPoints(first), chartPoints(second), orb),
    firstInSecond: second.cusps.length ? overlay(first, second) : null,
    secondInFirst: first.cusps.length ? overlay(second, first) : null,
  };
}

/** Composite midpoint chart: every body, angle and cusp at the midpoint of the two charts.
 * @param {NatalChart} first @param {NatalChart} second */
export function compositeChart(first, second) {
  const cusps = first.cusps.length && second.cusps.length
    ? describeCusps(first.cusps.map(({ longitude }, index) => midpoint(longitude, second.cusps[index].longitude))) : [];
  const angles = first.angles && second.angles ? {
    ascendant: cusps.length ? cusps[0].longitude : midpoint(first.angles.ascendant, second.angles.ascendant),
    midheaven: midpoint(first.angles.midheaven, second.angles.midheaven),
  } : null;
  const bodies = first.bodies.map((body, index) => {
    const longitude = midpoint(body.longitude, second.bodies[index].longitude);
    return { id: body.id, longitude, latitude: 0, distanceAu: 0, speed: (body.speed + second.bodies[index].speed) / 2,
      sign: signIndex(longitude), motion: '組合', house: houseForLongitude(longitude, cusps) };
  });
  return { utc: '', zodiac: first.zodiac, ayanamsa: null, angles, cusps, housesUnavailable: Boolean(angles) && !cusps.length,
    polar: false, bodies, aspects: natalAspects(bodies), ...distributions(bodies) };
}

/**
 * Exact transit-to-natal aspects in a UTC date range of at most 366 days. Retrograde loops give several
 * passes: each monotonic stretch between stations is searched separately.
 * @param {NatalChart} natal @param {string} from @param {string} to @param {{ includeMoon?: boolean }} [options]
 */
export function searchAspects(natal, from, to, { includeMoon = false } = {}) {
  const start = utcDay(from);
  const end = utcDay(to) + day;
  if (start >= end || end - start > 366 * day) throw new Error('請選起訖日期，範圍最長 366 天。');
  const angles = aspectTypes.flatMap(({ id, name, angle }) => (angle === 0 || angle === 180 ? [angle] : [angle, -angle])
    .map((offset) => ({ id, name, offset })));
  const targets = chartPoints(natal).flatMap(({ id, longitude }) =>
    angles.map((aspect) => ({ to: id, aspect, longitude: circle(longitude + aspect.offset) })));
  /** @type {{ at: number, from: BodyId, to: PointId, aspect: string, name: string, motion: string }[]} */
  const events = [];
  for (const id of bodyIds) {
    if (id === 'Moon' && !includeMoon) continue;
    const step = id === 'Moon' ? day / 4 : day;
    const at = (/** @type {number} */ time) => zodiacPosition(id, time, natal.zodiac);
    const longitudeAt = (/** @type {number} */ time) => circle(eclipticPosition(id, time).longitude - zodiacOffset(time, natal.zodiac));
    /** @param {number} left @param {number} right @param {number} first @param {number} second @param {number} speed */
    const segment = (left, right, first, second, speed) => {
      const travel = angularDifference(second, first);
      for (const { to, aspect, longitude } of targets) {
        const before = angularDifference(first, longitude);
        if (!crosses(before, before + travel)) continue;
        const exact = bisect(left, right, before, (time) => angularDifference(longitudeAt(time), longitude), 30_000);
        events.push({ at: exact, from: id, to, aspect: aspect.id, name: aspect.name, motion: motionLabel(speed) });
      }
    };
    let before = at(start);
    for (let left = start; left < end; left += step) {
      const right = Math.min(left + step, end);
      const after = at(right);
      if (crosses(before.speed, after.speed)) {
        const station = bisect(left, right, before.speed, (time) => at(time).speed, 60_000);
        const middle = at(station).longitude;
        segment(left, station, before.longitude, middle, before.speed);
        segment(station, right, middle, after.longitude, after.speed);
      } else segment(left, right, before.longitude, after.longitude, before.speed);
      before = after;
    }
  }
  events.sort((a, b) => a.at - b.at);
  /** @type {Map<string, number>} */
  const counts = new Map();
  const numbered = events.map((event) => {
    const key = `${event.from}-${event.aspect}-${event.to}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    return { ...event, pass: /** @type {number} */ (counts.get(key)) };
  });
  return { from, to, includeMoon, events: numbered.map((event) => ({ ...event,
    passes: /** @type {number} */ (counts.get(`${event.from}-${event.aspect}-${event.to}`)), utc: new Date(event.at).toISOString() })) };
}
