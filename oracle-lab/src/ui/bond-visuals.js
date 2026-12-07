import { el } from './dom.js';

/** @typedef {import('../core/contracts.js').RelationLine} RelationLine */

const ns = 'http://www.w3.org/2000/svg';

/** @param {string} tag @param {Record<string, string | number>} attrs @param {...Node} children */
function svgEl(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** A 與 B 的識別同時靠形狀、線型與字母，不只靠顏色。顏色避開五行、四元素與 Dreamspell 四色。 */
export const personStyle = /** @type {const} */ ({
  a: { letter: 'A', shape: 'disc', dash: '', label: '實線・實心圓' },
  b: { letter: 'B', shape: 'diamond', dash: '7 4', label: '虛線・空心菱形' },
});

/** @param {'a' | 'b'} side @param {number} [size] */
export function personGlyph(side, size = 22) {
  const half = size / 2;
  const shape = side === 'a'
    ? svgEl('circle', { cx: half, cy: half, r: half - 1.5, class: 'person-shape' })
    : svgEl('path', { d: `M${half} 1.5 ${size - 1.5} ${half} ${half} ${size - 1.5} 1.5 ${half}Z`, class: 'person-shape' });
  const letter = svgEl('text', { x: half, y: half + 0.5, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'person-letter' });
  letter.textContent = personStyle[side].letter;
  return svgEl('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size, class: `person-glyph person-${side}`, 'aria-hidden': 'true' },
    shape, letter);
}

/** 人物識別標籤：圖形 + 字母 + 暱稱。暱稱一律以文字節點加入。
 * @param {'a' | 'b'} side @param {string} name */
export function personMark(side, name) {
  return el('span', { class: `person-mark person-${side}` }, personGlyph(side), el('span', { class: 'person-name' }, name));
}

/** 關係線語意表。線型、端點與透明度各自代表固定意義，不作為裝飾。 */
export const relationLines = /** @type {const} */ ([
  { kind: 'symmetric', label: '對稱關係', meaning: '雙方地位相同，交換 A/B 不變。墨色實線，無箭頭。' },
  { kind: 'one-way', label: '單向關係', meaning: '由一方指向另一方。線型跟隨出發者，箭頭指向接收者。' },
  { kind: 'two-way', label: '雙向關係', meaning: '雙方各自指向對方，兩條線分別帶各自的線型與箭頭。' },
  { kind: 'shared', label: '共同元素', meaning: '雙方擁有相同元素。雙線並行，中段實心節點。' },
  { kind: 'complementary', label: '互補結構', meaning: '一方的結構補上另一方的缺口。中段兩個半圓相扣。' },
  { kind: 'different', label: '相異結構', meaning: '同一位置上雙方不同，只作對照。淡色長虛線，中段斷開。' },
  { kind: 'multiple', label: '多重關係', meaning: '同一對元素間有多條規則成立。加粗並標示條數。' },
  { kind: 'unknown', label: '未知或缺資料', meaning: '缺少出生資料而無法判定。淺灰點線，中段問號。' },
]);

/** 畫一條關係線。from/to 為座標；source 指出單向關係的出發者。
 * @param {RelationLine} kind @param {[number, number]} from @param {[number, number]} to
 * @param {{ source?: 'a' | 'b'; count?: number; title?: string }} [options] */
export function relationLine(kind, from, to, { source = 'a', count = 2, title } = {}) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [nx, ny] = [-(y2 - y1) / length, (x2 - x1) / length];
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  const group = svgEl('g', { class: `relation relation-${kind}`, 'data-relation': kind });
  if (title) group.append(svgEl('title', {}, document.createTextNode(title)));
  /** @param {number} offset @param {string} cls @param {Record<string, string | number>} [extra] */
  const line = (offset, cls, extra = {}) => svgEl('line', {
    x1: x1 + nx * offset, y1: y1 + ny * offset, x2: x2 + nx * offset, y2: y2 + ny * offset, class: cls, ...extra,
  });
  /** @param {number} tipX @param {number} tipY @param {number} dx @param {number} dy @param {string} cls */
  const arrow = (tipX, tipY, dx, dy, cls) => {
    const [ux, uy] = [dx / length, dy / length];
    const back = 9;
    const wing = 4.5;
    return svgEl('path', {
      d: `M${tipX} ${tipY}L${tipX - ux * back + -uy * wing} ${tipY - uy * back + ux * wing}L${tipX - ux * back - -uy * wing} ${tipY - uy * back - ux * wing}Z`,
      class: cls,
    });
  };
  const gap = 14; // 端點留白，避免壓住人物標記
  const [gx, gy] = [(x2 - x1) / length * gap, (y2 - y1) / length * gap];
  if (kind === 'one-way') {
    const reverse = source === 'b';
    const [sx, sy, ex, ey] = reverse ? [x2, y2, x1 + gx, y1 + gy] : [x1, y1, x2 - gx, y2 - gy];
    group.append(svgEl('line', { x1: sx, y1: sy, x2: ex, y2: ey, class: `stroke-${source}` }),
      arrow(ex, ey, ex - sx, ey - sy, `head-${source}`));
  } else if (kind === 'two-way') {
    group.append(line(-3, 'stroke-a', { x2: x2 - gx + nx * -3, y2: y2 - gy + ny * -3 }),
      arrow(x2 - gx + nx * -3, y2 - gy + ny * -3, x2 - x1, y2 - y1, 'head-a'),
      line(3, 'stroke-b', { x1: x1 + gx + nx * 3, y1: y1 + gy + ny * 3 }),
      arrow(x1 + gx + nx * 3, y1 + gy + ny * 3, x1 - x2, y1 - y2, 'head-b'));
  } else if (kind === 'shared') {
    group.append(line(-2.5, 'stroke-a'), line(2.5, 'stroke-b'), svgEl('circle', { cx: mx, cy: my, r: 5, class: 'node-shared' }));
  } else if (kind === 'complementary') {
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    group.append(line(0, 'stroke-ink'),
      svgEl('g', { transform: `translate(${mx} ${my}) rotate(${angle})` },
        svgEl('path', { d: 'M-1 -6A6 6 0 0 0 -1 6Z', class: 'fill-a' }),
        svgEl('path', { d: 'M1 -6A6 6 0 0 1 1 6Z', class: 'fill-b' })));
  } else if (kind === 'different') {
    const cut = 8 / length;
    group.append(
      svgEl('line', { x1, y1, x2: mx - (x2 - x1) * cut, y2: my - (y2 - y1) * cut, class: 'stroke-faint' }),
      svgEl('line', { x1: mx + (x2 - x1) * cut, y1: my + (y2 - y1) * cut, x2, y2, class: 'stroke-faint' }));
  } else if (kind === 'multiple') {
    const badge = svgEl('text', { x: mx, y: my + 0.5, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'relation-count' });
    badge.textContent = `×${count}`;
    group.append(line(0, 'stroke-heavy'), svgEl('circle', { cx: mx, cy: my, r: 10, class: 'node-count' }), badge);
  } else if (kind === 'unknown') {
    const mark = svgEl('text', { x: mx, y: my + 0.5, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'relation-unknown-mark' });
    mark.textContent = '?';
    group.append(line(0, 'stroke-unknown'), svgEl('circle', { cx: mx, cy: my, r: 8, class: 'node-unknown' }), mark);
  } else {
    group.append(line(0, 'stroke-ink'));
  }
  return group;
}

/** 關係線圖例：每種語意畫一條 A→B 的範例線，並附文字說明。 */
export function relationLegend() {
  const items = relationLines.map(({ kind, label, meaning }) => {
    const svg = svgEl('svg', { viewBox: '0 0 160 40', class: 'relation-specimen', role: 'img', 'aria-label': label },
      relationLine(kind, [16, 20], [144, 20], { count: 3 }));
    const a = personGlyph('a', 18);
    const b = personGlyph('b', 18);
    return el('li', { class: 'relation-legend-item' },
      el('span', { class: 'relation-specimen-row', 'aria-hidden': 'true' }, a, svg, b),
      el('strong', {}, label), el('span', {}, meaning));
  });
  return el('ul', { class: 'relation-legend' }, ...items);
}

const exportedStyles = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'opacity',
  'font-size', 'font-weight', 'font-family', 'text-anchor', 'dominant-baseline', 'visibility'];

/** 匯出用：複製畫面上的 SVG，把計算後樣式寫進屬性，讓獨立圖片保有線型與顏色。
 * @param {SVGSVGElement} svg @returns {SVGSVGElement} */
export function standaloneSvg(svg) {
  const clone = /** @type {SVGSVGElement} */ (svg.cloneNode(true));
  const source = [svg, ...svg.querySelectorAll('*')];
  const target = [clone, ...clone.querySelectorAll('*')];
  source.forEach((node, index) => {
    const copy = target[index];
    if (!(copy instanceof SVGElement)) return;
    const computed = getComputedStyle(node);
    copy.setAttribute('style', exportedStyles.map((name) => `${name}:${computed.getPropertyValue(name)}`).join(';'));
    copy.removeAttribute('tabindex');
  });
  const box = svg.viewBox.baseVal;
  clone.setAttribute('xmlns', ns);
  clone.setAttribute('width', String(box.width));
  clone.setAttribute('height', String(box.height));
  return clone;
}
