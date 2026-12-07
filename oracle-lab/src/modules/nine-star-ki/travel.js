import { directions } from '../../core/directions.js';
import { starBoard } from './engine.js';
import { star } from './knowledge.js';

const branchPalaces = { 子: 1, 丑: 8, 寅: 8, 卯: 3, 辰: 4, 巳: 4, 午: 9, 未: 2, 申: 2, 酉: 7, 戌: 6, 亥: 6 };
const branchOrder = '子丑寅卯辰巳午未申酉戌亥';

/** @param {number} angle */
export function bearingPalace(angle) {
  const bearing = ((angle % 360) + 360) % 360;
  return directions.find(({ degrees }) => {
    const delta = ((bearing - degrees + 540) % 360) - 180;
    const halfWidth = degrees % 90 === 0 ? 15 : 30;
    return delta >= -halfWidth && delta < halfWidth;
  });
}

/** @param {number} lat @param {number} lon @param {number} destinationLat @param {number} destinationLon */
export function geographicBearing(lat, lon, destinationLat, destinationLon) {
  if (![lat, lon, destinationLat, destinationLon].every(Number.isFinite)
    || Math.abs(lat) > 90 || Math.abs(destinationLat) > 90 || Math.abs(lon) > 180 || Math.abs(destinationLon) > 180) return null;
  const radians = Math.PI / 180;
  const a = lat * radians;
  const b = destinationLat * radians;
  const delta = (destinationLon - lon) * radians;
  const x = Math.sin(delta) * Math.cos(b);
  const y = Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(delta);
  if (Math.hypot(x, y) < 1e-12) return null;
  return (Math.atan2(x, y) / radians + 360) % 360;
}

/** @param {number} annual @param {number} monthly */
export function tiltPalace(annual, monthly) {
  return starBoard(monthly).find((palace) => palace.star === annual);
}

/** @param {string} element */
const relationship = (element) => ({ 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' })[element];

/** @param {number} center @param {string} branch @param {number} natal @param {number} monthly */
export function travelDirections(center, branch, natal, monthly) {
  const board = starBoard(center);
  return directions.map((palace, index) => {
    const opposite = directions[(index + 4) % 8];
    const incoming = board.find(({ id }) => id === palace.id)?.star ?? center;
    const reverse = board.find(({ id }) => id === opposite.id)?.star ?? center;
    const oppositeBranch = branchOrder[(branchOrder.indexOf(branch) + 6) % 12];
    const markers = [
      incoming === 5 ? '五黃殺' : '', reverse === 5 ? '暗劍殺' : '',
      incoming === natal ? '本命殺' : '', reverse === natal ? '本命的殺' : '',
      incoming === monthly ? '月命殺' : '', reverse === monthly ? '月命的殺' : '',
      branchPalaces[/** @type {keyof typeof branchPalaces} */ (oppositeBranch)] === palace.number ? '破' : '',
    ].filter(Boolean);
    const element = star(incoming).element;
    const birthElements = [star(natal).element, star(monthly).element];
    const supportive = !markers.length && birthElements.every((value) =>
      element === value || relationship(element) === value || relationship(value) === element);
    return { palace, incoming, markers, supportive };
  });
}

/** @param {number} year */
export const yearBranch = (year) => branchOrder[((year - 4) % 12 + 12) % 12];
