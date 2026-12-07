import { polarPoint } from '../../core/directions.js';
import { dayNames } from './engine.js';

/** @typedef {import('./engine.js').MayaDay} MayaDay */

const svgNS = 'http://www.w3.org/2000/svg';
const ink = '#284336';
const rosewood = '#944d32';

/** @template {keyof SVGElementTagNameMap} T @param {T} name @param {Record<string, string | number>} attrs @param {...(SVGElement | string)} children */
function shape(name, attrs, ...children) {
  const node = document.createElementNS(svgNS, name);
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
  node.append(...children);
  return node;
}

/** @param {...SVGElement} children */
const centered = (...children) => shape('g', { transform: 'translate(159 159)' }, ...children);

/** @param {number} start @param {number} end @param {number} radius */
function arc(start, end, radius) {
  const a = polarPoint(start, radius);
  const b = polarPoint(end, radius);
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 0 1 ${b.x} ${b.y}`;
}

/** @param {number} value */
function mayaNumber(value) {
  const group = shape('g', {});
  const bars = Math.floor(value / 5);
  const dots = value % 5;
  const top = -(bars * 5 + (dots ? 5 : 0)) / 2;
  for (let i = 0; i < dots; i++) {
    group.append(shape('circle', { cx: (i - (dots - 1) / 2) * 4.4, cy: top + 1.5, r: 1.65 }));
  }
  for (let i = 0; i < bars; i++) {
    group.append(shape('rect', { x: -9, y: top + (dots ? 5 : 0) + i * 5, width: 18, height: 2.8, rx: 1.4 }));
  }
  return group;
}

/** @param {MayaDay} day */
export function calendarWheel(day) {
  const angles = [-360 * day.haab.index / 365, -18 * day.tzolkin.index, -360 * (day.tzolkin.number - 1) / 13];
  const months = shape('g', {});
  for (let index = 0; index <= 18; index++) {
    const first = index * 20;
    const next = Math.min(first + 20, 365);
    const d = arc(first * 360 / 365 + 0.35, next * 360 / 365 - 0.35, 137);
    const active = index === day.haab.monthIndex;
    const fill = index === 18 ? '#aa6040' : index % 2 ? '#d5bd98' : '#e2cda9';
    months.append(shape('path', { d, fill: 'none', stroke: active ? rosewood : fill, 'stroke-width': active ? 18 : 15 }));
  }
  const mark = polarPoint(day.haab.index * 360 / 365, 137);
  months.append(shape('circle', { cx: mark.x, cy: mark.y, r: 2.6, fill: '#fff8e8', 'data-index-mark': 'haab' }));
  const names = shape('g', {},
    ...dayNames.map((name, index) => {
      const active = index === day.tzolkin.index;
      return shape('g', { transform: `rotate(${index * 18})` },
        shape('circle', { cx: 0, cy: -108, r: active ? 6 : 2, fill: active ? ink : '#819381',
          ...(active ? { 'data-index-mark': 'day-name' } : {}) }),
        shape('text', { x: 0, y: -94, 'font-size': 7.7, 'font-weight': active ? 700 : 500 }, name));
    }));
  const numbers = shape('g', {},
    ...Array.from({ length: 13 }, (_, i) => shape('g', {
      transform: `rotate(${i * 360 / 13}) translate(0 -72)`, fill: i + 1 === day.tzolkin.number ? rosewood : '#706448',
      ...(i + 1 === day.tzolkin.number ? { 'data-index-mark': 'day-number' } : {}),
    }, mayaNumber(i + 1))));
  const layers = [months, names, numbers].map((ring, i) => shape('g', { class: 'maya-wheel-ring' },
    shape('g', { transform: `rotate(${angles[i]} 159 159)` }, centered(ring))));
  const node = shape('svg', { class: 'maya-wheel', viewBox: '0 0 318 318', width: 318, height: 318, role: 'img', 'text-anchor': 'middle',
    'font-family': 'system-ui, sans-serif', fill: ink,
    'aria-label': `瑪雅曆輪，Tzolk’in ${day.tzolkin.label}，Haab’ ${day.haab.label}` },
  centered(
    shape('circle', { cx: 0, cy: 0, r: 151, fill: '#f4eddf', stroke: '#d5c5a8' }),
    shape('circle', { cx: 0, cy: 0, r: 107, fill: 'none', stroke: '#dce6d9', 'stroke-width': 29 }),
    shape('circle', { cx: 0, cy: 0, r: 72, fill: 'none', stroke: '#ebdfc7', 'stroke-width': 21 })),
  ...layers,
  centered(
    shape('circle', { cx: 0, cy: 0, r: 51, fill: '#faf5ea', stroke: '#b9ac91' }),
    shape('text', { x: 0, y: -3, 'font-size': 14, 'font-weight': 750 }, day.tzolkin.label),
    shape('text', { x: 0, y: 17, 'font-size': 10.5 }, day.haab.label),
    shape('path', { d: 'M -5 -156 L 5 -156 L 0 -146 Z', fill: rosewood })));
  return { node, layers };
}

/** @param {MayaDay} day @param {MayaDay | undefined} previous */
export function ringOffsets(day, previous) {
  if (!previous) return [62, 80, 105];
  const distance = day.kin - previous.kin;
  return [365, 20, 13].map((length) => {
    const span = (distance % length + length) % length;
    return (span > length / 2 ? span - length : span) * 360 / length;
  });
}
