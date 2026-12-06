import { circle } from '../../core/astronomy.js';
import { branches } from './engine.js';
import { bodies } from './knowledge.js';

/** @typedef {import('./engine.js').SevenChart} SevenChart */

const size = 490;
const origin = size / 2;
const paper = '#fcf9f1';
const ink = '#3b3446';
const violet = '#5c4b70';
const line = '#c9bcc4';

/** @param {string} tag @param {Record<string, string | number>} attributes */
function shape(tag, attributes) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

/** @param {number} angle @param {number} radius */
function point(angle, radius) {
  const radians = (angle - 90) * Math.PI / 180;
  return { x: origin + radius * Math.cos(radians), y: origin + radius * Math.sin(radians) };
}

/** @param {number} angle @param {number} inner @param {number} outer @param {string} stroke */
function tick(angle, inner, outer, stroke) {
  const start = point(angle, inner);
  const end = point(angle, outer);
  return shape('line', { x1: start.x, y1: start.y, x2: end.x, y2: end.y, stroke });
}

/** @param {string} value @param {{x:number, y:number}} position @param {number} [fontSize] @param {string} [fill] */
function label(value, position, fontSize = 15, fill = ink) {
  const node = shape('text', { ...position, fill, 'text-anchor': 'middle', 'dominant-baseline': 'central',
    'font-size': fontSize, 'font-family': 'system-ui, sans-serif', 'font-weight': 650 });
  node.textContent = value;
  return node;
}

/** @param {SevenChart['boundaries']} boundaries */
function mansionLabels(boundaries) {
  const centers = boundaries.map(({ longitude, width, mansion }) => ({ angle: circle(longitude + width / 2), mansion }))
    .sort((a, b) => a.angle - b.angle);
  const gaps = centers.map(({ angle }, index) => circle(angle - centers[(index + centers.length - 1) % centers.length].angle));
  const first = gaps.indexOf(Math.max(...gaps));
  const ordered = centers.slice(first).concat(centers.slice(0, first));
  let previous = -Infinity;
  return ordered.map(({ mansion, angle }) => {
    const offset = circle(angle - ordered[0].angle);
    const adjusted = Math.max(offset, previous + 6);
    previous = adjusted;
    return label(mansion, point(ordered[0].angle + adjusted, 211), 14, violet);
  });
}

/** @param {Omit<SevenChart, 'utc'>} chart @param {'本命' | '行運'} [mode] */
export function sevenChart({ boundaries, positions, ascendant }, mode = '本命') {
  const node = shape('svg', { viewBox: `0 0 ${size} ${size}`, width: size, height: size, class: 'seven-chart',
    role: 'img', 'aria-label': `七政四餘${mode}天度環`, 'aria-description': positions.map(({ id, branch, mansion }) => `${bodies[id].name}在${branch}宮${mansion}宿`).join('、') });
  const guide = shape('g', {});
  const stars = shape('g', {});
  guide.append(...[228, 194, 161].map((r, index) => shape('circle', { cx: origin, cy: origin, r, fill: index === 0 ? paper : 'none', stroke: line })));
  guide.append(...boundaries.map(({ longitude }) => tick(longitude, 194, 228, line)), ...mansionLabels(boundaries));
  branches.forEach((branch, index) => {
    guide.append(tick(index * 30, 161, 194, line), label(branch, point(index * 30 + 15, 176)));
  });
  guide.append(label(mode, point(0, 0), 25, violet), label('真黃道', { x: origin, y: origin + 27 }, 12, violet));
  if (ascendant) {
    const marker = point(ascendant.longitude, 157);
    guide.append(tick(ascendant.longitude, 147, 170, '#9f5937'), shape('circle', { cx: marker.x, cy: marker.y, r: 4, fill: '#9f5937' }));
  }
  /** @type {{x:number, y:number}[]} */
  const occupied = [];
  for (const { id, longitude, group } of positions) {
    const { name, glyph } = bodies[id];
    const shade = group === '七政' ? violet : '#8e503d';
    const marker = point(longitude, 161);
    const choices = [138, 114, 91, 68].map((r) => point(longitude, r));
    const spot = choices.find(({ x, y }) => occupied.every((other) => Math.hypot(other.x - x, other.y - y) >= 23))
      ?? point(longitude + (occupied.length % 2 ? 12 : -12), 78);
    occupied.push(spot);
    const entry = shape('g', { 'data-body': id });
    const title = shape('title', {});
    title.textContent = name;
    entry.append(title, shape('line', { x1: marker.x, y1: marker.y, x2: spot.x, y2: spot.y, stroke: shade, 'stroke-opacity': .5 }),
      shape('circle', { cx: spot.x, cy: spot.y, r: 11, fill: group === '七政' ? '#ede6ef' : '#f3e5dc', stroke: shade }), label(glyph, spot, 13, shade));
    stars.append(entry);
  }
  node.append(guide, stars);
  return { node, layers: [guide, stars] };
}
