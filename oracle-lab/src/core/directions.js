/** Clockwise from geographic north. Trigram lines use the bottom line as the low bit. */
export const directions = /** @type {const} */ ([
  { id: 'N', label: '北', degrees: 0, trigram: '坎', glyph: '☵', number: 1, lines: 2, element: '水', image: '水', group: '東四命' },
  { id: 'NE', label: '東北', degrees: 45, trigram: '艮', glyph: '☶', number: 8, lines: 4, element: '土', image: '山', group: '西四命' },
  { id: 'E', label: '東', degrees: 90, trigram: '震', glyph: '☳', number: 3, lines: 1, element: '木', image: '雷', group: '東四命' },
  { id: 'SE', label: '東南', degrees: 135, trigram: '巽', glyph: '☴', number: 4, lines: 6, element: '木', image: '風', group: '東四命' },
  { id: 'S', label: '南', degrees: 180, trigram: '離', glyph: '☲', number: 9, lines: 5, element: '火', image: '火', group: '東四命' },
  { id: 'SW', label: '西南', degrees: 225, trigram: '坤', glyph: '☷', number: 2, lines: 0, element: '土', image: '地', group: '西四命' },
  { id: 'W', label: '西', degrees: 270, trigram: '兌', glyph: '☱', number: 7, lines: 3, element: '金', image: '澤', group: '西四命' },
  { id: 'NW', label: '西北', degrees: 315, trigram: '乾', glyph: '☰', number: 6, lines: 7, element: '金', image: '天', group: '西四命' },
]);

/** @typedef {typeof directions[number]} Direction */
/** @typedef {Direction['id']} DirectionId */

/** @param {number} degrees @param {number} radius */
export function polarPoint(degrees, radius) {
  const radians = degrees * Math.PI / 180;
  return { x: Math.sin(radians) * radius, y: -Math.cos(radians) * radius };
}

/**
 * Twenty-four mountains clockwise from 壬, three per trigram palace (地元, 天元, 人元).
 * `yang` is the Xuan Kong polarity: in 坎震離兌 the 地元 mountain is yang, in 乾坤艮巽 the 天元 and 人元 are yang.
 */
export const mountains = [...'壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥'].map((name, index) => {
  const palace = directions[Math.floor(index / 3)];
  const dragon = /** @type {0 | 1 | 2} */ (index % 3);
  return { name, index, degrees: (345 + index * 15) % 360, palace: palace.id, dragon,
    yang: palace.number % 2 === 1 ? dragon === 0 : dragon !== 0 };
});

/** @typedef {typeof mountains[number]} Mountain */
