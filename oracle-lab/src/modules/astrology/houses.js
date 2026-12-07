import { circle, eclipticToEquatorial } from '../../core/astronomy.js';

/** @typedef {'placidus' | 'koch' | 'regiomontanus' | 'campanus' | 'porphyry' | 'equal' | 'whole'} HouseSystem */
/** @typedef {{ sidereal: number, obliquity: number, ascendant: number, midheaven: number }} HouseFrame */
/** @typedef {{ number: number, longitude: number, span: number }} Cusp */

export const houseSystems = /** @type {const} */ (['placidus', 'koch', 'regiomontanus', 'campanus', 'porphyry', 'equal', 'whole']);
export const houseLabels = /** @type {Record<HouseSystem, string>} */ ({
  placidus: '普拉西德制', koch: '科赫制', regiomontanus: '芮氏制', campanus: '坎氏制', porphyry: '波菲利制', equal: '等宮制', whole: '整宮制',
});

const radians = Math.PI / 180;

/** @param {number[]} longitudes @returns {Cusp[]} */
export function describeCusps(longitudes) {
  return longitudes.map((longitude, index) => ({
    number: index + 1, longitude,
    span: circle(longitudes[(index + 1) % longitudes.length] - longitude),
  }));
}

/** RAMC (degrees), obliquity (radians) and geographic latitude to the two angles.
 * @param {number} sidereal @param {number} obliquity @param {number} latitude */
export function anglesFor(sidereal, obliquity, latitude) {
  const candidate = obliquePoint(sidereal + 90, latitude, obliquity);
  // Keep the rising intersection, as `localFrame` does inside the polar circles.
  const rising = Math.sin((sidereal - eclipticToEquatorial(candidate, 0, obliquity).rightAscension) * radians) <= 0;
  return { ascendant: rising ? candidate : opposite(candidate), midheaven: obliquePoint(sidereal, 0, obliquity, true) };
}

/**
 * Ecliptic degree that crosses the horizon of a pole when the oblique ascension is `ascension`
 * (Swiss Ephemeris `Asc1`). With `meridian` the point on the meridian of that right ascension.
 * @param {number} ascension @param {number} pole @param {number} obliquity @param {boolean} [meridian]
 */
function obliquePoint(ascension, pole, obliquity, meridian = false) {
  const x = ascension * radians;
  if (meridian) return circle(Math.atan2(Math.sin(x), Math.cos(x) * Math.cos(obliquity)) / radians);
  return circle(Math.atan2(Math.sin(x), Math.cos(x) * Math.cos(obliquity) - Math.tan(pole * radians) * Math.sin(obliquity)) / radians);
}

/** @param {number} ascendant @param {'whole' | 'equal'} system */
export function houseCusps(ascendant, system) {
  const first = system === 'whole' ? Math.floor(circle(ascendant) / 30) * 30 : ascendant;
  return describeCusps(Array.from({ length: 12 }, (_, index) => circle(first + 30 * index)));
}

/** @param {number} from @param {number} to @param {number} fraction */
const between = (from, to, fraction) => circle(from + circle(to - from) * fraction);
/** @param {number} longitude */
const opposite = (longitude) => circle(longitude + 180);

/** @param {number} ascendant @param {number} midheaven @param {[number, number, number, number]} quadrant cusps 11, 12, 2, 3 */
function fromQuadrant(ascendant, midheaven, [eleventh, twelfth, second, third]) {
  const firstHalf = [ascendant, second, third, opposite(midheaven), opposite(eleventh), opposite(twelfth)];
  return describeCusps([...firstHalf, ...firstHalf.map(opposite)]);
}

/** @param {HouseFrame} frame @param {number} latitude */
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

  return fromQuadrant(ascendant, midheaven, [cusp(1 / 3, true), cusp(2 / 3, true), cusp(2 / 3, false), cusp(1 / 3, false)]);
}

/** @param {number} latitude @param {number} obliquity radians */
export const insidePolarCircle = (latitude, obliquity) => Math.abs(latitude) >= 90 - obliquity / radians;

/**
 * House cusps of a supported system, or null when the system is undefined at this latitude.
 * Inside the polar circles some ecliptic degrees never rise or set: Placidus and Koch have no semi-arc,
 * and the MC can fall below the horizon, so the quadrant systems are withheld and only whole-sign and
 * equal houses (counted from the rising degree) are returned.
 * @param {HouseSystem} system @param {HouseFrame} frame @param {number} latitude
 */
export function cuspsFor(system, frame, latitude) {
  const { ascendant, midheaven, sidereal, obliquity } = frame;
  if (system === 'whole' || system === 'equal') return houseCusps(ascendant, system);
  if (insidePolarCircle(latitude, obliquity)) return null;
  if (system === 'placidus') return placidusCusps(frame, latitude);
  if (system === 'porphyry') {
    const upper = circle(ascendant - midheaven);
    const lower = 180 - upper;
    return fromQuadrant(ascendant, midheaven, [circle(midheaven + upper / 3), circle(midheaven + 2 * upper / 3),
      circle(ascendant + lower / 3), circle(ascendant + 2 * lower / 3)]);
  }
  const tanLatitude = Math.tan(latitude * radians);
  if (system === 'regiomontanus') {
    // Equal 30° steps of the equator, projected through the north and south points of the horizon.
    const near = Math.atan(tanLatitude * .5) / radians;
    const far = Math.atan(tanLatitude * Math.cos(30 * radians)) / radians;
    return fromQuadrant(ascendant, midheaven, [obliquePoint(sidereal + 30, near, obliquity), obliquePoint(sidereal + 60, far, obliquity),
      obliquePoint(sidereal + 120, far, obliquity), obliquePoint(sidereal + 150, near, obliquity)]);
  }
  if (system === 'campanus') {
    // Equal 30° steps of the prime vertical.
    const sinLatitude = Math.sin(latitude * radians);
    const cosLatitude = Math.cos(latitude * radians);
    const near = Math.asin(sinLatitude / 2) / radians;
    const far = Math.asin(Math.sqrt(3) / 2 * sinLatitude) / radians;
    const wide = Math.atan(Math.sqrt(3) / cosLatitude) / radians;
    const narrow = Math.atan(1 / Math.sqrt(3) / cosLatitude) / radians;
    return fromQuadrant(ascendant, midheaven, [obliquePoint(sidereal + 90 - wide, near, obliquity),
      obliquePoint(sidereal + 90 - narrow, far, obliquity), obliquePoint(sidereal + 90 + narrow, far, obliquity),
      obliquePoint(sidereal + 90 + wide, near, obliquity)]);
  }
  // Koch: trisect the diurnal semi-arc of the MC degree in oblique ascension under the birthplace pole.
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(midheaven * radians));
  const third = Math.asin(tanLatitude * Math.tan(declination)) / radians / 3;
  return fromQuadrant(ascendant, midheaven, [obliquePoint(sidereal + 30 - 2 * third, latitude, obliquity),
    obliquePoint(sidereal + 60 - third, latitude, obliquity), obliquePoint(sidereal + 120 + third, latitude, obliquity),
    obliquePoint(sidereal + 150 + 2 * third, latitude, obliquity)]);
}
