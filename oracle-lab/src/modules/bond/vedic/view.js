import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { relationKinds } from '../../../core/bond-model.js';
import { standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor } from '../../../ui/dom.js';
import { segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { southChart } from '../../vedic/chart.js';
import { openBondExport } from '../export.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import { candidateStrip, histogramChart, percent, positionIn } from '../pair-widgets.js';
import { pairHeadline } from '../pair-headline.js';
import { highlightVersion } from '../red-thread/highlights.js';
import { rarityTable } from '../red-thread/rarity.js';
import { pairSelector } from '../pair-selector.js';
import {
  gunas, kootaById, kootaRules, kootas, moonLabel, nadiIndex, nadis, nakshatras, rawNotes, scoreNote, signs, sources,
  usageNote, varna, varnaNames, vashya, vashyaOf, vedicPairEngine, yoniAnimals,
} from './engine.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').VedicPairData} VedicPairData */
/** @typedef {import('./engine.js').Role} Role */
/** @typedef {import('../../vedic/koota.js').KootaId} KootaId */
/** @typedef {import('../../vedic/koota.js').MoonOption} MoonOption */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<VedicPairData>} VedicResult */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'koota' | 'chart'} View */
/** @typedef {{ type: 'koota'; id: KootaId } | { type: 'moon'; side: Side } | { type: 'nakshatra'; index: number } | null} Selection */

const ns = 'http://www.w3.org/2000/svg';
const sides = /** @type {const} */ (['a', 'b']);
// 南印度式命盤的格位（與生辰篇 chart.js 相同）：牡羊起順時針。
const cells = [[1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1], [0, 0]];
const cellSize = 112;
const chartSize = 440;
/** 寬版：兩張宮格左右並列；窄版（手機）：上下排列，二十七宿只寫編號，名稱在點選後的說明裡。
 * @param {boolean} narrow */
function geometry(narrow) {
  const width = narrow ? 460 : 940;
  const charts = narrow ? { a: { x: 10, y: 40 }, b: { x: 10, y: 540 } } : { a: { x: 0, y: 40 }, b: { x: 500, y: 40 } };
  const stripTop = narrow ? 1040 : 520;
  const stripRow = narrow ? 52 : 46;
  return { narrow, width, charts, stripTop, stripRow, stripCell: width / 9, height: stripTop + stripRow * 3 + 4 };
}

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** @param {number} value */
const score = (value) => Number.isInteger(value) ? String(value) : value.toFixed(1);
/** @param {number} min @param {number} max */
const span = (min, max) => min === max ? score(min) : `${score(min)}–${score(max)}`;
/** @param {MoonOption} moon */
const degrees = (moon) => {
  const inSign = (/** @type {number} */ value) => `${Math.floor(value % 30)}°${String(Math.floor((value % 1) * 60)).padStart(2, '0')}′`;
  return moon.range ? `${signs[moon.sign]} ${inSign(moon.range[0])}–${inSign(moon.range[1] - 1e-9)} 之間` : `${signs[moon.sign]} ${inSign(moon.longitude)}`;
};

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  /** @type {View} */
  let view = 'koota';
  /** 傳統男方跟著人物走，交換 A/B 時不會換人。 @type {string | null} */
  let groomId = null;
  /** @type {Selection} */
  let selected = null;
  let comboIndex = 0;
  /** @type {VedicResult | null} */
  let result = null;
  let pairKey = '';
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;
  /** @type {SVGSVGElement | null} */
  let currentSvg = null;
  let narrow = false;
  /** 抬頭與亮點只在結果或候選改變時重畫。 @type {{ result: VedicResult | null; combo: number }} */
  let summaryFor = { result: null, combo: -1 };

  const selector = pairSelector({ store, bond, signal, compact: true });
  const viewSlot = el('div', { class: 'bdvd-views' });
  const roleSlot = el('div', { class: 'bdvd-roles' });
  const candidateSlot = el('div', { class: 'bdvd-candidates' });
  const exportButton = button('匯出', 'outline', () => exportKoota());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const toolbar = el('div', { class: 'zodiac-toolbar bdvd-toolbar' }, viewSlot, roleSlot,
    el('div', { class: 'zodiac-actions' }, motionSlot, exportButton));
  const usage = el('p', { class: 'bdvd-usage' }, icon('info'), usageNote);
  const summarySlot = el('div', { class: 'bdvd-summary' });
  const stage = el('div', { class: 'bdvd-figure-svg' });
  const bars = el('ol', { class: 'bdvd-kootas', 'aria-label': 'Ashtakoota 八項分數' });
  const panelHeading = el('h2', { id: idFor('vedic-koota') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  const root = el('div', { class: 'zodiac-app bdvd-app' }, selector.node, toolbar, candidateSlot, usage, summarySlot,
    el('div', { class: 'zodiac-stage paper bdvd-stage' }, el('div', { class: 'bdvd-figure' }, stage, bars), panel), encyclopedia());

  /** @param {{ a: Profile; b: Profile }} pair @returns {Role} */
  const roleOf = (pair) => groomId === pair.a.id ? 'a' : groomId === pair.b.id ? 'b' : 'symmetric';

  /** @param {boolean} [replay] */
  async function compute(replay = false) {
    running?.abort();
    const controller = new AbortController();
    running = controller;
    signal.addEventListener('abort', () => controller.abort(), { once: true });
    const pair = bond.pairProfiles;
    if (!pair) {
      result = null;
      pairKey = '';
      render(false);
      return;
    }
    const role = roleOf(pair);
    const nextKey = `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}`;
    try {
      const next = /** @type {VedicResult} */ (await runPair(vedicPairEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: vedicPairEngine.ruleset.id, settings: { role },
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      result = next;
      const changed = nextKey !== pairKey;
      if (changed) {
        comboIndex = 0;
        selected = null;
      }
      pairKey = nextKey;
      render(replay || (changed && shouldPlay(`vedic:${pair.a.id}:${pair.b.id}`)));
    } catch {
      if (!controller.signal.aborted) {
        result = null;
        render(false);
      }
    }
  }

  function currentCombo() {
    return result ? result.data.combos[Math.min(comboIndex, result.data.combos.length - 1)] ?? null : null;
  }

  /** @param {Selection} next */
  function select(next) {
    selected = next && selected && JSON.stringify(next) === JSON.stringify(selected) ? null : next;
    render(false);
  }

  /** @param {Element} node @param {string} label @param {Selection} target */
  function makeInteractive(node, label, target) {
    node.setAttribute('tabindex', '0');
    node.setAttribute('role', 'button');
    node.setAttribute('aria-label', label);
    node.setAttribute('data-key', JSON.stringify(target));
    node.addEventListener('click', () => select(target));
    node.addEventListener('keydown', (event) => {
      const key = /** @type {KeyboardEvent} */ (event).key;
      if (key !== 'Enter' && key !== ' ') return;
      event.preventDefault();
      select(target);
    });
  }

  /** @param {boolean} animate */
  function render(animate) {
    const active = document.activeElement;
    const focusedKey = active instanceof Element && root.contains(active) ? active.getAttribute('data-key') : null;
    const pair = bond.pairProfiles;
    const combo = currentCombo();
    exportButton.disabled = !result || !pair;
    renderControls(pair);
    renderSummary(pair);
    if (!pair || !result) {
      motionScope?.abort();
      motionSlot.replaceChildren();
      currentSvg = null;
      stage.replaceChildren(el('div', { class: 'bdvd-empty' }, icon('info'), pair ? '印度占星資料計算中。' : '選好人物 A 與 B，就能並列兩人的月亮與命盤。'));
      bars.replaceChildren();
      panelHeading.textContent = '印度占星配對';
      panelBody.replaceChildren(el('p', {}, '選好人物後，這裡會列出八項配對的分數構成。'));
      return;
    }
    const data = result.data;
    const moonOf = (/** @type {Side} */ side) => combo ? data.natal[side].moons[combo[side]] : data.natal[side].moons[0] ?? null;

    // ── 雙方宮格 ──
    narrow = stage.clientWidth > 0 && stage.clientWidth < 620;
    const geo = geometry(narrow);
    const { stripCell, stripRow } = geo;
    const graph = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: `0 0 ${geo.width} ${geo.height}`, class: `bdvd-graph${narrow ? ' is-narrow' : ''}`, role: 'group' }));
    /** @type {Element[]} */
    const chartLayers = [];
    /** @type {Element[]} */
    const moonMarks = [];
    for (const side of sides) {
      const { x, y: top } = geo.charts[side];
      const natal = data.natal[side];
      const moon = moonOf(side);
      const ty = top - 22;
      const title = svg('g', { class: `bdvd-person side-${side}` },
        side === 'a' ? svg('circle', { cx: x + 12, cy: ty, r: 10, class: 'bdvd-mark-a' })
          : svg('path', { d: `M${x + 12} ${ty - 12} L${x + 24} ${ty} L${x + 12} ${ty + 12} L${x} ${ty} Z`, class: 'bdvd-mark-b' }),
        svg('text', { x: x + 34, y: ty + 7, class: 'bdvd-person-name' }, `${pair[side].nickname}　${moon ? moonLabel(moon) : '無法計算'}`));
      graph.append(title);
      /** @type {Pick<import('../../vedic/engine.js').VedicChart, 'ascendant' | 'positions'>} */
      const source = natal.chart && view === 'chart' ? natal.chart
        : { ascendant: view === 'chart' ? natal.chart?.ascendant ?? null : null,
          positions: /** @type {never} */ ((natal.status === 'ready' ? [natal.moons[0]] : natal.moons).map((item) => ({ id: 'Moon', longitude: item.longitude }))) };
      const map = southChart(source, 'sign');
      map.node.setAttribute('x', String(x));
      map.node.setAttribute('y', String(top));
      map.node.setAttribute('width', String(chartSize));
      map.node.setAttribute('height', String(chartSize));
      map.node.removeAttribute('role');
      // 巢狀 SVG：以行內尺寸蓋過生辰篇 .vedic-map 的 CSS 寬度。
      map.node.style.width = `${chartSize}px`;
      map.node.style.height = `${chartSize}px`;
      map.node.classList.add(`side-${side}`);
      const caption = map.node.querySelector('.vedic-map-caption');
      if (caption && natal.status === 'candidates') caption.textContent = `月亮 ${natal.moons.length} 個候選`;
      else if (caption && view === 'koota') caption.textContent = '只標月亮';
      if (moon) {
        const [column, row] = cells[moon.sign];
        const hit = svg('rect', { x: column * cellSize + 0.5, y: row * cellSize + 0.5, width: cellSize, height: cellSize, class: `bdvd-moon-cell side-${side}` });
        makeInteractive(hit, `${pair[side].nickname}的月亮：${moonLabel(moon)}`, { type: 'moon', side });
        if (selected?.type === 'moon' && selected.side === side) hit.classList.add('is-selected');
        map.node.append(hit);
        moonMarks.push(hit);
      }
      graph.append(map.node);
      chartLayers.push(title, map.node);
    }

    // ── 二十七宿：三列九宿，對應 Tārā 以九為一輪 ──
    const strip = svg('g', { class: 'bdvd-strip' });
    /** @type {Element[]} */
    const stripMarks = [];
    nakshatras.forEach((item, index) => {
      const x = (index % 9) * stripCell;
      const y = geo.stripTop + Math.floor(index / 9) * stripRow;
      const holders = sides.filter((side) => moonOf(side)?.nakshatra === index);
      const possible = sides.filter((side) => data.natal[side].moons.some((moon) => moon.nakshatra === index));
      const group = svg('g', { class: `bdvd-star${holders.length ? ' is-held' : ''}${selected?.type === 'nakshatra' && selected.index === index ? ' is-selected' : ''}` },
        svg('rect', { x: x + 1, y, width: stripCell - 2, height: stripRow - 4, class: 'bdvd-star-cell' }),
        svg('text', { x: x + 6, y: y + (narrow ? 30 : 15), class: 'bdvd-star-number' }, String(index + 1)),
        narrow ? '' : svg('text', { x: x + 6, y: y + 34, class: 'bdvd-star-name', ...(item.name.length > 12 ? { textLength: stripCell - 14, lengthAdjust: 'spacingAndGlyphs' } : {}) }, item.name));
      for (const side of possible) {
        const current = holders.includes(side);
        const mx = side === 'a' ? x + stripCell - 28 : x + stripCell - 12;
        const my = y + (narrow ? stripRow - 18 : 12);
        const mark = side === 'a' ? svg('circle', { cx: mx, cy: my, r: 6, class: `bdvd-mark-a${current ? '' : ' is-possible'}` })
          : svg('path', { d: `M${mx} ${my - 7} L${mx + 7} ${my} L${mx} ${my + 7} L${mx - 7} ${my} Z`, class: `bdvd-mark-b${current ? '' : ' is-possible'}` });
        group.append(mark);
        stripMarks.push(mark);
      }
      const who = possible.map((side) => `${pair[side].nickname}${holders.includes(side) ? '' : '（候選）'}`).join('、');
      makeInteractive(group, `第 ${index + 1} 宿 ${item.name}${who ? `，${who}的月宿` : ''}`, { type: 'nakshatra', index });
      strip.append(group);
    });
    graph.append(svg('text', { x: narrow ? 10 : 0, y: geo.stripTop - 12, class: 'bdvd-strip-title' }, narrow ? '二十七宿（點編號看名稱）' : '二十七宿（每列九宿，Tārā 以九為一輪）'), strip);
    graph.setAttribute('aria-label', `${pair.a.nickname}與${pair.b.nickname}的印度占星配對：兩人的命盤與月宿並列。`);
    stage.replaceChildren(graph);
    currentSvg = graph;

    // ── 八項分數 ──
    /** @type {Element[]} */
    const fills = [];
    bars.replaceChildren(...kootas.map((koota, index) => {
      const range = data.ranges[index];
      const value = combo?.points[index].score ?? range.min;
      const fill = el('span', { class: 'bdvd-fill', style: `width:${(value / koota.max) * 100}%` });
      const ghost = range.min !== range.max ? el('span', { class: 'bdvd-ghost', style: `left:${(range.min / koota.max) * 100}%;width:${((range.max - range.min) / koota.max) * 100}%` }) : null;
      fills.push(fill);
      // 傳統例外：引擎已依原始規則判定的緩解條件，只標示，不改分數。
      const exceptions = [...new Set(data.combos.map(({ points }) => points[index].exception).filter(Boolean))];
      const badge = exceptions.length ? el('span', { class: 'bdvd-exception', title: exceptions.join(' ') },
        exceptions.length === 1 && data.combos.every(({ points }) => points[index].exception) ? '傳統例外' : '傳統例外（部分候選）') : '';
      const node = el('button', { type: 'button', class: `bdvd-koota koota-${koota.id}`, 'data-key': JSON.stringify({ type: 'koota', id: koota.id }),
        'aria-pressed': String(selected?.type === 'koota' && selected.id === koota.id) },
        el('span', { class: 'bdvd-koota-name' }, el('strong', {}, koota.name), el('small', {}, koota.zh), badge),
        el('span', { class: 'bdvd-bar', 'aria-hidden': 'true' }, ghost ?? '', fill),
        el('span', { class: 'bdvd-score' }, `${span(range.min, range.max)}／${koota.max}`));
      node.addEventListener('click', () => select({ type: 'koota', id: koota.id }));
      return el('li', {}, node);
    }), el('li', { class: 'bdvd-total' }, el('strong', {}, '傳統總分'),
      el('span', {}, data.total ? `${span(data.total.min, data.total.max)}／36` : '—')));

    renderPanel(pair);
    if (focusedKey) /** @type {HTMLElement | SVGElement | null} */ (root.querySelector(`[data-key='${focusedKey}']`))?.focus();

    // 「雙宿八重衡量」：兩張宮格就位 → 月亮落入宮格 → 二十七宿標上雙方 → 八項分數逐項展開。
    motionScope?.abort();
    motionScope = new AbortController();
    signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
    const sequence = [...chartLayers, ...moonMarks, ...stripMarks, ...fills];
    const beat = { moons: 900, stars: 1300, bars: 1800 };
    const motion = diagramMotion(sequence, motionScope.signal, { replay: '重播雙宿八重衡量', skip: '跳過雙宿八重衡量' }, (node, index) => {
      if (index < chartLayers.length) return node.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { delay: index * 160, duration: 420, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
      let i = index - chartLayers.length;
      if (i < moonMarks.length) return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: beat.moons + i * 160, duration: 360, fill: 'backwards', easing: 'ease-out' });
      i -= moonMarks.length;
      if (i < stripMarks.length) return node.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }],
        { delay: beat.stars + i * 50, duration: 320, fill: 'backwards', easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
      i -= stripMarks.length;
      return node.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { delay: beat.bars + i * 170, duration: 460, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
    });
    motionSlot.replaceChildren(motion.controls);
    if (animate) motion.start();
  }

  /** @param {{ a: Profile; b: Profile } | null} pair */
  function renderControls(pair) {
    viewSlot.replaceChildren(segments('顯示', [{ value: 'koota', label: '傳統配對' }, { value: 'chart', label: '命盤' }], view, (value) => {
      view = value === 'chart' ? 'chart' : 'koota';
      render(false);
    }));
    const role = pair ? roleOf(pair) : 'symmetric';
    roleSlot.replaceChildren(segments('傳統角色', [
      { value: 'symmetric', label: '不分角色' },
      { value: 'a', label: pair ? `${pair.a.nickname}作男方` : 'A 作男方' },
      { value: 'b', label: pair ? `${pair.b.nickname}作男方` : 'B 作男方' },
    ], role, (value) => {
      groomId = pair && (value === 'a' || value === 'b') ? pair[value].id : null;
      void compute();
    }));
    const combos = result?.data.combos ?? [];
    if (!pair || !result || combos.length < 2) {
      candidateSlot.replaceChildren();
      return;
    }
    const data = result.data;
    const combo = currentCombo();
    if (!combo) {
      candidateSlot.replaceChildren();
      return;
    }
    // 候選月亮時段條：月亮在一天內依序經過各足，所以由左到右就是時間先後；每格附上與對方目前候選的總分。
    const rows = sides.filter((side) => data.natal[side].moons.length > 1).map((side, row) => {
      const other = side === 'a' ? 'b' : 'a';
      const items = data.natal[side].moons.map((moon, index) => {
        const target = combos.find((item) => item[side] === index && item[other] === combo[other]);
        const sub = target ? `總分 ${score(target.total)}` : '';
        return { key: String(index), title: `${nakshatras[moon.nakshatra].name} ${moon.pada} 足`, sub,
          label: `${pair[side].nickname}的月亮候選 ${index + 1}：${moonLabel(moon)}${sub ? `，${sub}` : ''}` };
      });
      return candidateStrip({ label: `${pair[side].nickname}的月亮候選（依當天時間先後）`, items, selected: String(combo[side]), className: 'bdvd-cstrip', onSelect: (key) => {
        const next = combos.findIndex((item) => item[side] === Number(key) && item[other] === combo[other]);
        if (next < 0 || next === comboIndex) return;
        comboIndex = next;
        render(false);
        /** @type {HTMLElement | null} */ (candidateSlot.querySelectorAll('.bdvd-cstrip')[row]?.querySelector(`[data-candidate="${key}"]`) ?? null)?.focus();
      } });
    });
    candidateSlot.replaceChildren(...rows);
  }

  /** 結果最上方的一句話抬頭（總分與抽樣位置）、亮點條與總分分布。 @param {{ a: Profile; b: Profile } | null} pair */
  function renderSummary(pair) {
    const combo = currentCombo();
    if (!pair || !result || !combo || !result.data.total) {
      summaryFor = { result: null, combo: -1 };
      summarySlot.replaceChildren();
      return;
    }
    if (summaryFor.result === result && summaryFor.combo === comboIndex) return;
    summaryFor = { result, combo: comboIndex };
    const data = result.data;
    const total = /** @type {{ min: number; max: number }} */ (data.total);
    const fixed = total.min === total.max;
    const symmetric = data.role === 'symmetric';
    const histogram = rarityTable.histograms['vedic:total'];
    const sampled = symmetric && rarityTable.version === highlightVersion && histogram ? histogram : null;
    const value = fixed ? total.min : combo.total;
    const position = sampled ? positionIn(sampled, value) : null;
    const positionText = position ? `抽樣 ${position.total.toLocaleString('en-US')} 對中，${percent(position.atOrBelowRate)} 的總分不高於 ${score(value)}` : '';
    const exceptions = kootas.filter((_, index) => data.combos.some(({ points }) => points[index].exception)).map(({ name }) => name);
    const heading = el('h2', { id: idFor('vedic-distribution') }, 'Ashtakoota 總分的抽樣分布');
    summarySlot.replaceChildren(
      pairHeadline({
        lead: `Ashtakoota 傳統總分 ${span(total.min, total.max)}／36${positionText ? `；${positionText}${fixed ? '' : '（目前候選）'}` : ''}。`,
        facts: [
          { label: '傳統總分', value: `${span(total.min, total.max)}／36`, basis: /** @type {const} */ ('tradition'), primary: true,
            note: fixed ? '八項原始分數的加總，原為傳統婚配查表。' : `月亮未定，${data.combos.length} 組候選；目前這組 ${score(combo.total)} 分。` },
          position ? { label: '抽樣中的位置', value: `${percent(position.atOrBelowRate)} 不高於此`, basis: /** @type {const} */ ('count'),
            note: '只是頻率，不代表適合與否。' }
            : { label: '抽樣中的位置', value: '不顯示', note: symmetric ? '抽樣表正在更新。' : '分角色口徑沒有抽樣表，只在不分角色時顯示。' },
          { label: '傳統例外', value: exceptions.length ? exceptions.join('、') : '沒有', basis: /** @type {const} */ ('tradition'),
            note: exceptions.length ? '可作緩解參考，原分維持。' : undefined },
        ],
      }),
      pairHighlightStrip({ systemId: 'vedic', result, isDefault: symmetric, onShow: showTotal }),
      el('section', { class: 'paper bdvd-dist', 'aria-labelledby': heading.id }, heading,
        sampled && position
          ? histogramChart({ histogram: sampled, value, step: .5, max: 36, className: 'bdvd-dist', tick: (item) => `${score(item)}`,
            label: `Ashtakoota 總分的抽樣分布長條圖，0 到 36 分。${positionText}。` })
          : '',
        el('p', {}, sampled && position ? `${positionText}。` : symmetric ? '抽樣表正在更新，暫不顯示分布。' : '抽樣只在不分角色口徑進行；目前分角色計分，不顯示分布。'),
        el('p', { class: 'zodiac-symmetric' }, '總分原是傳統婚配查表的加總。這裡的位置只描述隨機生日出現這個總分的頻率，分數高低不代表關係好壞或適不適合。')));
  }

  /** 亮點條的「查看依據」：回到總覽並帶到傳統總分。 */
  function showTotal() {
    selected = null;
    render(false);
    /** @type {HTMLElement | null} */ (bars.querySelector('.bdvd-total'))?.scrollIntoView({ block: 'nearest',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /** @param {{ a: Profile; b: Profile }} pair */
  function renderPanel(pair) {
    if (!result) return;
    const data = result.data;
    const combo = currentCombo();
    const role = data.role;
    const roleLine = role === 'symmetric' ? '不分角色：Varṇa 與 Gaṇa 用對稱的計分。' : `以${pair[role].nickname}作傳統男方：Varṇa 與 Gaṇa 用有方向的計分。`;
    const back = button('回到總覽', 'outline', () => select(null));

    if (!combo) {
      panelHeading.textContent = '無法配對';
      panelBody.replaceChildren(...sides.map((side) => el('p', {}, `${pair[side].nickname}：${data.natal[side].note || '可以計算。'}`)));
      return;
    }

    if (selected?.type === 'koota') {
      const koota = kootaById[selected.id];
      const index = kootas.indexOf(koota);
      const point = combo.points[index];
      const range = data.ranges[index];
      const valuesOf = (/** @type {Side} */ side) => [...new Set(data.combos.map(({ points }) => /** @type {(value: never) => string} */ (rawNotes[koota.id])(/** @type {never} */ (points[index].raw[side]))))];
      panelHeading.textContent = `${koota.name} · ${koota.zh}`;
      panelBody.replaceChildren(
        el('p', { class: 'bdvd-big' }, `${score(point.score)}／${koota.max} 分`, range.min !== range.max ? el('small', {}, `候選之間 ${span(range.min, range.max)} 分，未確定`) : ''),
        el('dl', { class: 'zodiac-facts' },
          el('dt', {}, '比較對象'), el('dd', {}, koota.basis),
          el('dt', {}, '計分規則'), el('dd', {}, koota.rule),
          ...sides.flatMap((side) => [el('dt', {}, `${pair[side].nickname}`), el('dd', {}, valuesOf(side).join(' 或 '))]),
          el('dt', {}, '這一組的計算'), el('dd', {}, point.detail),
          ...(koota.directed ? [el('dt', {}, '角色'), el('dd', {}, roleLine)] : []),
          ...(point.exception ? [el('dt', {}, '傳統例外'), el('dd', {}, point.exception)] : []),
          el('dt', {}, '文化背景'), el('dd', {}, koota.culture)),
        back);
      return;
    }

    if (selected?.type === 'moon') {
      const side = selected.side;
      const natal = data.natal[side];
      const moon = natal.moons[combo[side]];
      panelHeading.textContent = `${pair[side].nickname}的月亮`;
      panelBody.replaceChildren(
        el('p', {}, moonLabel(moon)),
        el('dl', { class: 'zodiac-facts' },
          el('dt', {}, '位置'), el('dd', {}, degrees(moon)),
          el('dt', {}, '月宿'), el('dd', {}, `第 ${moon.nakshatra + 1} 宿 ${nakshatras[moon.nakshatra].name}，第 ${moon.pada} 足`),
          el('dt', {}, '月座分組（Varṇa）'), el('dd', {}, `第 ${varna[moon.sign] + 1} 組（${varnaNames[varna[moon.sign]]}）`),
          el('dt', {}, '月座類別（Vaśya）'), el('dd', {}, vashya[vashyaOf(moon)]),
          el('dt', {}, '動物象徵（Yoni）'), el('dd', {}, yoniAnimals[kootaRules.NAKSHATRA_YONI[moon.nakshatra].animalIdx]),
          el('dt', {}, '性情（Gaṇa）'), el('dd', {}, kootaRules.NAKSHATRA_GANA[moon.nakshatra]),
          el('dt', {}, '脈系（Nāḍī）'), el('dd', {}, nadis[nadiIndex(moon.nakshatra)])),
        natal.note ? el('p', { class: 'zodiac-partial' }, icon('info'), natal.note) : '',
        natal.moons.length > 1 ? el('div', {}, el('h3', {}, '所有候選'), el('ul', { class: 'bdvd-moon-list' },
          ...natal.moons.map((item, i) => el('li', { class: i === combo[side] ? 'is-current' : '' }, `${moonLabel(item)}（${degrees(item)}）`)))) : '',
        back);
      return;
    }

    if (selected?.type === 'nakshatra') {
      const index = selected.index;
      const who = sides.filter((side) => data.natal[side].moons.some((moon) => moon.nakshatra === index));
      panelHeading.textContent = `第 ${index + 1} 宿 · ${nakshatras[index].name}`;
      panelBody.replaceChildren(
        el('p', {}, nakshatras[index].text),
        el('dl', { class: 'zodiac-facts' },
          el('dt', {}, '所在星座'), el('dd', {}, [...new Set([0, 1, 2, 3].map((pada) => signs[Math.floor((index * 4 + pada) / 9)]))].join('、')),
          el('dt', {}, '動物象徵（Yoni）'), el('dd', {}, yoniAnimals[kootaRules.NAKSHATRA_YONI[index].animalIdx]),
          el('dt', {}, '性情（Gaṇa）'), el('dd', {}, kootaRules.NAKSHATRA_GANA[index]),
          el('dt', {}, '脈系（Nāḍī）'), el('dd', {}, nadis[nadiIndex(index)]),
          el('dt', {}, '誰的月宿'), el('dd', {}, who.length ? who.map((side) => `${pair[side].nickname}${data.natal[side].moons[combo[side]].nakshatra === index ? '' : '（候選）'}`).join('、') : '兩人都不是')),
        back);
      return;
    }

    panelHeading.textContent = 'Ashtakoota 總覽';
    const relationType = bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation;
    panelBody.replaceChildren(
      el('p', { class: 'bdvd-big' }, data.total ? `${span(data.total.min, data.total.max)}／36 分` : '—',
        data.total && data.total.min !== data.total.max ? el('small', {}, `月亮位置未確定，${data.combos.length} 組候選；目前這組 ${score(combo.total)} 分`) : ''),
      el('p', {}, roleLine),
      ...sides.map((side) => {
        const natal = data.natal[side];
        return el('div', { class: `bdvd-person-card side-${side}` }, el('strong', {}, pair[side].nickname),
          el('span', {}, natal.moons.length > 1 ? `月亮 ${natal.moons.length} 個候選：${[...new Set(natal.moons.map((moon) => nakshatras[moon.nakshatra].name))].join('、')}` : moonLabel(natal.moons[0])),
          natal.note ? el('small', {}, natal.note) : '');
      }),
      el('p', { class: 'zodiac-partial' }, icon('info'), scoreNote),
      el('p', { class: 'zodiac-symmetric' }, '點八項分數、宮格中的月亮或任一個月宿，可以看計算依據。'),
      relationType ? el('p', { class: 'zodiac-symmetric' }, `已儲存的關係類型：${relationKinds.find(({ value }) => value === relationType)?.label ?? ''}。Ashtakoota 只適用傳統婚配語境，關係類型不影響計算。`) : '');
  }

  function exportKoota() {
    const pair = bond.pairProfiles;
    if (!pair || !result) return;
    const current = result;
    const summary = (/** @type {Side} */ side) => {
      const moons = current.data.natal[side].moons;
      if (!moons.length) return '印度占星無法計算';
      return moons.length > 1 ? `月亮 ${[...new Set(moons.map((moon) => nakshatras[moon.nakshatra].name))].join(' 或 ')}（候選 ${moons.length} 個，未定）` : moonLabel(moons[0]);
    };
    openBondExport({
      title: '匯出印度占星配對', filename: 'oracle-lab-vedic-koota', signal, returnFocus: exportButton,
      diagram: () => currentSvg ? standaloneSvg(currentSvg) : null,
      snapshot: () => ({
        system: '印度占星配對', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current, summaries: { a: summary('a'), b: summary('b') },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: [
          usageNote,
          scoreNote,
          'Varṇa、Yoni、Nāḍī 等項目涉及古代的社會階序、親密關係與健康觀念，本頁只作文化研究的原始規則呈現，不代表個人價值，也不是醫療判斷。',
          '月亮位置依 Lahiri 恆星黃道；出生時間約略或未知時，和生辰篇相同以整個出生日列出月亮候選，分數以範圍表示。',
        ],
      }),
    });
  }

  bond.addEventListener('change', () => { void compute(); }, { signal });
  store.addEventListener('change', () => { void compute(); }, { signal });
  // 寬窄版跨過門檻時才重畫，避免拖動視窗時一直重建。
  const resize = new ResizeObserver(() => {
    if (result && stage.clientWidth > 0 && (stage.clientWidth < 620) !== narrow) render(false);
  });
  resize.observe(stage);
  signal.addEventListener('abort', () => resize.disconnect(), { once: true });
  render(false);
  void compute();
  return root;
}

/** 八項配對百科。 */
function encyclopedia() {
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, 'Ashtakoota 八項配對百科', icon('chevron')),
      el('p', { class: 'zodiac-partial' }, icon('info'), usageNote),
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '八項配對規則表，可橫向捲動' },
        el('table', { class: 'zodiac-table bdvd-table' },
          el('thead', {}, el('tr', {}, ...['項目', '滿分', '比較對象', '計分規則', '方向'].map((text) => el('th', { scope: 'col' }, text)))),
          el('tbody', {}, ...kootas.map((koota) => el('tr', {},
            el('th', { scope: 'row' }, `${koota.name} ${koota.zh}`), el('td', {}, String(koota.max)), el('td', {}, koota.basis),
            el('td', {}, koota.rule), el('td', {}, koota.directed ? '分角色時有方向' : '對稱')))))),
      el('dl', { class: 'zodiac-summary' },
        el('dt', {}, '總分'), el('dd', {}, scoreNote),
        ...kootas.map((koota) => [el('dt', {}, `${koota.name} 的文化背景`), el('dd', {}, koota.culture)]).flat(),
        el('dt', {}, '出生時間'), el('dd', {}, '與生辰篇印度占星相同：確切時間用本命盤的月亮；約略或未知時間以整個出生日列出月亮可能的每一足（射手、摩羯跨 15° 時再分兩半），每組候選分開計分。'),
        el('dt', {}, '恆星黃道'), el('dd', {}, 'Lahiri 歲差。月宿每宿 13°20′，每足 3°20′。'),
        el('dt', {}, '三種性情'), el('dd', {}, gunas.join('、') + '：古籍中的月宿分類名稱。')),
      el('ul', { class: 'zodiac-sources' }, ...sources.map(({ label, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, label))))));
}
