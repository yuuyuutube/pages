import { el } from '../../ui/dom.js';

/** 方位標記的圖形：每種標記用不同形狀，再加文字，不只靠顏色區分。 */
const shapes = /** @type {Record<string, string>} */ ({
  五黃殺: 'M3 3h10v10H3z',
  暗劍殺: 'M8 2l6 6-6 6-6-6z',
  本命殺: 'M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3z',
  本命的殺: 'M8 3a5 5 0 1 0 0 10A5 5 0 0 0 8 3zm0 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
  月命殺: 'M8 2l6 11H2z',
  月命的殺: 'M8 2l6 11H2zm0 4.2L5.3 11h5.4z',
  歲破: 'M3 4.4 4.4 3 8 6.6 11.6 3 13 4.4 9.4 8 13 11.6 11.6 13 8 9.4 4.4 13 3 11.6 6.6 8z',
});
shapes.月破 = shapes.歲破;
shapes.日破 = shapes.歲破;

/** @param {string} name */
export function markerShape(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'ki-mark-shape');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', shapes[name] ?? shapes.五黃殺);
  path.setAttribute('fill-rule', 'evenodd');
  svg.append(path);
  return svg;
}

/** @param {string} name */
export const markerChip = (name) => el('span', { class: 'ki-mark', 'data-mark': name }, markerShape(name), name);

/** 盤面圖例：只列這張盤實際出現的標記。 @param {string[]} names */
export function markerLegend(names) {
  const unique = [...new Set(names)];
  return el('p', { class: 'ki-mark-legend' }, unique.length
    ? el('span', {}, '盤上標記：', ...unique.map(markerChip))
    : '這張盤的八方沒有列出的方位標記。', ' 標記依傳統定義計算，本站只標出位置，不作吉凶判讀。');
}
