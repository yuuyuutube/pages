import { bondApps } from './bond-apps.js';
import { chapters, href } from './config.js';
import { openDialog } from '../ui/dialog.js';
import { el, idFor } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { exploredIds, recordVisit, requirementLabel } from '../modules/home/progress.js';

// 探索進度：網站一載入就記錄目前與之後造訪的篇目（只存篇目 ID）。
recordVisit(location.hash);
window.addEventListener('hashchange', () => recordVisit(location.hash));

const chapterPreviews = /** @type {const} */ ([
  ['時序篇', 'TIME', 'timeline', ['萬年曆', '奇門時空儀', '傳統擇日', '日本吉日曆', '大六壬', '小六壬', '太乙神數', '金口訣', '三式合一', '個人命理日曆']],
  ['空間篇', 'SPACE', 'compass', ['玄空飛星', '陽宅風水模擬器', '3D 風水工作室', '多人住宅方位疊圖', '台灣五行地圖', '世界城市五行地圖']],
  ['占卜篇', 'RITUAL', 'card', ['塔羅', '塔羅關係百科', '雷諾曼卡', '易經金錢卦', '蓍草占卜', '六爻', '梅花易數', '盧恩符文', '西方地占術', '月老求籤', '日本御神籤', '擲筊']],
  ['宇宙篇', 'COSMOS', 'stars', ['即時天象觀測', '行星運行', '月相', '逆行', '太陽回歸盤', '月亮回歸盤', '太陽弧', '主限推運', '黃道釋放', '調波盤', '世俗占星', '占星地理學', '重置星盤']],
  ['萬象篇', 'SYNTHESIS', 'globe', ['百家命理會議室', '東西方命理交叉觀測所', '世界命理博物館', '個人時空風水系統', '人生時空地圖', '跨體系命理實驗室', '全體系 AI 解盤資料包', '個人玄學作業系統 ORACLE OS']],
]);
const longTermPreviews = /** @type {const} */ ([
  ['名數篇', 'NOMEN', 'pencil', ['姓名學', '漢字五行', '康熙筆畫', '三才五格', '數字能量', '鐵板神數', '邵子神數', '一掌經']],
  ['典籍篇', 'CODEX', 'book', ['六十四卦', '焦氏易林', '天干地支', '二十八宿', '星曜圖鑑', '五行生克', '古籍查詢', '各學派知識比較']],
  ['幻象篇', 'PHANTASMA', 'flask', ['生成藝術', '音樂互動', '遊戲', '動態雕塑', '原創角色生成器']],
]);

/** @param {string} name @param {HTMLElement[]} entries */
function group(name, entries) {
  const heading = el('h4', { id: idFor('chapter-group') }, name);
  return el('section', { 'aria-labelledby': heading.id }, heading,
    el('ul', { class: 'mega-chapter-list' }, ...entries.map((entry) => el('li', {}, entry))));
}

/** @param {readonly (readonly [string, string, string, readonly string[]])[]} volumes */
function volumeList(volumes) {
  // 預告項目收在各卷裡，摘要只寫「N 個構想」，點開才列清單。
  return el('div', { class: 'mega-preview-grid' }, ...volumes.map(([name, english, glyph, entries]) =>
    el('details', { class: 'mega-preview' },
      el('summary', { class: 'mega-chapter mega-volume' }, el('span', { class: 'chapter-glyph' }, icon(glyph)),
        el('span', {}, el('strong', {}, name), el('small', { lang: 'en' }, english),
          el('small', { class: 'mega-idea-count' }, `${entries.length} 個構想`)), icon('chevron')),
      group('即將開放', entries.map((entry) => el('div', { class: 'mega-preview-entry' }, entry, icon('lock')))))));
}

/** @param {string} title @param {HTMLElement} content */
function previewGroup(title, content) {
  const heading = el('h3', { id: idFor('chapter-previews') }, title);
  return el('section', { 'aria-labelledby': heading.id }, heading, content);
}

/** 目前使用的生辰卡：讀導覽列的人物鈕，切換時沿用導覽列的切換視窗。
 * @param {() => void} close */
function currentProfile(close) {
  const trigger = document.querySelector('.profile-trigger');
  const name = document.querySelector('.active-person-name')?.textContent ?? '訪客';
  const change = el('button', { type: 'button', class: 'button outline' }, icon('swap'), '換一張生辰卡');
  change.addEventListener('click', () => {
    close();
    if (trigger instanceof HTMLButtonElement) trigger.click();
  });
  return el('div', { class: 'mega-profile' }, icon('profile'),
    el('span', {}, el('small', {}, '目前使用'), el('strong', {}, name)), trigger ? change : null);
}

/** @param {import('./config.js').RouteId | undefined} active @param {AbortSignal | undefined} signal @param {HTMLElement} opener */
export function openChapterMenu(active, signal, opener) {
  const explored = new Set(exploredIds());
  // 連結名稱固定為篇目名；一句說明、資料需求與探索印章放在描述裡。
  const live = chapters.filter(({ load }) => load).map(({ id, name, icon: glyph, summary, requires }) => {
    const done = explored.has(id);
    const note = idFor('chapter-note');
    return el('a', {
      class: `mega-chapter mega-chapter-rich chapter-${id}`, href: href(id), 'aria-current': id === active ? 'page' : undefined,
      'aria-label': name, 'aria-describedby': note, 'data-explored': done ? 'true' : undefined,
    }, el('span', { class: 'chapter-glyph' }, icon(glyph)),
    el('span', { class: 'mega-chapter-text' }, el('span', {}, name),
      el('small', { id: note }, summary ?? '', el('span', { class: 'mega-tag' }, requirementLabel(requires)),
        done ? el('span', { class: 'mega-stamp' }, icon('check'), '已探索') : null)),
    icon('arrow'));
  });
  const upcoming = chapters.filter(({ load }) => !load).map(({ id, name, icon: glyph }) =>
    el('div', { class: `mega-chapter chapter-${id} mega-chapter-locked` },
      el('span', { class: 'chapter-glyph' }, icon(glyph)), el('span', {}, name), icon('lock')));
  const gallery = el('a', {
    class: 'button outline mega-gallery', href: href('gallery'), 'aria-current': active === 'gallery' ? 'page' : undefined,
  }, icon('book'), '符號圖鑑', icon('arrow'));
  const birth = el('h3', { class: 'mega-birth-title', id: idFor('birth-volume') }, '生辰篇', el('span', { lang: 'en' }, 'BIRTH'));
  const bondTitle = el('h3', { class: 'mega-birth-title', id: idFor('bond-volume') }, '緣分篇', el('span', { lang: 'en' }, 'BOND'));
  const current = location.hash.replace(/^#\/bond\/?/, '');
  const bondHub = el('a', { class: 'mega-chapter chapter-bond', href: href('bond'), 'aria-current': active === 'bond' && !current ? 'page' : undefined },
    el('span', { class: 'chapter-glyph' }, icon('handshake')), el('span', {}, '人物組合與群組'), icon('arrow'));
  const bondLive = bondApps.filter(({ load }) => load).map(({ id, name, icon: glyph }) =>
    el('a', { class: `mega-chapter bond-app-${id}`, href: `${href('bond')}/${id}`, 'aria-current': active === 'bond' && current === id ? 'page' : undefined },
      el('span', { class: 'chapter-glyph' }, icon(glyph)), el('span', {}, name), icon('arrow')));
  const bondUpcoming = bondApps.filter(({ load }) => !load).map(({ id, name, icon: glyph }) =>
    el('div', { class: `mega-chapter bond-app-${id} mega-chapter-locked` },
      el('span', { class: 'chapter-glyph' }, icon(glyph)), el('span', {}, name), icon('lock')));
  const content = el('nav', { class: 'dialog-body mega-chapters', 'aria-label': '所有篇目' },
    currentProfile(() => dialog.close()),
    el('p', { class: 'mega-progress' }, `已探索 ${explored.size}／${live.length} 個生辰篇目`),
    el('section', { class: 'mega-birth', 'aria-labelledby': birth.id }, birth,
      group('已開放', live), group('即將開放', upcoming)),
    el('section', { class: 'mega-birth mega-bond', 'aria-labelledby': bondTitle.id }, bondTitle,
      group('已開放', [bondHub, ...bondLive]), group('即將開放', bondUpcoming)),
    previewGroup('其他篇目預告', volumeList(chapterPreviews)), previewGroup('長期構想', volumeList(longTermPreviews)), gallery);
  const dialog = openDialog({ title: '展示所有篇目', content, sheet: true, signal, returnFocus: opener });
  dialog.classList.add('chapter-mega-dialog');
  content.querySelectorAll('a').forEach((link) => link.addEventListener('click', (event) => {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) dialog.close();
  }));
  return dialog;
}
