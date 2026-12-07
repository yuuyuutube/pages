import { el } from '../../ui/dom.js';
import { directionsForYear, parameterLabels } from './engine.js';
import { compareLines, sectorBounds, starPalaceRelation } from './interpretation.js';
import { relationGuide, starElementNote, toneLabels, trigramVirtues } from './knowledge.js';

/** @typedef {ReturnType<typeof directionsForYear>} DirectionChart */
/** @typedef {DirectionChart['sectors'][number]} Sector */
/** @typedef {DirectionChart['home']['trigram']} Trigram */

/** @param {Trigram} trigram */
export function trigramExplanation(trigram) {
  const { name, text } = trigramVirtues[trigram];
  return el('p', {}, el('strong', {}, `《說卦傳》卦德 · ${name}`), '。' + text);
}

/** @param {DirectionChart} chart */
export function directionOverview(chart) {
  return el('section', { class: 'paper directions-overview' }, el('h3', {}, '八方游年一覽'),
    el('p', { class: 'directions-meta' }, `${chart.home.trigram}命的八方對照。同組命卦的四吉方相同，每方的游年依命卦而定。`),
    el('div', { class: 'directions-overview-grid' }, ...Object.entries(toneLabels).map(([tone, label]) =>
      el('section', { 'data-tone': tone }, el('h4', {}, label),
        el('ul', {}, ...chart.sectors.filter(({ relation }) => relation.tone === tone).map((sector) => {
          const { id, label: direction, trigram, relation } = sector;
          const { element, theme } = relationGuide[relation.name];
          return el('li', { 'data-bearing': id }, el('strong', {}, `${direction}方 · ${relation.name}`),
            el('span', { class: 'directions-meta' }, `${trigram}卦 · ${relation.star}（${element}）`),
            el('p', {}, theme));
        }))))));
}

/** @param {DirectionChart} chart */
export function chartMethod(chart) {
  const { year, raw, home, parameter } = chart;
  const order = parameter === 'male' ? '逆行' : '順行';
  const referenceYear = 1984;
  const reference = directionsForYear(referenceYear, parameter).raw;
  const difference = year - referenceYear;
  const remainder = Math.abs(difference) % 9;
  const years = difference === 0 ? '本盤與參照年相同。'
    : `本盤立春年比參照年${difference < 0 ? '早' : '晚'} ${Math.abs(difference)} 年，扣掉整輪後餘 ${remainder} 年。`;
  return el('details', { class: 'paper directions-method' }, el('summary', {}, '這張命卦怎麼算'),
    el('p', {}, `每九年一輪。以 ${referenceYear} 甲子年作參照，${parameterLabels[parameter]}從洛書數 ${reference} 起算，年份往後時每年${order}一位。${years}`),
    el('dl', { class: 'directions-facts' },
      el('div', {}, el('dt', {}, '採用的立春年'), el('dd', {}, year)),
      el('div', {}, el('dt', {}, '傳統排法'), el('dd', {}, `${parameterLabels[parameter]} · ${order}`)),
      el('div', {}, el('dt', {}, '洛書原數'), el('dd', {}, raw)),
      el('div', {}, el('dt', {}, '排盤結果'), el('dd', {}, `${home.number} · ${home.trigram}卦`))),
    raw === 5 ? el('p', {}, `原數五在中宮，${parameterLabels[parameter]}五寄${home.trigram}，用 ${home.number} 排八方。`) : null);
}

/** @param {boolean} yang */
function lineCell(yang) {
  return el('td', {}, el('span', { class: 'directions-line-mark', 'data-yang': yang ? 'true' : null, 'aria-hidden': 'true' }),
    yang ? '陽' : '陰');
}

/** @param {DirectionChart['home']} home @param {Sector} direction @param {boolean} open */
function lineDetails(home, direction, open) {
  return el('details', { class: 'directions-line-details', open }, el('summary', {}, '兩卦爻位對照'),
    el('p', { class: 'directions-meta' }, `陽爻為實線，陰爻為斷線。${direction.relation.change}，依大游年對應${direction.relation.name}。`),
    el('table', { class: 'directions-lines', 'aria-label': '命卦與方位卦的爻位' },
      el('thead', {}, el('tr', {}, ...['爻位', `命卦 ${home.trigram}`, `方位卦 ${direction.trigram}`, '比較'].map((title) => el('th', { scope: 'col' }, title)))),
      el('tbody', {}, ...compareLines(home.lines, direction.lines).map(({ position, natalYang, directionYang, changed }) =>
        el('tr', { 'data-changed': changed ? '' : null }, el('th', { scope: 'row' }, position),
          lineCell(natalYang), lineCell(directionYang), el('td', {}, changed ? '有變' : '相同'))))));
}

/** @param {DirectionChart['home']} home @param {Sector} direction @param {boolean} comparing */
export function sectorReading(home, direction, comparing) {
  const { label, degrees, trigram, glyph, image, element, relation } = direction;
  const star = relationGuide[relation.name].element;
  const { start, end } = sectorBounds(degrees);
  const range = end < start ? `${start}° 經 0° 至 ${end}°` : `${start}° 至 ${end}°`;
  return [
    el('div', { class: 'directions-sector-heading' },
      el('h3', {}, `${label}方 · ${relation.name}`),
      el('span', { class: 'direction-degree' }, `${degrees}°`)),
    el('p', { class: 'directions-meta' }, `${toneLabels[relation.tone]} · ${relation.star} · ${relation.change}`),
    el('p', {}, relation.text),
    el('p', { class: 'directions-sector-gua' }, el('span', { 'aria-hidden': 'true' }, glyph), `${trigram}卦 · ${image}象 · 角度涵蓋 ${range}`),
    el('dl', { class: 'directions-facts directions-elements', 'aria-label': '命卦、方位卦與游年星五行' },
      el('div', {}, el('dt', {}, '命卦'), el('dd', {}, `${home.trigram} · ${home.element}`)),
      el('div', {}, el('dt', {}, '方位卦'), el('dd', {}, `${trigram} · ${element}`)),
      el('div', {}, el('dt', {}, '游年星'), el('dd', {}, `${relation.star} · ${star}`))),
    el('p', { class: 'directions-element-relation' }, starPalaceRelation(star, element)),
    ...(relation.name === '伏位' ? [el('p', { class: 'directions-meta' }, starElementNote)] : []),
    lineDetails(home, direction, comparing),
  ];
}
