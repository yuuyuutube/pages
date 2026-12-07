import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { lineThemes, missingPractices, numberNotes } from './knowledge.js';

/** @typedef {import('./engine.js').NumerologyResult['grid']} Grid */

/** @param {string} tag @param {Record<string, number | string>} attributes */
function shape(tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

/** @param {Grid} grid */
export function birthGridGraphic({ rows, lines }) {
  const cells = rows.flatMap((row, y) => row.map((cell, x) => ({ ...cell, x: 54 + x * 108, y: 54 + y * 108 })));
  const layout = new Map(cells.map((cell) => [cell.digit, cell]));
  const countLabel = cells.map(({ digit, count }) => count ? `${digit} 出現 ${count} 次` : `${digit} 為缺數`).join('、');
  const lineLabel = lines.length ? `完整連線 ${lines.map((line) => line.join('、')).join('；')}` : '沒有完整連線';
  const paper = '#fcfaf5';
  const ink = '#584968';
  const rule = '#cfc2b9';
  const chart = shape('svg', { viewBox: '0 0 324 324', width: 324, height: 324, class: 'num-nine-grid', role: 'img',
    'aria-label': '出生日期九宮格', 'aria-description': `${countLabel}。${lineLabel}。` });
  chart.append(shape('rect', { x: .5, y: .5, width: 323, height: 323, fill: paper, stroke: rule }),
    shape('path', { d: 'M108 9v306M216 9v306M9 108h306M9 216h306',
      fill: 'none', stroke: rule, 'stroke-width': .7, 'stroke-dasharray': '3 5' }));
  const strokes = lines.map((line) => {
    const start = layout.get(line[0]);
    const end = layout.get(line[2]);
    if (!start || !end) throw new Error('連線格位無效。');
    return shape('line', { x1: start.x, x2: end.x, y1: start.y, y2: end.y, pathLength: 100,
      stroke: '#9279a7', 'stroke-width': 3.6, 'stroke-linecap': 'round',
      class: 'num-grid-stroke', 'data-line': line.join('-') });
  });
  chart.append(...strokes);
  const rings = cells.flatMap(({ digit, count, x, y }) => {
    const group = shape('g', {});
    const contours = Array.from({ length: count }, (_, i) => shape('circle', { cx: x, cy: y, r: 19 + i * 4,
      fill: 'none', stroke: ink, 'stroke-width': 1.3,
      pathLength: 100, class: 'num-grid-ring', 'data-digit': digit, 'data-layer': i }));
    if (count) group.append(shape('circle', { cx: x, cy: y, r: 18 + count * 4, fill: paper }), ...contours);
    const label = shape('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central',
      fill: count ? ink : '#685a51', opacity: count ? 1 : .68, 'font-size': 22, 'font-weight': 650, 'font-family': 'system-ui, sans-serif' });
    label.textContent = String(digit);
    group.append(label);
    chart.append(group);
    return contours;
  });
  return { chart, rings, strokes };
}

/** @param {Grid} grid @param {AbortSignal} signal */
export function birthGrid(grid, signal) {
  const { rows, missing, lines } = grid;
  const { chart, rings, strokes } = birthGridGraphic(grid);
  const maxLayers = Math.max(...rows.flat().map(({ count }) => count));
  const motion = diagramMotion([...rings, ...strokes], signal, { replay: '重播九宮命盤', skip: '跳過九宮命盤動畫' },
    (layer, index) => {
      const ring = layer.hasAttribute('data-layer');
      const delay = ring ? Number(layer.getAttribute('data-layer')) * 145 : maxLayers * 145 + 170 + (index - rings.length) * 110;
      return layer.animate([{ strokeDasharray: '100 100', strokeDashoffset: '100' }, { strokeDasharray: '100 100', strokeDashoffset: '0' }],
        { delay, duration: ring ? 390 : 570, fill: 'both', easing: 'ease-out' });
    });
  const interpretations = lines.length ? el('ul', { class: 'num-grid-lines' }, ...lines.map((line) => {
    const info = lineThemes[line.join('-')];
    return el('li', {}, el('strong', {}, `${line.join('–')} · ${info.title}`), el('p', {}, info.text));
  })) : el('p', { class: 'num-meta' }, '這張命盤沒有橫、直、斜三格都出現的連線。');
  const gaps = el('div', { class: 'num-missing' }, el('h4', {}, '缺數'),
    el('p', { class: 'num-meta' }, '缺數是生日裡未出現的數字。點開號數可查看本站編寫的練習。'),
    ...missing.map((digit) => el('details', { class: 'num-missing-item' },
      el('summary', {}, el('strong', {}, digit), numberNotes[digit].title), el('p', {}, missingPractices[digit]))));
  const section = el('section', { class: 'paper num-birth-grid' },
    el('div', { class: 'num-header' }, el('h3', {}, '九宮命盤'), motion.controls),
    el('div', { class: 'num-birth-layout' },
      el('div', {}, chart, el('p', { class: 'num-meta' }, '一層外框代表在公曆生日出現一次。0 不入格。')),
      el('div', {}, el('h4', {}, '完整連線'), interpretations, gaps)));
  return { section, play: motion.start };
}
