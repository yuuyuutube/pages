import { chapters, href } from './config.js';
import { openDialog } from '../ui/dialog.js';
import { el, idFor } from '../ui/dom.js';
import { icon } from '../ui/icons.js';

/** @param {string} name @param {HTMLElement[]} entries */
function group(name, entries) {
  const heading = el('h3', { id: idFor('chapter-group') }, name);
  return el('section', { 'aria-labelledby': heading.id }, heading,
    el('ul', { class: 'mega-chapter-list' }, ...entries.map((entry) => el('li', {}, entry))));
}

/** @param {import('./config.js').RouteId | undefined} active @param {AbortSignal | undefined} signal @param {HTMLElement} opener */
export function openChapterMenu(active, signal, opener) {
  const live = chapters.filter(({ load }) => load).map(({ id, name, icon: glyph }) =>
    el('a', {
      class: `mega-chapter chapter-${id}`, href: href(id), 'aria-current': id === active ? 'page' : undefined,
    }, el('span', { class: 'chapter-glyph' }, icon(glyph)), el('span', {}, name), icon('arrow')));
  const upcoming = chapters.filter(({ load }) => !load).map(({ id, name, icon: glyph }) =>
    el('div', { class: `mega-chapter chapter-${id} mega-chapter-locked` },
      el('span', { class: 'chapter-glyph' }, icon(glyph)), el('span', {}, name), icon('lock')));
  const gallery = el('a', {
    class: 'button outline mega-gallery', href: href('gallery'), 'aria-current': active === 'gallery' ? 'page' : undefined,
  }, icon('gallery'), '元件展示', icon('arrow'));
  const content = el('nav', { class: 'dialog-body mega-chapters', 'aria-label': '所有篇目' },
    group('已開放', live), group('即將開放', upcoming), gallery);
  const dialog = openDialog({ title: '展示所有篇目', content, sheet: true, signal, returnFocus: opener });
  dialog.classList.add('chapter-mega-dialog');
  content.querySelectorAll('a').forEach((link) => link.addEventListener('click', (event) => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) dialog.close();
  }));
  return dialog;
}
