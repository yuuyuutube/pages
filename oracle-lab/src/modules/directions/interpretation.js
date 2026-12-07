/** @typedef {import('../../core/directions.js').Direction['element']} Element */

const elements = /** @type {const} */ (['木', '火', '土', '金', '水']);
const linePositions = /** @type {const} */ ([['上爻', 4], ['中爻', 2], ['下爻', 1]]);

/** @param {number} bearing The center bearing of the direction in degrees. */
export function sectorBounds(bearing) {
  return { start: (bearing - 22.5 + 360) % 360, end: (bearing + 22.5) % 360 };
}

/** @param {number} natal @param {number} direction */
export function compareLines(natal, direction) {
  return linePositions.map(([position, mask]) => {
    const natalYang = Boolean(natal & mask);
    const directionYang = Boolean(direction & mask);
    return { position, natalYang, directionYang, changed: natalYang !== directionYang };
  });
}

/** @param {Element} star @param {Element} palace */
export function starPalaceRelation(star, palace) {
  const distance = (elements.indexOf(palace) - elements.indexOf(star) + elements.length) % elements.length;
  return [
    '星與方位卦五行相同，稱為比和。',
    `星生方位卦 · ${star}生${palace}。`,
    `星剋方位卦 · ${star}剋${palace}。`,
    `方位卦剋星 · ${palace}剋${star}。`,
    `方位卦生星 · ${palace}生${star}。`,
  ][distance];
}
