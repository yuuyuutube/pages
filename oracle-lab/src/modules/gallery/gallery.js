import { href } from '../../app/config.js';
import { directions } from '../../core/directions.js';
import { el, idFor } from '../../ui/dom.js';
import { segments } from '../../ui/fields.js';
import { icon } from '../../ui/icons.js';
import { trigramNotes, trigramVirtues } from '../directions/knowledge.js';
import { haabMonths } from '../maya/engine.js';
import { seals, tones } from '../maya/dreamspell/knowledge.js';
import { sealGlyph } from '../maya/dreamspell/seal-glyphs.js';
import { stars } from '../nine-star-ki/knowledge.js';
import { numberNotes } from '../numerology/knowledge.js';
import { collectSymbols } from './collection.js';

/** @typedef {import('./collection.js').Shelf} Shelf */
/** @typedef {{ key: string; name: string; meta: string; text: string; glyph?: Node }} Entry */

const colors = ['red', 'white', 'blue', 'yellow'];

/** 圖鑑各卷，內容全部取自各單元既有的知識庫。 @type {{ id: Shelf; name: string; source: string; link: import('../../app/config.js').RouteId; entries: () => Entry[] }[]} */
const shelves = [
  { id: 'star', name: '九星', source: '九星氣學的九星取象', link: 'nine-star-ki', entries: () => stars.map(({ name, element, image, text }, i) =>
    ({ key: String(i + 1), name, meta: `${i + 1} · 五行 ${element} · ${image}`, text })) },
  { id: 'seal', name: '20 圖騰', source: 'Dreamspell 太陽圖騰', link: 'maya', entries: () => seals.map(({ name, theme, note }, i) =>
    ({ key: String(i + 1), name: `${i + 1}. ${name}`, meta: theme, text: note, glyph: sealGlyph(i + 1) })) },
  { id: 'tone', name: '13 調性', source: 'Dreamspell 銀河音調', link: 'maya', entries: () => tones.map(({ name, theme, note }, i) =>
    ({ key: String(i + 1), name: `${i + 1}. ${name}`, meta: theme, text: note })) },
  { id: 'number', name: '生命數', source: '生命靈數的數字主題（含主數 11、22、33）', link: 'numerology',
    entries: () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33].map((value) =>
      ({ key: String(value), name: String(value), meta: `${value > 9 ? '主數 · ' : ''}${numberNotes[value].title}`, text: numberNotes[value].text })) },
  { id: 'trigram', name: '八卦', source: '八宅命卦的卦德與取象', link: 'directions', entries: () => directions.map(({ trigram, lines, image, element, label }) => ({
    key: trigram, name: `${trigram} · ${trigramVirtues[trigram].name}`, meta: `${image} · 五行 ${element} · 後天方位 ${label}`,
    text: `${trigramVirtues[trigram].text}${trigramNotes[trigram]}`,
    glyph: el('span', { class: 'trigram', 'aria-hidden': 'true' }, ...[2, 1, 0].map((bit) => el('i', { class: (lines >> bit) & 1 ? 'yang' : 'yin' }))) })) },
  { id: 'haab', name: 'Haab’ 月', source: '史實瑪雅曆 Haab’ 的 19 個月', link: 'maya', entries: () => haabMonths.map((name, i) => ({
    key: String(i), name, meta: `第 ${i + 1} 月 · ${i === 18 ? '5 日' : '20 日'}`,
    text: i === 18 ? '年末的 5 日，不屬於前面 18 個 20 日月。' : '月內日序從 0 起編到 19，換月時接下一月。' })) },
];

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  let shelf = /** @type {Shelf} */ ('star');
  const summary = el('p', { class: 'symbol-summary', 'aria-live': 'polite' });
  const list = el('ul', { class: 'symbol-list' });
  const note = el('p', { class: 'symbol-source' });
  const tabs = segments('圖鑑分類', shelves.map(({ id, name }) => ({ value: id, label: name })), shelf, (value) => {
    shelf = /** @type {Shelf} */ (value);
    render();
  });
  const heading = el('h2', { id: idFor('symbols') }, '符號');

  let counts = collectSymbols(store.current.profiles);
  function render() {
    const total = shelves.reduce((sum, item) => sum + item.entries().length, 0);
    const stamped = shelves.reduce((sum, item) => sum + item.entries().filter(({ key }) => counts.has(`${item.id}:${key}`)).length, 0);
    const people = store.current.profiles.length;
    summary.replaceChildren(el('strong', {}, `${stamped}／${total}`), people
      ? ` 個符號已蓋章。依這台裝置上的 ${people} 張生辰卡即時計算，不另外儲存。`
      : ' 個符號已蓋章。新增生辰卡後，卡片裡出現的九星、圖騰、調性、生命數、命卦與 Haab’ 月會自動蓋章。');
    const current = shelves.find(({ id }) => id === shelf) ?? shelves[0];
    heading.textContent = current.name;
    note.replaceChildren(`出處：${current.source}。`, el('a', { href: href(current.link) }, '到相關篇目'));
    list.replaceChildren(...current.entries().map(({ key, name, meta, text, glyph }) => {
      const count = counts.get(`${current.id}:${key}`) ?? 0;
      const seal = current.id === 'seal' ? colors[(Number(key) - 1) % 4] : undefined;
      return el('li', { class: 'symbol-card paper', 'data-stamped': count ? 'true' : undefined, 'data-color': seal },
        el('div', { class: 'symbol-head' }, glyph ?? null, el('h3', {}, name)),
        el('p', { class: 'symbol-meta' }, meta), el('p', {}, text),
        count ? el('span', { class: 'symbol-stamp' }, icon('check'), `已蓋章 · ${count} 張卡`) : el('span', { class: 'symbol-empty' }, '尚未出現'));
    }));
  }

  render();
  store.addEventListener('change', () => { counts = collectSymbols(store.current.profiles); render(); }, { signal });
  const node = el('section', { class: 'content-wrap symbol-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '符號圖鑑')),
    summary, tabs,
    el('section', { class: 'symbol-shelf', 'aria-labelledby': heading.id }, heading, note, list),
    el('p', { class: 'symbol-dev' }, el('a', { href: href('gallery-dev') }, '元件展示（開發用）')));
  return { node };
}
