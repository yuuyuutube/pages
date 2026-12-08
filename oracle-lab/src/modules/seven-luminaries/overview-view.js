// 七政四餘首屏：骨架卡、亮點、行限時間軸、宿寬視覺化與化曜卡。
import { beijingSolar } from '../../core/chinese-calendar.js';
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { el } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { lifeTimeline } from '../../ui/life-timeline.js';
import { highlightUnavailable, spotlight } from '../astrology/view-tools.js';
import { detectors, highlightVersion, narrowest } from './highlights.js';
import { bodies, dignityFor, dignityStatesFor, houseTopics, mansionRulers, palaceRulers } from './knowledge.js';
import { calculateLimits } from './limits.js';
import { rarityTable } from './rarity.js';
import { transformOrder, transformsFor } from './relations.js';

/** @typedef {import('./engine.js').SevenChart} SevenChart */

const deg = (/** @type {number} */ value) => `${value.toFixed(2)}°`;
const roleNames = ['天祿', '天暗', '天福', '天耗', '天蔭', '天貴', '天刑', '天印', '天囚', '天權'];

/** 骨架卡：命宮、命度、身宮、今天的行限宮、本年天祿與廟旺名單。 @param {SevenChart} chart @param {string} zone */
export function sevenHeadline(chart, zone) {
  const asc = chart.ascendant;
  const moon = chart.positions[1];
  const name = (/** @type {SevenChart['positions'][number]['id']} */ id) => bodies[id].name;
  const list = (/** @type {(body: SevenChart['positions'][number]) => boolean} */ test) =>
    chart.positions.filter(test).map(({ id }) => name(id)).join('、') || '無';
  /** @type {import('../../ui/highlights.js').Fact[]} */
  const facts = [];
  if (asc) {
    facts.push({ label: '命宮', value: `${asc.branch}宮`, note: `命宮主${name(palaceRulers[asc.branch])}`, basis: 'tradition', primary: true },
      { label: '命度', value: `${asc.mansion}宿 ${deg(asc.mansionDegree)}`, note: `命度主${name(mansionRulers[asc.mansion])}`, basis: 'tradition', primary: true });
  } else facts.push({ label: '命宮', value: '需要經緯度', note: '補上出生地座標後由上升定命', basis: 'tradition', primary: true });
  facts.push({ label: '身宮', value: `${moon.branch}宮`, note: `太陰定身 · 身宮主${name(palaceRulers[moon.branch])}`, basis: 'tradition' },
    { label: '身度', value: `${moon.mansion}宿 ${deg(moon.mansionDegree)}`, note: `身度主${name(mansionRulers[moon.mansion])}`, basis: 'tradition' });
  if (asc) {
    try {
      const limits = calculateLimits(chart, Date.now(), zone);
      const current = limits.limit.current;
      facts.push({ label: '今天的行限', value: `${current.house} · ${current.branch}宮`, basis: 'tradition',
        note: `洞微大限 · ${limits.elapsed.toFixed(1)} 周歲 · ${houseTopics[current.house].title}` });
    } catch { /* 出生前或資料不足時略過 */ }
  }
  const stem = beijingSolar(Date.now()).getLunar().getYearInGanZhiExact()[0];
  const fortune = transformOrder['甲乙丙丁戊己庚辛壬癸'.indexOf(stem)];
  const placed = chart.positions.find(({ id }) => id === fortune);
  facts.push({ label: '本年天祿', value: name(fortune), basis: 'tradition',
    note: `${stem}年 · 本命${name(fortune)}在${placed?.branch ?? ''}宮${placed?.house ? ' · ' + placed.house : ''}` },
  { label: '入垣', value: list((body) => dignityFor(body).inPalace), basis: 'tradition' },
  { label: '升殿', value: list((body) => dignityFor(body).inMansion), basis: 'tradition' },
  { label: '廟', value: list((body) => dignityStatesFor(body).includes('廟')), basis: 'tradition' },
  { label: '陷', value: list((body) => dignityStatesFor(body).includes('陷')), basis: 'tradition' });
  return headlineCard({ title: '命盤骨架', className: 'west-headline', facts });
}

/** @param {SevenChart | null} certain @param {HTMLElement} root */
export function sevenHighlights(certain, root) {
  if (!certain) return highlightUnavailable('命盤亮點', '出生時間不是確切值、出生分鐘內跨宮跨宿，或缺少命宮，亮點只用確定的命盤計算。');
  const picked = pickChartHighlights(certain, detectors, rarityTable, highlightVersion, 3);
  const targets = { tradition: '.west-transforms', positions: '.west-seven-positions', widths: '.west-widths' };
  return highlightSection({ title: '命盤亮點', unit: '張', empty: '這張盤沒有抽樣比例低於 35% 的結構。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, `${samplingNote}抽樣採羅睺為升交點。`, '張'),
    items: picked.map(({ detector, found, rarity }) => ({ name: detector.name, title: found.title, rarity,
      onShow: () => spotlight(root.querySelector(targets[/** @type {keyof typeof targets} */ (found.target)] ?? '.west-headline')) })) });
}

/** 行限時間軸：洞微大限十二宮，預設標出今天。 @param {SevenChart} chart @param {string} zone @param {AbortSignal} signal */
export function limitTimeline(chart, zone, signal) {
  if (!chart.ascendant) return null;
  let result;
  try { result = calculateLimits(chart, Date.now(), zone); } catch { return null; }
  const { schedule, current } = result.limit;
  const base = current.start - (schedule.find(({ house }) => house === current.house)?.start ?? 0);
  const round = (/** @type {number} */ value) => Math.round(value * 10) / 10;
  const timeline = lifeTimeline({ label: '洞微大限時間軸', unit: '歲', signal, now: round(result.elapsed), nowLabel: `今天 ${result.elapsed.toFixed(1)} 周歲`,
    segments: schedule.map(({ house, branch, start, end }, i) => ({ key: house, start: round(base + start), end: round(base + end), tone: i % 4,
      label: house.replace('宮', ''), sub: `${branch}宮`, detail: `${houseTopics[house].title}。${houseTopics[house].text}` })) });
  return el('section', { class: 'paper seven-card west-limit-band', 'aria-label': '洞微大限時間軸' }, timeline.node,
    el('p', { class: 'seven-muted' }, '各段年數依洞微大限，首宮用 10＋命度÷3 的近似式。周歲按出生地民用生日計算，取一位小數。指定日期可在下方行限面板查詢。'));
}

/** 宿寬視覺化：二十八宿依當日實際寬度畫成一條，標出命度與身度。 @param {SevenChart} chart */
export function widthStrip(chart) {
  const ns = 'http://www.w3.org/2000/svg';
  const make = (/** @type {string} */ tag, /** @type {Record<string, string | number>} */ attrs, /** @type {string} */ text = '') => {
    const node = document.createElementNS(ns, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (text) node.textContent = text;
    return node;
  };
  const start = chart.boundaries.findIndex(({ mansion }) => mansion === '角');
  const ordered = [...chart.boundaries.slice(start), ...chart.boundaries.slice(0, start)];
  const width = 900;
  const scale = width / 360;
  const least = narrowest(chart);
  const widest = chart.boundaries.reduce((most, item) => item.width > most.width ? item : most);
  const caption = el('p', { class: 'seven-muted', 'aria-live': 'polite' }, '點一個宿可看距星與寬度。');
  const graph = make('svg', { viewBox: `0 0 ${width} 92`, class: 'west-width-graph', role: 'group', 'aria-label': '二十八宿宿寬' });
  /** @type {SVGElement[]} */
  const items = [];
  let x = 0;
  /** @type {Map<string, number>} */
  const origin = new Map();
  ordered.forEach((item, index) => {
    origin.set(item.mansion, x);
    const w = item.width * scale;
    const group = make('g', { class: 'west-width-cell', role: 'button', tabindex: index ? -1 : 0, 'data-tone': index % 2,
      'data-narrow': String(item === least), 'aria-label': `${item.mansion}宿，寬 ${deg(item.width)}` });
    group.append(make('rect', { x: x + .5, y: 26, width: Math.max(1, w - 1), height: 36 }));
    if (w > 13) group.append(make('text', { x: x + w / 2, y: 49, class: 'west-width-label' }, item.mansion));
    group.addEventListener('click', () => {
      items.forEach((node) => node.setAttribute('aria-pressed', String(node === group)));
      caption.replaceChildren(el('strong', {}, `${item.mansion}宿 · 寬 ${deg(item.width)}`), ` · 距星 ${item.star} · 宿界 ${deg(item.longitude)}`);
    });
    group.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (step) {
        event.preventDefault();
        const next = items[(index + step + items.length) % items.length];
        next.focus();
        next.dispatchEvent(new MouseEvent('click'));
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        group.dispatchEvent(new MouseEvent('click'));
      }
    });
    items.push(group);
    graph.append(group);
    x += w;
  });
  /** @param {string} label @param {string} mansion @param {number} degree @param {number} y @param {string} className */
  const marker = (label, mansion, degree, y, className) => {
    const at = (origin.get(mansion) ?? 0) + degree * scale;
    graph.append(make('line', { x1: at, x2: at, y1: y < 26 ? y + 4 : 62, y2: y < 26 ? 26 : y - 10, class: className }),
      make('text', { x: Math.min(width - 20, Math.max(20, at)), y, class: `${className}-label` }, label));
  };
  if (chart.ascendant) marker('命度', chart.ascendant.mansion, chart.ascendant.mansionDegree, 14, 'west-width-ming');
  const moon = chart.positions[1];
  marker('身度', moon.mansion, moon.mansionDegree, 84, 'west-width-shen');
  return el('section', { class: 'paper seven-card west-widths', 'aria-label': '宿寬視覺化' }, el('h3', {}, '宿寬視覺化'),
    el('p', { class: 'seven-muted' }, `從角宿起依黃經排成一條，寬度是距星之間的實際黃經差。當日最窄的是${least.mansion}宿（${deg(least.width)}），最寬的是${widest.mansion}宿（${deg(widest.width)}）。${chart.ascendant?.mansion === least.mansion ? '命度正好落在最窄的宿。' : ''}`),
    el('div', { class: 'west-width-scroll' }, graph), caption);
}

/** 化曜卡：十干化曜做成十張卡，點卡在本命天度環上標亮該曜。 @param {SevenChart} chart @param {SVGElement} sky */
export function transformCards(chart, sky) {
  const { stem, items } = transformsFor(chart);
  const cards = items.map(({ role, id, branch, house, text }) => {
    const control = el('button', { type: 'button', class: 'west-transform', 'aria-pressed': 'false' },
      el('small', {}, role), el('strong', {}, bodies[id].name), el('span', {}, `${branch}宮${house ? ' · ' + house : ''}`), el('span', { class: 'seven-muted' }, text));
    control.addEventListener('click', () => {
      const on = control.getAttribute('aria-pressed') !== 'true';
      cards.forEach((card) => card.setAttribute('aria-pressed', String(card === control && on)));
      sky.querySelectorAll('[data-body]').forEach((node) => node.classList.toggle('west-emphasis', on && node.getAttribute('data-body') === id));
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (on) sky.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    });
    return control;
  });
  return el('section', { class: 'paper seven-card west-transforms', 'aria-label': '十干化曜卡' }, el('h3', {}, `${stem}年化曜`),
    el('p', { class: 'seven-muted' }, `以立春年干查表，依序為${roleNames.join('、')}。點卡可在本命天度環上標亮該曜，再點一次取消。`),
    el('ul', { class: 'west-transform-list' }, ...cards.map((card) => el('li', {}, card))));
}
