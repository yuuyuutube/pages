import astronomy from '../../vendor/astronomy/astronomy.js';

export const ephemeris = { id: 'astronomy-engine', version: '2.1.19', frame: '日期真黃道 · 地心視位置' };
export const bodyIds = /** @type {const} */ (['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']);

/** @typedef {typeof bodyIds[number]} BodyId */

const radians = Math.PI / 180;
const hour = 3_600_000;

/** @param {number} degrees */
export function circle(degrees) {
  return ((degrees % 360) + 360) % 360;
}

/** @param {number} to @param {number} from */
export function angularDifference(to, from) {
  return circle(to - from + 180) - 180;
}

/** @param {BodyId} id @param {number} instant */
export function eclipticPosition(id, instant) {
  const date = new Date(instant);
  if (id === 'Moon') {
    const { lon, lat, dist } = astronomy.EclipticGeoMoon(date);
    return { longitude: lon, latitude: lat, distanceAu: dist };
  }
  const vector = id === 'Sun' ? astronomy.SunPosition(date)
    : astronomy.Ecliptic(astronomy.GeoVector(astronomy.Body[id], date, true));
  const { elon, elat, vec } = vector;
  return { longitude: elon, latitude: elat, distanceAu: Math.hypot(vec.x, vec.y, vec.z) };
}

/** @param {BodyId} id @param {number} instant */
export function bodyPosition(id, instant) {
  const first = eclipticPosition(id, instant - hour).longitude;
  const last = eclipticPosition(id, instant + hour).longitude;
  return { id, ...eclipticPosition(id, instant), speed: angularDifference(last, first) * 12 };
}

/** @param {number} instant @param {number} latitude @param {number} longitude */
export function chartAngles(instant, latitude, longitude) {
  // Limit the initial housing rules to latitudes below the polar circles.
  if (Math.abs(latitude) > 66) return null;
  const date = new Date(instant);
  const sidereal = circle(astronomy.SiderealTime(date) * 15 + longitude);
  const theta = sidereal * radians;
  const obliquity = Math.acos(astronomy.Rotation_EQD_ECT(date).rot[1][1]);
  const ascendant = Math.atan2(Math.cos(theta),
    -(Math.sin(theta) * Math.cos(obliquity) + Math.tan(latitude * radians) * Math.sin(obliquity)));
  const midheaven = Math.atan2(Math.sin(theta), Math.cos(theta) * Math.cos(obliquity));
  return { ascendant: circle(ascendant / radians), midheaven: circle(midheaven / radians), sidereal, obliquity };
}

/** @param {number} longitude @param {number} instant */
export function previousSolarLongitude(longitude, instant) {
  const day = 24 * hour;
  const result = astronomy.SearchSunLongitude(circle(longitude), new Date(instant - 105 * day), 30);
  if (!result) throw new Error('在預期時段內找不到設計太陽的位置。');
  return result.date.getTime();
}

/** @param {number} instant */
export function trueAscendingNode(instant) {
  const date = new Date(instant);
  const { x, y, z, vx, vy, vz } = astronomy.RotateState(
    astronomy.Rotation_EQJ_ECT(date), astronomy.GeoMoonState(date));
  // Cross the ecliptic pole with the orbital normal (position × velocity) to get the ascending node.
  const nodeX = x * vz - z * vx;
  const nodeY = y * vz - z * vy;
  return circle(Math.atan2(nodeY, nodeX) / radians);
}

/** @param {number} instant */
export function meanLunarFrame(instant) {
  const t = astronomy.MakeTime(new Date(instant)).tt / 36525;
  const node = 125.0445479 + t * (-1934.1362891 + t * (0.0020754 + t / 467441 - t * t / 60616000));
  const sun = 280.4665 + 36000.7698 * t;
  const moon = 218.3165 + 481267.8813 * t;
  const nutationArcsec = -17.20 * Math.sin(node * radians) - 1.32 * Math.sin(2 * sun * radians)
    - 0.23 * Math.sin(2 * moon * radians) + 0.21 * Math.sin(2 * node * radians);
  return { centuries: t, node, nutationArcsec };
}
