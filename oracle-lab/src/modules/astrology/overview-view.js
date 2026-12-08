// 西洋占星首屏：今年的你、命盤要點、亮點、相位圖形與元素×模式矩陣。
import { el } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { longitudeLabel } from './engine.js';
import { aspectPatterns, detectors, highlightVersion } from './highlights.js';
import { houses, planets, signs } from './knowledge.js';
import { rarityTable } from './rarity.js';
import { planetPaths, symbolIcon, zodiacPaths } from './symbols.js';
import { hellenisticLots, profection, progressions, signRulers } from './techniques.js';
import { highlightUnavailable, spotlight } from './view-tools.js';

/** @typedef {import('./engine.js').NatalChart} NatalChart */
/** @typedef {import('./engine.js').ChartPlace} ChartPlace */
/** @typedef {import('../../core/astronomy.js').BodyId} BodyId */
/** @typedef {{ select: (id: BodyId) => void; showAspect: (index: number) => void; showGroup: (ids: BodyId[], label: string) => void }} WheelApi */

const name = (/** @type {BodyId} */ id) => planets[id].name;
const glyph = (/** @type {BodyId} */ id) => symbolIcon(planetPaths[id], 16);
const today = () => new Date().toLocaleDateString('sv-SE');

/** 今年的你：年限宮與年主星、推運月亮。只用既有技法，不加判語。
 * @param {NatalChart} chart @param {string} birthDate @param {ChartPlace} place @param {WheelApi} api */
export function yearCard(chart, birthDate, place, api) {
  const facts = [];
  try {
    if (chart.angles) {
      const [current] = profection(chart, birthDate, today());
      const lord = chart.bodies.find(({ id }) => id === current.lord);
      facts.push({ label: '年限宮', value: `第 ${current.house} 宮 · ${signs[current.sign].name}`, note: `${current.age} 歲這一年 · ${houses[current.house - 1]}`,
        basis: /** @type {const} */ ('tradition'), primary: true });
      facts.push({ label: '年主星', value: name(current.lord), basis: /** @type {const} */ ('tradition'), primary: true,
        note: lord ? `本命在${signs[lord.sign].name}${lord.house ? `第 ${lord.house} 宮` : ''}` : undefined, action: () => api.select(current.lord) });
    }
    const progressed = progressions(chart, place, today());
    const moon = progressed.bodies[1];
    facts.push({ label: '推運月亮', value: longitudeLabel(moon.longitude), basis: /** @type {const} */ ('calc'),
      note: `次限推運 · 約 2.5 年換一個星座 · 本命月亮在${signs[chart.bodies[1].sign].name}` });
  } catch {
    return null;
  }
  return headlineCard({ title: '今年的你', className: 'west-year-card', facts,
    lead: chart.angles ? '年限法每過一次生日往下一宮，年主星採傳統七星守護。推運月亮以出生後一天對應人生一年。' : '補上出生時間與座標後可加上年限宮。' });
}

/** @param {{ name: string; count: number }[]} entries */
function extremes(entries) {
  const top = Math.max(...entries.map(({ count }) => count));
  return { strongest: entries.filter(({ count }) => count === top), missing: entries.filter(({ count }) => !count) };
}

/** 命盤要點：晝夜盤、命主星、元素與模式、最緊密相位、逆行數。 @param {NatalChart} chart @param {WheelApi} api */
export function chartHeadline(chart, api) {
  /** @type {import('../../ui/highlights.js').Fact[]} */
  const facts = [];
  if (chart.angles) {
    const { diurnal } = hellenisticLots(chart);
    const rising = Math.floor(chart.angles.ascendant / 30);
    const ruler = signRulers[rising];
    const body = chart.bodies.find(({ id }) => id === ruler);
    facts.push({ label: '晝夜盤', value: diurnal ? '晝盤' : '夜盤', note: diurnal ? '太陽在地平線上' : '太陽在地平線下', basis: 'tradition', primary: true });
    facts.push({ label: '命主星', value: name(ruler), primary: true, basis: 'tradition', action: () => api.select(ruler),
      note: `上升${signs[rising].name}的傳統守護星${body ? ` · 在${signs[body.sign].name}${body.house ? `第 ${body.house} 宮` : ''}` : ''}` });
  }
  const element = extremes(chart.elements);
  const mode = extremes(chart.modes);
  facts.push({ label: '最多的元素', value: element.strongest.map(({ name: label, count }) => `${label}象 ${count}`).join('、'),
    note: element.missing.length ? `缺席 ${element.missing.map(({ name: label }) => label + '象').join('、')}` : '四元素都有星體', basis: 'count' });
  facts.push({ label: '最多的模式', value: mode.strongest.map(({ name: label, count }) => `${label} ${count}`).join('、'),
    note: mode.missing.length ? `缺席 ${mode.missing.map(({ name: label }) => label).join('、')}` : '三種模式都有星體', basis: 'count' });
  chart.aspects.slice(0, 3).forEach((aspect, index) => facts.push({ label: `緊密相位 ${index + 1}`, basis: 'calc',
    value: `${name(aspect.from)} ${aspect.name} ${name(aspect.to)}`, note: `偏差 ${aspect.deviation.toFixed(2)}°`, action: () => api.showAspect(index) }));
  const retro = chart.bodies.filter(({ speed }) => speed < 0);
  facts.push({ label: '逆行星數', value: `${retro.length} 顆`, note: retro.length ? retro.map(({ id }) => name(id)).join('、') : '出生時沒有逆行星體', basis: 'count' });
  return headlineCard({ title: '命盤要點', className: 'west-headline', facts });
}

/** 相位圖形列表，點選後在星盤上標亮。 @param {NatalChart} chart @param {WheelApi} api */
export function patternSection(chart, api) {
  const found = aspectPatterns(chart);
  /** @type {{ key: string; kind: string; ids: BodyId[]; text: string }[]} */
  const items = [
    ...found.grandTrines.map((ids, i) => ({ key: `grand-trine:${i}`, kind: '大三角', ids, text: `${ids.map(name).join('、')}兩兩三分相` })),
    ...found.tSquares.map(({ apex, base }, i) => ({ key: `t-square:${i}`, kind: 'T 三角', ids: [...base, apex],
      text: `${base.map(name).join('與')}對分，兩端都與${name(apex)}四分` })),
    ...found.grandCrosses.map((ids, i) => ({ key: `grand-cross:${i}`, kind: '大十字', ids, text: `${ids.map(name).join('、')}兩組對分相互相四分` })),
    ...found.stelliums.map(({ sign, members }, i) => ({ key: `stellium:${i}`, kind: '星群', ids: members,
      text: `${signs[sign].name} ${members.length} 顆 · ${members.map(name).join('、')}` })),
  ];
  const buttons = items.map((item) => {
    const control = el('button', { type: 'button', class: 'west-pattern', 'aria-pressed': 'false', 'data-key': item.key },
      el('strong', {}, item.kind), el('span', {}, item.text), el('span', { class: 'west-glyph-row', 'aria-hidden': 'true' }, ...item.ids.map(glyph)));
    control.addEventListener('click', () => {
      buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === control)));
      api.showGroup(item.ids, `${item.kind} · ${item.text}`);
    });
    return control;
  });
  return el('section', { class: 'paper west-patterns', 'aria-label': '相位圖形' }, el('h2', {}, '相位圖形'),
    el('p', { class: 'astro-meta' }, '只看十星之間落入容許度的主要相位。大三角是三星兩兩三分；T 三角是一組對分的兩端都與第三星四分；大十字是兩組對分互相四分；星群取同一星座三顆以上星體。點選可在星盤上標亮。'),
    items.length ? el('ul', { class: 'west-pattern-list' }, ...buttons.map((button) => el('li', {}, button)))
      : el('p', {}, '這張盤沒有上述四種圖形。'));
}

/** 元素 × 模式 4×3 矩陣：每格正好是一個星座，格內放星體符號。 @param {NatalChart} chart @param {WheelApi} api */
export function matrixSection(chart, api) {
  const elements = ['火', '土', '風', '水'];
  const modes = ['基本', '固定', '變動'];
  const cell = (/** @type {string} */ element, /** @type {string} */ mode) => {
    const sign = signs.findIndex((item) => item.element === element && item.mode === mode);
    const members = chart.bodies.filter((body) => body.sign === sign);
    return el('td', { 'data-count': members.length },
      el('span', { class: 'west-matrix-sign' }, symbolIcon(zodiacPaths[sign], 15), signs[sign].name),
      el('span', { class: 'west-matrix-bodies' }, ...members.map(({ id }) => {
        const control = el('button', { type: 'button', class: 'west-matrix-body', 'aria-label': `${name(id)}，${signs[sign].name}` }, glyph(id));
        control.addEventListener('click', () => api.select(id));
        return control;
      })));
  };
  const total = (/** @type {(body: NatalChart['bodies'][number]) => boolean} */ test) => chart.bodies.filter(test).length;
  return el('section', { class: 'paper west-matrix', 'data-target': 'matrix', 'aria-label': '元素與模式矩陣' },
    el('h2', {}, '元素 × 模式'),
    el('p', { class: 'astro-meta' }, '四元素與三種模式交叉，每格正好對應一個星座。數字是十顆星體的計數。'),
    el('div', { class: 'west-matrix-scroll' }, el('table', {},
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, ''), ...modes.map((mode) => el('th', { scope: 'col' }, mode)), el('th', { scope: 'col' }, '合計'))),
      el('tbody', {}, ...elements.map((element) => el('tr', {}, el('th', { scope: 'row' }, `${element}象`),
        ...modes.map((mode) => cell(element, mode)), el('td', { class: 'west-matrix-total' }, total((body) => signs[body.sign].element === element))))),
      el('tfoot', {}, el('tr', {}, el('th', { scope: 'row' }, '合計'),
        ...modes.map((mode) => el('td', { class: 'west-matrix-total' }, total((body) => signs[body.sign].mode === mode))), el('td', {}, chart.bodies.length))))));
}

/** 亮點：只在確切生時、熱帶黃道時列出。 @param {NatalChart} chart @param {HTMLElement} root @param {{ exact: boolean; tropical: boolean }} context */
export function highlightBlock(chart, root, { exact, tropical }) {
  if (!exact) return highlightUnavailable('星盤亮點', '出生時間是約略值或有兩種 UTC 對應，亮點只用確定的星盤計算。');
  if (!tropical) return highlightUnavailable('星盤亮點', '罕見度只對熱帶黃道抽樣。切回熱帶黃道即可查看亮點。');
  const picked = pickChartHighlights(chart, detectors, rarityTable, highlightVersion, 3);
  return highlightSection({ title: '星盤亮點', unit: '張', empty: '這張盤沒有抽樣比例低於 35% 的結構，可以從下方相位圖形與矩陣逐一查看。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, samplingNote, '張'),
    items: picked.map(({ detector, found, rarity }) => ({ name: detector.name, title: found.title, rarity, onShow: () => {
      const target = found.target ?? '';
      if (target.startsWith('body:')) {
        root.querySelector(`.astro-wheel-body[data-planet="${target.slice(5)}"]`)?.dispatchEvent(new MouseEvent('click'));
        spotlight(root.querySelector('.astro-wheel'));
        return;
      }
      const node = target === 'matrix' ? root.querySelector('[data-target="matrix"]') : root.querySelector(`.west-pattern[data-key="${target}"]`);
      if (node instanceof HTMLButtonElement) node.click();
      spotlight(node);
    } })) });
}
