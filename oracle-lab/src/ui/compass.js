import { directions, polarPoint } from '../core/directions.js';
import { el } from './dom.js';

/** @typedef {import('../core/directions.js').DirectionId} DirectionId */
/** @typedef {{ id: DirectionId; heading: string; detail: string; tone?: string }} CompassPoint */

/**
 * Eight selectable bearings, clockwise from north.
 * @param {readonly CompassPoint[]} points
 * @param {HTMLElement} center
 * @param {DirectionId} initial
 * @param {(id: DirectionId) => void} onSelect
 */
export function directionCompass(points, center, initial, onSelect) {
  const face = el('div', { class: 'direction-compass-face', 'aria-hidden': 'true' });
  const needle = el('div', { class: 'direction-compass-needle', 'aria-hidden': 'true' });
  const hub = el('div', { class: 'direction-compass-hub', 'aria-hidden': 'true' }, center);
  const node = el('div', { class: 'direction-compass', role: 'group', 'aria-label': '八方羅盤，北方在上' }, face, needle, hub);
  const entries = directions.flatMap((direction) => {
    const point = points.find(({ id }) => id === direction.id);
    if (!point) return [];
    const { x, y } = polarPoint(direction.degrees, 35);
    const control = el('button', {
      type: 'button', class: 'direction-compass-point', 'aria-label': `${point.heading} ${point.detail}`,
      'data-tone': point.tone, 'data-direction': point.id,
    }, el('strong', {}, point.heading), el('small', {}, point.detail));
    control.style.left = `${50 + x}%`;
    control.style.top = `${50 + y}%`;
    control.addEventListener('click', () => choose(point.id));
    node.append(control);
    return [{ direction, control }];
  });

  /** @param {DirectionId} id */
  function select(id) {
    for (const { direction, control } of entries) {
      const active = direction.id === id;
      control.setAttribute('aria-pressed', String(active));
      control.tabIndex = active ? 0 : -1;
      if (active) needle.style.transform = `rotate(${direction.degrees}deg)`;
    }
  }

  /** @param {DirectionId} id */
  function choose(id) {
    select(id);
    onSelect(id);
  }

  entries.forEach(({ control }, index) => {
    control.addEventListener('keydown', (event) => {
      const offset = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[event.key];
      if (!offset) return;
      event.preventDefault();
      const next = entries[(index + offset + entries.length) % entries.length];
      choose(next.direction.id);
      next.control.focus();
    });
  });
  select(initial);
  return { node, face, hub, needle, points: entries.map(({ control }) => control) };
}
