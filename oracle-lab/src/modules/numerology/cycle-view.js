import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { el, idFor } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { gridSummary, nineYearCycle, personalDayRule, personalDays } from './cycles.js';
import { detectors, highlightVersion } from './highlights.js';
import { cycleNotes } from './knowledge.js';
import { rarityTable } from './rarity.js';

/** @typedef {import('./engine.js').NumerologyResult} NumerologyResult */

/** 頂端骨架：生命數、連線、缺數、最多的數字與個人年，全是計數或傳統定義。 @param {NumerologyResult} result */
export function numerologyHeadline(result) {
  const summary = gridSummary(result.grid);
  return headlineCard({ title: '靈數骨架', className: 'num-headline', facts: [
    { label: '生命數', value: `${result.lifePath.value}${result.lifePath.master ? ' · 主數' : ''}`, basis: 'calc', primary: true,
      note: result.lifePath.master ? '途中保留 11、22、33' : undefined },
    { label: '九宮連線', value: `${summary.lines} 條`, basis: 'count' },
    { label: '缺數', value: `${summary.missing} 個`, note: summary.missing ? result.grid.missing.join('、') : '沒有缺數', basis: 'count' },
    { label: '出現最多', value: summary.mostDigits.length ? `${summary.mostDigits.join('、')} · ${summary.most} 次` : '—', basis: 'count' },
    { label: `${result.year} 個人年`, value: String(result.personalYear.value), basis: 'calc' },
  ] });
}

/** @param {NumerologyResult} result */
export function numerologyHighlights(result) {
  const items = pickChartHighlights(result, detectors, rarityTable, highlightVersion).map(({ detector, found, rarity }) =>
    ({ name: detector.name, title: found.title, rarity }));
  return highlightSection({ title: '靈數亮點', items, className: 'num-highlights',
    empty: '這組生日沒有抽樣比例低於 35% 的結構。九宮格與週期仍可在下方逐項查看。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, `${samplingNote}出生年代會改變數字出現的次數。`) });
}

/** 九年週期環：個人年 1 至 9 繞成一圈，點一格換查詢年。
 * @param {NumerologyResult} result @param {(year: number) => void} chooseYear */
export function nineYearRing(result, chooseYear) {
  const cycle = nineYearCycle(result.solar, result.year);
  const thisYear = new Date().getFullYear();
  const caption = el('p', { class: 'num-ring-note', 'aria-live': 'polite' });
  const describe = (/** @type {typeof cycle[number]} */ { number, year }) =>
    caption.replaceChildren(el('strong', {}, `${year} 年 · 個人年 ${number}`), el('span', {}, cycleNotes[number]));
  const buttons = cycle.map((entry, index) => {
    const node = el('button', { type: 'button', class: 'num-ring-node', style: `--turn: ${index / 9}`,
      'aria-pressed': String(entry.current), 'aria-label': `${entry.year} 年 · 個人年 ${entry.number}${entry.year === thisYear ? ' · 今年' : ''}`,
      'data-now': entry.year === thisYear ? 'true' : undefined },
    el('strong', {}, entry.number), el('small', {}, entry.year));
    node.addEventListener('click', () => {
      describe(entry);
      if (!entry.current) chooseYear(entry.year);
    });
    node.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      buttons[(index + step + 9) % 9].focus();
    });
    return node;
  });
  describe(cycle.find(({ current }) => current) ?? cycle[0]);
  const heading = el('h3', { id: idFor('num-ring') }, '九年週期');
  return el('section', { class: 'paper num-ring-card', 'aria-labelledby': heading.id }, heading,
    el('p', { class: 'num-meta' }, '個人年從 1 走到 9 再回到 1。按一格改看那一年，實心外框是目前查詢年，虛線外框是今年。'),
    el('div', { class: 'num-ring', role: 'group', 'aria-label': '個人年 1 至 9' },
      el('span', { class: 'num-ring-hub', 'aria-hidden': 'true' }, '1 → 9'), ...buttons), caption);
}

/** 所選月份的個人日橫條。今天加外框，週期數字以 Decoz 口徑計算。 @param {NumerologyResult} result */
export function personalDayStrip(result) {
  const now = new Date();
  const isThisMonth = now.getFullYear() === result.year && now.getMonth() + 1 === result.month;
  const days = personalDays(result.personalMonth.value, result.year, result.month);
  const heading = el('h3', { id: idFor('num-days') }, '個人日');
  return el('section', { class: 'paper num-days-card', 'aria-labelledby': heading.id }, heading,
    el('p', { class: 'num-meta' }, `${result.year} 年 ${result.month} 月，個人月 ${result.personalMonth.value}。${personalDayRule}`),
    el('ol', { class: 'num-days', 'aria-label': `${result.month} 月每日的個人日` }, ...days.map(({ day, number }) =>
      el('li', { 'aria-current': isThisMonth && day === now.getDate() ? 'date' : undefined, 'data-number': number },
        el('small', {}, `${day} 日`), el('strong', {}, number)))));
}
