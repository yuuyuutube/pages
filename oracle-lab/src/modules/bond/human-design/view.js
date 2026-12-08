import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { relationKinds } from '../../../core/bond-model.js';
import { personMark, standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor } from '../../../ui/dom.js';
import { checkbox, segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { graphLayout } from '../../human-design/bodygraph.js';
import { bodyNames, centerData } from '../../human-design/data.js';
import { channelMeanings, gateMeanings } from '../../human-design/knowledge.js';
import { openBondExport } from '../export.js';
import { pairSelector } from '../pair-selector.js';
import { highlightVersion } from '../red-thread/highlights.js';
import { rarityTable } from '../red-thread/rarity.js';
import { pairHeadline } from '../pair-headline.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import { channelBasis, compositeNote, connectionCounts, connectionHeadline, humanDesignPairEngine, kindNames, kinds, sources } from './engine.js';
import { candidateStrip, histogramChart, percent, positionIn } from '../pair-widgets.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').HumanDesignPairData} HumanDesignPairData */
/** @typedef {import('./engine.js').Combo} Combo */
/** @typedef {import('./engine.js').Kind} Kind */
/** @typedef {import('./engine.js').Stream} Stream */
/** @typedef {import('../../human-design/data.js').CenterId} CenterId */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<HumanDesignPairData>} HumanDesignResult */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'overlay' | 'a' | 'b' | 'shared' | 'single' | 'formed'} Mode */
/** @typedef {{ type: 'gate'; gate: number } | { type: 'channel'; key: string } | { type: 'center'; id: CenterId } | null} Selection */

const ns = 'http://www.w3.org/2000/svg';
const { width, height, gateRadius, centers, curves } = graphLayout;
const sides = /** @type {const} */ (['a', 'b']);
const streamLabel = { personality: '人格', design: '設計', both: '人格與設計' };

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** @param {string} key */
function channelMeaning(key) {
  const swapped = key.split('–').reverse().join('–');
  return channelMeanings[/** @type {keyof typeof channelMeanings} */ (key)] ?? channelMeanings[/** @type {keyof typeof channelMeanings} */ (swapped)];
}

/** @param {number} gate */
const gateMeaning = (gate) => gateMeanings[/** @type {keyof typeof gateMeanings} */ (gate)];

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  /** @type {Mode} */
  let mode = 'overlay';
  /** @type {Set<Kind>} */
  const shown = new Set(kinds.map(({ kind }) => kind));
  /** @type {Selection} */
  let selected = null;
  let comboIndex = 0;
  /** @type {HumanDesignResult | null} */
  let result = null;
  let pairKey = '';
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;
  /** @type {SVGSVGElement | null} */
  let currentSvg = null;
  /** 「一起才亮」：只突顯電磁通道與只在合圖中定義的中心。 */
  let reveal = false;
  /** 抬頭與亮點只在結果或候選改變時重畫。 @type {{ result: HumanDesignResult | null; combo: number }} */
  let summaryFor = { result: null, combo: -1 };

  const selector = pairSelector({ store, bond, signal, compact: true });
  const modeSlot = el('div', { class: 'bdhd-modes' });
  const filters = el('div', { class: 'bdhd-filters', role: 'group', 'aria-label': '合圖通道分類' },
    el('span', { class: 'field-label' }, '通道分類'),
    ...kinds.map(({ kind, name }) => {
      const box = checkbox(name, true, (value) => {
        if (value) shown.add(kind);
        else shown.delete(kind);
        render(false);
      });
      box.classList.add(`bdhd-kind-${kind}`);
      return box;
    }));
  const candidateSlot = el('div', { class: 'bdhd-candidates' });
  const exportButton = button('匯出', 'outline', () => exportConnection());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const revealButton = button('一起才亮', 'outline', () => toggleReveal());
  revealButton.classList.add('bdhd-reveal-button');
  revealButton.prepend(icon('stars'));
  revealButton.setAttribute('aria-pressed', 'false');
  const toolbar = el('div', { class: 'zodiac-toolbar bdhd-toolbar' }, modeSlot, filters,
    el('div', { class: 'zodiac-actions' }, revealButton, motionSlot, exportButton));
  const summarySlot = el('div', { class: 'bdhd-summary' });
  const stage = el('div', { class: 'bdhd-graph-wrap' });
  const legend = el('div', { class: 'bdhd-legend', 'aria-hidden': 'true' });
  const panelHeading = el('h2', { id: idFor('hd-connection') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  const root = el('div', { class: 'zodiac-app bdhd-app' }, selector.node, toolbar, candidateSlot, summarySlot,
    el('div', { class: 'zodiac-stage paper bdhd-stage' }, el('div', { class: 'bdhd-figure' }, stage, legend), panel), encyclopedia());

  async function compute() {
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
    const nextKey = `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}`;
    try {
      const next = /** @type {HumanDesignResult} */ (await runPair(humanDesignPairEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: humanDesignPairEngine.ruleset.id,
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      result = next;
      const changed = nextKey !== pairKey;
      if (changed) {
        comboIndex = 0;
        selected = null;
      }
      pairKey = nextKey;
      render(changed && shouldPlay(`human-design:${pair.a.id}:${pair.b.id}`));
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

  /** @param {Side} side @param {Combo} combo */
  function chartOf(side, combo) {
    return /** @type {HumanDesignResult} */ (result).data.natal[side].variants[combo[side]]?.chart ?? null;
  }

  /** 依顯示模式決定每個閘門的可見來源。 @param {Combo} combo */
  function visibility(combo) {
    /** @type {Map<number, { a: Stream | null; b: Stream | null }>} */
    const gates = new Map();
    for (const item of combo.gates) {
      const a = mode === 'b' ? null : item.a;
      const b = mode === 'a' ? null : item.b;
      const keep = mode === 'shared' ? item.a && item.b : mode === 'single' ? Boolean(item.a) !== Boolean(item.b) : true;
      if (keep && (a || b)) gates.set(item.gate, { a, b });
    }
    const links = combo.channels.filter((item) => shown.has(item.kind)
      && (mode === 'overlay' || mode === 'formed' || (mode === 'shared' && item.kind === 'companionship')
        || (mode === 'single' && (item.kind === 'dominance' || item.kind === 'compromise'))));
    if (mode === 'formed') {
      const onLinks = new Set(links.flatMap(({ gates: pairGates }) => pairGates));
      for (const gate of [...gates.keys()]) if (!onLinks.has(gate)) gates.delete(gate);
    }
    const defined = mode === 'a' ? combo.centers.a : mode === 'b' ? combo.centers.b
      : mode === 'shared' ? combo.centers.a.filter((id) => combo.centers.b.includes(id))
        : mode === 'single' ? [...new Set([...combo.centers.a, ...combo.centers.b])] : combo.centers.composite;
    const together = mode === 'overlay' || mode === 'formed' ? combo.centers.together : [];
    return { gates, links, defined, together };
  }

  /** @param {Selection} next */
  function select(next) {
    const same = next && selected && next.type === selected.type
      && JSON.stringify(next) === JSON.stringify(selected);
    selected = same ? null : next;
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
    exportButton.disabled = !combo;
    renderModes(pair);
    renderCandidates(pair);
    renderLegend(pair);
    renderSummary(pair, combo);
    revealButton.disabled = !combo || (!combo.centers.together.length && !combo.channels.some(({ kind }) => kind === 'electromagnetic'));
    if (revealButton.disabled) reveal = false;
    revealButton.setAttribute('aria-pressed', String(reveal));
    if (!pair || !result || !combo) {
      motionScope?.abort();
      motionSlot.replaceChildren();
      currentSvg = null;
      stage.replaceChildren(el('div', { class: 'bdhd-empty' }, icon('info'),
        !pair ? '選好人物 A 與 B 後，這裡會疊出兩人的 BodyGraph。'
          : !result ? '計算中…' : '至少一人的人類圖無法計算，請看右側說明。'));
      renderPanel(pair, null);
      return;
    }
    const view = visibility(combo);
    const graph = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: `0 0 ${width} ${height}`, class: `hd-graph bdhd-graph${reveal ? ' is-together-reveal' : ''}`, role: 'group' }));
    const baseLayer = svg('g', { class: 'bdhd-bases' });
    const linkLayer = svg('g', { class: 'bdhd-links' });
    const halfLayer = svg('g', { class: 'bdhd-halves' });
    const centerLayer = svg('g', { class: 'bdhd-centers' });
    const labelLayer = svg('g', { class: 'bdhd-labels', 'aria-hidden': 'true' });
    const gateLayer = svg('g', { class: 'bdhd-gates' });
    graph.append(svg('defs', {}, svg('pattern', { id: 'bdhd-hatch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' },
      svg('line', { x1: 0, y1: 0, x2: 0, y2: 6, class: 'bdhd-hatch-line' }))),
    baseLayer, linkLayer, centerLayer, halfLayer, labelLayer, gateLayer);

    /** @type {Element[]} */
    const halvesA = [];
    /** @type {Element[]} */
    const halvesB = [];
    /** @type {Element[]} */
    const linkNodes = [];
    for (const curve of curves) {
      const link = view.links.find((item) => item.key === curve.key);
      baseLayer.append(svg('path', { d: curve.base, class: 'hd-channel-base' }));
      if (link) {
        const chosen = selected?.type === 'channel' && selected.key === curve.key;
        const group = svg('g', { class: `bdhd-link kind-${link.kind}${chosen ? ' is-selected' : ''}`, 'data-channel': curve.key },
          svg('path', { d: curve.base, class: 'bdhd-link-band' }), svg('path', { d: curve.base, class: 'bdhd-hit' }));
        const holder = link.holder ? `，${pair[link.holder].nickname}有完整通道` : '';
        makeInteractive(group, `${kindNames[link.kind]}通道 ${curve.key}${holder}`, { type: 'channel', key: curve.key });
        linkLayer.append(group);
        linkNodes.push(group);
      }
      [curve.left, curve.right].forEach((d, end) => {
        const gate = curve.gates[end];
        const state = view.gates.get(gate);
        if (!state) return;
        // 半段通道從閘門出發：A 實線，B 虛線；雙方都有時兩條疊在一起。
        const position = centers.flatMap(({ gates }) => gates).find((item) => item.gate === gate)?.position ?? [0, 0];
        const style = `transform-box: view-box; transform-origin: ${position[0]}px ${position[1]}px`;
        if (state.a) {
          const path = svg('path', { d, class: 'bdhd-half side-a', style });
          halfLayer.append(path);
          halvesA.push(path);
        }
        if (state.b) {
          const path = svg('path', { d, class: 'bdhd-half side-b', style });
          halfLayer.append(path);
          halvesB.push(path);
        }
      });
    }

    /** @type {Element[]} */
    const centerNodes = [];
    /** @type {Element[]} */
    const togetherNodes = [];
    for (const { id, name, label, outline, palette } of centers) {
      const defined = view.defined.includes(id);
      const together = view.together.includes(id);
      const chosen = selected?.type === 'center' && selected.id === id;
      const shape = svg('path', { d: outline, class: `hd-center-box${defined ? ' is-defined' : ''}${chosen ? ' is-selected' : ''}`,
        style: `--center-open:${palette.open};--center-defined:${palette.defined};--center-outline:${palette.outline};--center-defined-outline:${palette.definedOutline}` });
      const status = together ? '只在合圖中定義' : defined ? '有定義' : '未定義';
      makeInteractive(shape, `${centerData[id].name}，${status}`, { type: 'center', id });
      centerLayer.append(shape);
      centerNodes.push(shape);
      if (together) {
        const hatch = svg('path', { d: outline, class: 'bdhd-together' });
        centerLayer.append(hatch);
        togetherNodes.push(hatch);
      }
      labelLayer.append(svg('text', { x: label[0], y: label[1], class: 'hd-center-label', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, name));
    }

    /** @type {Element[]} */
    const gatesA = [];
    /** @type {Element[]} */
    const gatesB = [];
    for (const center of centers) {
      for (const { gate, position: [x, y] } of center.gates) {
        const state = view.gates.get(gate);
        const number = svg('text', { x, y: y + .5, class: 'bdhd-gate-number', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(gate));
        if (!state) {
          gateLayer.append(svg('g', { class: 'bdhd-gate is-off' }, number));
          continue;
        }
        const owner = state.a && state.b ? 'both' : state.a ? 'a' : 'b';
        const chosen = selected?.type === 'gate' && selected.gate === gate;
        const mark = svg('g', { class: `bdhd-gate owner-${owner}${chosen ? ' is-selected' : ''}`, style: 'transform-box: fill-box; transform-origin: center' },
          ...(owner === 'b' ? [] : [svg('circle', { cx: x, cy: y, r: gateRadius, class: 'bdhd-gate-a' })]),
          ...(owner === 'a' ? [] : [svg('circle', { cx: x, cy: y, r: owner === 'both' ? gateRadius + 2.6 : gateRadius, class: 'bdhd-gate-b' })]),
          number);
        const who = sides.filter((side) => state[side]).map((side) => `${pair[side].nickname}（${streamLabel[/** @type {Stream} */ (state[side])]}）`).join('、');
        makeInteractive(mark, `${gate} 號閘門，${who}啟動`, { type: 'gate', gate });
        gateLayer.append(mark);
        (owner === 'b' ? gatesB : gatesA).push(mark);
      }
    }

    const counts = kinds.map(({ kind, name }) => `${name} ${combo.channels.filter((item) => item.kind === kind).length}`).join('、');
    graph.setAttribute('aria-label', `${pair.a.nickname}與${pair.b.nickname}的人類圖合圖。合圖通道：${counts}。`
      + `${combo.centers.together.length ? `只在合圖中定義的中心：${combo.centers.together.map((id) => centerData[id].name).join('、')}。` : ''}`);
    stage.replaceChildren(graph);
    currentSvg = graph;
    renderPanel(pair, combo);
    if (focusedKey) /** @type {HTMLElement | SVGElement | null} */ (root.querySelector(`[data-key='${focusedKey}']`))?.focus();

    // 「通道接合」：中心就位 → A 的閘門點亮 → B 的閘門點亮 → 半段通道從各自閘門向彼此延伸 → 接成的通道與合圖中心浮現。
    motionScope?.abort();
    motionScope = new AbortController();
    signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
    const sequence = [...centerNodes, ...gatesA, ...gatesB, ...halvesA, ...halvesB, ...linkNodes, ...togetherNodes];
    const beat = { a: 500, b: 1100, halves: 1700 };
    const motion = diagramMotion(sequence, motionScope.signal, { replay: '重播通道接合', skip: '跳過通道接合' }, (node, index) => {
      if (index < centerNodes.length) return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: index * 40, duration: 320, fill: 'backwards', easing: 'ease-out' });
      let i = index - centerNodes.length;
      if (i < gatesA.length) return node.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }],
        { delay: beat.a + i * 18, duration: 300, fill: 'backwards', easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
      i -= gatesA.length;
      if (i < gatesB.length) return node.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'none' }],
        { delay: beat.b + i * 18, duration: 300, fill: 'backwards', easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
      i -= gatesB.length;
      if (i < halvesA.length + halvesB.length) return node.animate([{ opacity: 0, transform: 'scale(.15)' }, { opacity: 1, transform: 'none' }],
        { delay: beat.halves + i * 25, duration: 420, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
      i -= halvesA.length + halvesB.length;
      const joined = beat.halves + (halvesA.length + halvesB.length) * 25 + 300;
      return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: joined + i * 120, duration: 480, fill: 'backwards', easing: 'ease-out' });
    });
    motionSlot.replaceChildren(motion.controls);
    if (animate) motion.start();
  }

  /** @param {{ a: Profile; b: Profile } | null} pair */
  function renderModes(pair) {
    const options = /** @type {{ value: Mode; label: string }[]} */ ([
      { value: 'overlay', label: '雙人疊圖' },
      { value: 'a', label: pair ? pair.a.nickname : '人物 A' },
      { value: 'b', label: pair ? pair.b.nickname : '人物 B' },
      { value: 'shared', label: '共同啟動' },
      { value: 'single', label: '單方提供' },
      { value: 'formed', label: '合圖通道' },
    ]);
    modeSlot.replaceChildren(segments('顯示', options, mode, (value) => {
      mode = /** @type {Mode} */ (options.find((option) => option.value === value)?.value ?? 'overlay');
      render(false);
    }));
  }

  /** 候選時段條：每位時間不確定的人一列，依時間先後排出閘門組合不同的時段；每格附上與對方目前候選合圖的通道計數。
   * @param {{ a: Profile; b: Profile } | null} pair */
  function renderCandidates(pair) {
    const combos = result?.data.combos ?? [];
    const combo = currentCombo();
    if (!pair || !result || combos.length < 2 || !combo) {
      candidateSlot.replaceChildren();
      return;
    }
    const data = result.data;
    const rows = sides.filter((side) => data.natal[side].variants.length > 1).map((side, row) => {
      const other = side === 'a' ? 'b' : 'a';
      const items = data.natal[side].variants.map((variant, index) => {
        const target = combos.find((item) => item[side] === index && item[other] === combo[other]);
        const counts = target ? connectionCounts(target) : null;
        const time = variant.from === variant.to ? variant.from : `${variant.from}–${variant.to}`;
        const sub = counts ? `電磁 ${counts.counts.electromagnetic}・陪伴 ${counts.counts.companionship}・${variant.summary.type}` : variant.summary.type;
        return { key: String(index), title: time, sub, label: `${pair[side].nickname}候選時段 ${time}，${sub}` };
      });
      return candidateStrip({ label: `${pair[side].nickname}的候選時段`, items, selected: String(combo[side]), className: 'bdhd-cstrip', onSelect: (key) => {
        const next = combos.findIndex((item) => item[side] === Number(key) && item[other] === combo[other]);
        if (next < 0 || next === comboIndex) return;
        comboIndex = next;
        selected = null;
        render(false);
        /** @type {HTMLElement | null} */ (candidateSlot.querySelectorAll('.bdhd-cstrip')[row]?.querySelector(`[data-candidate="${key}"]`) ?? null)?.focus();
      } });
    });
    candidateSlot.replaceChildren(...rows, el('p', { class: 'zodiac-symmetric' }, icon('info'),
      `出生時間不確定，閘門組合共 ${combos.length} 組候選合圖；每格的計數是該時段與對方目前候選的合圖。只有所有候選都相同的通道才標為確定。`));
  }

  /** 結果最上方的一句話抬頭、亮點條與電磁通道數的抽樣分布。
   * @param {{ a: Profile; b: Profile } | null} pair @param {Combo | null} combo */
  function renderSummary(pair, combo) {
    if (!pair || !result || !combo) {
      summaryFor = { result: null, combo: -1 };
      summarySlot.replaceChildren();
      return;
    }
    if (summaryFor.result === result && summaryFor.combo === comboIndex) return;
    summaryFor = { result, combo: comboIndex };
    const summary = connectionCounts(combo);
    const several = result.data.combos.length > 1;
    const facts = kinds.map(({ kind, name }) => ({ label: `${name}通道`, value: `${summary.counts[kind]} 條`, basis: /** @type {const} */ ('count') }));
    summarySlot.replaceChildren(
      pairHeadline({
        lead: connectionHeadline(summary),
        facts: [...facts,
          { label: '只在合圖中定義的中心', value: summary.together.length ? summary.together.join('、') : '沒有', basis: /** @type {const} */ ('calc') },
          ...(several ? [{ label: '候選', value: `第 ${comboIndex + 1} 組／共 ${result.data.combos.length} 組`, note: '出生時間不確定，計數依目前選的候選合圖。' }] : [])],
      }),
      pairHighlightStrip({ systemId: 'human-design', result, isDefault: true, onShow: showSignal }),
      distribution(summary.counts.electromagnetic, several));
  }

  /** 電磁通道數在抽樣中的分布。只描述頻率，不說條數越多越好。 @param {number} count @param {boolean} several */
  function distribution(count, several) {
    const heading = el('h2', { id: idFor('hd-distribution') }, '電磁通道數的抽樣分布');
    const histogram = rarityTable.histograms['human-design:electromagnetic'];
    if (rarityTable.version !== highlightVersion || !histogram) {
      return el('section', { class: 'paper bdhd-dist', 'aria-labelledby': heading.id }, heading,
        el('p', { class: 'zodiac-symmetric' }, '抽樣表正在更新，暫不顯示分布。'));
    }
    const position = positionIn(histogram, count);
    const caption = `抽樣 ${position.total.toLocaleString('en-US')} 對隨機生日中，電磁通道為 ${count} 條的約 ${percent(position.sameRate)}。`;
    return el('section', { class: 'paper bdhd-dist', 'aria-labelledby': heading.id }, heading,
      histogramChart({ histogram, value: count, label: `電磁通道條數的抽樣分布長條圖。${caption}`, tick: (value) => `${value} 條`, className: 'bdhd-dist' }),
      el('p', {}, caption, several ? '目前為候選合圖之一。' : ''),
      el('p', { class: 'zodiac-symmetric' }, '只描述條數出現的頻率；條數多寡不代表關係好壞、強弱或相合程度。'));
  }

  /** 亮點條的「查看依據」：選取對應的通道或中心。 @param {string} signalId */
  function showSignal(signalId) {
    const found = result?.signals.find(({ id }) => id === signalId);
    const raw = /** @type {Record<string, any>} */ (found?.raw ?? {});
    if (raw.category === 'channel') selected = { type: 'channel', key: String(raw.key) };
    else if (raw.category === 'center') selected = { type: 'center', id: /** @type {CenterId} */ (raw.center) };
    else return;
    mode = 'overlay';
    render(false);
    panel.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /** 「一起才亮」：切換突顯，並讓電磁通道與合圖中心依序亮起；Reduced Motion 時只切換突顯。 */
  function toggleReveal() {
    reveal = !reveal;
    if (reveal) mode = 'overlay';
    render(false);
    if (!reveal || !currentSvg || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const targets = [...currentSvg.querySelectorAll('.bdhd-links .kind-electromagnetic .bdhd-link-band, .bdhd-together')];
    targets.forEach((node, index) => node.animate([{ opacity: .1 }, { opacity: 1 }, { opacity: .85 }],
      { delay: index * 140, duration: 620, fill: 'backwards', easing: 'ease-out' }));
  }

  /** @param {{ a: Profile; b: Profile } | null} pair */
  function renderLegend(pair) {
    const swatch = (/** @type {string} */ cls) => {
      const box = svg('svg', { viewBox: '0 0 24 24', width: 20, height: 20, class: 'bdhd-swatch' });
      if (cls === 'both') box.append(svg('circle', { cx: 12, cy: 12, r: 8, class: 'bdhd-gate-a' }), svg('circle', { cx: 12, cy: 12, r: 10.4, class: 'bdhd-gate-b' }));
      else if (cls === 'together') box.append(svg('rect', { x: 3, y: 3, width: 18, height: 18, class: 'bdhd-together' }));
      else box.append(svg('circle', { cx: 12, cy: 12, r: 8, class: `bdhd-gate-${cls}` }));
      return box;
    };
    const name = (/** @type {Side} */ side) => pair ? pair[side].nickname : `人物 ${side.toUpperCase()}`;
    legend.replaceChildren(
      el('span', { class: 'owner-a' }, swatch('a'), `${name('a')}・實心、實線`),
      el('span', { class: 'owner-b' }, swatch('b'), `${name('b')}・空心虛框、虛線`),
      el('span', { class: 'owner-both' }, swatch('both'), '雙方都啟動'),
      el('span', {}, swatch('together'), '只在合圖中定義的中心'));
  }

  /** @param {Side} side @param {number} gate @param {Combo} combo */
  function activationsOf(side, gate, combo) {
    const chart = chartOf(side, combo);
    if (!chart) return [];
    return [...chart.personality.map((item) => ({ ...item, stream: '人格' })), ...chart.design.map((item) => ({ ...item, stream: '設計' }))]
      .filter((item) => item.gate === gate).map(({ id, line, stream, nearBoundary }) => `${stream}${bodyNames[id]} ${gate}.${line}${nearBoundary ? '（近爻界）' : ''}`);
  }

  /** @param {Combo['channels'][number]} item @param {{ a: Profile; b: Profile }} pair */
  function channelButton(item, pair) {
    const certain = result?.data.stable.includes(item.key) ?? true;
    const node = el('button', { type: 'button', class: `zodiac-explore bdhd-channel kind-${item.kind}`,
      'aria-pressed': String(selected?.type === 'channel' && selected.key === item.key) },
      el('strong', {}, `${item.key}${channelMeaning(item.key) ? ' · ' + channelMeaning(item.key).title : ''}`),
      el('span', {}, item.holder ? `${pair[item.holder].nickname}有完整通道` : item.kind === 'electromagnetic' ? '兩人各帶一端' : '兩人都有完整通道',
        (result?.data.combos.length ?? 0) > 1 ? (certain ? '・所有候選皆同' : '・只在部分候選') : ''));
    node.addEventListener('click', () => select({ type: 'channel', key: item.key }));
    return node;
  }

  /** @param {{ a: Profile; b: Profile } | null} pair @param {Combo | null} combo */
  function renderPanel(pair, combo) {
    const back = button('回到合圖總覽', 'outline', () => { selected = null; render(false); });
    if (!pair) {
      panelHeading.textContent = '人類圖合圖';
      panelBody.replaceChildren(el('p', {}, '選好人物 A 與 B 後，會把兩人的閘門疊在同一張 BodyGraph 上，依通道兩端由誰啟動，分出電磁、陪伴、妥協、支配四種通道，並標出只在合圖中定義的中心。'));
      return;
    }
    if (!result) {
      panelHeading.textContent = '人類圖合圖';
      panelBody.replaceChildren(el('p', {}, '計算中…'));
      return;
    }
    const data = result.data;
    if (!combo) {
      panelHeading.textContent = '無法合圖';
      panelBody.replaceChildren(...sides.flatMap((side) => data.natal[side].status === 'unavailable'
        ? [el('p', { class: 'form-error' }, personMark(side, pair[side].nickname), ' ', data.natal[side].note)] : []));
      return;
    }
    if (selected?.type === 'gate') {
      const gate = selected.gate;
      const meaning = gateMeaning(gate);
      const related = combo.channels.filter((item) => item.gates.includes(gate));
      panelHeading.textContent = `${gate} 號閘門${meaning ? ' · ' + meaning.title : ''}`;
      panelBody.replaceChildren(
        el('ul', { class: 'zodiac-people' }, ...sides.map((side) => {
          const list = activationsOf(side, gate, combo);
          return el('li', {}, personMark(side, pair[side].nickname), el('strong', {}, list.length ? '有啟動' : '未啟動'), el('small', {}, list.join('、')));
        })),
        meaning ? el('p', {}, meaning.text) : '',
        related.length ? el('div', {}, el('h3', {}, '經過這個閘門的合圖通道'), el('div', { class: 'zodiac-explore-list' }, ...related.map((item) => channelButton(item, pair))))
          : el('p', { class: 'zodiac-symmetric' }, '這個閘門沒有參與任何合圖通道。'),
        el('div', { class: 'zodiac-panel-tools' }, back));
      return;
    }
    if (selected?.type === 'channel') {
      const key = selected.key;
      const item = combo.channels.find((entry) => entry.key === key);
      const meaning = channelMeaning(key);
      panelHeading.textContent = `${key}${meaning ? ' · ' + meaning.title : ''}`;
      if (!item) {
        panelBody.replaceChildren(el('p', {}, '這條通道在目前的候選中沒有形成。'), el('div', { class: 'zodiac-panel-tools' }, back));
        return;
      }
      const rule = kinds.find(({ kind }) => kind === item.kind);
      const certain = data.stable.includes(key);
      panelBody.replaceChildren(
        el('p', {}, el('span', { class: `bdhd-kind kind-${item.kind}` }, kindNames[item.kind]), ' ', rule?.rule ?? ''),
        el('ul', { class: 'zodiac-people' }, ...sides.map((side) => {
          const own = side === 'a' ? item.a : item.b;
          return el('li', {}, personMark(side, pair[side].nickname),
            el('strong', {}, own.length === 2 ? '兩端都啟動' : own.length ? `啟動 ${own[0]}` : '兩端都沒有'),
            el('small', {}, own.flatMap((gate) => activationsOf(side, gate, combo)).join('、')));
        })),
        el('dl', { class: 'zodiac-facts' },
          el('dt', {}, '連接'), el('dd', {}, item.centers.map((id) => centerData[id].name).join(' ↔ ')),
          el('dt', {}, '計算依據'), el('dd', {}, channelBasis(item, combo)),
          ...(data.combos.length > 1 ? [el('dt', {}, '確定性'), el('dd', {}, certain ? '所有候選合圖中都以相同分類出現。' : '只在部分候選合圖中以這個分類出現。')] : [])),
        meaning ? el('p', { class: 'zodiac-symmetric' }, `傳統象徵：${meaning.text}`) : '',
        el('div', { class: 'zodiac-panel-tools' }, back));
      return;
    }
    if (selected?.type === 'center') {
      const id = selected.id;
      const together = combo.centers.together.includes(id);
      panelHeading.textContent = centerData[id].name;
      panelBody.replaceChildren(
        el('p', {}, centerData[id].text),
        el('dl', { class: 'zodiac-facts' },
          ...sides.flatMap((side) => [el('dt', {}, `${pair[side].nickname}本命`), el('dd', {}, combo.centers[side].includes(id) ? '有定義' : '未定義')]),
          el('dt', {}, '合圖'), el('dd', {}, combo.centers.composite.includes(id) ? together ? '只在合圖中定義' : '有定義' : '未定義')),
        together ? el('p', { class: 'zodiac-partial' }, icon('info'), compositeNote) : '',
        el('div', { class: 'zodiac-panel-tools' }, back));
      return;
    }

    panelHeading.textContent = '合圖總覽';
    const relationType = bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation;
    const groups = kinds.map(({ kind, name }) => {
      const list = combo.channels.filter((item) => item.kind === kind);
      return el('section', { class: 'bdhd-group' }, el('h3', {}, el('span', { class: `bdhd-kind kind-${kind}` }, name), ` ${list.length} 條`),
        list.length ? el('div', { class: 'zodiac-explore-list' }, ...list.map((item) => channelButton(item, pair)))
          : el('p', { class: 'zodiac-symmetric' }, '沒有。'));
    });
    panelBody.replaceChildren(
      el('ul', { class: 'zodiac-people' }, ...sides.map((side) => {
        const natal = data.natal[side];
        const variant = natal.variants[combo[side]];
        const summary = variant.summary;
        // 有候選時，標明這是目前候選的結果，並列出所有候選可能的類型，不把其中一個當成確定值。
        const several = natal.variants.length > 1;
        const typesSeen = [...new Set(natal.variants.map((item) => item.summary.type))];
        return el('li', {}, personMark(side, pair[side].nickname),
          el('strong', {}, `${several ? '此候選：' : ''}${summary.type}・${summary.profile}`),
          el('small', {}, `${summary.strategy}・${summary.authority}`
            + `${several ? `・此候選時段 ${variant.from === variant.to ? variant.from : `${variant.from}–${variant.to}`}・各候選的類型：${typesSeen.join('、')}` : ''}`
            + `${natal.note ? `・${natal.note}` : ''}`));
      })),
      el('p', { class: 'zodiac-symmetric' }, '類型、策略、權威與人生角色都以各自的本命圖為準，不因合圖改變。'),
      ...groups,
      el('section', { class: 'bdhd-group' }, el('h3', {}, '合圖中心'),
        combo.centers.together.length ? el('p', {}, `只在兩人一起時定義：${combo.centers.together.map((id) => centerData[id].name).join('、')}。`)
          : el('p', {}, '沒有只在合圖中才定義的中心。'),
        el('p', { class: 'zodiac-symmetric' }, `合圖中有定義的中心共 ${combo.centers.composite.length} 個，連成 ${combo.groups} 組。`),
        el('p', { class: 'zodiac-partial' }, icon('info'), compositeNote)),
      relationType ? el('p', { class: 'zodiac-symmetric' }, `已儲存的關係類型：${relationKinds.find(({ value }) => value === relationType)?.label ?? ''}。關係類型不影響計算。`) : '');
  }

  function exportConnection() {
    const pair = bond.pairProfiles;
    const combo = currentCombo();
    if (!pair || !result || !combo) return;
    const current = result;
    const summary = (/** @type {Side} */ side) => {
      const variants = current.data.natal[side].variants.map(({ summary: item }) => item);
      if (!variants.length) return '人類圖無法計算';
      const unique = (/** @type {string[]} */ values) => [...new Set(values)].join(' 或 ');
      const text = `${unique(variants.map((item) => item.type))} ${unique(variants.flatMap((item) => item.profile.split(' 或 ')).sort())}・${unique(variants.map((item) => item.authority))}`;
      return variants.length > 1 ? `${text}（候選 ${variants.length} 組，未定）` : text;
    };
    openBondExport({
      title: '匯出人類圖合圖', filename: 'oracle-lab-human-design-connection', signal, returnFocus: exportButton,
      diagram: () => currentSvg ? standaloneSvg(currentSvg) : null,
      snapshot: () => ({
        system: '人類圖合圖', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current, summaries: { a: summary('a'), b: summary('b') },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: [
          '通道分類只看兩人各自啟動了通道的哪幾端：電磁、陪伴、妥協、支配。',
          compositeNote,
          '出生時間不確定時，閘門以時間範圍取樣，每組候選分開合圖；只有在所有候選都相同的通道才標為確定。',
          '圖上畫的是目前選取的候選與顯示模式。',
          '本頁不評分，也不代表兩人是否適合。',
        ],
      }),
    });
  }

  bond.addEventListener('change', () => { void compute(); }, { signal });
  store.addEventListener('change', () => { void compute(); }, { signal });
  render(false);
  void compute();
  return root;
}

/** 合圖分類百科。 */
function encyclopedia() {
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '合圖通道百科', icon('chevron')),
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '合圖通道分類表，可橫向捲動' },
        el('table', { class: 'zodiac-table' },
          el('thead', {}, el('tr', {}, ...['分類', '判定規則', '方向'].map((text) => el('th', { scope: 'col' }, text)))),
          el('tbody', {}, ...kinds.map(({ kind, name, rule }) => el('tr', {},
            el('th', { scope: 'row' }, el('span', { class: `bdhd-kind kind-${kind}` }, name)), el('td', {}, rule),
            el('td', {}, kind === 'compromise' || kind === 'dominance' ? '有完整通道的一方指向另一方' : '對稱')))))),
      el('dl', { class: 'zodiac-summary' },
        el('dt', {}, '合圖中心'), el('dd', {}, compositeNote),
        el('dt', {}, '個人結果'), el('dd', {}, '類型、策略、權威、人生角色與本命定義都沿用生辰篇的本命引擎，各算各的，合圖不會改寫。'),
        el('dt', {}, '時間不確定'), el('dd', {}, '約略時間取前後 30 分鐘，時間未知整天每 30 分鐘取樣。閘門組合相同的時段合併成一個候選，各候選分開合圖。'),
        el('dt', {}, '閘門與爻'), el('dd', {}, '通道與中心只看閘門；爻不同不影響合圖，所以候選只依閘門組合區分。')),
      el('ul', { class: 'zodiac-sources' }, ...sources.map(({ label, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, label))))));
}
