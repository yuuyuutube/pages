import { personGlyph, personMark, relationLegend, relationLine } from '../../ui/bond-visuals.js';
import { el } from '../../ui/dom.js';
import { pairMotion } from '../../ui/pair-motion.js';

const ns = 'http://www.w3.org/2000/svg';

/** 元件樣本：位置固定、線條語意示範用，不代表任何人的計算結果。 @param {AbortSignal} signal */
export function bondSpecimen(signal) {
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 320 150');
  svg.setAttribute('class', 'bond-specimen');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', '合盤成形節拍樣本：A 就位、B 就位、兩盤靠近、揭示關係線');
  const place = (/** @type {'a' | 'b'} */ side, /** @type {number} */ x) => {
    const group = document.createElementNS(ns, 'g');
    const glyph = personGlyph(side, 26);
    glyph.setAttribute('x', String(x - 13));
    glyph.setAttribute('y', '62');
    group.append(glyph);
    return group;
  };
  const a = place('a', 34);
  const b = place('b', 286);
  const relations = [
    relationLine('shared', [50, 40], [270, 40]),
    relationLine('one-way', [50, 75], [270, 75], { source: 'a' }),
    relationLine('unknown', [50, 110], [270, 110]),
  ];
  svg.append(...relations, a, b);
  const motion = pairMotion({ a, b, relations }, signal);
  requestAnimationFrame(() => motion.start());
  return [el('p', { class: 'bond-specimen-people' }, personMark('a', '人物 A'), personMark('b', '人物 B')),
    el('div', { class: 'bond-specimen-stage' }, svg, motion.controls), relationLegend()];
}
