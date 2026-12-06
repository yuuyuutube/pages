import { polarPoint } from '../../core/directions.js';
import { mansions } from './knowledge.js';

const halfTurn = Math.PI / 180;
const step = 360 / mansions.length;
const inner = 125;
const outer = 193;
const colors = { plain: '#eee5db', birth: '#c3d3c3', day: '#efd29c', both: '#cfc3dc', selected: '#57476b' };

const sectors = mansions.map((mansion, index) => {
  const angle = index * step;
  return { ...mansion, index, angle, start: angle - step / 2 + .8, end: angle + step / 2 - .8 };
});

/** @param {number} index @param {number} natal @param {number} day */
function tone(index, natal, day) {
  return index === natal && index === day ? 'both' : index === natal ? 'birth' : index === day ? 'day' : 'plain';
}

/** @param {number} degrees @param {number} radius */
function svgPoint(degrees, radius) {
  const { x, y } = polarPoint(degrees, radius);
  return `${x.toFixed(2)} ${y.toFixed(2)}`;
}

/** @param {number} start @param {number} end */
function band(start, end) {
  return `M${svgPoint(start, outer)} A${outer} ${outer} 0 0 1 ${svgPoint(end, outer)}
    L${svgPoint(end, inner)} A${inner} ${inner} 0 0 0 ${svgPoint(start, inner)} Z`;
}

/** @param {string} tag @param {Record<string,string|number>} attributes */
function svgElement(tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

/** @param {number} natal @param {number} day @param {(index: number) => void} onSelect */
export function renderRing(natal, day, onSelect) {
  const node = svgElement('svg', { viewBox: '-210 -210 420 420', role: 'img', 'aria-label': '宿曜二十七宿環', class: 'suyao-ring' });
  const base = svgElement('g', {});
  base.append(svgElement('circle', { r: 202, class: 'suyao-rim' }), svgElement('circle', { r: 116, class: 'suyao-rim' }));
  const bands = svgElement('g', {});
  const labels = svgElement('g', {});
  const marks = sectors.map(({ name, index, angle, start, end }) => {
    const bandNode = svgElement('path', { d: band(start, end), 'data-tone': tone(index, natal, day),
      'data-mansion': name, class: 'suyao-sector' });
    bandNode.addEventListener('click', () => onSelect(index));
    bands.append(bandNode);
    const { x, y } = polarPoint(angle, (inner + outer) / 2);
    const text = svgElement('text', { x, y, 'dominant-baseline': 'central', 'text-anchor': 'middle', class: 'suyao-ring-label' });
    text.textContent = name;
    labels.append(text);
    return bandNode;
  });
  const caption = svgElement('text', { y: -27, 'text-anchor': 'middle', class: 'suyao-ring-caption' });
  caption.textContent = '二十七宿';
  const selectedLabel = svgElement('text', { y: 24, 'text-anchor': 'middle', class: 'suyao-ring-name' });
  labels.append(caption, selectedLabel);
  node.append(base, bands, labels);
  return {
    node, layers: [base, bands, labels],
    /** @param {number} index */
    select(index) {
      marks.forEach((mark, i) => mark.classList.toggle('is-selected', i === index));
      selectedLabel.textContent = mansions[index].name + '宿';
    },
  };
}

/** @param {CanvasRenderingContext2D} ctx @param {number} natal @param {number} day */
export function paintRing(ctx, natal, day) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const { index, name, angle, start, end } of sectors) {
    const a = (start - 90) * halfTurn;
    const b = (end - 90) * halfTurn;
    ctx.beginPath();
    ctx.arc(0, 0, outer, a, b);
    ctx.arc(0, 0, inner, b, a, true);
    ctx.closePath();
    ctx.fillStyle = colors[tone(index, natal, day)];
    ctx.fill();
    const { x, y } = polarPoint(angle, (inner + outer) / 2);
    ctx.fillStyle = '#3c332e';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(name, x, y);
  }
  ctx.fillStyle = colors.selected;
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText(mansions[natal].name + '宿', 0, 6);
  ctx.font = '16px sans-serif';
  ctx.fillText('本命宿', 0, -34);
}
