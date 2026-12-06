import { el } from './dom.js';
import { icon } from './icons.js';

/** @param {string} glyph @param {string} label @param {() => unknown} [action] @param {string} [classes] */
export function iconButton(glyph, label, action, classes = '') {
  const button = el('button', { type: 'button', class: `icon-button ${classes}`, title: label, 'aria-label': label }, icon(glyph));
  if (action) button.addEventListener('click', action);
  return button;
}

/** @param {string} glyph @param {string} label @param {string} href @param {string} [classes] */
export function iconLink(glyph, label, href, classes = '') {
  return el('a', { href, class: `icon-button ${classes}`, title: label, 'aria-label': label }, icon(glyph));
}

/** @param {string} label @param {string} [variant] @param {() => unknown} [action] */
export function button(label, variant = 'outline', action) {
  const node = el('button', { type: 'button', class: `button ${variant}` }, label);
  if (action) node.addEventListener('click', action);
  return node;
}
