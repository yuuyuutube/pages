import { chapters, href } from '../../app/config.js';
import { copy } from '../../app/copy.js';
import { face, kioskArt } from '../../ui/art.js';
import { el } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { stageNpc } from '../../ui/npc.js';

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  const art = kioskArt();
  const lines = store.active ? [copy.welcomeBack, ...copy.home.slice(2)] : [...copy.home];
  const { bubble, clerk } = stageNpc(lines, art, signal);
  const action = el('a', { class: 'button primary desk-action' });
  const updateAction = () => {
    const active = store.active;
    action.replaceChildren(el('span', {}, active ? '我的生辰卡' : '新增生辰卡'), icon('arrow'));
    action.href = href('profiles') + (active ? '' : '/new');
  };
  updateAction();
  store.addEventListener('change', updateAction, { signal });

  const fittings = el('div', { class: 'desk-fittings', 'aria-hidden': 'true' },
    el('i'), el('i'), el('i'), el('i'));
  const curtains = el('div', { class: 'tent-curtains', 'aria-hidden': 'true' }, el('i'), el('i'));
  const incense = el('div', { class: 'tent-incense', 'aria-hidden': 'true' }, el('i'), el('i'), el('b'));
  const service = el('section', { class: 'desk', 'aria-label': '生辰櫃台' },
    fittings, el('div', { class: 'tent-canopy', 'aria-hidden': 'true' }), incense, curtains,
    el('div', { class: 'desk-perspective' }, art, clerk),
    el('div', { class: 'desk-greeting' }, face(), bubble),
    el('div', { class: 'counter' }, action));
  const homeChapters = chapters.filter((chapter) => chapter.load);
  const upcoming = chapters.length - homeChapters.length;
  const cards = homeChapters.map((chapter) =>
    el('li', {}, el('a', { href: href(chapter.id), class: `chapter chapter-${chapter.id}` },
      el('span', { class: 'chapter-glyph', 'aria-hidden': 'true' }, icon(chapter.icon)),
      el('span', { class: 'chapter-name' }, chapter.name),
      el('span', { class: 'chapter-lock', 'aria-hidden': 'true' }, icon('arrow')))));
  const preview = upcoming ? el('li', { class: 'chapter chapter-upcoming' },
    el('span', { class: 'chapter-glyph', 'aria-hidden': 'true' }, icon('gallery')),
    el('div', { class: 'chapter-caption' },
      el('span', { class: 'chapter-name', lang: 'en' }, `…and ${upcoming} more`),
      el('span', { class: 'chapter-status' }, '尚未開放')),
    el('span', { class: 'chapter-lock', 'aria-hidden': 'true' }, icon('lock'))) : null;
  const list = el('ul', { class: 'chapter-list' }, ...cards, preview);
  const index = el('section', { class: 'chapter-index', 'aria-labelledby': 'chapter-title' },
    el('h2', { id: 'chapter-title' }, '生辰篇目'), list);
  const node = el('div', { class: 'home-layout' }, el('h1', { class: 'sr-only' }, '生辰篇'), service, index);
  return { node };
}
