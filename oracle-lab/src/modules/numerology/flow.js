/** @typedef {import('./engine.js').NumerologyResult} NumerologyResult */

/** @param {string} tag @param {Record<string, number | string>} attributes */
function graphic(tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

/** @param {string | number} value @param {number} x @param {number} y @param {string} className */
function text(value, x, y, className) {
  const node = graphic('text', { x, y, class: className, 'text-anchor': 'middle' });
  node.textContent = String(value);
  return node;
}

/** @param {NumerologyResult} result */
export function lifePathFlow({ components, lifePath }) {
  const node = graphic('svg', { viewBox: '0 0 510 224', class: 'num-flow', role: 'img', 'aria-label': '生命數年月日三段加總圖' });
  const inputs = graphic('g', {});
  const reductions = graphic('g', {});
  const outcome = graphic('g', {});
  const labels = ['出生年', '出生月', '出生日'];
  components.forEach(({ initial, value, master }, index) => {
    const x = 87 + index * 168;
    inputs.append(graphic('rect', { x: x - 71, y: 10, width: 142, height: 89, rx: 3, class: 'num-flow-box' }),
      text(labels[index], x, 35, 'num-flow-caption'), text(initial, x, 70, 'num-flow-input'));
    reductions.append(graphic('line', { x1: x, x2: x, y1: 100, y2: 113, class: 'num-flow-connector' }),
      graphic('rect', { x: x - 39, y: 112, width: 78, height: 46, rx: 3, class: master ? 'num-flow-master' : 'num-flow-chip' }),
      text(value, x, 143, 'num-flow-number'),
      graphic('line', { x1: x, x2: 255, y1: 158, y2: 180, class: 'num-flow-connector' }));
  });
  outcome.append(graphic('rect', { x: 152, y: 180, width: 206, height: 35, rx: 3, class: 'num-flow-outcome' }),
    text(`${components.map(({ value }) => value).join(' + ')}  →  ${lifePath.value}`, 255, 203, 'num-flow-total'));
  node.append(inputs, reductions, outcome);
  return { node, layers: [inputs, reductions, outcome] };
}
