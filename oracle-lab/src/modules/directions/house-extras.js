import { directions, mountains, polarPoint } from '../../core/directions.js';
import { el } from '../../ui/dom.js';
import { flyingStarChart } from './flying-stars.js';
import { oppositeMountain } from './house.js';

/** @typedef {ReturnType<typeof import('./house.js').overlayHouse>} Overlay */
/** @typedef {ReturnType<typeof import('./house.js').houseChart>} HouseChart */

const ns = 'http://www.w3.org/2000/svg';
/** @param {string} tag @param {Record<string, string | number>} attrs @param {string} [text] */
function svg(tag, attrs, text) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

/** 扇環路徑：以方位中心角左右各 22.5°。 @param {number} degrees @param {number} inner @param {number} outer */
function wedge(degrees, inner, outer) {
  const [a, b] = [degrees - 22.5, degrees + 22.5];
  const p = (/** @type {number} */ angle, /** @type {number} */ radius) => {
    const { x, y } = polarPoint(angle, radius);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  return `M${p(a, outer)}A${outer} ${outer} 0 0 1 ${p(b, outer)}L${p(b, inner)}A${inner} ${inner} 0 0 0 ${p(a, inner)}Z`;
}

/**
 * 家人羅盤疊圖：中心是宅卦，向外每一圈是一張命盤；外框標出每一方有幾張盤是生氣、天醫、延年或伏位。只計數，不評合。
 * @param {HouseChart} house @param {Overlay} overlay
 */
export function familyRings(house, { persons, rows }) {
  // 候選盤各畫一圈，並標出候選標籤。
  const rings = persons.flatMap(({ nickname, candidates }, person) => candidates.map(({ label }, candidate) => ({
    name: candidates.length > 1 ? `${nickname}（${label}）` : nickname, person, candidate })));
  if (!rings.length) return null;
  const core = 18;
  const step = Math.min(14, 62 / rings.length);
  const outer = core + step * (rings.length + 1);
  const size = outer + 22;
  const graph = svg('svg', { viewBox: `${-size} ${-size} ${size * 2} ${size * 2}`, class: 'directions-rings-graph', 'aria-hidden': 'true' });
  const counts = rows.map((row) => rings.filter(({ person, candidate }) => row.persons[person][candidate]?.relation.tone === 'support').length);
  rows.forEach((row, index) => {
    const degrees = directions.find(({ id }) => id === row.id)?.degrees ?? 0;
    // 最內圈：宅卦游年。
    graph.append(svg('path', { d: wedge(degrees, core, core + step), class: 'directions-ring-cell', 'data-tone': row.house.tone }));
    const center = polarPoint(degrees, core + step / 2);
    graph.append(svg('text', { x: center.x, y: center.y + 3, class: 'directions-ring-text' }, row.house.name.slice(0, 1)));
    rings.forEach(({ person, candidate }, ring) => {
      const cell = row.persons[person][candidate];
      if (!cell) return;
      const inner = core + step * (ring + 1);
      graph.append(svg('path', { d: wedge(degrees, inner, inner + step), class: 'directions-ring-cell', 'data-tone': cell.relation.tone }));
      const mid = polarPoint(degrees, inner + step / 2);
      graph.append(svg('text', { x: mid.x, y: mid.y + 3, class: 'directions-ring-text' }, cell.relation.name.slice(0, 1)));
    });
    const label = polarPoint(degrees, outer + 12);
    graph.append(svg('text', { x: label.x, y: label.y - 1, class: 'directions-ring-label' }, row.label),
      svg('text', { x: label.x, y: label.y + 9, class: 'directions-ring-count' }, `${counts[index]}/${rings.length}`));
  });
  graph.append(svg('text', { x: 0, y: 4, class: 'directions-ring-label' }, `${house.home.trigram}宅`));
  return el('figure', { class: 'directions-rings' },
    el('div', { class: 'directions-rings-plot' }, graph),
    el('figcaption', {},
      el('p', { class: 'directions-meta' }, `中心是${house.home.trigram}宅，最內一圈是宅卦游年，向外依序：`),
      el('ol', { class: 'directions-rings-order' }, ...rings.map(({ name }) => el('li', {}, name))),
      el('dl', { class: 'directions-rings-counts', 'aria-label': '各方位落在生氣、天醫、延年、伏位的命盤數' },
        ...rows.flatMap((row, index) => [el('dt', {}, row.label), el('dd', {}, `${counts[index]} / ${rings.length} 張盤`)])),
      el('p', { class: 'directions-meta' }, '外框數字是這一方在幾張命盤中屬於生氣、天醫、延年或伏位。這只是計數，不比較人與人或人與宅的相合程度。圈內字取游年名稱的第一字。')));
}

/**
 * 二十四山 × 本運格局表：每一座山以指定元運排下卦飛星，列出 flying-stars.js 判定的格局。
 * @param {number} period @param {string} periodLabel @param {string | null} current @param {(name: string) => void} pick
 */
export function mountainPatternTable(period, periodLabel, current, pick) {
  const rows = mountains.map((mountain) => {
    const chart = flyingStarChart(period, mountain.name);
    const facing = oppositeMountain(mountain).name;
    const load = el('button', { type: 'button', class: 'button outline', 'aria-label': `${mountain.name}山${facing}向 帶入住宅` }, '帶入');
    load.addEventListener('click', () => pick(mountain.name));
    return el('tr', { 'data-mountain': mountain.name, 'aria-current': mountain.name === current ? 'true' : null },
      el('th', { scope: 'row' }, `${mountain.name}山${facing}向`),
      el('td', {}, chart.pattern ?? '—'),
      el('td', {}, chart.notes.length ? chart.notes.map((note) => note.split('，')[0]).join('；') : ''),
      el('td', {}, load));
  });
  return el('details', { class: 'directions-mountain-table' }, el('summary', {}, `二十四山格局表 · ${periodLabel}`),
    el('p', { class: 'directions-meta' }, '每一座山都以同一元運排下卦飛星，列出當運山星、向星落在坐或向的傳統分類：旺山旺向、上山下水、雙星到向、雙星到坐；四者皆非時以「—」表示。分類只描述星的位置，實際取用要配合巒頭形勢。'),
    el('div', { class: 'directions-house-table-wrap' },
      el('table', { class: 'directions-house-table' },
        el('caption', { class: 'sr-only' }, `二十四山在${periodLabel}的飛星格局`),
        el('thead', {}, el('tr', {}, ...['坐向', '格局', '五入中', ''].map((title) => el('th', { scope: 'col' }, title)))),
        el('tbody', {}, ...rows))));
}
