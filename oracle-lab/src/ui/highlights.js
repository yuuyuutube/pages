import { button } from './buttons.js';
import { el, idFor } from './dom.js';
import { npcTip } from './npc.js';
import { meterWidth, rarityText } from '../core/rarity.js';

/** 命盤骨架卡：盤面下方的一張摘要卡。每項標出依據，讓讀者分辨傳統定義與單純計數。
 * @typedef {{ label: string; value: string | Node; note?: string; basis?: 'tradition' | 'count' | 'calc'; primary?: boolean; action?: () => void }} Fact */
const basisLabel = { tradition: '傳統定義', count: '計數', calc: '計算結果' };

/** @param {{ title?: string; lead?: string | Node; facts: Fact[]; className?: string }} options */
export function headlineCard({ title = '命盤骨架', lead, facts, className = '' }) {
  const heading = el('h2', { id: idFor('headline') }, title);
  return el('section', { class: `paper headline-card ${className}`.trim(), 'aria-labelledby': heading.id },
    heading,
    lead ? el('p', { class: 'headline-lead' }, lead) : null,
    el('dl', { class: 'headline-facts' }, ...facts.map(({ label, value, note, basis, primary, action }) => {
      const body = action ? button('', 'ghost', action) : el('span', {});
      if (action) {
        body.classList.add('headline-link');
        body.replaceChildren(value);
      } else body.append(value);
      return el('div', { class: `headline-fact${primary ? ' is-primary' : ''}` },
        el('dt', {}, label), el('dd', {}, body,
          note ? el('small', {}, note) : null,
          basis ? el('span', { class: `headline-basis basis-${basis}` }, basisLabel[basis]) : null));
    })),
    facts.some(({ basis }) => basis) ? npcTip('headline-basis', '每一項旁邊的小標籤是依據：「傳統定義」照古籍或流派的規則判斷，「計數」只是數一數出現幾次，「計算結果」是由曆法或天文算出來的數值。') : null);
}

/** 亮點卡：沿用紅線研究所的版面，罕見度以抽樣比例呈現。
 * @typedef {{ system?: string; name: string; title: string; rarity: { hits: number; pairs: number; rate: number }; onShow?: () => void }} HighlightItem */

/** 沒有亮點時整段隱藏，不對使用者說「你的盤沒有罕見結構」。
 * notice 只用在使用者自己切換設定、導致罕見度暫不提供的情況，讓亮點消失有理由可循。
 * @param {{ title?: string; lead?: string | Node; items: HighlightItem[]; notice?: string; footnote: string; unit?: string; className?: string }} options */
export function highlightSection({ title = '亮點', lead, items, notice, footnote, unit = '張', className = '' }) {
  if (!items.length && !notice) {
    const placeholder = el('section', { class: `highlight-section ${className}`.trim(), 'aria-hidden': 'true' });
    placeholder.hidden = true;
    return placeholder;
  }
  const heading = el('h2', { id: idFor('highlights') }, title);
  if (!items.length) {
    return el('section', { class: `paper highlight-section is-notice ${className}`.trim(), 'aria-labelledby': heading.id },
      heading, el('p', { class: 'highlight-notice' }, notice));
  }
  return el('section', { class: `paper highlight-section ${className}`.trim(), 'aria-labelledby': heading.id },
    heading,
    lead ? el('p', { class: 'highlight-lead' }, lead) : null,
    el('ol', { class: 'highlight-cards' }, ...items.map((item) => el('li', { class: 'highlight-card' },
      item.system ? el('small', {}, item.system) : null,
      el('h3', {}, item.name),
      item.title && item.title !== item.name ? el('p', { class: 'highlight-title' }, item.title) : null,
      el('p', { class: 'highlight-rarity' }, rarityText(item.rarity, unit)),
      el('span', { class: 'highlight-meter', 'aria-hidden': 'true' }, el('span', { style: `inline-size: ${meterWidth(item.rarity).toFixed(1)}%` })),
      item.onShow ? button('查看依據', 'outline', item.onShow) : null))),
    npcTip('highlight-rarity', '「約每幾張有 1 張」是用隨機抽樣的生日估出來的：數字越大越少見。少見不代表好或壞，只是比較特別。'),
    el('p', { class: 'highlight-footnote' }, footnote));
}

/** @param {string} version @param {number} samples @param {string} note @param {string} [unit] */
export const rarityFootnote = (version, samples, note, unit = '張') =>
  `罕見度：偵測器 v${version} 對 ${samples.toLocaleString('en-US')} ${unit}隨機生日的抽樣比例。${note}只描述結構出現的頻率，不代表吉凶、強弱或相合程度。`;
