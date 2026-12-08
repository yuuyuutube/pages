import { el } from '../../ui/dom.js';

/** 人類圖與印度占星合盤共用的小元件：抽樣分布圖與候選時段條。只呈現頻率與候選，不評分。 */

const ns = 'http://www.w3.org/2000/svg';
/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** 把抽樣分布整理成連續的格子：從 0 到最大值，依 step 補上沒出現的值（次數 0）。
 * @param {Record<string, number>} histogram @param {number} [step] @param {number} [max] */
export function histogramBins(histogram, step = 1, max) {
  const keys = Object.keys(histogram).map(Number).filter(Number.isFinite);
  const top = max ?? Math.max(0, ...keys);
  const total = Object.values(histogram).reduce((sum, count) => sum + count, 0);
  /** @type {{ value: number; count: number }[]} */
  const bins = [];
  for (let index = 0; index * step <= top + 1e-9; index += 1) {
    const value = Math.round(index * step * 100) / 100;
    bins.push({ value, count: histogram[String(value)] ?? 0 });
  }
  return { bins, total };
}

/** 某個值在抽樣中的位置：相同、低於、不高於此值的比例。只是頻率，不是好壞。
 * @param {Record<string, number>} histogram @param {number} value */
export function positionIn(histogram, value) {
  let below = 0;
  let same = 0;
  let total = 0;
  for (const [key, count] of Object.entries(histogram)) {
    const number = Number(key);
    total += count;
    if (Math.abs(number - value) < 1e-9) same += count;
    else if (number < value) below += count;
  }
  return { below, same, atOrBelow: below + same, total,
    sameRate: total ? same / total : 0, atOrBelowRate: total ? (below + same) / total : 0 };
}

/** @param {number} rate */
export const percent = (rate) => rate >= .995 ? `${(rate * 100).toFixed(rate === 1 ? 0 : 1)}%` : rate < .01 && rate > 0 ? '不到 1%' : `${Math.round(rate * 100)}%`;

/** 抽樣分布的長條圖。目前這組的值以深色長條與標記表示；整張圖是 role=img，文字說明放在圖下。
 * @param {{ histogram: Record<string, number>; value: number | null; step?: number; max?: number; label: string; tick: (value: number) => string; className: string }} options */
export function histogramChart({ histogram, value, step = 1, max, label, tick, className }) {
  const { bins } = histogramBins(histogram, step, max);
  const peak = Math.max(1, ...bins.map(({ count }) => count));
  const width = 320;
  const height = 116;
  const base = 92;
  const slot = (width - 8) / bins.length;
  const graph = svg('svg', { viewBox: `0 0 ${width} ${height}`, class: `${className}-chart`, role: 'img', 'aria-label': label });
  graph.append(svg('line', { x1: 4, y1: base + .5, x2: width - 4, y2: base + .5, class: `${className}-axis` }));
  bins.forEach((bin, index) => {
    const tall = bin.count ? Math.max(1.5, (bin.count / peak) * (base - 14)) : 0;
    const current = value !== null && Math.abs(bin.value - value) < 1e-9;
    const x = 4 + index * slot;
    graph.append(svg('rect', { x: x + Math.min(1, slot * .12), y: base - tall, width: Math.max(1, slot - Math.min(2, slot * .24)), height: tall,
      class: `${className}-bar${current ? ' is-current' : ''}` }));
    if (current) graph.append(svg('path', { d: `M${x + slot / 2} ${base - tall - 3} l-5 -8 h10 Z`, class: `${className}-marker` }));
  });
  // 刻度只標頭尾與目前值，避免擠在一起。
  const marks = new Set([bins[0]?.value ?? 0, bins[bins.length - 1]?.value ?? 0, ...(value === null ? [] : [value])]);
  for (const mark of marks) {
    const index = bins.findIndex((bin) => Math.abs(bin.value - mark) < 1e-9);
    if (index < 0) continue;
    const x = Math.min(width - 10, Math.max(10, 4 + index * slot + slot / 2));
    graph.append(svg('text', { x, y: base + 16, 'text-anchor': 'middle', class: `${className}-tick${mark === value ? ' is-current' : ''}` }, tick(mark)));
  }
  return graph;
}

/** @typedef {{ key: string; title: string; sub?: string; label: string }} StripItem */

/** 候選時段條：依時間先後排成一列按鈕，方向鍵移動，點擊或觸控選取。
 * @param {{ label: string; items: StripItem[]; selected: string; onSelect: (key: string) => void; className: string }} options */
export function candidateStrip({ label, items, selected, onSelect, className }) {
  const caption = el('span', { class: 'field-label' }, label);
  /** @type {HTMLButtonElement[]} */
  const buttons = items.map((item) => {
    const chosen = item.key === selected;
    const node = /** @type {HTMLButtonElement} */ (el('button', { type: 'button', class: `${className}-step`, 'aria-pressed': String(chosen),
      tabindex: chosen ? 0 : -1, 'aria-label': item.label, 'data-candidate': item.key },
    el('strong', {}, item.title), item.sub ? el('small', {}, item.sub) : ''));
    node.addEventListener('click', () => onSelect(item.key));
    return node;
  });
  if (!buttons.some(({ tabIndex }) => tabIndex === 0) && buttons[0]) buttons[0].tabIndex = 0;
  const row = el('div', { class: `${className}-row`, role: 'group', 'aria-label': label }, ...buttons);
  row.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const current = buttons.findIndex((node) => node === document.activeElement);
    if (!step || current < 0) return;
    event.preventDefault();
    const next = buttons[Math.min(buttons.length - 1, Math.max(0, current + step))];
    buttons.forEach((node) => { node.tabIndex = node === next ? 0 : -1; });
    next.focus();
  });
  return el('div', { class: className }, caption, row);
}
