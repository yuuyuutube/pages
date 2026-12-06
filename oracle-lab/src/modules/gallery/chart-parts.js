import { directions } from '../../core/directions.js';
import { el } from '../../ui/dom.js';

/** @param {string} label @param {string[]} [children] */
export function pillar(label, children = []) {
  return el('li', { class: 'pillar' }, el('span', { class: 'pillar-label' }, label),
    ...children.map((item) => el('span', { class: 'pillar-glyph' }, item)));
}

/** @param {string} label @param {string} glyph @param {string} [tone] */
export function labelChip(label, glyph, tone) {
  return el('span', { class: 'label-chip', 'data-tone': tone }, el('b', {}, glyph), el('span', {}, label));
}

/** @param {number} size @param {string[]} labels */
export function palaceGrid(size, labels) {
  return el('ul', { class: `palace-grid palace-${size}`, 'aria-label': size === 3 ? '九宮格' : '十二宮格線' },
    ...labels.map((label) => el('li', {}, label)));
}

export function compass() {
  return el('div', { class: 'compass', role: 'img', 'aria-label': '八方羅盤。上北、右東、下南、左西。' },
    ...directions.map(({ label }) => el('span', { class: 'direction', 'aria-hidden': 'true' }, label)),
    el('div', { class: 'compass-pin', 'aria-hidden': 'true' }, el('i'), el('i')));
}
