import { angularDifference } from '../../core/astronomy.js';
import { signs } from './knowledge.js';
import { planetPaths, zodiacPaths } from './symbols.js';

/** @typedef {import('./engine.js').NatalChart} NatalChart */
/** @typedef {import('../../core/astronomy.js').BodyId} BodyId */

const center = 260;

/**
 * @template {keyof SVGElementTagNameMap} Tag
 * @param {Tag} tag
 * @param {Record<string, string | number>} attributes
 */
function graphic(tag, attributes = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  return node;
}

/** @param {number} longitude @param {number} radius @param {number} origin */
function point(longitude, radius, origin) {
  const angle = (longitude - origin) * Math.PI / 180;
  return { x: center - radius * Math.cos(angle), y: center + radius * Math.sin(angle) };
}

/** @param {SVGElement} group @param {string} label @param {{x:number,y:number}} at @param {string} className */
function labelAt(group, label, at, className) {
  const text = graphic('text', { x: at.x, y: at.y, class: className,
    'text-anchor': 'middle', 'dominant-baseline': 'central' });
  text.textContent = label;
  group.append(text);
}

/** @param {SVGElement} group @param {string} path @param {{x:number,y:number}} at @param {number} size @param {string} className */
function symbolAt(group, path, at, size, className) {
  group.append(graphic('path', {
    d: path, class: className, transform: `translate(${at.x - size / 2} ${at.y - size / 2}) scale(${size / 24})`,
    fill: 'none', stroke: '#3d324b', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }));
}

/** @param {SVGElement} group @param {{x:number,y:number}} from @param {{x:number,y:number}} to @param {string} className */
function ray(group, from, to, className) {
  const line = graphic('line', { x1: from.x, y1: from.y, x2: to.x, y2: to.y, class: className });
  group.append(line);
  return line;
}

/** @param {NatalChart} chart @param {(id: BodyId) => void} onSelect @param {string} [title] chart name for the accessible label */
export function wheel(chart, onSelect, title) {
  const origin = chart.angles?.ascendant ?? 0;
  const zodiac = !chart.zodiac || chart.zodiac === 'tropical' ? '熱帶' : '恆星黃道';
  const svg = graphic('svg', { class: 'astro-wheel', viewBox: '0 0 520 520', role: 'img',
    'aria-label': chart.angles ? `${title ?? zodiac + '本命星盤'}，上升點在左側` : `${title ?? zodiac + '黃道'}與地心星體位置` });
  const signsLayer = graphic('g');
  const cusps = graphic('g');
  const aspects = graphic('g');
  const bodies = graphic('g');
  svg.append(signsLayer, cusps, aspects, bodies);
  signsLayer.append(graphic('circle', { cx: center, cy: center, r: 248, class: 'astro-wheel-surface' }));
  for (let index = 0; index < 12; index++) {
    const longitude = index * 30;
    const outer = point(longitude, 248, origin);
    const endOuter = point(longitude + 30, 248, origin);
    const inner = point(longitude, 207, origin);
    const endInner = point(longitude + 30, 207, origin);
    const band = graphic('path', {
      d: `M ${outer.x} ${outer.y} A248 248 0 0 0 ${endOuter.x} ${endOuter.y} L${endInner.x} ${endInner.y}
        A207 207 0 0 1 ${inner.x} ${inner.y} Z`,
      class: 'astro-sign-band', 'data-element': signs[index].element,
    });
    signsLayer.append(band);
    symbolAt(signsLayer, zodiacPaths[index], point(longitude + 15, 228, origin), 24, 'astro-sign-symbol');
  }
  for (let degree = 0; degree < 360; degree += 5) {
    ray(signsLayer, point(degree, 207, origin), point(degree, degree % 30 === 0 ? 192 : 201, origin), 'astro-tick');
  }
  signsLayer.append(graphic('circle', { cx: center, cy: center, r: 188, class: 'astro-inner-ring' }),
    graphic('circle', { cx: center, cy: center, r: 103, class: 'astro-inner-ring' }));

  for (const { number, longitude, span } of chart.cusps) {
    ray(cusps, point(longitude, 103, origin), point(longitude, 188, origin), 'astro-house-line');
    labelAt(cusps, String(number), point(longitude + span / 2, 115, origin), 'astro-house-symbol');
  }
  if (chart.angles) {
    for (const [name, longitude] of [['ASC', chart.angles.ascendant], ['MC', chart.angles.midheaven]]) {
      const degree = Number(longitude);
      ray(cusps, point(degree, 188, origin), point(degree, 207, origin), 'astro-axis-line');
      labelAt(cusps, String(name), point(degree, 194, origin), 'astro-axis-symbol');
    }
  }
  const { branches, glyphs } = drawPlacements();

  function drawPlacements() {
    const branches = chart.aspects.flatMap(({ from, to, id }) => {
      const first = chart.bodies.find((body) => body.id === from);
      const second = chart.bodies.find((body) => body.id === to);
      if (!first || !second || id === 'conjunction') return [];
      const line = ray(aspects, point(first.longitude, 99, origin), point(second.longitude, 99, origin), `astro-aspect-line aspect-${id}`);
      return [{ from, to, line }];
    });
    /** @type {number[][]} */
    const lanes = [];
    const glyphs = chart.bodies.map(({ id, longitude }) => {
      let lane = lanes.findIndex((occupied) => occupied.every((other) => Math.abs(angularDifference(longitude, other)) > 11));
      if (lane === -1) lane = lanes.push([]) - 1;
      lanes[lane].push(longitude);
      const group = graphic('g', { class: 'astro-wheel-body', 'data-planet': id });
      const at = point(longitude, 173 - lane * 19, origin);
      ray(group, point(longitude, 188, origin), at, 'astro-leader');
      group.append(graphic('circle', { cx: at.x, cy: at.y, r: 13 }));
      symbolAt(group, planetPaths[id], at, 18, 'astro-planet-symbol');
      group.addEventListener('click', () => onSelect(id));
      bodies.append(group);
      return { id, group };
    });
    return { branches, glyphs };
  }

  /** @param {BodyId | null} first @param {BodyId | null} [second] */
  function emphasize(first, second = null) {
    glyphs.forEach(({ id, group }) => group.classList.toggle('is-selected', id === first || id === second));
    branches.forEach(({ from, to, line }) => {
      const linked = second ? (from === first && to === second) || (to === first && from === second)
        : from === first || to === first;
      line.classList.toggle('is-linked', linked);
    });
  }

  /** 一組星體一起標亮，兩端都在組內的相位線才連起來。 @param {BodyId[]} ids */
  function emphasizeGroup(ids) {
    const set = new Set(ids);
    glyphs.forEach(({ id, group }) => group.classList.toggle('is-selected', set.has(id)));
    branches.forEach(({ from, to, line }) => line.classList.toggle('is-linked', set.has(from) && set.has(to)));
  }
  return { svg, layers: [signsLayer, cusps, bodies, aspects], emphasize, emphasizeGroup };
}
