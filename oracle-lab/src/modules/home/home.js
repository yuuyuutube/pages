import { bondApps } from '../../app/bond-apps.js';
import { chapters, href } from '../../app/config.js';
import { copy } from '../../app/copy.js';
import { kioskArt } from '../../ui/art.js';
import { el } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { stageNpc } from '../../ui/npc.js';

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  const art = kioskArt();
  // 邀請句每次說都換一個已開放的單元（生辰篇與緣分篇）。
  const units = [...chapters.filter((route) => route.load).map(({ name }) => name), ...bondApps.filter((app) => app.load).map(({ name }) => name)];
  const pick = (/** @type {string[]} */ list) => list[Math.floor(Math.random() * list.length)];
  const invite = () => pick(copy.invites).replace('{unit}', pick(units));
  const lines = store.active ? [copy.welcomeBack, invite, copy.home[2]] : [copy.home[0], copy.home[1], invite, copy.home[2]];
  const { bubble, clerk, books, bird, faces } = stageNpc(lines, art, signal, { tidbits: copy.tidbits, bird: copy.bird });
  const action = el('a', { class: 'button primary desk-action' });
  const updateAction = () => {
    const active = store.active;
    action.replaceChildren(el('span', {}, active ? '我的生辰卡' : '新增生辰卡'), icon('arrow'));
    action.href = href('profiles') + (active ? '' : '/new');
  };
  updateAction();
  store.addEventListener('change', updateAction, { signal });

  // 插畫會依螢幕比例留白，點擊區改用實際畫出來的位置對齊，手機上才不會點偏。
  const perspective = el('div', { class: 'desk-perspective' }, art, books, clerk, bird);
  /** @type {[HTMLElement | null, string][]} */
  const hotspots = [[books, '.book-prop'], [clerk, '.kiosk-clerk'], [bird, '.bird-prop']];
  const alignHotspots = () => {
    const frame = perspective.getBoundingClientRect();
    if (!frame.width) return;
    for (const [button, selector] of hotspots) {
      const shape = art.querySelector(selector);
      if (!button || !shape) continue;
      const box = shape.getBoundingClientRect();
      const pad = Math.max(0, (44 - box.height) / 2); // 手機上插畫很小，至少留 44px 高的點擊區
      Object.assign(button.style, { left: `${box.left - frame.left}px`, top: `${box.top - frame.top - pad}px`,
        width: `${box.width}px`, height: `${box.height + pad * 2}px` });
    }
  };
  const resize = new ResizeObserver(alignHotspots);
  resize.observe(perspective);
  signal.addEventListener('abort', () => resize.disconnect(), { once: true });

  const fittings = el('div', { class: 'desk-fittings', 'aria-hidden': 'true' },
    el('i'), el('i'), el('i'), el('i'));
  const curtains = el('div', { class: 'tent-curtains', 'aria-hidden': 'true' }, el('i'), el('i'));
  const incense = el('div', { class: 'tent-incense', 'aria-hidden': 'true' }, el('i'), el('i'), el('b'));
  const service = el('section', { class: 'desk', 'aria-label': '生辰櫃台' },
    fittings, el('div', { class: 'tent-canopy', 'aria-hidden': 'true' }), incense, curtains,
    perspective,
    el('div', { class: 'desk-greeting' }, ...faces, bubble),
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
  const bond = el('a', { href: href('bond'), class: 'chapter chapter-bond home-volume' },
    el('span', { class: 'chapter-glyph', 'aria-hidden': 'true' }, icon('handshake')),
    el('div', { class: 'chapter-caption' }, el('span', { class: 'chapter-name' }, '緣分篇'),
      el('span', { class: 'chapter-status' }, `${bondApps.filter(({ load }) => load).length}／${bondApps.length} 個應用已開放`)),
    el('span', { class: 'chapter-lock', 'aria-hidden': 'true' }, icon('arrow')));
  index.append(bond);
  const node = el('div', { class: 'home-layout' }, el('h1', { class: 'sr-only' }, '生辰篇'), service, index);
  return { node };
}
