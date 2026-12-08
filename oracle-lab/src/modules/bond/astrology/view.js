import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { circle } from '../../../core/astronomy.js';
import { personMark, standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor } from '../../../ui/dom.js';
import { checkbox, picker, segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { longitudeLabel, zodiacLabels } from '../../astrology/engine.js';
import { houseLabels, houseSystems } from '../../astrology/houses.js';
import { aspectTypes, houses as houseTexts, planets, signs } from '../../astrology/knowledge.js';
import { planetPaths, zodiacPaths } from '../../astrology/symbols.js';
import { openBondExport } from '../export.js';
import { pairSelector } from '../pair-selector.js';
import { pairHeadline } from '../pair-headline.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import {
  aspectKey, astrologyPairEngine, dayScan, tightestAspects, compositeHouseNote, contactsBetween, defaultOrb, housesOf, isAngle, midOf, oppositionMargin, orbCaps, pointName,
  signsOf, sources, techniques, zodiacs,
} from './engine.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').AstrologyPairData} AstrologyPairData */
/** @typedef {import('./engine.js').ReadyNatal} ReadyNatal */
/** @typedef {import('./engine.js').Point} Point */
/** @typedef {import('./engine.js').PointId} PointId */
/** @typedef {import('./engine.js').Contact} Contact */
/** @typedef {import('../../astrology/houses.js').Cusp} Cusp */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<AstrologyPairData>} AstrologyResult */
/** @typedef {'a' | 'b'} Side */
/** @typedef {Side | 'c'} Owner */
/** @typedef {{ owner: Owner; points: (Point & { ambiguous?: boolean; alternative?: number | null })[]; radius: number }} Ring */
/** @typedef {{ key: string; from: { owner: Owner; id: PointId }; to: { owner: Owner; id: PointId } } & Contact} Line */
/** @typedef {{ kind: 'point'; owner: Owner; id: PointId } | { kind: 'aspect'; key: string } | null} Selection */

const ns = 'http://www.w3.org/2000/svg';
const zodiacOuter = 286;
const zodiacInner = 250;
const aspectRadius = 122;
const houseInner = 104;
const toneOf = /** @type {Record<string, string>} */ ({ 火: 'fire', 土: 'earth', 風: 'air', 水: 'water' });
const shortName = /** @type {Record<string, string>} */ ({ conjunction: '合', sextile: '六', square: '四', trine: '三', opposition: '對' });
const nodePath = 'M7 19a3 3 0 1 1 0-6 3 3 0 1 1 0 6Zm10 0a3 3 0 1 1 0-6 3 3 0 1 1 0 6ZM5 13.5V11a7 7 0 0 1 14 0v2.5';
const tightLimit = 2;

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** 位置描述：確定點寫度分，範圍寫起訖。 @param {Point} point */
export function positionLabel(point) {
  if (point.span < 1 / 60) return longitudeLabel(point.longitude);
  return `${longitudeLabel(point.longitude)} 至 ${longitudeLabel(point.longitude + point.span)}`;
}

/** 相位線鍵值。 @param {Owner} fromOwner @param {PointId} from @param {Owner} toOwner @param {PointId} to @param {string} type */
const lineKey = (fromOwner, from, toOwner, to, type) => `${fromOwner}.${from}-${toOwner}.${to}-${type}`;

/** 把擠在一起的符號推開，維持原本的黃經順序。 @param {number[]} angles @param {number} gap */
function spread(angles, gap) {
  const order = angles.map((angle, index) => ({ angle, index })).sort((x, y) => x.angle - y.angle);
  const placed = order.map(({ angle }) => angle);
  for (let pass = 0; pass < 24; pass++) {
    let moved = false;
    for (let index = 0; index < placed.length; index++) {
      const next = (index + 1) % placed.length;
      if (placed.length < 2) break;
      const distance = next === 0 ? placed[0] + 360 - placed[index] : placed[next] - placed[index];
      if (distance < gap) {
        const push = (gap - distance) / 2;
        placed[index] -= push;
        placed[next] += push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  const result = /** @type {number[]} */ (Array(angles.length));
  order.forEach(({ index }, rank) => { result[index] = placed[rank]; });
  return result;
}

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  const settings = { zodiac: /** @type {import('./engine.js').Zodiac | string} */ ('tropical'), house: 'placidus', orb: defaultOrb };
  let technique = /** @type {'synastry' | 'composite'} */ ('synastry');
  let inner = /** @type {Side} */ ('a');
  let houseLayer = /** @type {'inner' | 'outer' | 'none'} */ ('inner');
  let chartView = /** @type {'c' | Side} */ ('c');
  let density = /** @type {'all' | 'tight' | 'selected'} */ ('all');
  const types = new Set(aspectTypes.map(({ id }) => id));
  /** @type {Selection} */
  let selection = null;
  /** @type {AstrologyResult | null} */
  let result = null;
  let pairKey = '';
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;
  /** @type {SVGSVGElement | null} */
  let currentSvg = null;
  /** 一日滑桿：掃描哪一方、目前在第幾個取樣時刻（null 為整天範圍）。 @type {Side} */
  let scanSide = 'a';
  /** @type {number | null} */
  let scanIndex = null;
  /** 一日掃描結果只放在記憶體。 @type {Map<string, ReturnType<typeof dayScan>>} */
  const scanCache = new Map();

  const selector = pairSelector({ store, bond, signal, compact: true });
  const exportButton = button('匯出', 'outline', () => exportAstrology());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const techniqueSlot = el('div', { class: 'as-slot' });
  const viewSlot = el('div', { class: 'as-slot' });
  const settingsSlot = el('div', { class: 'as-slot as-settings' });
  const filterSlot = el('div', { class: 'as-filters' });
  const toolbar = el('div', { class: 'zodiac-toolbar' }, techniqueSlot, viewSlot, el('div', { class: 'zodiac-actions' }, motionSlot, exportButton));
  const note = el('p', { class: 'zodiac-basis-note' });
  const stage = el('div', { class: 'zodiac-ring-wrap' });
  const panelHeading = el('h2', { id: idFor('astrology-panel') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  const matrixSlot = el('div', { class: 'as-matrix-slot' });
  const summarySlot = el('div', { class: 'as-summary' });
  const scanSlot = el('div', { class: 'as-scan-slot' });
  const root = el('div', { class: 'zodiac-app as-app' }, selector.node, toolbar, settingsSlot, filterSlot, note, summarySlot, scanSlot,
    el('div', { class: 'zodiac-stage paper' }, stage, panel), matrixSlot, encyclopedia());

  function renderSettings() {
    const zodiacPicker = segments('黃道', zodiacs.map((value) => ({ value, label: value === 'tropical' ? '熱帶' : value === 'lahiri' ? 'Lahiri' : 'Fagan-Bradley' })),
      String(settings.zodiac), (value) => { settings.zodiac = value; void compute(); });
    const housePicker = picker('宮位制', houseSystems.map((value) => ({ value, label: houseLabels[value] })), settings.house,
      (value) => { settings.house = value; void compute(); }, signal);
    const orbPicker = segments('容許度上限', orbCaps.map((value) => ({ value: String(value), label: `${value}°` })), String(settings.orb),
      (value) => { settings.orb = Number(value); void compute(); });
    settingsSlot.replaceChildren(zodiacPicker, housePicker.node, orbPicker);
    filterSlot.replaceChildren(
      el('span', { class: 'field-label' }, '相位類型'),
      ...aspectTypes.map(({ id, name }) => checkbox(name, types.has(id), (on) => {
        if (on) types.add(id); else types.delete(id);
        render(false);
      })),
      segments('相位線', [{ value: 'all', label: '全部' }, { value: 'tight', label: `${tightLimit}° 內` }, { value: 'selected', label: '只看選取' }], density,
        (value) => { density = value === 'tight' ? 'tight' : value === 'selected' ? 'selected' : 'all'; render(false); }));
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
    const nextKey = `${people}:${settings.zodiac}:${settings.house}:${settings.orb}`;
    const newPeople = !pairKey.startsWith(people + ':');
    try {
      const next = /** @type {AstrologyResult} */ (await runPair(astrologyPairEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: astrologyPairEngine.ruleset.id,
        settings: { zodiac: String(settings.zodiac), house: settings.house, orb: settings.orb },
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      result = next;
      if (newPeople) {
        selection = null;
        inner = 'a';
        chartView = 'c';
        scanIndex = null;
        scanCache.clear();
      }
      pairKey = nextKey;
      render(newPeople && shouldPlay(`astrology:${pair.a.id}:${pair.b.id}`));
    } catch {
      if (!controller.signal.aborted) {
        result = null;
        render(false);
      }
    }
  }

  /** @param {Owner} owner */
  function ownerName(owner) {
    const pair = bond.pairProfiles;
    if (owner === 'c') return '組合盤';
    return pair ? pair[owner].nickname : owner.toUpperCase();
  }

  /** 目前盤面要畫的內容。 */
  function scene() {
    if (!result || !result.data.synastry || !result.data.composite) return null;
    const { natal, synastry, composite } = result.data;
    const [na, nb] = /** @type {[ReadyNatal, ReadyNatal]} */ ([natal.a, natal.b]);
    const people = { a: na, b: nb };
    if (technique === 'synastry') {
      const outer = inner === 'a' ? 'b' : 'a';
      const host = houseLayer === 'none' ? null : houseLayer === 'inner' ? inner : outer;
      /** @type {Line[]} */
      const lines = synastry.aspects.map((item) => ({ ...item, key: lineKey('a', item.a, 'b', item.b, item.type),
        from: { owner: /** @type {Owner} */ ('a'), id: item.a }, to: { owner: /** @type {Owner} */ ('b'), id: item.b } }));
      return {
        rings: /** @type {Ring[]} */ ([{ owner: inner, points: people[inner].points, radius: 150 }, { owner: outer, points: people[outer].points, radius: 212 }]),
        cusps: host ? people[host].cusps : [], houseOwner: host, origin: anchor(people[inner].points), lines,
        housesNote: host ? people[host].housesNote : '',
      };
    }
    if (chartView === 'c') {
      /** @type {Line[]} */
      const lines = composite.aspects.map((item) => ({ ...item, key: lineKey('c', item.from, 'c', item.to, item.type),
        from: { owner: /** @type {Owner} */ ('c'), id: item.from }, to: { owner: /** @type {Owner} */ ('c'), id: item.to } }));
      return { rings: /** @type {Ring[]} */ ([{ owner: 'c', points: composite.points, radius: 190 }]), cusps: composite.cusps, houseOwner: /** @type {Owner} */ ('c'),
        origin: anchor(composite.points), lines, housesNote: composite.housesNote };
    }
    const person = people[chartView];
    const side = chartView;
    /** @type {Line[]} */
    const lines = person.points.flatMap((one, index) => person.points.slice(index + 1).flatMap((two) => isAngle(one.id) && isAngle(two.id) ? []
      : contactsBetween(one, two, result?.data.orb ?? defaultOrb).map((contact) => ({ ...contact, key: lineKey(side, one.id, side, two.id, contact.type),
        from: { owner: /** @type {Owner} */ (side), id: one.id }, to: { owner: /** @type {Owner} */ (side), id: two.id } }))));
    return { rings: /** @type {Ring[]} */ ([{ owner: side, points: person.points, radius: 190 }]), cusps: person.cusps, houseOwner: /** @type {Owner} */ (side),
      origin: anchor(person.points), lines, housesNote: person.housesNote };
  }

  /** 上升在左；沒有上升時以牡羊座 0° 在左。 @param {Point[]} points */
  function anchor(points) {
    const ascendant = points.find(({ id }) => id === 'Ascendant');
    return ascendant ? midOf(ascendant) : 0;
  }

  /** @param {Line} line */
  const lineVisible = (line) => types.has(line.type);
  /** @param {Line} line */
  const touches = (line) => selection?.kind === 'point'
    ? (line.from.owner === selection.owner && line.from.id === selection.id) || (line.to.owner === selection.owner && line.to.id === selection.id)
    : selection?.kind === 'aspect' && selection.key === line.key;

  /** @param {boolean} animate */
  function render(animate) {
    const active = document.activeElement;
    const focusedKey = active instanceof Element && root.contains(active) ? active.getAttribute('data-key') : null;
    const pair = bond.pairProfiles;
    renderTools(pair);
    const view = scene();
    exportButton.disabled = !view;
    note.textContent = technique === 'synastry' ? techniques.synastry.note
      : chartView === 'c' ? `${techniques.composite.note}${compositeHouseNote}` : `${ownerName(chartView)}的本命盤，宮位制與黃道設定和比較盤相同。`;
    if (!pair || !result || !view) {
      currentSvg = null;
      stage.replaceChildren(el('div', { class: 'as-empty' }, icon('stars'), el('p', {}, !pair ? '請先選擇人物 A 與 B。' : result ? '星盤無法計算。' : '計算中…')));
      matrixSlot.replaceChildren();
      renderPanel(pair, null);
      renderSummary(pair);
      motionSlot.replaceChildren();
      return;
    }
    const { rings, cusps, origin, lines, houseOwner } = view;
    /** 黃經轉畫面座標：上升（或牡羊 0°）在左，黃經逆時針遞增。 @param {number} longitude @param {number} radius @returns {[number, number]} */
    const at = (longitude, radius) => {
      const theta = (longitude - origin) * Math.PI / 180;
      return [-radius * Math.cos(theta), radius * Math.sin(theta)];
    };
    /** @param {number} from @param {number} span @param {number} radius */
    const arcPath = (from, span, radius) => {
      const [x1, y1] = at(from, radius);
      const [x2, y2] = at(from + span, radius);
      return `M${x1} ${y1}A${radius} ${radius} 0 ${span > 180 ? 1 : 0} 0 ${x2} ${y2}`;
    };
    const wheel = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: '-300 -300 600 600', class: `as-wheel${selection ? ' has-selection' : ''}`, role: 'group' }));
    const signLayer = svg('g', { class: 'as-signs' });
    for (let index = 0; index < 12; index++) {
      const start = index * 30;
      const [a1, a2] = [at(start, zodiacOuter), at(start + 30, zodiacOuter)];
      const [b1, b2] = [at(start + 30, zodiacInner), at(start, zodiacInner)];
      const [gx, gy] = at(start + 15, (zodiacOuter + zodiacInner) / 2);
      signLayer.append(svg('g', { class: `as-sign tone-${toneOf[signs[index].element]}` },
        svg('path', { d: `M${a1.join(' ')}A${zodiacOuter} ${zodiacOuter} 0 0 0 ${a2.join(' ')}L${b1.join(' ')}A${zodiacInner} ${zodiacInner} 0 0 1 ${b2.join(' ')}Z` }),
        svg('path', { d: zodiacPaths[index], class: 'as-sign-glyph', transform: `translate(${gx - 9} ${gy - 9}) scale(.75)` }),
        svg('title', {}, signs[index].name)));
      for (let degree = 5; degree < 30; degree += 5) {
        const [t1, t2] = [at(start + degree, zodiacInner), at(start + degree, zodiacInner - (degree % 10 ? 4 : 7))];
        signLayer.append(svg('line', { x1: t1[0], y1: t1[1], x2: t2[0], y2: t2[1], class: 'as-tick' }));
      }
    }
    signLayer.append(svg('circle', { r: aspectRadius, class: 'as-orbit' }));
    if (rings.length > 1) signLayer.append(svg('circle', { r: 181, class: 'as-orbit as-orbit-soft' }));

    const houseLayerGroup = svg('g', { class: `as-houses owner-${houseOwner ?? 'none'}` });
    cusps.forEach((cusp, index) => {
      const [x1, y1] = at(cusp.longitude, houseInner);
      const [x2, y2] = at(cusp.longitude, zodiacInner);
      const axis = index === 0 || index === 3 || index === 6 || index === 9;
      houseLayerGroup.append(svg('line', { x1, y1, x2, y2, class: `as-cusp${axis ? ' is-axis' : ''}` }));
      const [hx, hy] = at(cusp.longitude + cusp.span / 2, houseInner + 10);
      houseLayerGroup.append(svg('text', { x: hx, y: hy, class: 'as-house-number', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(cusp.number)));
    });

    // 相位線：在內圈以兩點的真實黃經相連。
    const lineLayer = svg('g', { class: 'as-lines' });
    /** @type {Element[]} */
    const lineNodes = [];
    const visibleLines = lines.filter(lineVisible).filter((line) => density === 'all' || (density === 'tight' ? line.deviation <= tightLimit || touches(line) : touches(line)));
    const pointOf = (/** @type {Owner} */ owner, /** @type {PointId} */ id) => rings.find((ring) => ring.owner === owner)?.points.find((point) => point.id === id);
    for (const line of visibleLines) {
      const one = pointOf(line.from.owner, line.from.id);
      const two = pointOf(line.to.owner, line.to.id);
      if (!one || !two) continue;
      const [x1, y1] = at(midOf(one), aspectRadius);
      const [x2, y2] = at(midOf(two), aspectRadius);
      const label = `${ownerName(line.from.owner)}${pointName(line.from.id)} ${line.name} ${ownerName(line.to.owner)}${pointName(line.to.id)}，偏離 ${line.deviation.toFixed(1)}°${line.certainty === 'possible' ? '，只在部分時間成立' : ''}`;
      const node = svg('g', {
        class: `as-line aspect-${line.type}${line.certainty === 'possible' ? ' is-possible' : ''}${touches(line) ? ' is-related' : ''}${selection?.kind === 'aspect' && selection.key === line.key ? ' is-selected' : ''}`,
        tabindex: 0, role: 'button', 'data-key': `aspect:${line.key}`, 'aria-label': label,
      }, svg('line', { x1, y1, x2, y2, class: 'as-line-hit' }), svg('line', { x1, y1, x2, y2, class: 'as-line-stroke' }));
      activate(node, () => select({ kind: 'aspect', key: line.key }));
      lineLayer.append(node);
      lineNodes.push(node);
    }

    // 星體：每一圈各自避讓，刻度指向真實黃經。
    const pointLayer = svg('g', { class: 'as-points' });
    /** @type {{ orbit: Element; glyph: Element; angle: number }[]} */
    const orbitNodes = [];
    for (const ring of rings) {
      const display = spread(ring.points.map((point) => circle(midOf(point) - origin)), rings.length > 1 && ring.radius < 181 ? 11 : 8.5);
      ring.points.forEach((point, index) => {
        const middle = midOf(point);
        const shown = origin + display[index];
        const [gx, gy] = at(shown, ring.radius);
        const edge = ring.radius > 181 ? zodiacInner : 181;
        const [t1, t2] = [at(middle, edge), at(middle, edge - 8)];
        const selected = selection?.kind === 'point' && selection.owner === ring.owner && selection.id === point.id;
        const chosenKey = selection?.kind === 'aspect' ? selection.key : null;
        const related = chosenKey !== null && lines.some((line) => line.key === chosenKey
          && ((line.from.owner === ring.owner && line.from.id === point.id) || (line.to.owner === ring.owner && line.to.id === point.id)));
        const glyph = svg('g', { transform: `translate(${gx} ${gy})` });
        const shape = ring.owner === 'b' ? svg('rect', { x: -12, y: -12, width: 24, height: 24, rx: 3, class: 'as-point-shape' })
          : svg('circle', { r: 13, class: 'as-point-shape' });
        glyph.append(shape);
        const path = point.id in planetPaths ? planetPaths[/** @type {keyof typeof planetPaths} */ (point.id)] : point.id === 'NorthNode' ? nodePath : '';
        if (path) glyph.append(svg('path', { d: path, class: 'as-point-glyph', transform: 'translate(-8 -8) scale(.6667)' }));
        else glyph.append(svg('text', { class: 'as-point-text', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, point.id === 'Ascendant' ? 'Asc' : 'MC'));
        if (point.span >= 1) glyph.append(svg('circle', { r: 16, class: 'as-point-range' }));
        const node = svg('g', {
          class: `as-point owner-${ring.owner}${selected ? ' is-selected' : ''}${related ? ' is-related' : ''}${point.ambiguous ? ' is-ambiguous' : ''}`,
          tabindex: 0, role: 'button', 'data-key': `point:${ring.owner}:${point.id}`,
          'aria-label': `${ownerName(ring.owner)}的${pointName(point.id)}，${positionLabel(point)}${point.ambiguous ? '，對向中點有歧義' : ''}`,
        });
        node.append(svg('line', { x1: t1[0], y1: t1[1], x2: t2[0], y2: t2[1], class: 'as-point-tick' }));
        if (point.span >= .2) node.append(svg('path', { d: arcPath(point.longitude, point.span, aspectRadius), class: 'as-point-span' }));
        else {
          const [dx, dy] = at(middle, aspectRadius);
          node.append(svg('circle', { cx: dx, cy: dy, r: 2.6, class: 'as-point-dot' }));
        }
        if (point.alternative !== null && point.alternative !== undefined) {
          const [ax, ay] = at(point.alternative, aspectRadius);
          node.append(svg('circle', { cx: ax, cy: ay, r: 5, class: 'as-point-alternative' }));
        }
        node.append(glyph);
        activate(node, () => select({ kind: 'point', owner: ring.owner, id: point.id }));
        pointLayer.append(node);
        orbitNodes.push({ orbit: node, glyph, angle: display[index] });
      });
    }
    const legend = svg('g', { class: 'as-hub' },
      svg('text', { y: -6, 'text-anchor': 'middle', class: 'as-hub-title' }, technique === 'synastry' ? '比較盤' : chartView === 'c' ? '組合盤' : '本命盤'),
      svg('text', { y: 12, 'text-anchor': 'middle', class: 'as-hub-sub' }, origin ? '上升在左' : '牡羊座 0° 在左'));
    wheel.append(signLayer, houseLayerGroup, lineLayer, pointLayer, legend);
    wheel.setAttribute('aria-label', technique === 'synastry'
      ? `比較盤。內圈 ${ownerName(rings[0].owner)}，外圈 ${ownerName(rings[1].owner)}；${houseOwner ? `宮位依${ownerName(houseOwner)}` : '不顯示宮位'}；顯示 ${visibleLines.length} 條跨盤相位。`
      : `${chartView === 'c' ? '組合盤' : `${ownerName(chartView)}本命盤`}，顯示 ${visibleLines.length} 條相位。`);
    stage.replaceChildren(wheel);
    currentSvg = wheel;
    matrixSlot.replaceChildren(technique === 'synastry' ? matrix(pair, lines) : '');
    renderPanel(pair, view);
    renderSummary(pair);
    if (focusedKey) /** @type {HTMLElement | SVGElement | null} */ (root.querySelector(`[data-key="${CSS.escape(focusedKey)}"]`))?.focus();

    // 「雙重星軌」：黃道輪與宮位就位 → 各星由上升點沿軌道移到真實黃經 → 逐條建立相位線。
    motionScope?.abort();
    motionScope = new AbortController();
    signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
    for (const { orbit, glyph } of orbitNodes) {
      orbit.setAttribute('style', 'transform-box: view-box; transform-origin: 0px 0px');
      glyph.setAttribute('style', 'transform-box: fill-box; transform-origin: center');
    }
    const travel = 900;
    const ringDelay = 520;
    const sequence = [signLayer, houseLayerGroup, ...orbitNodes.map(({ orbit }) => orbit), ...orbitNodes.map(({ glyph }) => glyph), ...lineNodes];
    const count = orbitNodes.length;
    const motion = diagramMotion(sequence, motionScope.signal, { replay: '重播雙重星軌', skip: '跳過雙重星軌' }, (node, index) => {
      if (index === 0) return node.animate([{ opacity: 0, transform: 'rotate(-30deg)' }, { opacity: 1, transform: 'none' }],
        { duration: 600, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
      if (index === 1) return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 360, duration: 420, fill: 'backwards' });
      const orbitIndex = index - 2;
      if (orbitIndex < count * 2) {
        const item = orbitNodes[orbitIndex % count];
        const own = orbitIndex < count;
        const delay = ringDelay + (orbitIndex % count) * 45;
        // 畫面角度逆時針遞增，SVG 的 rotate 為順時針：從上升點出發，轉 -θ 到真實位置。
        const turn = own ? item.angle : -item.angle;
        return node.animate([{ transform: `rotate(${turn}deg)`, opacity: own ? 0 : 1 }, { transform: 'rotate(0deg)', opacity: 1 }],
          { delay, duration: travel, fill: 'backwards', easing: 'cubic-bezier(.3, .8, .3, 1)' });
      }
      const lineIndex = orbitIndex - count * 2;
      return node.animate([{ opacity: 0 }, { opacity: 1 }], { delay: ringDelay + count * 45 + travel + lineIndex * 35, duration: 220, fill: 'backwards' });
    });
    motionSlot.replaceChildren(motion.controls);
    if (animate) motion.start();
  }

  /** 讓 SVG 元素可被滑鼠、觸控與鍵盤操作。 @param {Element} node @param {() => void} action */
  function activate(node, action) {
    node.addEventListener('click', action);
    node.addEventListener('keydown', (event) => {
      if (!(event instanceof KeyboardEvent) || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      action();
    });
  }

  /** @param {Selection} next */
  function select(next) {
    const same = next && selection && next.kind === selection.kind
      && (next.kind === 'aspect' ? next.key === /** @type {{ key: string }} */ (selection).key
        : next.owner === /** @type {{ owner: Owner }} */ (selection).owner && next.id === /** @type {{ id: PointId }} */ (selection).id);
    selection = same ? null : next;
    render(false);
  }

  /** 選取一個跨盤相位，必要時切回比較盤。 @param {PointId} a @param {PointId} b @param {string} type */
  function showAspect(a, b, type) {
    technique = 'synastry';
    selection = { kind: 'aspect', key: lineKey('a', a, 'b', b, type) };
    render(false);
    panel.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /** 一句話抬頭（最緊密三相位）、宮位互落雙欄卡、亮點條與一日滑桿。 @param {{ a: Profile; b: Profile } | null} pair */
  function renderSummary(pair) {
    const synastry = result?.data.synastry;
    if (!pair || !result || !synastry) {
      summarySlot.replaceChildren();
      scanSlot.replaceChildren();
      return;
    }
    const data = result.data;
    const tight = tightestAspects(synastry.aspects);
    const ranged = (/** @type {const} */ (['a', 'b'])).some((side) => /** @type {ReadyNatal} */ (data.natal[side]).precision !== 'exact');
    const phrase = (/** @type {typeof tight[number]} */ item) => `${pair.a.nickname}${pointName(item.a)} ${item.name} ${pair.b.nickname}${pointName(item.b)}`;
    const lead = tight.length
      ? el('span', {}, '最緊密的跨盤相位：', el('strong', {}, phrase(tight[0])), `，偏離 ${tight[0].deviation.toFixed(2)}°`)
      : el('span', {}, `容許度上限 ${data.orb}° 內沒有整段成立的跨盤相位。`);
    const headline = pairHeadline({ lead, className: 'as-headline', facts: tight.map((item, index) => ({
      label: `第 ${index + 1} 緊密`, value: phrase(item), basis: /** @type {const} */ ('calc'),
      note: `偏離 ${item.deviation.toFixed(2)}°（${item.angle}° 相位，容許度 ${item.orb}°）${item.certainty === 'certain' ? '，時間範圍內都成立' : ''}`,
      action: () => showAspect(item.a, item.b, item.type),
    })) });
    if (ranged) headline.append(el('p', { class: 'zodiac-partial' }, icon('info'), '出生時間有範圍或未知：只列整段時間都成立的相位，偏離度數以範圍中點計算。'));
    const isDefault = data.zodiac === 'tropical' && data.house === 'placidus' && data.orb === defaultOrb;
    const strip = pairHighlightStrip({ systemId: 'astrology', result, isDefault, onShow: (signalId) => {
      const [, , , a, b, type] = signalId.split(':');
      if (a && b && type) showAspect(/** @type {PointId} */ (a), /** @type {PointId} */ (b), type);
    } });
    summarySlot.replaceChildren(headline, houseCard(pair), strip);
    renderScan(pair);
  }

  /** 宮位互落雙欄卡：左欄 A 的點在 B 的宮，右欄 B 的點在 A 的宮；沒有宮位的一方只寫原因。 @param {{ a: Profile; b: Profile }} pair */
  function houseCard(pair) {
    const synastry = result?.data.synastry;
    if (!result || !synastry || (!synastry.aInB && !synastry.bInA)) return '';
    const natal = result.data.natal;
    const heading = el('h2', { id: idFor('as-houses') }, '宮位互落');
    /** @param {Side} guest */
    const column = (guest) => {
      const host = guest === 'a' ? 'b' : 'a';
      const list = guest === 'a' ? synastry.aInB : synastry.bInA;
      return el('div', { class: `as-house-column slot-${guest}` },
        el('h3', {}, personMark(guest, pair[guest].nickname), ` → ${pair[host].nickname}的宮`),
        list ? el('ol', { class: 'as-house-list' }, ...list.filter(({ id }) => !isAngle(id)).map(({ id, houses }) => {
          const go = el('button', { type: 'button', class: 'as-house-row', 'data-key': `house-row:${guest}:${id}` },
            el('span', {}, pointName(id)), el('strong', {}, houses.length ? `第 ${houses.join('/')} 宮` : '—'));
          go.addEventListener('click', () => {
            technique = 'synastry';
            selection = { kind: 'point', owner: guest, id };
            render(false);
          });
          return el('li', {}, go);
        })) : el('p', { class: 'zodiac-symmetric' }, /** @type {ReadyNatal} */ (natal[host]).housesNote || '沒有宮位'));
    };
    return el('section', { class: 'paper as-house-card', 'aria-labelledby': heading.id }, heading,
      el('div', { class: 'as-house-columns' }, column('a'), column('b')),
      el('p', { class: 'zodiac-symmetric' }, `宮位疊加：以接收方的${houseLabels[/** @type {import('../../astrology/houses.js').HouseSystem} */ (result.data.house)]}宮頭判斷，兩個方向分開計算。`));
  }

  /** 出生時間未知的一方：一日滑桿在記憶體中逐時刻重算跨盤相位。 @param {{ a: Profile; b: Profile }} pair */
  function renderScan(pair) {
    const data = result?.data;
    if (!data?.synastry) { scanSlot.replaceChildren(); return; }
    const unknown = (/** @type {const} */ (['a', 'b'])).filter((side) => /** @type {ReadyNatal} */ (data.natal[side]).precision === 'day');
    if (!unknown.length) { scanSlot.replaceChildren(); return; }
    if (!unknown.includes(scanSide)) scanSide = unknown[0];
    const side = scanSide;
    const other = side === 'a' ? 'b' : 'a';
    const key = `${pairKey}:${side}`;
    let steps = scanCache.get(key);
    if (!steps) {
      try {
        steps = dayScan(pair[side], side, /** @type {ReadyNatal} */ (data.natal[other]), /** @type {import('./engine.js').Zodiac} */ (data.zodiac), data.orb);
      } catch {
        scanSlot.replaceChildren();
        return;
      }
      scanCache.set(key, steps);
    }
    const possible = data.synastry.aspects.filter(({ certainty }) => certainty === 'possible');
    const scanned = steps;
    const heading = el('h2', { id: idFor('as-scan') }, '一日滑桿');
    const readout = el('div', { class: 'as-scan-readout', 'aria-live': 'polite' });
    const update = () => {
      const step = scanIndex === null ? null : scanned[scanIndex];
      const present = new Set(step?.keys ?? []);
      const lit = possible.filter((item) => present.has(aspectKey(item.a, item.b, item.type)));
      readout.replaceChildren(
        el('p', {}, step === null ? `拖動滑桿，看${pair[side].nickname}出生在一天中不同時刻時，哪些「可能」相位會成立。`
          : step.keys === null ? `${step.clock} 這個時刻因時鐘撥快而不存在。`
            : `${pair[side].nickname}若在 ${step.clock} 出生：可能相位 ${possible.length} 條中有 ${lit.length} 條成立。`),
        possible.length ? el('ul', { class: 'as-scan-list' }, ...possible.map((item) => {
          const on = step !== null && present.has(aspectKey(item.a, item.b, item.type));
          return el('li', { class: `aspect-${item.type}${step === null ? '' : on ? ' is-on' : ' is-off'}` },
            el('span', {}, `${pair.a.nickname}${pointName(item.a)} ${item.name} ${pair.b.nickname}${pointName(item.b)}`),
            el('small', {}, step === null ? '可能' : on ? '此刻成立' : '此刻不成立'));
        })) : el('p', { class: 'zodiac-symmetric' }, '目前沒有只在部分時間成立的相位。'));
      // 盤面與矩陣：此刻不成立的可能相位淡出。
      const off = new Set(step === null ? [] : possible.filter((item) => !present.has(aspectKey(item.a, item.b, item.type)))
        .map((item) => lineKey('a', item.a, 'b', item.b, item.type)));
      for (const node of root.querySelectorAll('.as-line.is-possible, .as-cell.is-possible')) {
        const id = (node.getAttribute('data-key') ?? '').replace(/^(aspect|cell):/, '');
        node.classList.toggle('is-scan-off', off.has(id));
      }
    };
    const slider = daySlider(`${pair[side].nickname}的出生時刻`, scanned.map(({ clock }) => clock), scanIndex, (index) => {
      scanIndex = index;
      update();
    });
    const reset = button('顯示整天範圍', 'ghost', () => { scanIndex = null; renderScan(pair); });
    reset.disabled = scanIndex === null;
    const chooser = unknown.length > 1 ? segments('掃描對象', unknown.map((value) => ({ value, label: pair[value].nickname })), side, (value) => {
      scanSide = value === 'b' ? 'b' : 'a';
      scanIndex = null;
      renderScan(pair);
    }) : '';
    scanSlot.replaceChildren(el('section', { class: 'paper as-scan', 'aria-labelledby': heading.id }, heading, chooser, slider, reset, readout,
      el('p', { class: 'zodiac-symmetric' }, '每 30 分鐘取一個時刻重新計算，只在這一頁的記憶體中，不寫回生辰卡。這不是推算出生時間。')));
    update();
  }

  /** @param {{ a: Profile; b: Profile } | null} pair */
  function renderTools(pair) {
    techniqueSlot.replaceChildren(segments('技法', [{ value: 'synastry', label: '比較盤' }, { value: 'composite', label: '組合盤' }], technique, (value) => {
      technique = value === 'composite' ? 'composite' : 'synastry';
      selection = null;
      render(true);
    }));
    if (!pair) { viewSlot.replaceChildren(); return; }
    if (technique === 'synastry') {
      const outer = inner === 'a' ? 'b' : 'a';
      viewSlot.replaceChildren(
        segments('內圈', [{ value: 'a', label: pair.a.nickname }, { value: 'b', label: pair.b.nickname }], inner, (value) => {
          inner = value === 'b' ? 'b' : 'a';
          render(true);
        }),
        segments('宮位疊圖', [{ value: 'inner', label: `${pair[inner].nickname}的宮` }, { value: 'outer', label: `${pair[outer].nickname}的宮` }, { value: 'none', label: '不顯示' }], houseLayer, (value) => {
          houseLayer = value === 'outer' ? 'outer' : value === 'none' ? 'none' : 'inner';
          render(false);
        }));
    } else {
      viewSlot.replaceChildren(segments('盤面', [{ value: 'c', label: '組合盤' }, { value: 'a', label: `${pair.a.nickname}本命` }, { value: 'b', label: `${pair.b.nickname}本命` }], chartView, (value) => {
        chartView = value === 'a' || value === 'b' ? value : 'c';
        selection = null;
        render(true);
      }));
    }
  }

  /** 相位矩陣：列為 A 的點，欄為 B 的點，與星盤同步選取。 @param {{ a: Profile; b: Profile }} pair @param {Line[]} lines */
  function matrix(pair, lines) {
    if (!result) return '';
    const natal = /** @type {{ a: ReadyNatal; b: ReadyNatal }} */ (result.data.natal);
    const shown = lines.filter(lineVisible);
    const header = el('tr', {}, el('th', { scope: 'col', class: 'as-corner' }, personMark('a', pair.a.nickname), ' ╲ ', personMark('b', pair.b.nickname)),
      ...natal.b.points.map((point) => el('th', { scope: 'col', class: selection?.kind === 'point' && selection.owner === 'b' && selection.id === point.id ? 'is-selected' : '' }, pointName(point.id))));
    const rows = natal.a.points.map((one) => el('tr', {},
      el('th', { scope: 'row', class: selection?.kind === 'point' && selection.owner === 'a' && selection.id === one.id ? 'is-selected' : '' }, pointName(one.id)),
      ...natal.b.points.map((two) => {
        const found = shown.filter((line) => line.from.id === one.id && line.to.id === two.id);
        if (!found.length) return el('td', {}, '');
        return el('td', {}, ...found.map((line) => {
          const cell = el('button', {
            type: 'button', 'data-key': `cell:${line.key}`,
            class: `as-cell aspect-${line.type}${line.certainty === 'possible' ? ' is-possible' : ''}${touches(line) ? ' is-related' : ''}${selection?.kind === 'aspect' && selection.key === line.key ? ' is-selected' : ''}`,
            'aria-pressed': String(selection?.kind === 'aspect' && selection.key === line.key),
            'aria-label': `${pair.a.nickname}${pointName(one.id)} ${line.name} ${pair.b.nickname}${pointName(two.id)}，偏離 ${line.deviation.toFixed(1)}°`,
          }, el('strong', {}, shortName[line.type]), el('small', {}, `${line.deviation.toFixed(1)}°`));
          cell.addEventListener('click', () => select({ kind: 'aspect', key: line.key }));
          return cell;
        }));
      })));
    return el('details', { class: 'as-matrix paper', open: '' }, el('summary', {}, `跨盤相位矩陣（${shown.length}）`, icon('chevron')),
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '跨盤相位矩陣，可橫向捲動' },
        el('table', { class: 'zodiac-table as-matrix-table' }, el('thead', {}, header), el('tbody', {}, ...rows))),
      el('p', { class: 'zodiac-symmetric' }, '格內為相位簡稱與偏離度數：合＝合相、六＝六分相、四＝四分相、三＝三分相、對＝對分相。虛框代表只在部分可能時刻成立。'));
  }

  /** @param {{ a: Profile; b: Profile } | null} pair @param {ReturnType<typeof scene>} view */
  function renderPanel(pair, view) {
    if (!pair) {
      panelHeading.textContent = '西洋占星合盤';
      panelBody.replaceChildren(el('p', {}, '選好兩位人物後，這裡會顯示雙層星盤、跨盤相位、宮位疊加與組合盤。'));
      return;
    }
    if (!result || !view) {
      panelHeading.textContent = '兩人的星盤';
      const notes = result ? (/** @type {const} */ (['a', 'b'])).flatMap((side) => {
        const person = result?.data.natal[side];
        return person?.status === 'unavailable' ? [el('p', { class: 'form-error' }, personMark(side, pair[side].nickname), ' ', person.message)] : [];
      }) : [el('p', {}, '計算中…')];
      panelBody.replaceChildren(...notes);
      return;
    }
    if (selection?.kind === 'aspect') {
      const line = view.lines.find((item) => item.key === /** @type {{ key: string }} */ (selection).key);
      if (line) { aspectPanel(line); return; }
    }
    if (selection?.kind === 'point') {
      const { owner, id } = selection;
      const point = view.rings.find((ring) => ring.owner === owner)?.points.find((item) => item.id === id);
      if (point) { pointPanel(pair, view, owner, point); return; }
    }
    if (technique === 'synastry') synastryPanel(pair, view);
    else compositePanel(view);
  }

  const backButton = () => button('回到總覽', 'outline', () => { selection = null; render(false); });

  /** @param {Line} line */
  function aspectPanel(line) {
    const type = aspectTypes.find(({ id }) => id === line.type);
    panelHeading.textContent = `${ownerName(line.from.owner)}${pointName(line.from.id)} ${line.name} ${ownerName(line.to.owner)}${pointName(line.to.id)}`;
    panelBody.replaceChildren(
      el('dl', { class: 'zodiac-facts' },
        el('dt', {}, '角距'), el('dd', {}, `${line.separation.toFixed(2)}°`),
        el('dt', {}, '相位角'), el('dd', {}, `${line.angle}°`),
        el('dt', {}, '偏離'), el('dd', {}, line.range ? `${line.deviation.toFixed(2)}°（範圍 ${line.range.minimum.toFixed(2)}°–${line.range.maximum.toFixed(2)}°）` : `${line.deviation.toFixed(2)}°`),
        el('dt', {}, '容許度'), el('dd', {}, `${line.orb}°（${line.name}本命容許度 ${type?.orb ?? line.orb}°，上限 ${result?.data.orb ?? defaultOrb}°）`),
        el('dt', {}, '確定性'), el('dd', {}, line.certainty === 'exact' ? '雙方時間確定' : line.certainty === 'certain' ? '出生時間有範圍，但整段範圍內都成立' : '只在部分可能時刻成立')),
      el('p', {}, type?.text ?? ''),
      el('p', { class: 'zodiac-symmetric' }, '相位對稱：交換 A 與 B 時同一個相位仍然成立，只是兩端的人物互換。'),
      el('div', { class: 'zodiac-panel-tools' }, backButton()));
  }

  /** @param {{ a: Profile; b: Profile }} pair @param {NonNullable<ReturnType<typeof scene>>} view @param {Owner} owner @param {Point & { ambiguous?: boolean; alternative?: number | null; separation?: number }} point */
  function pointPanel(pair, view, owner, point) {
    panelHeading.textContent = `${ownerName(owner)}的${pointName(point.id)}`;
    const related = view.lines.filter(lineVisible).filter(touches).sort((x, y) => x.deviation - y.deviation);
    const knowledge = point.id in planets ? planets[/** @type {keyof typeof planets} */ (point.id)].text
      : point.id === 'NorthNode' ? '月亮軌道與黃道的升交點（真交點）。' : point.id === 'Ascendant' ? '出生地東方地平線與黃道的交點。' : '黃道與出生地子午線上中天的交點。';
    const facts = [el('dt', {}, '位置'), el('dd', {}, positionLabel(point)),
      el('dt', {}, '星座'), el('dd', {}, signsOf(point).map((index) => signs[index].name).join(' 或 '))];
    if (result && technique === 'synastry' && (owner === 'a' || owner === 'b')) {
      const { synastry, natal } = result.data;
      const other = owner === 'a' ? 'b' : 'a';
      const own = /** @type {ReadyNatal} */ (natal[owner]);
      const overlay = owner === 'a' ? synastry?.aInB : synastry?.bInA;
      const houseIn = overlay?.find((item) => item.id === point.id)?.houses;
      const ownHouses = own.cusps.length ? housesOf(point, own.cusps) : [];
      facts.push(el('dt', {}, `在${pair[owner].nickname}盤`), el('dd', {}, ownHouses.length ? `第 ${ownHouses.join(' 或 ')} 宮` : own.housesNote || '沒有宮位'),
        el('dt', {}, `在${pair[other].nickname}盤`), el('dd', {}, houseIn?.length ? `第 ${houseIn.join(' 或 ')} 宮` : /** @type {ReadyNatal} */ (natal[other]).housesNote || '沒有宮位'));
    }
    if (point.ambiguous) facts.push(el('dt', {}, '對向中點'), el('dd', {}, `兩人的${pointName(point.id)}相距 ${point.separation?.toFixed(2)}°，接近正對。較短弧中點取 ${longitudeLabel(midOf(point))}，另一側是 ${longitudeLabel(point.alternative ?? 0)}。`));
    panelBody.replaceChildren(el('dl', { class: 'zodiac-facts' }, ...facts), el('p', {}, knowledge),
      el('h3', {}, related.length ? `相關相位（${related.length}）` : '沒有符合篩選條件的相位'),
      related.length ? el('ul', { class: 'zodiac-explore-list' }, ...related.map((line) => {
        const item = el('button', { type: 'button', class: 'zodiac-explore' },
          el('strong', {}, `${ownerName(line.from.owner)}${pointName(line.from.id)} ${line.name} ${ownerName(line.to.owner)}${pointName(line.to.id)}`),
          el('span', {}, `${line.deviation.toFixed(1)}°${line.certainty === 'possible' ? '・可能' : ''}`));
        item.addEventListener('click', () => select({ kind: 'aspect', key: line.key }));
        return el('li', {}, item);
      })) : '',
      el('div', { class: 'zodiac-panel-tools' }, backButton()));
  }

  /** @param {{ a: Profile; b: Profile }} pair @param {NonNullable<ReturnType<typeof scene>>} view */
  function synastryPanel(pair, view) {
    if (!result?.data.synastry) return;
    const { natal, synastry } = result.data;
    panelHeading.textContent = '比較盤總覽';
    const people = (/** @type {const} */ (['a', 'b'])).map((side) => {
      const person = /** @type {ReadyNatal} */ (natal[side]);
      const sign = (/** @type {PointId} */ id) => { const point = person.points.find((item) => item.id === id); return point ? signsOf(point).map((index) => signs[index].name).join('或') : '—'; };
      const precision = person.precision === 'exact' ? '' : person.precision === 'range' ? '・時間有範圍' : '・時間未知';
      return el('li', {}, personMark(side, pair[side].nickname), el('strong', {}, `太陽${sign('Sun')}・月亮${sign('Moon')}`),
        el('small', {}, `上升 ${person.points.some(({ id }) => id === 'Ascendant') ? sign('Ascendant') : '未計算'}${precision}`));
    });
    const balance = synastry.balance;
    const table = el('table', { class: 'zodiac-table as-balance' },
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, ''), el('th', { scope: 'col' }, pair.a.nickname), el('th', { scope: 'col' }, pair.b.nickname))),
      el('tbody', {}, ...[...balance.a.elements.map((item, index) => [item.name, item.count, balance.b.elements[index].count]),
        ...balance.a.modes.map((item, index) => [item.name, item.count, balance.b.modes[index].count])].map(([label, x, y]) =>
        el('tr', {}, el('th', { scope: 'row' }, String(label)), el('td', {}, String(x)), el('td', {}, String(y))))));
    const unsettled = (/** @type {const} */ (['a', 'b'])).flatMap((side) => balance[side].unsettled.length
      ? [`${pair[side].nickname}的${balance[side].unsettled.map(pointName).join('、')}可能跨星座，未計入`] : []);
    const counts = aspectTypes.map(({ id, name }) => {
      const list = view.lines.filter((line) => line.type === id);
      return `${name} ${list.length}`;
    }).join('・');
    /** @param {Side} guest */
    const overlayList = (guest) => {
      const host = guest === 'a' ? 'b' : 'a';
      const list = guest === 'a' ? synastry.aInB : synastry.bInA;
      if (!list) return el('p', { class: 'zodiac-symmetric' }, `${pair[host].nickname}：${/** @type {ReadyNatal} */ (natal[host]).housesNote}`);
      return el('ul', { class: 'as-overlay' }, ...list.filter(({ id }) => !isAngle(id) || id === 'Ascendant').map(({ id, houses }) =>
        el('li', {}, el('span', {}, pointName(id)), el('strong', {}, houses.length ? `第 ${houses.join('/')} 宮` : '—'))));
    };
    panelBody.replaceChildren(
      el('ul', { class: 'zodiac-people' }, ...people),
      el('p', {}, `跨盤相位：${counts}。`),
      view.housesNote ? el('p', { class: 'zodiac-partial' }, icon('info'), view.housesNote) : '',
      el('h3', {}, '元素與模式'), table,
      unsettled.length ? el('p', { class: 'zodiac-symmetric' }, `${unsettled.join('；')}。`) : '',
      el('h3', {}, `${pair.a.nickname}的點落入${pair.b.nickname}的宮`), overlayList('a'),
      el('h3', {}, `${pair.b.nickname}的點落入${pair.a.nickname}的宮`), overlayList('b'),
      el('p', { class: 'zodiac-symmetric' }, '點選星體或相位線，或在下方矩陣選一格，查看細節。'));
  }

  /** @param {NonNullable<ReturnType<typeof scene>>} view */
  function compositePanel(view) {
    if (!result?.data.composite) return;
    const ring = view.rings[0];
    panelHeading.textContent = chartView === 'c' ? '組合盤' : `${ownerName(chartView)}本命盤`;
    const ambiguous = ring.points.filter((point) => point.ambiguous);
    panelBody.replaceChildren(
      el('p', {}, chartView === 'c' ? techniques.composite.note : '與比較盤相同的設定。'),
      view.housesNote ? el('p', { class: 'zodiac-partial' }, icon('info'), view.housesNote) : '',
      chartView === 'c' && ambiguous.length ? el('p', { class: 'zodiac-partial' }, icon('info'),
        `${ambiguous.map(({ id }) => pointName(id)).join('、')}的兩端相距接近 180°（${180 - oppositionMargin}° 以上），中點可能落在另一側；盤上以空心圓標出另一側。`) : '',
      el('ul', { class: 'as-overlay' }, ...ring.points.map((point) => {
        const houses = view.cusps.length ? housesOf(point, view.cusps) : [];
        return el('li', {}, el('span', {}, pointName(point.id)), el('strong', {}, positionLabel(point)), el('small', {}, houses.length ? `第 ${houses.join('/')} 宮` : ''));
      })),
      el('p', {}, `相位 ${view.lines.length} 條。點選星體或相位線查看細節。`),
      chartView === 'c' ? el('p', { class: 'zodiac-symmetric' }, techniques.davison.note) : '');
  }

  function exportAstrology() {
    const pair = bond.pairProfiles;
    if (!pair || !result?.data.synastry) return;
    const current = result;
    /** @param {Side} side */
    const summary = (side) => {
      const person = current.data.natal[side];
      if (person.status !== 'ready') return '星盤無法計算';
      const sign = (/** @type {PointId} */ id) => { const point = person.points.find((item) => item.id === id); return point ? signsOf(point).map((index) => signs[index].name).join('或') : '未計算'; };
      return `太陽${sign('Sun')}・月亮${sign('Moon')}・上升${sign('Ascendant')}`;
    };
    openBondExport({
      title: '匯出西洋占星合盤', filename: 'oracle-lab-astrology-synastry', signal, returnFocus: exportButton,
      diagram: () => currentSvg ? standaloneSvg(currentSvg) : null,
      snapshot: () => ({
        system: '西洋占星合盤', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current, summaries: { a: summary('a'), b: summary('b') },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: [
          `黃道：${zodiacLabels[/** @type {import('./engine.js').Zodiac} */ (current.data.zodiac)]}；宮位制：${houseLabels[current.data.house]}；容許度上限 ${current.data.orb}°。`,
          techniques.synastry.note, techniques.composite.note, compositeHouseNote, techniques.davison.note,
          '出生時間未知時不計算上升、天頂與宮位；行星以整天範圍表示，相位分為「確定」與「可能」。',
          '本頁不評分，也不代表兩人是否適合。',
        ],
      }),
    });
  }

  renderSettings();
  bond.addEventListener('change', () => { void compute(); }, { signal });
  store.addEventListener('change', () => { void compute(); }, { signal });
  render(false);
  void compute();
  return root;
}

/** 自製滑桿：滑鼠、觸控拖曳與方向鍵、Home／End 皆可操作，不用原生 range。
 * @param {string} label @param {string[]} labels 每一格的文字 @param {number | null} value @param {(index: number) => void} onChange */
export function daySlider(label, labels, value, onChange) {
  const last = labels.length - 1;
  let current = value;
  const fill = el('span', { class: 'as-slider-fill' });
  const thumb = el('span', { class: 'as-slider-thumb' });
  const track = el('span', { class: 'as-slider-track' }, fill, thumb);
  const ticks = el('span', { class: 'as-slider-ticks', 'aria-hidden': 'true' }, ...['00:00', '06:00', '12:00', '18:00', '24:00'].map((text) => el('span', {}, text)));
  const node = el('div', { class: 'as-slider', role: 'slider', tabindex: 0, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': last }, track, ticks);
  const paint = () => {
    const ratio = current === null ? 0 : current / Math.max(1, last);
    node.style.setProperty('--ratio', String(ratio));
    node.classList.toggle('is-unset', current === null);
    node.setAttribute('aria-valuenow', String(current ?? 0));
    node.setAttribute('aria-valuetext', current === null ? '未選時刻，顯示整天範圍' : labels[current]);
  };
  /** @param {number} next */
  const set = (next) => {
    const clamped = Math.max(0, Math.min(last, next));
    if (clamped === current) return;
    current = clamped;
    paint();
    onChange(clamped);
  };
  /** @param {PointerEvent} event */
  const fromPointer = (event) => {
    const box = track.getBoundingClientRect();
    set(Math.round((event.clientX - box.left) / Math.max(1, box.width) * last));
  };
  node.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    node.setPointerCapture(event.pointerId);
    node.focus();
    fromPointer(event);
    const move = (/** @type {PointerEvent} */ next) => fromPointer(next);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', () => node.removeEventListener('pointermove', move), { once: true });
    node.addEventListener('pointercancel', () => node.removeEventListener('pointermove', move), { once: true });
  });
  node.addEventListener('keydown', (event) => {
    const base = current ?? 0;
    const next = { ArrowRight: base + 1, ArrowUp: base + 1, ArrowLeft: base - 1, ArrowDown: base - 1, PageUp: base + 6, PageDown: base - 6, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    if (current === null && (event.key === 'ArrowRight' || event.key === 'ArrowUp')) set(0);
    else set(next);
  });
  paint();
  return node;
}

/** 技法與相位百科。 */
function encyclopedia() {
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '合盤技法與相位百科', icon('chevron')),
      el('dl', { class: 'zodiac-summary' },
        ...Object.values(techniques).flatMap(({ label, note }) => [el('dt', {}, label), el('dd', {}, note)]),
        el('dt', {}, '組合盤宮位'), el('dd', {}, compositeHouseNote),
        el('dt', {}, '容許度'), el('dd', {}, `每種相位有自己的本命容許度；上限會再把它們截短。${orbCaps.join('°、')}° 三檔，預設 ${defaultOrb}°，與生辰篇的比較盤相同。`),
        el('dt', {}, '時間不確定'), el('dd', {}, '出生時間未知時，行星以出生日整天每 20 分鐘取樣的範圍表示，不計算上升、天頂與宮位；約略時間取前後 30 分鐘。相位整段成立為「確定」，部分成立為「可能」。'),
        el('dt', {}, '0°／360°'), el('dd', {}, '角距以有號差值計算，跨越牡羊座 0° 的兩點不會被當成相距 300° 以上。')),
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '相位表，可橫向捲動' },
        el('table', { class: 'zodiac-table' },
          el('thead', {}, el('tr', {}, ...['相位', '角度', '本命容許度', '說法'].map((text) => el('th', { scope: 'col' }, text)))),
          el('tbody', {}, ...aspectTypes.map(({ name, angle, orb, text }) => el('tr', {},
            el('th', { scope: 'row' }, name), el('td', {}, `${angle}°`), el('td', {}, `${orb}°`), el('td', {}, text)))))),
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '十二宮主題，可橫向捲動' },
        el('table', { class: 'zodiac-table' },
          el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '宮'), el('th', { scope: 'col' }, '宮位疊加時的主題'))),
          el('tbody', {}, ...houseTexts.map((text, index) => el('tr', {}, el('th', { scope: 'row' }, `第 ${index + 1} 宮`), el('td', {}, text)))))),
      el('ul', { class: 'zodiac-sources' }, ...sources.map(({ label, url }) =>
        el('li', {}, url ? el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, label) : label)))));
}
