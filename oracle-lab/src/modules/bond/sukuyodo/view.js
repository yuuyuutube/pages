import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { relationKinds } from '../../../core/bond-model.js';
import { personGlyph, personMark, standaloneSvg } from '../../../ui/bond-visuals.js';
import { button, iconButton } from '../../../ui/buttons.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor } from '../../../ui/dom.js';
import { segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { roleFrom } from '../../sukuyodo/engine.js';
import { compatibilityKinds, mansionGroups, mansions, roles } from '../../sukuyodo/knowledge.js';
import { openBondExport } from '../export.js';
import { pairSelector } from '../pair-selector.js';
import { pairHeadline } from '../pair-headline.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import { basisContrast, bases, classCount, distanceNote, kinds, mansionPair, natalMansions, sources, sukuyodoPair, sukuyodoPairEngine } from './engine.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').SukuyodoPairData} SukuyodoPairData */
/** @typedef {import('./engine.js').MansionPair} MansionPair */
/** @typedef {import('./engine.js').Basis} Basis */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<SukuyodoPairData>} SukuyodoResult */
/** @typedef {'a' | 'b'} Side */
/** @typedef {{ type: 'person'; side: Side } | { type: 'mansion'; index: number }} Center */

const ns = 'http://www.w3.org/2000/svg';
const count = mansions.length;
const step = 360 / count;
const outer = 200;
const inner = 150;
const tintInner = 126;
const trackRadius = 114;
const arcRadius = 98;
/** 相性類別的色票。 */
const kindTones = { 命: 'life', 業胎: 'karma', 榮親: 'prosper', 友衰: 'friend', 安壞: 'peace', 危成: 'risk' };

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** 北方為 0°，順時針。 @param {number} degrees @param {number} radius @returns {[number, number]} */
function polar(degrees, radius) {
  const radians = degrees * Math.PI / 180;
  return [Math.sin(radians) * radius, -Math.cos(radians) * radius];
}

/** @param {number} start @param {number} end @param {number} r1 @param {number} r2 */
function band(start, end, r1, r2) {
  const [a, b, c, d] = [polar(start, r1), polar(end, r1), polar(end, r2), polar(start, r2)];
  const large = end - start > 180 ? 1 : 0;
  return `M${a.join(' ')}A${r1} ${r1} 0 ${large} 1 ${b.join(' ')}L${c.join(' ')}A${r2} ${r2} 0 ${large} 0 ${d.join(' ')}Z`;
}

/** @param {number} start @param {number} end @param {number} radius */
function arc(start, end, radius) {
  return `M${polar(start, radius).join(' ')}A${radius} ${radius} 0 ${end - start > 180 ? 1 : 0} 1 ${polar(end, radius).join(' ')}`;
}

/** @param {number} index */
const name = (index) => `${mansions[index].name}宿`;

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  const settings = { basis: /** @type {Basis} */ ('lunar'), boundary: /** @type {'midnight' | 'lateZi'} */ ('midnight'), everyone: true };
  /** @type {Center} */
  let center = { type: 'person', side: 'a' };
  /** @type {number | null} */
  let selected = null;
  /** @type {number | null} */
  let pending = null;
  /** @type {[number, number][]} */
  const research = [];
  /** @type {[number, number] | null} */
  let explore = null;
  let comboIndex = 0;
  /** @type {SukuyodoResult | null} */
  let result = null;
  let pairKey = '';
  let lastTop = 0;
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;
  /** @type {SVGSVGElement | null} */
  let currentSvg = null;
  /** @type {Map<string, { version: string; indices: number[] }>} */
  const crowdCache = new Map();
  /** 另一種宿位口徑的配對，只用於兩口徑對照。 @type {SukuyodoPairData | null} */
  let otherBasis = null;

  const selector = pairSelector({ store, bond, signal, compact: true });
  const basisNote = el('p', { class: 'zodiac-basis-note' });
  const basisPicker = segments('宿位口徑', bases.map(({ value, label }) => ({ value, label })), settings.basis, (value) => {
    settings.basis = value === 'sky' ? 'sky' : 'lunar';
    void compute();
  });
  const boundaryPicker = segments('本命換日', [{ value: 'midnight', label: '00:00' }, { value: 'lateZi', label: '23:00' }], settings.boundary, (value) => {
    settings.boundary = value === 'lateZi' ? 'lateZi' : 'midnight';
    void compute();
  });
  const centerSlot = el('div', { class: 'sk-center-tools' });
  const exportButton = button('匯出', 'outline', () => exportSukuyodo());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const toolbar = el('div', { class: 'zodiac-toolbar' }, basisPicker, boundaryPicker, centerSlot,
    el('div', { class: 'zodiac-actions' }, motionSlot, exportButton));
  const stage = el('div', { class: 'zodiac-ring-wrap' });
  const panelHeading = el('h2', { id: idFor('sukuyodo-panel') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  const summarySlot = el('div', { class: 'sk-summary' });
  const root = el('div', { class: 'zodiac-app sk-app' }, selector.node, toolbar, basisNote, summarySlot,
    el('div', { class: 'zodiac-stage paper' }, stage, panel), encyclopedia());

  /** @param {Profile} profile */
  function mansionsOf(profile) {
    const key = `${profile.id}:${settings.basis}:${settings.boundary}`;
    const cached = crowdCache.get(key);
    if (cached?.version === profile.updatedAt) return cached.indices;
    const indices = natalMansions(profile, settings.basis, settings.boundary, 'base').indices;
    crowdCache.set(key, { version: profile.updatedAt, indices });
    return indices;
  }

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
    const people = `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}`;
    const nextKey = `${people}:${settings.basis}:${settings.boundary}`;
    const newPeople = !pairKey.startsWith(people + ':');
    try {
      const next = /** @type {SukuyodoResult} */ (await runPair(sukuyodoPairEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: sukuyodoPairEngine.ruleset.id,
        settings: { basis: settings.basis, boundary: settings.boundary, leap: 'base' },
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      result = next;
      try {
        otherBasis = sukuyodoPair(pair.a, pair.b, makePairContext(pair.a, pair.b, {
          settings: { basis: settings.basis === 'sky' ? 'lunar' : 'sky', boundary: settings.boundary, leap: 'base' } }));
      } catch {
        otherBasis = null;
      }
      if (nextKey !== pairKey) {
        comboIndex = 0;
        if (newPeople) {
          selected = null;
          explore = null;
          center = { type: 'person', side: 'a' };
        }
      }
      pairKey = nextKey;
      render(newPeople && shouldPlay(`sukuyodo:${pair.a.id}:${pair.b.id}`));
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

  /** 觀察中心對應的宿位。 */
  function centerIndex() {
    if (center.type === 'mansion') return center.index;
    const combo = currentCombo();
    return combo ? combo[center.side] : null;
  }

  /** @param {Center} next */
  function setCenter(next) {
    center = next;
    render(false);
  }

  /** @param {boolean} animate */
  function render(animate) {
    const active = document.activeElement;
    const focusedKey = active instanceof Element && root.contains(active) ? active.getAttribute('data-key') : null;
    const pair = bond.pairProfiles;
    const combo = currentCombo();
    const observer = centerIndex();
    const top = observer ?? 0;
    basisNote.textContent = bases.find(({ value }) => value === settings.basis)?.note ?? '';
    exportButton.disabled = !combo;
    renderCenterTools(pair);

    const ring = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: '-270 -270 540 540', class: 'sk-ring', role: 'group' }));
    const rotor = svg('g', { class: 'sk-rotor' });
    ring.append(rotor);
    /** @param {number} index */
    const angle = (index) => ((index - top + count) % count) * step;

    // 第一層：二十七宿扇區。
    /** @type {Element[]} */
    const sectorLayers = [];
    for (let index = 0; index < count; index++) {
      const a = angle(index);
      const [lx, ly] = polar(a, (inner + outer) / 2);
      const people = settings.everyone ? store.current.profiles.filter((profile) =>
        (!pair || (profile.id !== pair.a.id && profile.id !== pair.b.id)) && mansionsOf(profile).includes(index)) : [];
      const sector = svg('g', {
        class: ['sk-sector', selected === index && 'is-selected', explore?.includes(index) && 'is-explore', pending === index && 'is-pending',
          observer === index && 'is-center'].filter(Boolean).join(' '),
        tabindex: 0, role: 'button', 'data-key': `sector:${index}`, 'data-index': index,
        'aria-pressed': String(selected === index),
        'aria-label': `${name(index)}，${mansions[index].group}宿${observer !== null && observer !== index ? `，相對中心為${roleFrom(observer, index).role}` : ''}${people.length ? `，${people.length} 位人物` : ''}`,
      },
      svg('path', { d: band(a - step / 2 + .6, a + step / 2 - .6, outer, inner), class: 'sk-sector-band' }),
      svg('text', { x: lx, y: ly, class: 'sk-sector-label', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, mansions[index].name));
      if (people.length) {
        const [cx, cy] = polar(a, outer + 14);
        sector.append(svg('g', { class: 'sk-crowd' }, svg('title', {}, people.map(({ nickname }) => nickname).join('、')),
          svg('circle', { cx, cy, r: 8 }), svg('text', { x: cx, y: cy + .5, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(people.length))));
      }
      sector.addEventListener('click', () => {
        if (dragged) return;
        selected = selected === index ? null : index;
        explore = null;
        render(false);
      });
      sector.addEventListener('keydown', (event) => {
        const key = /** @type {KeyboardEvent} */ (event).key;
        if (key === 'Enter' || key === ' ') {
          event.preventDefault();
          selected = selected === index ? null : index;
          explore = null;
          render(false);
        } else if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(key)) {
          event.preventDefault();
          const next = (index + (key === 'ArrowRight' || key === 'ArrowDown' ? 1 : count - 1)) % count;
          /** @type {SVGGElement | null} */ (ring.querySelector(`[data-index="${next}"]`))?.focus();
        }
      });
      sectorLayers.push(sector);
    }
    rotor.append(...sectorLayers);

    // 相性結構：相對觀察中心的角色與距離，最後揭示。
    const structure = svg('g', { class: 'sk-structure' });
    if (observer !== null) {
      for (let index = 0; index < count; index++) {
        const a = angle(index);
        const { role } = roleFrom(observer, index);
        const value = mansionPair(observer, index);
        const [tx, ty] = polar(a, (inner + tintInner) / 2);
        structure.append(svg('g', { class: `sk-tint tone-${kindTones[value.kind]}` },
          svg('path', { d: band(a - step / 2 + .6, a + step / 2 - .6, inner - 2, tintInner) }),
          svg('text', { x: tx, y: ty, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, role)));
      }
      // 距離軌：近 1–4、中 5–8、遠 9–13（左右兩側對稱）。
      for (const [label, from, to] of /** @type {const} */ ([['近', 1, 4], ['中', 5, 8], ['遠', 9, 13]])) {
        for (const sign of [1, -1]) {
          const [s, e] = sign > 0 ? [(from - .45) * step, (to + .45) * step] : [360 - (to + .45) * step, 360 - (from - .45) * step];
          structure.append(svg('path', { d: arc(s, e, trackRadius), class: `sk-track sk-track-${label}` }));
          const [x, y] = polar(sign > 0 ? (from + to) / 2 * step : 360 - (from + to) / 2 * step, trackRadius - 11);
          structure.append(svg('text', { x, y, class: 'sk-track-label', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, label));
        }
      }
    }
    rotor.append(structure);

    // 方向與距離：沿環從起點宿一步一步走到終點宿。
    /** @type {Element[]} */
    const pathLayers = [];
    const route = explore ? { from: explore[0], to: explore[1] } : combo ? (center.type === 'person' && center.side === 'b'
      ? { from: combo.b, to: combo.a } : { from: combo.a, to: combo.b }) : null;
    if (route) {
      const steps = (route.to - route.from + count) % count;
      for (let i = 0; i < steps; i++) {
        const s = angle((route.from + i) % count);
        const segment = svg('path', { d: arc(s + 1, s + step - 1, arcRadius), class: 'sk-route' });
        pathLayers.push(segment);
      }
      const end = angle(route.to);
      const [ex, ey] = polar(end - 1, arcRadius);
      const [bx, by] = polar(end - 6, arcRadius + 6);
      const [cx, cy] = polar(end - 6, arcRadius - 6);
      const head = svg('path', { d: `M${ex} ${ey}L${bx} ${by}L${cx} ${cy}Z`, class: 'sk-route-head' });
      if (steps) pathLayers.push(head);
      rotor.append(...pathLayers);
    }

    // 兩人的本命宿：A 實心圓、B 空心菱形，候選半透明。
    /** @type {Element[]} */
    const markers = [];
    if (pair && result) {
      for (const side of /** @type {const} */ (['a', 'b'])) {
        for (const index of result.data.natal[side].indices) {
          const shared = result.data.natal.a.indices.includes(index) && result.data.natal.b.indices.includes(index);
          const [mx, my] = polar(angle(index) + (shared ? (side === 'a' ? -4 : 4) : 0), outer + 42);
          const glyph = personGlyph(side, 26);
          glyph.setAttribute('x', String(mx - 13));
          glyph.setAttribute('y', String(my - 13));
          const chosen = combo?.[side] === index;
          markers.push(svg('g', { class: `sk-person person-${side}${chosen ? '' : ' is-candidate'}` },
            svg('title', {}, `${pair[side].nickname}・${name(index)}${result.data.natal[side].status === 'candidates' ? '（候選）' : ''}`), glyph));
        }
      }
      rotor.append(...markers);
    }
    const caption = observer !== null ? `以${name(observer)}為中心` : '二十七宿';
    const hub = svg('g', { class: 'sk-hub' },
      svg('text', { y: -10, 'text-anchor': 'middle', class: 'sk-hub-title' }, caption),
      svg('text', { y: 14, 'text-anchor': 'middle', class: 'sk-hub-sub' },
        route ? `順數 ${(route.to - route.from + count) % count} 步` : '點宿位查看關係'));
    ring.append(hub);
    ring.setAttribute('aria-label', pair && combo
      ? `二十七宿環。${pair.a.nickname}在${name(combo.a)}，${pair.b.nickname}在${name(combo.b)}，相性為${combo.kind}${combo.distance ? `・${combo.distance}` : ''}。${caption}。`
      : `二十七宿環。${caption}。點宿位可查看與其他宿的關係。`);
    attachDrag(ring, rotor, top);
    stage.replaceChildren(ring);
    currentSvg = ring;
    renderPanel(pair, combo, observer);
    renderSummary(pair, combo);
    if (focusedKey) /** @type {HTMLElement | SVGElement | null} */ (root.querySelector(`[data-key="${focusedKey}"]`))?.focus();

    // 旋轉：觀察中心改變時，環從舊角度轉到新角度。
    const turn = (((lastTop - top) % count) + count) % count;
    const delta = (turn > count / 2 ? turn - count : turn) * step;
    if (delta && !animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      rotor.animate([{ transform: `rotate(${-delta}deg)` }, { transform: 'rotate(0deg)' }], { duration: 420, easing: 'cubic-bezier(.3, .8, .3, 1)' });
    }
    lastTop = top;

    // 「雙宿相遇」：宿環建立 → A、B 定位 → 沿環揭示距離與方向 → 呈現相性結構。
    motionScope?.abort();
    motionScope = new AbortController();
    signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
    const sequence = [...sectorLayers, ...markers, ...pathLayers, structure];
    const routeStart = 27 * 30 + 300 + markers.length * 240;
    const motion = diagramMotion(sequence, motionScope.signal, { replay: '重播雙宿相遇', skip: '跳過雙宿相遇' }, (node, index) => {
      if (index < count) return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: index * 30, duration: 260, fill: 'backwards', easing: 'ease-out' });
      const marker = index - count;
      if (marker < markers.length) return node.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }],
        { delay: 27 * 30 + 200 + marker * 240, duration: 360, fill: 'backwards', easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
      const segment = marker - markers.length;
      if (segment < pathLayers.length) return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: routeStart + segment * 55, duration: 160, fill: 'backwards' });
      return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: routeStart + pathLayers.length * 55 + 200, duration: 500, fill: 'backwards', easing: 'ease-out' });
    });
    for (const layer of markers) layer.setAttribute('style', 'transform-box: fill-box; transform-origin: center');
    motionSlot.replaceChildren(motion.controls);
    if (animate) motion.start();
  }

  let dragged = false;
  /** 拖曳旋轉宿環，放開時吸附到最近的宿位並以它為中心。
   * @param {SVGSVGElement} ring @param {Element} rotor @param {number} top */
  function attachDrag(ring, rotor, top) {
    /** @param {PointerEvent} event */
    const angleOf = (event) => {
      const box = ring.getBoundingClientRect();
      return Math.atan2(event.clientX - (box.left + box.width / 2), -(event.clientY - (box.top + box.height / 2))) * 180 / Math.PI;
    };
    ring.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      const start = angleOf(event);
      let delta = 0;
      dragged = false;
      const scope = new AbortController();
      window.addEventListener('pointermove', (move) => {
        delta = ((angleOf(move) - start + 540) % 360) - 180;
        if (Math.abs(delta) > 6) dragged = true;
        if (dragged) rotor.setAttribute('transform', `rotate(${delta})`);
      }, { signal: scope.signal });
      window.addEventListener('pointerup', () => {
        scope.abort();
        if (!dragged) return;
        const turned = Math.round(delta / step);
        rotor.removeAttribute('transform');
        lastTop = ((top - turned) % count + count) % count;
        setCenter({ type: 'mansion', index: lastTop });
        setTimeout(() => { dragged = false; }, 0);
      }, { signal: scope.signal, once: true });
    });
  }

  /** @param {{ a: Profile; b: Profile } | null} pair */
  function renderCenterTools(pair) {
    const options = pair ? [{ value: 'a', label: pair.a.nickname }, { value: 'b', label: pair.b.nickname }] : [];
    const value = center.type === 'person' ? center.side : '';
    const people = options.length ? segments('觀察中心', options, value, (next) => setCenter({ type: 'person', side: next === 'b' ? 'b' : 'a' })) : '';
    /** @param {number} delta */
    const rotate = (delta) => {
      const index = centerIndex() ?? 0;
      setCenter({ type: 'mansion', index: (index + delta + count) % count });
    };
    // 換位看：在兩人的本命宿之間切換觀察中心，環轉到該人的宿位在正上方。
    const swap = pair ? button('換位看', 'outline', () => setCenter({ type: 'person', side: center.type === 'person' && center.side === 'a' ? 'b' : 'a' })) : null;
    if (swap) {
      swap.prepend(icon('swap'));
      swap.classList.add('sk-swap');
      swap.setAttribute('aria-label', `換位看：改以${center.type === 'person' && center.side === 'a' ? pair?.b.nickname : pair?.a.nickname}的本命宿為中心`);
    }
    centerSlot.replaceChildren(people, swap ?? '', el('div', { class: 'sk-rotate' },
      iconButton('left', '以前一宿為中心', () => rotate(-1)), iconButton('right', '以下一宿為中心', () => rotate(1))));
  }

  /** 一句話抬頭、兩口徑對照與亮點條。 @param {{ a: Profile; b: Profile } | null} pair @param {MansionPair | null} combo */
  function renderSummary(pair, combo) {
    if (!pair || !result || !combo) {
      summarySlot.replaceChildren();
      return;
    }
    const data = result.data;
    const kindText = `${combo.kind}${combo.distance ? `・${combo.distance}` : ''}`;
    const total = classCount(combo.kind, combo.distance);
    const candidates = data.combos.length > 1;
    const lead = el('span', {}, el('strong', {}, kindText), ` — 27 宿中 ${total} 宿屬此類`);
    const label = (/** @type {Basis} */ basis) => bases.find(({ value }) => value === basis)?.label ?? '';
    /** @param {SukuyodoPairData} item */
    const kindsOf = (item) => item.combos.length ? [...new Set(item.combos.map((value) => `${value.kind}${value.distance ? `・${value.distance}` : ''}`))].join(' 或 ') : '無法計算';
    const [lunar, sky] = data.basis === 'lunar' ? [data, otherBasis] : [otherBasis, data];
    const contrast = lunar && sky ? basisContrast(lunar.combos, sky.combos) : 'unavailable';
    const contrastText = { same: '兩種口徑的相性類別相同', overlap: '兩種口徑的候選類別有重疊', different: '兩種口徑的相性類別不同', unavailable: '另一種口徑無法計算' }[contrast];
    /** @type {import('../../../ui/highlights.js').Fact[]} */
    const facts = [
      { label: `${pair.a.nickname}看${pair.b.nickname}`, value: combo.aSeesB, note: `${name(combo.a)}順數 ${combo.steps.aToB} 步`, basis: 'tradition' },
      { label: `${pair.b.nickname}看${pair.a.nickname}`, value: combo.bSeesA, note: `${name(combo.b)}順數 ${combo.steps.bToA} 步`, basis: 'tradition' },
      { label: `同類宿數`, value: `${total} / 27`, note: `從任一本命宿數起，屬${kindText}的宿位數。`, basis: 'count' },
      ...(lunar && sky ? [{ label: '兩種口徑', value: contrastText,
        note: `${label('lunar')}：${kindsOf(lunar)}｜${label('sky')}：${kindsOf(sky)}`, basis: /** @type {const} */ ('calc') }] : []),
    ];
    const headline = pairHeadline({ lead, facts, className: 'sk-headline' });
    if (candidates) headline.append(el('p', { class: 'zodiac-partial' }, icon('info'), `本命宿有候選，共 ${data.combos.length} 組，目前顯示第 ${Math.min(comboIndex, data.combos.length - 1) + 1} 組。`));
    const isDefault = data.basis === 'lunar' && data.boundary === 'midnight' && data.leap === 'base';
    summarySlot.replaceChildren(headline, pairHighlightStrip({ systemId: 'sukuyodo', result, isDefault, onShow: (signalId) => {
      const index = data.combos.findIndex((item) => signalId.includes(`:${mansions[item.a].name}${mansions[item.b].name}:`));
      if (index >= 0) comboIndex = index;
      selected = null;
      explore = null;
      center = { type: 'person', side: 'a' };
      render(false);
      panel.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    } }));
  }

  /** @param {number} x @param {number} y @param {string[]} [names] */
  function pairDetails(x, y, names = [name(x), name(y)]) {
    const value = mansionPair(x, y);
    return el('div', { class: 'zodiac-detail sk-pair' },
      el('h3', {}, el('span', { class: `sk-kind tone-${kindTones[value.kind]}` }, value.kind), value.distance ? ` ${value.distance}` : ''),
      el('p', {}, `${names[0]}看${names[1]}為「${value.aSeesB}」：從${name(x)}順數 ${value.steps.aToB} 步，第 ${value.rounds.aToB} 組九宿。`),
      el('p', {}, `${names[1]}看${names[0]}為「${value.bSeesA}」：從${name(y)}順數 ${value.steps.bToA} 步，第 ${value.rounds.bToA} 組九宿。`),
      el('p', { class: 'zodiac-symmetric' }, compatibilityKinds[value.kind]),
      value.distance ? el('p', { class: 'zodiac-symmetric' }, icon('info'), distanceNote) : '');
  }

  function researchBlock() {
    const list = research.map(([x, y], index) => {
      const value = mansionPair(x, y);
      const view = el('button', { type: 'button', class: 'zodiac-explore', 'aria-pressed': String(explore?.[0] === x && explore?.[1] === y) },
        el('strong', {}, `${name(x)} → ${name(y)}`), el('span', {}, `${value.kind}${value.distance ? `・${value.distance}` : ''}`));
      view.addEventListener('click', () => { explore = [x, y]; selected = null; render(false); });
      const remove = iconButton('close', `移除 ${name(x)} 與 ${name(y)}`, () => {
        research.splice(index, 1);
        if (explore?.[0] === x && explore?.[1] === y) explore = null;
        render(false);
      });
      return el('li', { class: 'sk-research-item' }, view, remove);
    });
    return el('div', { class: 'sk-research' }, el('h3', {}, '暫時研究組合'),
      list.length ? el('ul', { class: 'zodiac-explore-list' }, ...list)
        : el('p', { class: 'zodiac-symmetric' }, '點任一宿位後按「加入研究組合」，再選第二個宿位，就能比較任意兩宿。組合只保留在這一頁。'),
      pending !== null ? el('p', { class: 'zodiac-partial' }, icon('info'), `已選${name(pending)}，請再選第二個宿位。`) : '');
  }

  /** @param {{ a: Profile; b: Profile } | null} pair @param {MansionPair | null} combo @param {number | null} observer */
  function renderPanel(pair, combo, observer) {
    const back = button('回到兩人關係', 'outline', () => { selected = null; explore = null; render(false); });
    if (explore) {
      const [x, y] = explore;
      panelHeading.textContent = `${name(x)} → ${name(y)}`;
      panelBody.replaceChildren(pairDetails(x, y), researchBlock(), pair ? el('div', { class: 'zodiac-panel-tools' }, back) : '');
      return;
    }
    if (selected !== null) {
      const index = selected;
      const mansion = mansions[index];
      const people = store.current.profiles.filter((profile) => mansionsOf(profile).includes(index)).map(({ nickname }) => nickname);
      const add = button(pending === null ? '加入研究組合' : pending === index ? '取消選取' : `與${name(pending)}組成研究組合`, 'outline', () => {
        if (pending === null) pending = index;
        else if (pending === index) pending = null;
        else {
          research.unshift([pending, index]);
          research.splice(6);
          explore = [pending, index];
          pending = null;
          selected = null;
        }
        render(false);
      });
      panelHeading.textContent = `${name(index)}・${mansion.group}宿`;
      panelBody.replaceChildren(
        el('p', {}, mansionGroups[mansion.group]),
        el('dl', { class: 'zodiac-facts' },
          ...(combo && pair ? (/** @type {const} */ (['a', 'b'])).flatMap((side) => {
            const value = mansionPair(combo[side], index);
            return [el('dt', {}, `${pair[side].nickname}看此宿`), el('dd', {}, `${value.aSeesB}（${value.kind}${value.distance ? `・${value.distance}` : ''}）`)];
          }) : []),
          ...(observer !== null && center.type === 'mansion' ? [el('dt', {}, `${name(observer)}看此宿`), el('dd', {}, roleFrom(observer, index).role)] : []),
          ...(people.length ? [el('dt', {}, '本命在此的人物'), el('dd', {}, people.join('、'))] : [])),
        el('div', { class: 'zodiac-panel-tools' }, add, button('以此宿為中心', 'outline', () => setCenter({ type: 'mansion', index })), pair ? back : ''),
        researchBlock());
      return;
    }
    if (!pair) {
      panelHeading.textContent = '宿曜關係';
      panelBody.replaceChildren(el('p', {}, '選好人物 A 與 B 後，環上會標出兩人的本命宿，並沿環走出彼此的方向與距離。也可以直接點任一宿位，研究任意兩宿的關係。'), researchBlock());
      return;
    }
    if (!result || !combo) {
      panelHeading.textContent = '兩人的本命宿';
      const notes = result ? (/** @type {const} */ (['a', 'b'])).flatMap((side) => result?.data.natal[side].status === 'unavailable'
        ? [el('p', { class: 'form-error' }, personMark(side, pair[side].nickname), ' ', result.data.natal[side].note)] : []) : [el('p', {}, '計算中…')];
      panelBody.replaceChildren(...notes, researchBlock());
      return;
    }
    const natal = result.data.natal;
    panelHeading.textContent = '兩人的本命宿';
    const comboPicker = result.data.combos.length > 1 ? segments('候選組合', result.data.combos.map((item, index) =>
      ({ value: String(index), label: `${mansions[item.a].name} × ${mansions[item.b].name}` })), String(comboIndex), (value) => {
      comboIndex = Number(value);
      render(false);
    }) : '';
    const relationType = bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation;
    panelBody.replaceChildren(
      el('ul', { class: 'zodiac-people' }, ...(/** @type {const} */ (['a', 'b'])).map((side) => el('li', {},
        personMark(side, pair[side].nickname), el('strong', {}, natal[side].indices.map(name).join(' 或 ')),
        el('small', {}, `${mansions[combo[side]].group}宿${natal[side].note ? `・${natal[side].note}` : ''}`)))),
      comboPicker,
      pairDetails(combo.a, combo.b, [pair.a.nickname, pair.b.nickname]),
      el('dl', { class: 'zodiac-facts' },
        el('dt', {}, `${pair.a.nickname}的位置`), el('dd', {}, roles[/** @type {keyof typeof roles} */ (combo.aSeesB)]),
        el('dt', {}, `${pair.b.nickname}的位置`), el('dd', {}, roles[/** @type {keyof typeof roles} */ (combo.bSeesA)])),
      researchBlock(),
      relationType ? el('p', { class: 'zodiac-symmetric' }, `已儲存的關係類型：${relationKinds.find(({ value }) => value === relationType)?.label ?? ''}。關係類型不影響計算。`) : '');
  }

  function exportSukuyodo() {
    const pair = bond.pairProfiles;
    const combo = currentCombo();
    if (!pair || !result || !combo) return;
    const current = result;
    openBondExport({
      title: '匯出宿曜關係', filename: 'oracle-lab-sukuyodo', signal, returnFocus: exportButton,
      diagram: () => currentSvg ? standaloneSvg(currentSvg) : null,
      snapshot: () => ({
        system: '宿曜關係儀', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current,
        summaries: { a: current.data.natal.a.indices.map(name).join(' 或 ') || '本命宿無法計算', b: current.data.natal.b.indices.map(name).join(' 或 ') || '本命宿無法計算' },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: [
          `宿位口徑：${bases.find(({ value }) => value === current.data.basis)?.note ?? ''}`,
          `本命換日：${current.data.boundary === 'lateZi' ? '23:00' : '午夜'}。`,
          distanceNote,
          '相性類別對稱，角色（榮／親、友／衰、安／壞、危／成、業／胎）有方向。',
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

/** 關係分類百科：六種相性、各角色的步數與距離規則。 */
function encyclopedia() {
  const rows = kinds.map(({ kind, roles: list }) => el('tr', {},
    el('th', { scope: 'row' }, el('span', { class: `sk-kind tone-${kindTones[kind]}` }, kind)),
    el('td', {}, list.map(([role, offsets]) => `${role}：順數 ${offsets.join('、')} 步`).join('；')),
    el('td', {}, String(list.reduce((sum, [, offsets]) => sum + offsets.length, 0))),
    el('td', {}, kind === '命' || kind === '業胎' ? '不分' : '近・中・遠'),
    el('td', {}, compatibilityKinds[kind])));
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '三九秘宿關係百科', icon('chevron')),
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '三九秘宿關係表，可橫向捲動' },
        el('table', { class: 'zodiac-table sk-table' },
          el('thead', {}, el('tr', {}, ...['相性', '角色與步數（從本命宿順數）', '27 宿中的數量', '距離', '現代取象'].map((text) => el('th', { scope: 'col' }, text)))),
          el('tbody', {}, ...rows))),
      el('dl', { class: 'zodiac-summary' },
        el('dt', {}, '三九'), el('dd', {}, '自本命宿順數 27 宿分成三組九宿，組首依序為命、業、胎，其後八宿為榮、衰、安、危、成、壞、友、親（《宿曜經》卷上）。'),
        el('dt', {}, '方向'), el('dd', {}, '甲看乙的角色與乙看甲的角色成對：榮對親、友對衰、安對壞、危對成、業對胎、命對命。交換觀察者時角色互換。'),
        el('dt', {}, '距離'), el('dd', {}, distanceNote),
        el('dt', {}, '宿位口徑'), el('dd', {}, bases.map(({ label, note }) => `${label}：${note}`).join(' '))),
      el('ul', { class: 'zodiac-sources' }, ...sources.map(({ name: label, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, label))))));
}
