import { iconButton } from '../../ui/buttons.js';
import { confirmAction } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, picker, segments } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { speech } from '../../ui/npc.js';
import { compass, labelChip, palaceGrid } from './chart-parts.js';
import { stampPreview } from './stamp-preview.js';
import { bondSpecimen } from './bond-specimen.js';

/** @param {import('../../app/config.js').PageContext} context */
export function mount(context) {
  const { signal } = context;
  const buttons = el('div', { class: 'inline-tools' },
    iconButton('info', '開啟確認視窗樣本', () => confirmAction({
      title: '確認視窗', message: '這是一張練習卡，要蓋個章嗎？', submit: '好', signal,
      run: () => announce('章蓋正囉！'),
    })),
    el('button', { class: 'button outline', type: 'button', disabled: true }, '停用'));
  const legend = el('ul', { class: 'element-legend', 'aria-label': '五行資料圖例' },
    ...['木', '火', '土', '金', '水'].map((element, index) =>
      el('li', {}, labelChip(element, ['甲', '丙', '戊', '庚', '壬'][index], ['wood', 'fire', 'earth', 'metal', 'water'][index]))));
  const controlCard = group('操作元件', buttons,
    picker('顯示位置', [{ value: '', label: '未選擇' }, { value: 'top', label: '上方' }, { value: 'bottom', label: '下方' }], '',
      (value) => {
        if (value === 'top') stars.before(legend);
        else stars.after(legend);
      }, signal).node,
    segments('圖例排列', [{ value: 'row', label: '橫排' }, { value: 'column', label: '直排' }], 'row',
      (value) => { legend.classList.toggle('is-column', value === 'column'); }),
    checkbox('顯示圖例', true, (shown) => { legend.hidden = !shown; }));
  const definition = el('details', { class: 'term' }, el('summary', {}, '什麼是地支？'),
    el('p', {}, '子至亥共十二支。傳統曆法會搭配天干記年、月、日、時。'));
  const stars = el('div', { class: 'chip-line' }, labelChip('天干', '甲'), labelChip('地支', '子'), labelChip('星曜', '紫微'));
  const bagua = el('ul', { class: 'bagua', 'aria-label': '八卦符號' },
    ...['乾', '兌', '離', '震', '巽', '坎', '艮', '坤'].map((name, index) => el('li', {},
      el('span', { class: 'trigram', 'aria-hidden': 'true' },
        ...[0, 1, 2].map((bit) => el('i', { class: ((7 - index) >> bit) & 1 ? 'yang' : 'yin' }))),
      el('span', {}, name))));
  const palaces = palaceGrid(4, ['巳', '午', '未', '申', '辰', '酉', '卯', '戌', '寅', '丑', '子', '亥']);
  const square = palaceGrid(3, ['巽', '離', '坤', '震', '中', '兌', '艮', '坎', '乾']);
  const timeline = el('ol', { class: 'example-timeline', 'aria-label': '時間軸欄位樣本' },
    ...['起點', '選取時間', '終點'].map((label, index) => el('li', { 'data-selected': index === 1 ? true : undefined },
      el('span', {}, label))));
  const node = el('section', { class: 'content-wrap gallery-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '元件展示')),
    speech('這是開發用的元件樣本，借你玩一下～'),
    el('p', {}, el('a', { class: 'button outline', href: '#/gallery' }, '回到符號圖鑑')),
    el('div', { class: 'gallery-grid' }, stampPreview(context), controlCard,
      group('標籤與圖例', stars, legend, definition),
      group('八卦與方位', bagua, compass()),
      group('十二宮格線', palaces),
      group('九宮格', square),
      group('時間軸', timeline),
      group('人物識別與關係線', ...bondSpecimen(signal))));
  return { node };
}

/** @param {string} title @param {...HTMLElement} body */
function group(title, ...body) {
  return el('section', { class: 'gallery-card paper' }, el('h2', {}, title), ...body);
}
