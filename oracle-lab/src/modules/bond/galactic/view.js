import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { relationKinds } from '../../../core/bond-model.js';
import { standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { datePicker } from '../../../ui/date-time-picker.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor, rememberFocus } from '../../../ui/dom.js';
import { picker, segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { combine, decodeKin, natalFor, wavespell } from '../../maya/dreamspell/engine.js';
import { oracleRoles, seals, tones } from '../../maya/dreamspell/knowledge.js';
import { sealGlyph } from '../../maya/dreamspell/seal-glyphs.js';
import { openBondExport } from '../export.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import { pairHeadline } from '../pair-headline.js';
import { pairSelector } from '../pair-selector.js';
import {
  annualSeries, dreamspellNote, galacticPairEngine, isPortal, kinRelations, kinSummary, matrixCell, mergeFormula, portals, rareRelations, references,
  relationInfo, ruleset, symbolNote,
} from './engine.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').GalacticPairData} GalacticPairData */
/** @typedef {import('./engine.js').Combo} Combo */
/** @typedef {import('./engine.js').ReadyNatal} ReadyNatal */
/** @typedef {import('./engine.js').RelationId} RelationId */
/** @typedef {import('./engine.js').KinSummary} KinSummary */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<GalacticPairData>} GalacticBondResult */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'a' | 'b' | 'merged'} Slot */
/** @typedef {'seals' | 'matrix' | 'research'} Mode */
/** @typedef {{ type: 'kin'; kin: number } | { type: 'relation'; id: RelationId } | null} Selection */

const ns = 'http://www.w3.org/2000/svg';
const sides = /** @type {const} */ (['a', 'b']);
const slots = /** @type {const} */ (['a', 'merged', 'b']);
const tints = { red: '#efdcd8', white: '#eeeae2', blue: '#d9e6ef', yellow: '#f1e5bd' };
const inks = { red: '#8d2f25', white: '#5f5a50', blue: '#24557a', yellow: '#7c5d0c' };
const roleName = Object.fromEntries(oracleRoles.map(({ id, name }) => [id, name]));
const crossOffsets = /** @type {const} */ ({ destiny: [0, 0], guide: [0, -1], antipode: [-1, 0], analog: [1, 0], occult: [0, 1] });

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** 圖騰線稿放進 SVG。 @param {number} seal @param {number} x @param {number} y @param {number} size */
function glyphAt(seal, x, y, size) {
  const glyph = sealGlyph(seal);
  for (const [key, value] of Object.entries({ x, y, width: size, height: size })) glyph.setAttribute(key, String(value));
  return glyph;
}

/** 調性的點與橫槓（5 為一槓）。 @param {number} tone @param {number} cx @param {number} y */
function toneMarks(tone, cx, y) {
  const dots = tone % 5;
  const bars = Math.floor(tone / 5);
  return svg('g', { class: 'bdgl-tone', 'aria-hidden': 'true' },
    ...Array.from({ length: dots }, (_, i) => svg('circle', { cx: cx + (i - (dots - 1) / 2) * 10, cy: y, r: 3.2 })),
    ...Array.from({ length: bars }, (_, i) => svg('rect', { x: cx - 20, y: y + 7 + i * 8, width: 40, height: 4.5, rx: 1 })));
}

/** 本命 Kin 的完整候選說明（含替代日期），只在畫面上用。 @param {Profile} profile */
function candidateLabels(profile) {
  try { return natalFor(profile.birth).candidates.map(({ label }) => label); } catch { return []; }
}

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  const today = new Date();
  const todayStamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  /** @type {Mode} */
  let mode = 'seals';
  /** 閏日候選綁在人物上，交換 A/B 時不會跑掉。 @type {Map<string, number>} */
  const chosen = new Map();
  /** @type {Selection} */
  let selected = null;
  /** @type {GalacticBondResult | null} */
  let result = null;
  let pairKey = '';
  let narrow = false;
  let research = { x: 0, y: 0 };
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;
  /** @type {SVGSVGElement | null} */
  let currentSvg = null;
  /** 十三年個人年條目前選的第幾年。 */
  let yearOffset = 0;

  const selector = pairSelector({ store, bond, signal, compact: true });
  const modeSlot = el('div', { class: 'bdgl-modes' });
  const candidateSlot = el('div', { class: 'bdgl-candidates' });
  const date = datePicker('個人年查詢日期', { value: todayStamp, signal, onChange: () => { void compute(); } });
  const exportButton = button('匯出', 'outline', () => exportSeals());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const toolbar = el('div', { class: 'zodiac-toolbar bdgl-toolbar' }, modeSlot, candidateSlot, date.node,
    el('div', { class: 'zodiac-actions' }, motionSlot, exportButton));
  const notice = el('p', { class: 'bdgl-notice' }, icon('info'), dreamspellNote);
  const stage = el('div', { class: 'bdgl-figure' });
  const headSlot = el('div', { class: 'bdgl-head' });
  const yearsSlot = el('div', { class: 'bdgl-years-slot' });
  const panelHeading = el('h2', { id: idFor('galactic-bond') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  const root = el('div', { class: 'zodiac-app bdgl-app' }, selector.node, toolbar, notice, headSlot,
    el('div', { class: 'zodiac-stage paper bdgl-stage' }, stage, panel), yearsSlot, encyclopedia());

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
    const nextKey = `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}`;
    try {
      const next = /** @type {GalacticBondResult} */ (await runPair(galacticPairEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: galacticPairEngine.ruleset.id, referenceDate: date.value,
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      result = next;
      const changed = nextKey !== pairKey;
      if (changed) {
        selected = null;
        const combo = next.data.combos[0];
        research = combo ? { x: combo.a, y: combo.b } : { x: 1, y: 1 };
      }
      pairKey = nextKey;
      render(replay || (changed && shouldPlay(`galactic:${pair.a.id}:${pair.b.id}`)));
    } catch {
      if (!controller.signal.aborted) {
        result = null;
        render(false);
      }
    }
  }

  /** 目前選用的候選組合。 @param {{ a: Profile; b: Profile }} pair @param {GalacticPairData} data */
  function comboOf(pair, data) {
    const [ia, ib] = [chosen.get(pair.a.id) ?? 0, chosen.get(pair.b.id) ?? 0];
    return data.combos.find((combo) => combo.ia === ia && combo.ib === ib) ?? data.combos[0];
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
    if (selected && JSON.stringify(selected) === JSON.stringify(target)) node.classList.add('is-selected');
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
    const restoreFocus = rememberFocus(root);
    const pair = bond.pairProfiles;
    exportButton.disabled = !result || !pair;
    const data = result?.data;
    renderControls(pair, data);
    if (!pair || !data || !data.combos.length) {
      motionScope?.abort();
      motionSlot.replaceChildren();
      currentSvg = null;
      stage.replaceChildren(el('div', { class: 'bdgl-empty' }, icon('info'), !pair ? '選好人物 A 與 B，就能看兩人的銀河印記。'
        : data ? sides.map((side) => data.natal[side].status === 'unavailable' ? `${pair[side].nickname}：${data.natal[side].note}` : '').filter(Boolean).join(' ') : '計算中。'));
      panelHeading.textContent = '銀河印記合盤';
      panelBody.replaceChildren(el('p', {}, '兩人都有有效的公曆生日後，這裡會列出兩人的印記關係。'));
      headSlot.replaceChildren();
      yearsSlot.replaceChildren();
      return;
    }
    narrow = stage.clientWidth > 0 && stage.clientWidth < 620;
    const combo = comboOf(pair, data);
    const kins = { a: kinSummary(decodeKin(combo.a)), b: kinSummary(decodeKin(combo.b)), merged: combo.merged };
    motionScope?.abort();
    if (mode === 'research') {
      currentSvg = null;
      stage.replaceChildren(drawResearch());
      motionSlot.replaceChildren();
    } else {
      const drawn = mode === 'seals' ? drawSeals(pair, kins, combo) : drawMatrix(pair, kins, combo);
      drawn.graph.classList.toggle('is-narrow', narrow);
      stage.replaceChildren(drawn.graph);
      currentSvg = drawn.graph;
      motionScope = new AbortController();
      signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
      const motion = diagramMotion(drawn.sequence, motionScope.signal, { replay: '重播銀河印記融合', skip: '跳過銀河印記融合' }, drawn.animate);
      motionSlot.replaceChildren(motion.controls);
      if (animate) motion.start();
    }
    renderHead(pair, combo, kins);
    yearsSlot.replaceChildren(annualStrip(pair, combo));
    renderPanel(pair, data, combo, kins);
    restoreFocus();
  }

  /** 一張印記卡：圖騰、Kin、調性，GAP 另外標示。 @param {KinSummary} kin @param {number} cx @param {number} y @param {string} caption @param {Slot} slot */
  function sealCard(kin, cx, y, caption, slot) {
    const card = svg('g', { class: `bdgl-card slot-${slot}${kin.portal ? ' is-portal' : ''}`, style: `--seal-tint: ${tints[kin.color]}; --seal-ink: ${inks[kin.color]}` },
      svg('rect', { x: cx - 110, y, width: 220, height: 128, rx: 4, class: 'bdgl-card-paper' }),
      svg('text', { x: cx, y: y + 20, 'text-anchor': 'middle', class: 'bdgl-caption' }, caption),
      svg('g', { class: 'bdgl-glyph' }, glyphAt(kin.seal, cx - 98, y + 30, 54)),
      toneMarks(kin.tone, cx - 71, y + 96),
      svg('text', { x: cx + 40, y: y + 62, 'text-anchor': 'middle', class: 'bdgl-kin' }, `Kin ${kin.kin}`),
      svg('text', { x: cx + 40, y: y + 88, 'text-anchor': 'middle', class: 'bdgl-label' }, kin.label),
      kin.portal ? svg('text', { x: cx + 40, y: y + 114, 'text-anchor': 'middle', class: 'bdgl-portal-tag' }, '銀河啟動之門') : '');
    makeInteractive(card, `${caption}：Kin ${kin.kin} ${kin.label}${kin.portal ? '，銀河啟動之門' : ''}`, { type: 'kin', kin: kin.kin });
    return card;
  }

  /** 五方神諭十字：中為主印記，上指引、左挑戰、右支持、下隱藏推動。 @param {KinSummary} kin @param {number} cx @param {number} cy @param {KinSummary | null} other @param {string} owner */
  function oracleCross(kin, cx, cy, other, owner) {
    /** @type {Element[]} */
    const tiles = [];
    const values = { destiny: kin.kin, ...kin.oracle };
    for (const [role, [dx, dy]] of Object.entries(crossOffsets)) {
      const node = decodeKin(values[/** @type {keyof typeof values} */ (role)]);
      const [x, y] = [cx + dx * 62, cy + dy * 62];
      // 另一人的圖騰正好落在這個神諭位置時標出，對應支持、挑戰、指引、隱藏推動的關係。
      const hit = other && role !== 'destiny' && (role === 'occult' ? node.kin === other.kin : node.seal === other.seal);
      const tile = svg('g', { class: `bdgl-tile role-${role}${hit ? ' is-hit' : ''}`, style: `--seal-tint: ${tints[node.color]}; --seal-ink: ${inks[node.color]}` },
        svg('rect', { x: x - 28, y: y - 28, width: 56, height: 56, rx: 3 }),
        svg('g', { class: 'bdgl-glyph' }, glyphAt(node.seal, x - 13, y - 25, 26)),
        svg('text', { x, y: y + 20, 'text-anchor': 'middle', class: 'bdgl-tile-kin' }, String(node.kin)));
      makeInteractive(tile, `${owner}的${roleName[role]}：Kin ${node.kin} ${node.label}${hit ? '，與另一人相關' : ''}`, { type: 'kin', kin: node.kin });
      tiles.push(tile);
    }
    return tiles;
  }

  /** 印記：左右兩人、中央合盤，下方各自的五方神諭。窄版上下排列。
   * @param {{ a: Profile; b: Profile }} pair @param {Record<Slot, KinSummary>} kins @param {Combo} combo */
  function drawSeals(pair, kins, combo) {
    const width = narrow ? 420 : 940;
    const centers = narrow ? { a: [210, 40], merged: [210, 830], b: [210, 435] } : { a: [160, 70], merged: [470, 70], b: [780, 70] };
    const height = narrow ? 1180 : 470;
    const graph = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: `0 0 ${width} ${height}`, class: 'bdgl-graph', role: 'group',
      'aria-label': `${pair.a.nickname} Kin ${kins.a.kin} ${kins.a.label}，${pair.b.nickname} Kin ${kins.b.kin} ${kins.b.label}，合盤 Kin ${kins.merged.kin} ${kins.merged.label}。` }));
    const captions = { a: pair.a.nickname, b: pair.b.nickname, merged: '合盤 Kin' };
    /** @type {Record<Slot, Element>} */
    const cards = /** @type {Record<Slot, Element>} */ ({});
    /** @type {Element[]} */ const tiles = [];
    /** @type {Element[]} */ const links = [];
    /** @type {Element[]} */ const owners = [];
    for (const slot of slots) {
      const [cx, y] = centers[slot];
      cards[slot] = sealCard(kins[slot], cx, y, captions[slot], slot);
      const owner = slot === 'merged' ? '合盤 Kin' : pair[slot].nickname;
      const other = slot === 'merged' ? null : kins[slot === 'a' ? 'b' : 'a'];
      tiles.push(...oracleCross(kins[slot], cx, y + 222, other, owner));
      graph.append(svg('text', { x: cx - 36, y: y + 166, 'text-anchor': 'end', class: 'bdgl-cross-title' }, '五方神諭'));
      if (slot !== 'merged') {
        owners.push(svg('g', { class: `bdgl-owner side-${slot}` }, slot === 'a' ? svg('circle', { cx: cx - 96, cy: y + 14, r: 8, class: 'bdgl-mark-a' })
          : svg('path', { d: `M${cx - 96} ${y + 4} L${cx - 86} ${y + 14} L${cx - 96} ${y + 24} L${cx - 106} ${y + 14} Z`, class: 'bdgl-mark-b' })));
      }
    }
    // 兩人匯入合盤：寬版以「＋」與箭頭，窄版以連接線。
    const [ax, ay] = centers.a;
    const [bx, by] = centers.b;
    const [mx, my] = centers.merged;
    if (narrow) {
      links.push(svg('g', { class: 'bdgl-join' }, svg('path', { d: `M${mx} ${by + 360} V${my - 6}`, class: 'bdgl-join-line' }),
        svg('text', { x: mx + 12, y: by + 380, class: 'bdgl-join-text' }, `${kins.a.kin} ＋ ${kins.b.kin} → ${kins.merged.kin}`)));
    } else {
      links.push(svg('g', { class: 'bdgl-join' },
        svg('path', { d: `M${ax + 112} ${ay + 64} H${mx - 120}`, class: 'bdgl-join-line' }),
        svg('path', { d: `M${bx - 112} ${by + 64} H${mx + 120}`, class: 'bdgl-join-line' }),
        svg('text', { x: mx, y: my - 18, 'text-anchor': 'middle', class: 'bdgl-join-text' }, `${kins.a.kin} ＋ ${kins.b.kin} → ${kins.merged.kin}`)));
    }
    // 兩人之間的關係標籤。
    const names = [...new Set(combo.relations.map((id) => relationInfo[id].name))];
    const relationText = names.length ? `兩人：${names.join('・')}` : '兩人之間沒有五方神諭或相同的關係';
    const relationNode = svg('g', { class: `bdgl-relations${names.length ? '' : ' is-none'}` },
      svg('text', { x: width / 2, y: narrow ? 410 : 28, 'text-anchor': 'middle' }, relationText));
    if (names.length) makeInteractive(relationNode, relationText, { type: 'relation', id: combo.relations[0] });
    links.push(relationNode);
    graph.append(...links, cards.a, cards.b, cards.merged, ...owners, ...tiles);
    const sequence = [cards.a, cards.b, ...links, cards.merged, ...tiles];
    // 「銀河印記融合」：兩張印記從兩側成形 → 匯流線與關係出現 → 中央合盤印記生成 → 三組五方神諭由中心展開。
    /** @param {Element} node @param {number} index */
    const animate = (node, index) => {
      if (index < 2) return node.animate([{ opacity: 0, transform: narrow ? 'translateY(-24px)' : `translateX(${index ? 40 : -40}px)` }, { opacity: 1, transform: 'none' }],
        { delay: index * 160, duration: 520, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
      let i = index - 2;
      if (i < links.length) return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 700 + i * 120, duration: 360, fill: 'backwards', easing: 'ease-out' });
      i -= links.length;
      if (i === 0) return node.animate([{ opacity: 0, transform: 'scale(.3) rotate(-12deg)' }, { opacity: 1, transform: 'scale(1.06)', offset: .7 }, { opacity: 1, transform: 'none' }],
        { delay: 1150, duration: 620, fill: 'backwards', easing: 'ease-out' });
      i -= 1;
      const role = i % 5;
      return node.animate([{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'none' }],
        { delay: 1800 + Math.floor(i / 5) * 140 + role * 70, duration: 360, fill: 'backwards', easing: 'cubic-bezier(.3, 1.4, .5, 1)' });
    };
    for (const node of [cards.a, cards.b, cards.merged, ...tiles]) node.setAttribute('style', `${node.getAttribute('style') ?? ''}; transform-box: fill-box; transform-origin: center`);
    return { graph, sequence, animate };
  }

  /** 260 Kin 矩陣：13 欄 × 20 列（列為圖騰），標出兩人、合盤與個人年的位置，GAP 以網底標示。
   * @param {{ a: Profile; b: Profile }} pair @param {Record<Slot, KinSummary>} kins @param {Combo} combo */
  function drawMatrix(pair, kins, combo) {
    const [left, top, cw, ch] = [narrow ? 30 : 78, 30, narrow ? 29 : 44, narrow ? 24 : 22];
    const width = left + 13 * cw + 4;
    const height = top + 20 * ch + 40;
    const graph = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: `0 0 ${width} ${height}`, class: 'bdgl-graph bdgl-matrix', role: 'group',
      'aria-label': `260 Kin 矩陣：${pair.a.nickname} 在 Kin ${kins.a.kin}，${pair.b.nickname} 在 Kin ${kins.b.kin}，合盤在 Kin ${kins.merged.kin}；網底是 52 個銀河啟動之門。` }));
    for (let row = 0; row < 20; row += 1) {
      const seal = decodeKin(row + 1);
      graph.append(narrow ? svg('g', { class: 'bdgl-glyph', style: `--seal-ink: ${inks[seal.color]}` }, glyphAt(row + 1, 4, top + row * ch + 2, ch - 4))
        : svg('text', { x: left - 6, y: top + row * ch + 15, 'text-anchor': 'end', class: 'bdgl-row-name', fill: inks[seal.color] }, seals[row].name));
    }
    for (let column = 0; column < 13; column += 1) graph.append(svg('text', { x: left + column * cw + cw / 2, y: top - 10, 'text-anchor': 'middle', class: 'bdgl-col-name' }, String(column * 20 + 1)));
    const annual = { a: combo.annual.a, b: combo.annual.b };
    /** @type {Element[]} */ const sequence = [];
    for (let kin = 1; kin <= 260; kin += 1) {
      const { column, row } = matrixCell(kin);
      const [x, y] = [left + column * cw, top + row * ch];
      const marks = [];
      if (kin === kins.a.kin) marks.push(svg('circle', { cx: x + cw / 2, cy: y + ch / 2, r: ch / 2 - 3, class: 'bdgl-mark-a' }));
      if (kin === kins.b.kin) marks.push(svg('path', { d: `M${x + cw / 2} ${y + 2} L${x + cw / 2 + ch / 2 - 2} ${y + ch / 2} L${x + cw / 2} ${y + ch - 2} L${x + cw / 2 - ch / 2 + 2} ${y + ch / 2} Z`, class: 'bdgl-mark-b' }));
      if (kin === kins.merged.kin) marks.push(svg('rect', { x: x + 2, y: y + 2, width: cw - 4, height: ch - 4, class: 'bdgl-mark-merged' }));
      if (kin === annual.a || kin === annual.b) marks.push(svg('circle', { cx: x + cw - 6, cy: y + 6, r: 3.5, class: `bdgl-mark-annual side-${kin === annual.a ? 'a' : 'b'}` }));
      const cell = svg('g', { class: `bdgl-cell${isPortal(kin) ? ' is-portal' : ''}${marks.length ? ' is-marked' : ''}` },
        svg('rect', { x, y, width: cw, height: ch, class: 'bdgl-cell-box' }), ...marks,
        narrow ? '' : svg('text', { x: x + cw / 2, y: y + ch / 2 + 4, 'text-anchor': 'middle', class: 'bdgl-cell-kin' }, String(kin)));
      if (marks.length || !narrow) makeInteractive(cell, `Kin ${kin} ${decodeKin(kin).label}${isPortal(kin) ? '，銀河啟動之門' : ''}`, { type: 'kin', kin });
      if (marks.length) sequence.push(cell);
      graph.append(cell);
    }
    // 兩人 Kin 與合盤 Kin 之間的連線：畫在格子上方，不接收指標事件。
    const centerOf = (/** @type {number} */ kin) => {
      const { column, row } = matrixCell(kin);
      return [left + column * cw + cw / 2, top + row * ch + ch / 2];
    };
    const [pa, pb, pm] = [centerOf(kins.a.kin), centerOf(kins.b.kin), centerOf(kins.merged.kin)];
    const joins = svg('g', { class: 'bdgl-matrix-links', 'aria-hidden': 'true' },
      svg('line', { x1: pa[0], y1: pa[1], x2: pm[0], y2: pm[1], class: 'bdgl-matrix-link side-a' }),
      svg('line', { x1: pb[0], y1: pb[1], x2: pm[0], y2: pm[1], class: 'bdgl-matrix-link side-b' }),
      svg('line', { x1: pa[0], y1: pa[1], x2: pb[0], y2: pb[1], class: 'bdgl-matrix-link is-pair' }));
    graph.append(joins);
    sequence.push(joins);
    graph.append(svg('g', { class: 'bdgl-legend' },
      svg('circle', { cx: 10, cy: height - 14, r: 6, class: 'bdgl-mark-a' }), svg('text', { x: 22, y: height - 9 }, pair.a.nickname),
      svg('path', { d: `M${width * .24} ${height - 21} l7 7 -7 7 -7 -7Z`, class: 'bdgl-mark-b' }), svg('text', { x: width * .24 + 12, y: height - 9 }, pair.b.nickname),
      svg('rect', { x: width * .46, y: height - 21, width: 14, height: 14, class: 'bdgl-mark-merged' }), svg('text', { x: width * .46 + 20, y: height - 9 }, '合盤'),
      svg('rect', { x: width * .63, y: height - 21, width: 14, height: 14, class: 'bdgl-cell-box bdgl-legend-portal' }), svg('text', { x: width * .63 + 20, y: height - 9 }, 'GAP'),
      svg('circle', { cx: width * .8, cy: height - 14, r: 4, class: 'bdgl-mark-annual side-a' }), svg('text', { x: width * .8 + 10, y: height - 9 }, '個人年')));
    /** @param {Element} node @param {number} index */
    const animate = (node, index) => node.animate([{ opacity: 0, transform: 'scale(2.4)' }, { opacity: 1, transform: 'none' }],
      { delay: index * 220, duration: 480, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
    for (const node of sequence) node.setAttribute('style', 'transform-box: fill-box; transform-origin: center');
    return { graph, sequence, animate };
  }

  /** 任意 Kin 關係研究：輸入兩個 Kin，看合盤與兩者的關係。 */
  function drawResearch() {
    // 260 個 Kin 以可搜尋的站內選單挑選，附圖騰名稱，不使用原生數字欄位，也不會把超出範圍的值默默換算。
    const kinOptions = Array.from({ length: 260 }, (_, i) => ({ value: String(i + 1), label: `Kin ${i + 1} ${decodeKin(i + 1).label}` }));
    const input = (/** @type {'x' | 'y'} */ key, /** @type {string} */ label) => picker(label, kinOptions, String(research[key]), (value) => {
      research = { ...research, [key]: Number(value) || 1 };
      render(false);
    }, signal, { searchAround: String(research[key]), searchLabel: '搜尋 Kin 編號', placeholder: '輸入 1–260' }).node;
    const [x, y] = [decodeKin(research.x), decodeKin(research.y)];
    const merged = combine(x, y);
    const relations = kinRelations(x, y);
    const tile = (/** @type {ReturnType<typeof decodeKin>} */ node, /** @type {string} */ caption) => el('button', { type: 'button', class: 'bdgl-research-tile', style: `--seal-tint: ${tints[node.color]}; --seal-ink: ${inks[node.color]}`,
      'data-key': JSON.stringify({ type: 'kin', kin: node.kin }) }, el('small', {}, caption), sealGlyph(node.seal), el('strong', {}, `Kin ${node.kin}`), el('span', {}, node.label),
      isPortal(node.kin) ? el('em', {}, '銀河啟動之門') : '');
    const tiles = [tile(x, '第一個 Kin'), tile(y, '第二個 Kin'), tile(merged, '兩者合盤')];
    for (const node of tiles) node.addEventListener('click', () => select(/** @type {Selection} */ (JSON.parse(String(node.getAttribute('data-key'))))));
    return el('div', { class: 'bdgl-research' },
      el('p', { class: 'zodiac-symmetric' }, '輸入任意兩個 Kin（1–260），用相同規則研究它們的合盤與關係；不需要生辰卡。'),
      el('div', { class: 'bdgl-research-inputs' }, input('x', '第一個 Kin'), input('y', '第二個 Kin'),
        button('換回兩人的 Kin', 'outline', () => {
          const pair = bond.pairProfiles;
          const data = result?.data;
          const combo = pair && data ? comboOf(pair, data) : null;
          if (combo) research = { x: combo.a, y: combo.b };
          render(false);
        })),
      el('div', { class: 'bdgl-research-tiles' }, ...tiles),
      el('p', { class: 'bdgl-research-sum' }, `${x.kin} ＋ ${y.kin} = ${x.kin + y.kin}${x.kin + y.kin > 260 ? ` → 減 260 = ${merged.kin}` : ''}`),
      relations.length ? el('ul', { class: 'bdgl-relation-list' }, ...relations.map((id) => el('li', {}, el('strong', {},
        id === 'guide-of-first' ? `第二個是第一個的${relationInfo[id].name}` : id === 'guide-of-second' ? `第一個是第二個的${relationInfo[id].name}` : relationInfo[id].name), relationInfo[id].text)))
        : el('p', {}, '兩者沒有相同的 Kin、圖騰、調性、波符或顏色，也不在彼此的五方神諭裡。'));
  }

  /** 一句話抬頭（合盤算式與 GAP）與亮點條。 @param {{ a: Profile; b: Profile }} pair @param {Combo} combo @param {Record<Slot, KinSummary>} kins */
  function renderHead(pair, combo, kins) {
    const formula = mergeFormula(kins.a.kin, kins.b.kin);
    const names = [...new Set(combo.relations.map((id) => relationInfo[id].name))];
    const rare = combo.relations.filter((id) => rareRelations.includes(id));
    const show = (/** @type {Selection} */ target) => () => {
      if (mode === 'research') mode = 'seals';
      selected = target;
      render(false);
    };
    headSlot.replaceChildren(
      pairHeadline({
        lead: el('span', {}, el('strong', {}, formula.text), formula.portal ? '，合盤 Kin 是銀河啟動之門' : '，合盤 Kin 不是銀河啟動之門'),
        facts: [
          { label: '合盤 Kin', value: `Kin ${kins.merged.kin} ${kins.merged.label}`, note: formula.wrapped ? `${formula.sum} 超過 260，減 260。` : `${kins.a.kin} 加 ${kins.b.kin}。`,
            basis: 'tradition', primary: true, action: show({ type: 'kin', kin: kins.merged.kin }) },
          { label: '銀河啟動之門', value: `${[kins.a, kins.b, kins.merged].filter(({ portal }) => portal).length}／3`,
            note: `${pair.a.nickname}${kins.a.portal ? '是' : '不是'}、${pair.b.nickname}${kins.b.portal ? '是' : '不是'}、合盤${kins.merged.portal ? '是' : '不是'}。Tzolkin 上共 52 個。`, basis: 'count' },
          { label: '兩人的關係', value: names.join('・') || '沒有五方神諭或相同的關係', basis: 'tradition',
            ...(combo.relations.length ? { action: show({ type: 'relation', id: rare[0] ?? combo.relations[0] }) } : {}) },
        ],
      }),
      pairHighlightStrip({ systemId: 'galactic', result, isDefault: true, onShow: (signalId) => {
        const id = /** @type {RelationId} */ (signalId.replace(/^galactic:/, ''));
        if (id in relationInfo) show({ type: 'relation', id })();
        stage.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      } }));
  }

  /** 十三年個人年關係條：從查詢日起，每格是之後第 n 年同一天兩人的個人年 Kin 與關係。
   * @param {{ a: Profile; b: Profile }} pair @param {Combo} combo */
  function annualStrip(pair, combo) {
    const heading = el('h2', { id: idFor('galactic-years') }, '十三年個人年對照');
    const series = annualSeries(combo.annual);
    if (!series.length) return el('section', { class: 'paper bdgl-years', 'aria-labelledby': heading.id }, heading,
      el('p', {}, '查詢日早於其中一人的出生日，個人年尚未開始。'));
    yearOffset = Math.min(yearOffset, series.length - 1);
    const [baseYear, rest] = [Number(date.value.slice(0, 4)), date.value.slice(4)];
    const caption = el('p', { class: 'bdgl-years-detail', 'aria-live': 'polite' });
    const describe = (/** @type {typeof series[number]} */ item) => {
      const names = [...new Set(item.relations.map((id) => relationInfo[id].name))];
      caption.replaceChildren(el('strong', {}, `${baseYear + item.offset}${rest}`),
        ` ${pair.a.nickname} Kin ${item.a} ${decodeKin(item.a).label}・${pair.b.nickname} Kin ${item.b} ${decodeKin(item.b).label}・合盤 Kin ${item.merged}${isPortal(item.merged) ? '（GAP）' : ''}。`,
        names.length ? `兩個個人年之間：${names.join('、')}。` : '兩個個人年之間沒有上述關係。');
    };
    /** @type {HTMLButtonElement[]} */
    const buttons = [];
    const list = el('div', { class: 'bdgl-years-list', role: 'group', 'aria-label': `${baseYear} 起十三年的個人年關係，方向鍵切換` }, ...series.map((item, index) => {
      const names = [...new Set(item.relations.map((id) => relationInfo[id].name))];
      const rare = item.relations.some((id) => rareRelations.includes(id));
      const node = /** @type {HTMLButtonElement} */ (el('button', { type: 'button', class: `bdgl-year${rare ? ' is-rare' : ''}${names.length ? '' : ' is-none'}`,
        'aria-pressed': String(index === yearOffset), tabindex: index === yearOffset ? 0 : -1,
        'aria-label': `${baseYear + item.offset} 年：${names.join('、') || '沒有關係'}${rare ? '，同 Kin 或隱藏推動' : ''}` },
      el('strong', {}, String(baseYear + item.offset)),
      el('span', { class: 'bdgl-year-kins' }, `${item.a}・${item.b}`),
      el('span', { class: 'bdgl-year-tags' }, ...(names.length ? names.map((name) => el('small', {}, name)) : [el('small', {}, '—')])),
      rare ? svg('svg', { viewBox: '0 0 12 12', width: 12, height: 12, class: 'bdgl-year-rare', 'aria-hidden': 'true' }, svg('path', { d: 'M6 0 L12 6 L6 12 L0 6 Z' })) : ''));
      const choose = () => {
        yearOffset = index;
        buttons.forEach((other, i) => { other.setAttribute('aria-pressed', String(i === index)); other.tabIndex = i === index ? 0 : -1; });
        describe(item);
      };
      node.addEventListener('click', choose);
      node.addEventListener('keydown', (event) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = buttons[Math.min(buttons.length - 1, Math.max(0, index + step))];
        next.focus();
        next.click();
      });
      buttons.push(node);
      return node;
    }));
    describe(series[yearOffset]);
    return el('section', { class: 'paper bdgl-years', 'aria-labelledby': heading.id }, heading, list, caption,
      el('p', { class: 'zodiac-symmetric' }, `${ruleset.annual}兩人同加 105 Kin：同 Kin、同圖騰、同調性、同色家族與挑戰每年不變；支持、隱藏推動、指引與同波符會隨年份改變。菱形標記同 Kin 或隱藏推動：對任一個 Kin，260 個 Kin 中各只有一個符合。${symbolNote}`));
  }

  /** @param {{ a: Profile; b: Profile } | null} pair @param {GalacticPairData | undefined} data */
  function renderControls(pair, data) {
    modeSlot.replaceChildren(segments('檢視', [{ value: 'seals', label: '印記' }, { value: 'matrix', label: '260 矩陣' }, { value: 'research', label: '任意 Kin' }], mode, (value) => {
      mode = value === 'matrix' || value === 'research' ? value : 'seals';
      selected = null;
      render(true);
    }));
    candidateSlot.replaceChildren(...(pair && data ? sides.flatMap((side) => {
      const natal = data.natal[side];
      if (natal.status !== 'ready' || natal.candidates.length < 2) return [];
      const labels = candidateLabels(pair[side]);
      return [picker(`${pair[side].nickname}的出生 Kin`, natal.candidates.map((item, i) => ({ value: String(i), label: `${labels[i] ?? item.label} · Kin ${item.kin.kin}` })),
        String(chosen.get(pair[side].id) ?? 0), (value) => { chosen.set(pair[side].id, Number(value)); selected = null; render(true); }, signal).node];
    }) : []));
  }

  /** @param {{ a: Profile; b: Profile }} pair @param {GalacticPairData} data @param {Combo} combo @param {Record<Slot, KinSummary>} kins */
  function renderPanel(pair, data, combo, kins) {
    const back = button('回到總覽', 'outline', () => select(null));
    const sourceList = (/** @type {number[]} */ indexes) => el('ul', { class: 'zodiac-sources' }, ...indexes.map((i) =>
      el('li', {}, el('a', { href: references[i].url, target: '_blank', rel: 'noopener noreferrer' }, references[i].name))));
    const names = { a: pair.a.nickname, b: pair.b.nickname, merged: '合盤 Kin' };

    if (selected?.type === 'kin') {
      const node = kinSummary(decodeKin(selected.kin));
      const wave = wavespell(decodeKin(node.kin));
      // 這個 Kin 在目前畫面中的角色：誰的本命、合盤，或誰的五方神諭。
      const roles = slots.flatMap((slot) => {
        const own = kins[slot];
        const list = own.kin === node.kin ? [slot === 'merged' ? '合盤 Kin' : `${names[slot]}的出生 Kin`] : [];
        for (const [role, kin] of Object.entries(own.oracle)) if (kin === node.kin) list.push(`${names[slot]}的${roleName[role]}`);
        return list;
      });
      panelHeading.textContent = `Kin ${node.kin} ${node.label}`;
      panelBody.replaceChildren(
        roles.length ? el('p', { class: 'bdgl-roles' }, roles.join('、')) : '',
        el('dl', { class: 'zodiac-facts' },
          el('dt', {}, `太陽圖騰 ${node.seal} · ${node.sealName}`), el('dd', {}, `${seals[node.seal - 1].theme}。${seals[node.seal - 1].note}`),
          el('dt', {}, `銀河調性 ${node.tone} · ${node.toneName}`), el('dd', {}, `${tones[node.tone - 1].theme}。${tones[node.tone - 1].note}`),
          el('dt', {}, '波符'), el('dd', {}, `${wave.name}波符（第 ${wave.order} 組，Kin ${wave.days[0].kin}–${wave.days[12].kin}），位於第 ${wave.day} 日。`),
          el('dt', {}, '五方神諭'), el('dd', {}, ['guide', 'analog', 'antipode', 'occult'].map((role) => `${roleName[role]} Kin ${node.oracle[/** @type {'guide'} */ (role)]} ${decodeKin(node.oracle[/** @type {'guide'} */ (role)]).label}`).join('；')),
          el('dt', {}, '銀河啟動之門'), el('dd', {}, node.portal ? '是。這個 Kin 是 Tzolkin 上 52 個銀河啟動之門之一。' : '不是。'),
          el('dt', {}, '規則'), el('dd', {}, ruleset.oracle)),
        sourceList([0, 1, 4]), back);
      return;
    }

    if (selected?.type === 'relation') {
      const id = selected.id;
      const present = combo.relations.filter((item) => relationInfo[item].name === relationInfo[id].name || item === id);
      panelHeading.textContent = relationInfo[id].name;
      panelBody.replaceChildren(
        el('dl', { class: 'zodiac-facts' },
          ...combo.relations.flatMap((item) => [
            el('dt', {}, item === 'guide-of-first' ? `${pair.b.nickname}是${pair.a.nickname}的指引` : item === 'guide-of-second' ? `${pair.a.nickname}是${pair.b.nickname}的指引` : relationInfo[item].name),
            el('dd', {}, relationInfo[item].text)]),
          el('dt', {}, '規則'), el('dd', {}, ruleset.oracle)),
        el('p', { class: 'zodiac-symmetric' }, symbolNote),
        present.length ? '' : el('p', {}, '這組候選沒有這個關係。'), sourceList([1]), back);
      return;
    }

    panelHeading.textContent = '印記對照';
    const kinButton = (/** @type {number} */ kin, /** @type {string} */ caption) => {
      const node = el('button', { type: 'button', class: 'zodiac-explore bdgl-row', 'data-key': JSON.stringify({ type: 'kin', kin }) },
        el('strong', {}, caption), el('span', {}, `Kin ${kin} ${decodeKin(kin).label}${isPortal(kin) ? '・GAP' : ''}`));
      node.addEventListener('click', () => select({ type: 'kin', kin }));
      return node;
    };
    const relationButtons = combo.relations.map((id) => {
      const node = el('button', { type: 'button', class: 'zodiac-explore bdgl-row is-relation', 'data-key': JSON.stringify({ type: 'relation', id }) },
        el('strong', {}, id === 'guide-of-first' ? `${pair.b.nickname}是${pair.a.nickname}的指引` : id === 'guide-of-second' ? `${pair.a.nickname}是${pair.b.nickname}的指引` : relationInfo[id].name),
        el('span', {}, relationInfo[id].text.split('。')[0]));
      node.addEventListener('click', () => select({ type: 'relation', id }));
      return node;
    });
    const { annual } = combo;
    const annualRelations = [...new Set(annual.relations.map((id) => relationInfo[id].name))];
    const relationType = bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation;
    panelBody.replaceChildren(
      el('div', { class: 'zodiac-explore-list' }, kinButton(kins.a.kin, pair.a.nickname), kinButton(kins.b.kin, pair.b.nickname), kinButton(kins.merged.kin, '合盤 Kin')),
      el('h3', {}, '兩人的關係'),
      relationButtons.length ? el('div', { class: 'zodiac-explore-list' }, ...relationButtons) : el('p', {}, '兩人沒有相同的 Kin、圖騰、調性、波符或顏色，也不在彼此的五方神諭裡。'),
      el('h3', {}, `${date.value.slice(0, 4)} 年個人年`),
      annual.a !== null && annual.b !== null && annual.merged !== null
        ? el('div', { class: 'zodiac-explore-list' }, kinButton(annual.a, `${pair.a.nickname}的個人年`), kinButton(annual.b, `${pair.b.nickname}的個人年`), kinButton(annual.merged, '合盤個人年'))
        : el('p', {}, '查詢日早於其中一人的出生日，個人年尚未開始。'),
      annual.a !== null && annual.b !== null ? el('p', { class: 'zodiac-symmetric' }, `個人年之間：${annualRelations.join('、') || '沒有上述關係'}。兩人每年都加 105 Kin，差距固定。`) : '',
      ...sides.map((side) => {
        const natal = data.natal[side];
        if (natal.status !== 'ready') return '';
        const notes = [natal.note, natal.candidates.length > 1 ? '2 月 29 日出生、時間跨過正午，出生 Kin 有兩個候選，可在工具列切換。' : natal.leap ? '2 月 29 日出生，依出生時間取替代日。' : ''].filter(Boolean);
        return notes.length ? el('p', { class: 'zodiac-partial' }, icon('info'), `${pair[side].nickname}：${notes.join(' ')}`) : '';
      }),
      el('p', { class: 'zodiac-symmetric' }, `${symbolNote}點任何印記或神諭格，可以看圖騰、調性與波符。`),
      relationType ? el('p', { class: 'zodiac-symmetric' }, `已儲存的關係類型：${relationKinds.find(({ value }) => value === relationType)?.label ?? ''}。關係類型不影響計算。`) : '');
  }

  function exportSeals() {
    const pair = bond.pairProfiles;
    if (!pair || !result) return;
    const current = result;
    const combo = current.data.combos.length ? comboOf(pair, current.data) : null;
    const summary = (/** @type {Side} */ side) => {
      if (!combo) return 'Dreamspell 無法計算';
      const kin = decodeKin(combo[side]);
      return `出生 Kin ${kin.kin} ${kin.label}`;
    };
    openBondExport({
      title: '匯出銀河印記合盤', filename: 'oracle-lab-dreamspell-connection', signal, returnFocus: exportButton,
      diagram: () => currentSvg ? standaloneSvg(currentSvg) : null,
      snapshot: () => ({
        system: 'Dreamspell 銀河印記合盤', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current, summaries: { a: summary('a'), b: summary('b') },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: [dreamspellNote, symbolNote, '匯出資料只含 Kin；個人年不含年齡與換年日期。'],
      }),
    });
  }

  bond.addEventListener('change', () => { void compute(); }, { signal });
  store.addEventListener('change', () => { void compute(); }, { signal });
  const resize = new ResizeObserver(() => {
    if (result && stage.clientWidth > 0 && (stage.clientWidth < 620) !== narrow) render(false);
  });
  resize.observe(stage);
  signal.addEventListener('abort', () => resize.disconnect(), { once: true });
  render(false);
  void compute();
  return root;
}

/** 銀河印記百科。 */
function encyclopedia() {
  const portalList = [...portals].join('、');
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '銀河印記合盤百科', icon('chevron')),
      el('p', { class: 'zodiac-partial' }, icon('info'), dreamspellNote),
      el('dl', { class: 'zodiac-summary' },
        el('dt', {}, '出生 Kin'), el('dd', {}, ruleset.natal),
        el('dt', {}, '合盤 Kin'), el('dd', {}, ruleset.combination),
        el('dt', {}, '五方神諭'), el('dd', {}, ruleset.oracle),
        ...Object.values(Object.fromEntries(Object.entries(relationInfo).map(([, info]) => [info.name, info])))
          .flatMap(({ name, text }) => [el('dt', {}, name), el('dd', {}, text)]),
        el('dt', {}, '銀河啟動之門（GAP）'), el('dd', {}, `${ruleset.portal}共 52 個：${portalList}。Kin 與 261 減它成對出現。`),
        el('dt', {}, '260 矩陣'), el('dd', {}, 'Tzolkin 排成 13 欄、20 列：每欄 20 個 Kin，列依太陽圖騰 1–20 排列。'),
        el('dt', {}, '個人年'), el('dd', {}, `${ruleset.annual}52 年回到出生 Kin。`),
        el('dt', {}, '與瑪雅曆的差別'), el('dd', {}, '本站生辰篇的瑪雅曆頁另以 GMT 584283 相關常數換算歷史 Tzolk’in；它和 Dreamspell 的 Kin 序不同，兩者不可混用。'),
        el('dt', {}, '關係的用法'), el('dd', {}, symbolNote)),
      el('ul', { class: 'zodiac-sources' }, ...references.map(({ name, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))))));
}
