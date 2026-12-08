// 印度占星首屏：命盤要點、亮點、D1／D9 並排、Vimshottari 色帶與八分點數熱圖。
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { el } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { lifeTimeline } from '../../ui/life-timeline.js';
import { highlightUnavailable, spotlight } from '../astrology/view-tools.js';
import { cellCenter, southChart } from './chart.js';
import { detectors, highlightVersion, yogaNames } from './highlights.js';
import { activeDasha } from './interpretation.js';
import { grahas, nakshatras, signs } from './knowledge.js';
import { rarityTable } from './rarity.js';
import { ashtakavarga, yogaPatterns } from './techniques.js';

/** @typedef {import('./engine.js').VedicChart} VedicChart */
/** @typedef {import('./interpretation.js').ChartReading} ChartReading */

const day = (/** @type {number} */ instant) => new Date(instant).toISOString().slice(0, 10);
const year = 365.25 * 86_400_000;

/** 命盤要點。 @param {VedicChart} chart @param {ChartReading} reading */
export function vedicHeadline(chart, reading) {
  const moon = chart.positions[1];
  const { major, minor } = activeDasha(chart.periods, Date.now());
  const list = (/** @type {(body: ChartReading['positions'][number]) => boolean} */ test) =>
    reading.positions.filter(test).map(({ id }) => grahas[id].name).join('、') || '無';
  const yogas = [...new Set(yogaPatterns(chart).map(({ id }) => id))];
  /** @type {import('../../ui/highlights.js').Fact[]} */
  const facts = [
    { label: '上升', value: chart.ascendant ? `${signs[chart.ascendant.sign]}座` : '需要經緯度', basis: 'calc', primary: true,
      note: chart.ascendant ? `D9 ${signs[chart.ascendant.navamsa]}座 · 整宮制第一宮` : '補上出生地經緯度後可計算上升與宮位' },
    { label: '出生月宿', value: `${nakshatras[moon.nakshatra].name} · 第 ${moon.pada} 足`, basis: 'calc', primary: true,
      note: `月宿主星${grahas[moon.lord].name}，由此起算 Vimshottari` },
    { label: '目前大運', value: major ? `${grahas[major.lord].name}大運` : '不在列表範圍', basis: 'tradition',
      note: major ? `${day(major.start)} 至 ${day(major.end)}（UTC）` : undefined },
    { label: '目前子運', value: minor ? `${grahas[minor.lord].name}子運` : '—', basis: 'tradition',
      note: minor ? `結束於 ${day(minor.end)}（UTC）` : undefined },
    { label: '入旺', value: list(({ dignities }) => dignities.includes('入旺')), basis: 'tradition' },
    { label: '落陷', value: list(({ dignities }) => dignities.includes('落陷')), basis: 'tradition' },
    { label: '自守', value: list(({ dignities }) => dignities.includes('自守')), basis: 'tradition' },
    { label: 'Vargottama', value: list(({ vargottama }) => vargottama), note: 'D1 與 D9 落同一星座', basis: 'tradition' },
    { label: '命中格局', value: `${yogas.length} 種`, note: yogas.map((id) => yogaNames[id]?.split(' · ')[0] ?? id).join('、') || '本頁所列條件都未成立', basis: 'count' },
  ];
  return headlineCard({ title: '命盤要點', className: 'west-headline', facts });
}

/** 格局在抽樣中的命中率，用於格局面板。 @param {string} id */
export function yogaShare(id) {
  const hits = rarityTable.counts[`yoga:${id}`];
  if (rarityTable.version !== highlightVersion || hits === undefined) return '';
  return `抽樣 ${rarityTable.pairs.toLocaleString('en-US')} 張中 ${(hits / rarityTable.pairs * 100).toFixed(1)}% 的盤也命中`;
}

/** @param {VedicChart | null} certain @param {HTMLElement} root */
export function vedicHighlights(certain, root) {
  if (!certain) return highlightUnavailable('命盤亮點', '出生時間不是確切值，或出生分鐘兩端的 D1／D9 不同，亮點只用確定的命盤計算。');
  const picked = pickChartHighlights(certain, detectors, rarityTable, highlightVersion, 3);
  const targets = { yoga: '.west-vedic-yoga', grahas: '.west-vedic-grahas', pair: '.west-vedic-pair' };
  return highlightSection({ title: '命盤亮點', unit: '張', empty: '這張盤沒有抽樣比例低於 35% 的結構。許多格局其實很常見，可在格局面板看到各自的命中率。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, samplingNote, '張'),
    items: picked.map(({ detector, found, rarity }) => ({ name: detector.name, title: found.title, rarity,
      onShow: () => spotlight(root.querySelector(targets[/** @type {keyof typeof targets} */ (found.target)] ?? '.west-headline')) })) });
}

/** D1 與 D9 並排，同座（Vargottama）的星座以線相連。 @param {VedicChart} chart @param {ChartReading} reading */
export function pairView(chart, reading) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const gap = 40;
  for (const [key, value] of Object.entries({ viewBox: `0 0 ${449 * 2 + gap} 449`, class: 'west-vedic-pair-graph', role: 'img',
    'aria-label': 'D1 與 D9 並排，同座星曜以線相連' })) svg.setAttribute(key, value);
  [1, 9].forEach((division, index) => {
    const map = southChart(chart, /** @type {1 | 9} */ (division)).node;
    for (const name of ['role', 'aria-label', 'aria-description', 'class']) map.removeAttribute(name);
    map.setAttribute('class', 'vedic-map west-vedic-pair-map');
    map.setAttribute('aria-hidden', 'true');
    map.setAttribute('x', String(index * (449 + gap)));
    map.setAttribute('width', '449');
    map.setAttribute('height', '449');
    svg.append(map);
  });
  const same = reading.positions.filter(({ vargottama }) => vargottama);
  const risingSame = chart.ascendant && chart.ascendant.sign === chart.ascendant.navamsa;
  const signsLinked = [...new Set([...same.map(({ sign }) => sign), ...(risingSame && chart.ascendant ? [chart.ascendant.sign] : [])])];
  for (const sign of signsLinked) {
    const { x, y } = cellCenter(sign);
    const line = document.createElementNS(ns, 'line');
    for (const [key, value] of Object.entries({ x1: x, y1: y, x2: x + 449 + gap, y2: y, class: 'west-vargottama-line' })) line.setAttribute(key, String(value));
    svg.append(line);
  }
  const names = [...(risingSame ? ['上升'] : []), ...same.map(({ id }) => grahas[id].name)];
  return el('section', { class: 'paper vedic-card west-vedic-pair', 'aria-label': 'D1 與 D9 並排' }, el('h3', {}, 'D1 與 D9 並排'),
    el('div', { class: 'west-vedic-pair-scroll' }, svg),
    el('p', { class: 'vedic-muted' }, names.length ? `連線標出 D1 與 D9 落同一星座（Vargottama）的位置：${names.join('、')}。左為 D1，右為 D9。`
      : '這張盤沒有 D1 與 D9 落同一星座的星曜。左為 D1，右為 D9。'));
}

/** Vimshottari 120 年色帶，點一段展開子運。 @param {VedicChart} chart @param {AbortSignal} signal */
export function dashaBand(chart, signal) {
  const birth = Date.parse(chart.utc);
  const age = (/** @type {number} */ instant) => Math.round((instant - birth) / year * 10) / 10;
  const now = age(Date.now());
  const { major } = activeDasha(chart.periods, Date.now());
  const subHolder = el('div', { class: 'west-dasha-sub' });
  /** @param {VedicChart['periods'][number]} period */
  const showSub = (period) => {
    const inside = Date.now() >= period.start && Date.now() < period.end;
    const sub = lifeTimeline({ label: `${grahas[period.lord].name}大運的子運`, unit: '歲', signal, now: inside ? now : null,
      segments: period.subperiods.map((part, i) => ({ key: `${period.lord}-${part.lord}-${i}`, start: age(part.start), end: age(part.end),
        label: grahas[part.lord].short, sub: `${grahas[part.lord].name}子運`, tone: i % 4, detail: `${day(part.start)} 至 ${day(part.end)}（UTC）` })) });
    subHolder.replaceChildren(sub.node);
  };
  const band = lifeTimeline({ label: 'Vimshottari 120 年色帶', unit: '歲', signal, now, nowLabel: `現在 ${now} 歲`,
    selected: major ? `major-${major.lord}` : '',
    segments: chart.periods.map((period, i) => ({ key: `major-${period.lord}`, start: age(period.start), end: age(period.end),
      label: grahas[period.lord].name, tone: i % 4, sub: `${grahas[period.lord].name}大運`, detail: `${day(period.start)} 至 ${day(period.end)}（UTC）· 點選可在下方展開子運` })),
    onSelect: (segment) => {
      const period = chart.periods.find(({ lord }) => `major-${lord}` === segment.key);
      if (period) showSub(period);
    } });
  showSub(major ?? chart.periods[0]);
  return el('section', { class: 'paper vedic-card west-dasha-band', 'aria-label': 'Vimshottari 色帶' }, band.node, subHolder,
    el('p', { class: 'vedic-muted' }, '年齡以出生時刻起算，每年按 365.25 日換算，取一位小數。第一段從出生時的剩餘月宿弧度起算，所以比完整大運短。'));
}

/** 八分點數熱圖：Sarvāṣṭakavarga 點數畫在南印度盤格子底色上。 @param {VedicChart} chart */
export function binduHeat(chart) {
  const info = ashtakavarga(chart);
  if (!info) return null;
  return el('div', { class: 'west-heat' },
    southChart(chart, 1, { label: 'Sarvāṣṭakavarga 點數熱圖', heat: info.points }).node,
    el('p', { class: 'vedic-muted' }, `格子右下的數字是各星座的 Sarvāṣṭakavarga 合計，十二格共 ${info.total} 點。底色深淺只依本盤點數的相對多寡，不採好壞分界。`));
}
