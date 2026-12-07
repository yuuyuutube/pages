// Original line drawings for ORACLE LAB, one per Dreamspell seal theme. They are not copies of the published Dreamspell glyph art.
/** @typedef {{ d: string; dots?: [number, number][] }} Glyph */

/** @type {Glyph[]} */
const glyphs = [
  { d: 'M4 28v-8c0-7.5 5-13 12-13 3 0 5 1 7 3l5 1.5-2.5 3.5H18c-1.5 1-1.5 2.5 0 3.5h9l-2.5 3.5H15c-3 0-5 2.5-5 6.5M12 8.5 9 3.5M17 7l1-4M22 14.5v1.3M24.5 18v-1.3', dots: [[15, 11.5]] },
  { d: 'M4 11h15a4 4 0 1 0-4-4M4 17h21a4 4 0 1 1-4 4M4 23h9' },
  { d: 'M6 27V14a10 10 0 0 1 20 0v13M3 27h26M19 10a5 5 0 1 0 3 8.5 4 4 0 0 1-3-8.5Z', dots: [[11.5, 15], [13, 21]] },
  { d: 'M16 28c-5 0-8-3-8-7s4-7 8-7 8 3 8 7-3 7-8 7ZM16 18v6M16 14V9m0 0c0-3 3-5 6-5 0 3-3 5-6 5Zm0 2.5c0-2.5-2.5-4-5-4 0 2.5 2.5 4 5 4Z' },
  { d: 'M20 12c-2.5 0-3.5-1.5-3.5-3.5S19 5 22.5 5 28 6.5 28 8.5 25 12 20 12c-6 0-10 2-10 5.5s4 4.5 8 5 6 2 6 4-2.5 3.5-6 3.5H6M28 8.5h2l1-1M30 8.5l1 1M12.5 17.5l1.5 1M19.5 23.5l1 1.5', dots: [[23, 8]] },
  { d: 'M3 20h26M5 20c3-9 19-9 22 0M9 20v-5.5M16 20v-7M23 20v-5.5M6 25c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0' },
  { d: 'M10 28c-2.5-2-3-5-3-8v-8.5a1.5 1.5 0 0 1 3 0V16V8a1.5 1.5 0 0 1 3 0v7V7a1.5 1.5 0 0 1 3 0v8V8.5a1.5 1.5 0 0 1 3 0V18l2.5-3a1.6 1.6 0 0 1 2.6 1.9L20 24c-1 2.5-3 4-5.5 4Z' },
  { d: 'M16 3l2.1 7.9 7.1-4.1-4.1 7.1L29 16l-7.9 2.1 4.1 7.1-7.1-4.1L16 29l-2.1-7.9-7.1 4.1 4.1-7.1L3 16l7.9-2.1-4.1-7.1 7.1 4.1Z' },
  { d: 'M18 4a12 12 0 1 0 10 18 9.5 9.5 0 0 1-10-18ZM22 8c2 3 3 4.5 3 6a3 3 0 0 1-6 0c0-1.5 1-3 3-6Z' },
  { d: 'M8 27V15L6 7l6 4h6l6 3 4 3v2l-6 2h-5l-2 6', dots: [[18, 15], [27.5, 17.5]] },
  { d: 'M16 5c-5 0-8 4-8 9 0 6 3.5 10 8 10s8-4 8-10c0-5-3-9-8-9ZM8 11a3 3 0 1 0 0 6M24 11a3 3 0 1 1 0 6M11 18c0-2.5 2-3.5 5-3.5s5 1 5 3.5-2 4-5 4-5-1.5-5-4ZM11 10.5c1.5-1.5 3.5-1.5 5 0 1.5-1.5 3.5-1.5 5 0M14 19.5h4', dots: [[13.5, 12.5], [18.5, 12.5]] },
  { d: 'M16 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM16 10v10M6 11l10 4 10-4M16 20l-5 8M16 20l5 8' },
  { d: 'M3 13a13 9 0 0 1 26 0M18 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM17 18.5l-1.5 5 3 5M15.5 23.5l-3.5 4.5M12.5 20.5l4-1.5 3.5 2.5', dots: [[9, 8], [23, 7.5]] },
  { d: 'M6 18h20L16 3ZM16 9.5v4M14 11.5h4M9 23c2 2.5 4.5 3.5 7 3.5s5-1 7-3.5M12 26.5l-1 2M16 27.5v2M20 26.5l1 2' },
  { d: 'M16 4.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM17.6 7.5l1.6 1M16 9.2c-1.5 0-2.5 1-2.5 2.5V20l2.5 5 2.5-5v-8.3c0-1.5-1-2.5-2.5-2.5ZM13.5 13C9 11 5 11 2 13l3 1-2 2h4l-1 2.5 4-1.5 2 2M18.5 13c4.5-2 8.5-2 11.5 0l-3 1 2 2h-4l1 2.5-4-1.5-2 2M14 25l2 3 2-3' },
  { d: 'M7 9h13v8c0 5-3 8-6.5 10C10 25 7 22 7 17ZM25 3v26M23 6l2-3 2 3M11.5 13.5a2 2 0 1 1 3 1.7c-1 .6-1 1.1-1 2.3', dots: [[13.5, 21]] },
  { d: 'M16 4a12 12 0 1 0 0 24 12 12 0 0 0 0-24ZM4 16h24M16 4c-4 3.5-5 8-5 12s1 8.5 5 12M16 4c4 3.5 5 8 5 12s-1 8.5-5 12M16 1v1.5M16 29.5V31M1 16h1.5M29.5 16H31' },
  { d: 'M16 3c-5 0-8 4-8 9s3 9 8 9 8-4 8-9-3-9-8-9ZM16 21v7M12.5 29h7M12 10l3-3M12.5 14l6-6' },
  { d: 'M9 19a5 5 0 0 1 .8-9.9A7 7 0 0 1 23 9a5 5 0 0 1 0 10M17.5 15l-4 6h4l-2 7 6-9h-4l2-4M9 22.5l-1.5 3.5M25 22.5l-1.5 3.5' },
  { d: 'M16 10a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.8l2.1 2.1M23.1 23.1l2.1 2.1M6.8 25.2l2.1-2.1M23.1 8.9l2.1-2.1' },
];

/** @param {number} seal 1–20 @returns {SVGSVGElement} */
export function sealGlyph(seal) {
  const namespace = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(namespace, 'svg');
  svg.setAttribute('viewBox', '0 0 32 32');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', 'icon ds-seal-glyph');
  const glyph = glyphs[seal - 1];
  const path = document.createElementNS(namespace, 'path');
  path.setAttribute('d', glyph.d);
  svg.append(path);
  for (const [cx, cy] of glyph.dots ?? []) {
    const dot = document.createElementNS(namespace, 'circle');
    dot.setAttribute('cx', String(cx));
    dot.setAttribute('cy', String(cy));
    dot.setAttribute('r', '1.3');
    dot.setAttribute('class', 'ds-seal-dot');
    svg.append(dot);
  }
  return svg;
}

export const sealGlyphCount = glyphs.length;
