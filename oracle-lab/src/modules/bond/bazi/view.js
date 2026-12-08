import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { relationKinds } from '../../../core/bond-model.js';
import { personGlyph, personMark, relationLine, standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor } from '../../../ui/dom.js';
import { checkbox, segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { tenGod } from '../../bazi/analysis.js';
import { elementOf } from '../../bazi/knowledge.js';
import { openBondExport } from '../export.js';
import { pairSelector } from '../pair-selector.js';
import { kindLines, kindNames } from '../zodiac/knowledge.js';
import { pairHeadline } from '../pair-headline.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import { baziPairEngine, hourScan, positionMeanings, positions, sources } from './engine.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').BaziPairData} BaziPairData */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<BaziPairData>} BaziResult */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'stem' | 'branch' | 'element' | 'ten-god'} Layer */
/** @typedef {BaziPairData['cross'][number]} CrossLink */
/** @typedef {{ side: Side; position: number; part: 'stem' | 'branch' }} CellRef */

const ns = 'http://www.w3.org/2000/svg';
const width = 580;
const height = 520;
const columnX = [48, 180, 312, 444];
const cellW = 124;
const cellH = 62;
const midY = height / 2;
const tones = { 木: 'wood', 火: 'fire', 土: 'earth', 金: 'metal', 水: 'water' };

const layers = /** @type {const} */ ([
  { value: 'stem', label: '天干' }, { value: 'branch', label: '地支' },
  { value: 'element', label: '五行' }, { value: 'ten-god', label: '十神' },
]);

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** 面對中線的那一層：地支圖層時兩人的地支相對，其餘圖層天干相對。 @param {Layer} layer */
const facing = (layer) => layer === 'branch' ? 'branch' : 'stem';

/** 每格的上緣 y。A 在上、B 在下，facing 的那一層靠近中線。 @param {Side} side @param {'stem' | 'branch'} part @param {Layer} layer */
function cellY(side, part, layer) {
  const inner = part === facing(layer);
  if (side === 'a') return inner ? midY - 96 - cellH : midY - 96 - cellH * 2 - 6;
  return inner ? midY + 96 : midY + 96 + cellH + 6;
}

/** @param {string} char */
const toneOf = (char) => tones[/** @type {keyof typeof tones} */ (elementOf(char))];

/** @param {CrossLink['relations'][number]} relation */
const lineKind = (relation) => relation.kind === 'stem-combo' ? 'complementary' : relation.kind === 'same-stem' ? 'shared'
  : kindLines[/** @type {import('../zodiac/knowledge.js').BranchRelation} */ (relation).kind];

/** @param {CrossLink['relations'][number]} relation */
const kindLabel = (relation) => relation.kind === 'stem-combo' ? '天干五合' : relation.kind === 'same-stem' ? '同干'
  : kindNames[/** @type {import('../zodiac/knowledge.js').BranchRelation} */ (relation).kind];

/** @param {CrossLink} link @param {number} index */
const linkKey = (link, index) => `${link.layer}:${link.a}${link.b}:${link.relations[index].kind}:${'group' in link.relations[index] ? link.relations[index].group ?? '' : ''}`;

/** 圖上空間有限，暱稱過長時截短。 @param {string} name */
const short = (name) => name.length > 4 ? `${name.slice(0, 4)}…` : name;

/** 調候用神出現在對方哪些格子：鍵為「格子所屬方:柱位:干支層」，值為說明。 @param {BaziPairData} data @param {{ a: Profile; b: Profile }} pair */
export function climateMarks(data, pair) {
  /** @type {Map<string, string[]>} */
  const marks = new Map();
  for (const owner of /** @type {const} */ (['a', 'b'])) {
    const found = data.climate[owner];
    if (!found) continue;
    const other = owner === 'a' ? 'b' : 'a';
    data.people[other].pillars.forEach((pillar, position) => {
      if (!pillar) return;
      for (const stem of found.stems) {
        const add = (/** @type {'stem' | 'branch'} */ part, /** @type {string} */ text) => {
          const key = `${other}:${position}:${part}`;
          marks.set(key, [...(marks.get(key) ?? []), text]);
        };
        if (pillar.stem === stem) add('stem', `${pair[owner].nickname}的調候用神${stem}`);
        if (pillar.hidden.includes(stem)) add('branch', `${pair[owner].nickname}的調候用神${stem}（藏干）`);
      }
    });
  }
  return marks;
}

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  const settings = { zi: /** @type {'same' | 'next'} */ ('same'), selfPunishment: true, internal: false };
  /** @type {Layer} */
  let layer = 'stem';
  /** @type {CellRef | null} */
  let cell = null;
  /** @type {string | null} */
  let selected = null;
  /** @type {BaziResult | null} */
  let result = null;
  let pairKey = '';
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;
  /** @type {SVGSVGElement | null} */
  let currentSvg = null;
  /** 日主對望卡目前朝向：false 為 A 看 B。 */
  let flipped = false;
  /** 未知時辰掃描的快取，只在記憶體。 @type {{ key: string; scans: ReturnType<typeof hourScan>[] } | null} */
  let scanCache = null;

  const selector = pairSelector({ store, bond, signal, compact: true });
  const layerPicker = segments('圖層', layers.map(({ value, label }) => ({ value, label })), layer, (value) => {
    layer = /** @type {Layer} */ (value);
    render(false);
  });
  const ziPicker = segments('子時換日', [{ value: 'same', label: '00:00' }, { value: 'next', label: '23:00' }], settings.zi, (value) => {
    settings.zi = value === 'next' ? 'next' : 'same';
    void compute();
  });
  const selfPunishment = checkbox('取辰午酉亥自刑', true, (value) => { settings.selfPunishment = value; void compute(); });
  const internal = checkbox('顯示各自盤內關係', false, (value) => { settings.internal = value; render(false); });
  const exportButton = button('匯出', 'outline', () => exportBazi());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const toolbar = el('div', { class: 'zodiac-toolbar' }, layerPicker, ziPicker,
    el('div', { class: 'zodiac-toggles' }, selfPunishment, internal), el('div', { class: 'zodiac-actions' }, motionSlot, exportButton));
  const stage = el('div', { class: 'bazi-pair-wrap' });
  const panelHeading = el('h2', { id: idFor('bazi-pair-panel') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  // 抬頭與亮點條放在結果最上方，隨結果重畫。
  const summarySlot = el('div', { class: 'bazi-summary-slot' });
  const root = el('div', { class: 'zodiac-app bazi-pair-app' }, selector.node, toolbar, summarySlot,
    el('div', { class: 'zodiac-stage paper' }, stage, panel), reference());

  async function compute() {
    running?.abort();
    const controller = new AbortController();
    running = controller;
    signal.addEventListener('abort', () => controller.abort(), { once: true });
    const pair = bond.pairProfiles;
    const nextKey = pair ? `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}:${settings.zi}:${settings.selfPunishment}` : '';
    const changed = nextKey !== pairKey;
    if (!pair) {
      result = null;
      pairKey = '';
      render(false);
      return;
    }
    try {
      const next = /** @type {BaziResult} */ (await runPair(baziPairEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: baziPairEngine.ruleset.id,
        settings: { zi: settings.zi, selfPunishment: settings.selfPunishment },
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      const samePeople = pairKey.split(':').slice(0, 2).join(':') === `${pair.a.id}:${pair.b.id}`;
      result = next;
      if (changed) {
        pairKey = nextKey;
        selected = null;
        if (!samePeople) cell = null;
      }
      render(changed && !samePeople && shouldPlay(`bazi:${pair.a.id}:${pair.b.id}`));
    } catch {
      if (!controller.signal.aborted) {
        result = null;
        render(false);
      }
    }
  }

  /** 被選格子相連的另一方格子。 @param {CellRef} ref */
  function linkedCells(ref) {
    if (!result) return new Set();
    const other = ref.side === 'a' ? 'b' : 'a';
    return new Set(result.data.cross.filter((link) => link.layer === ref.part && link[ref.side] === ref.position)
      .map((link) => `${other}:${link[other]}:${link.layer}`));
  }

  /** @param {boolean} animate */
  function render(animate) {
    const active = document.activeElement;
    const focusedKey = active instanceof Element && root.contains(active) ? active.getAttribute('data-key') : null;
    const pair = bond.pairProfiles;
    exportButton.disabled = !result;
    const data = result?.data ?? null;
    const board = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: `0 0 ${width} ${height}`, class: `bazi-pair-board layer-${layer}`, role: 'group' }));
    const linked = cell ? linkedCells(cell) : new Set();
    const climate = data && pair ? climateMarks(data, pair) : new Map();
    /** @param {Side} side */
    const nameOf = (side) => pair ? pair[side].nickname : side.toUpperCase();

    /** @type {Element[]} */
    const aCells = [];
    /** @type {Element[]} */
    const bCells = [];
    for (const side of /** @type {const} */ (['a', 'b'])) {
      const person = data?.people[side];
      const viewer = data?.people[side === 'a' ? 'b' : 'a'].dayMaster ?? null;
      for (let position = 0; position < 4; position++) {
        const pillar = person?.pillars[position] ?? null;
        for (const part of /** @type {const} */ (['stem', 'branch'])) {
          const x = columnX[position];
          const y = cellY(side, part, layer);
          const char = pillar ? pillar[part] : '';
          const key = `${side}:${position}:${part}`;
          const isSelected = cell?.side === side && cell.position === position && cell.part === part;
          const candidates = person?.candidates[position] ?? [];
          const climateHits = climate.get(key) ?? [];
          const node = svg('g', {
            class: ['bazi-cell', `person-${side}`, pillar ? `tone-${toneOf(char)}` : 'is-unknown', isSelected && 'is-selected',
              linked.has(key) && 'is-linked', part === 'stem' && position === 2 && 'is-master', climateHits.length && 'is-climate'].filter(Boolean).join(' '),
            'data-key': `cell:${key}`, tabindex: pillar ? 0 : -1, role: pillar ? 'button' : 'img',
            'aria-label': pillar ? `${nameOf(side)} ${positions[position]}${part === 'stem' ? '干' : '支'} ${char}，${elementOf(char)}` +
              (part === 'stem' && viewer ? `，對方日主看為${tenGod(viewer, char)}` : '') + (climateHits.length ? `，${climateHits.join('、')}` : '')
              : `${nameOf(side)} ${positions[position]}柱未定${candidates.length ? `，候選 ${candidates.join('、')}` : ''}`,
            ...(pillar ? { 'aria-pressed': String(isSelected) } : {}),
          }, svg('rect', { x, y, width: cellW, height: cellH, rx: 3, class: 'bazi-cell-box' }),
          svg('text', { x: x + 7, y: y + 14, class: 'bazi-cell-caption' }, `${positions[position]}${part === 'stem' ? '干' : '支'}${part === 'stem' && position === 2 && layer !== 'ten-god' ? '・日主' : ''}`));
          if (pillar) {
            node.append(svg('text', { x: x + cellW / 2, y: y + cellH / 2 + 6, class: 'bazi-cell-char', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, char));
            if (layer === 'element') node.append(svg('text', { x: x + cellW - 7, y: y + 14, class: 'bazi-cell-note', 'text-anchor': 'end' }, elementOf(char)));
            if (layer === 'ten-god' && viewer) {
              const god = part === 'stem' ? tenGod(viewer, char) : tenGod(viewer, /** @type {string} */ (pillar.hidden[0]));
              node.append(svg('text', { x: x + cellW - 7, y: y + 14, class: `bazi-cell-god god-${side === 'a' ? 'b' : 'a'}`, 'text-anchor': 'end' },
                `${short(nameOf(side === 'a' ? 'b' : 'a'))}看${god}`));
            }
            // 調候命中直接標在格子上：對方的調候用神出現在這一格。
            if (climateHits.length) {
              node.append(svg('g', { class: 'bazi-cell-climate', 'aria-hidden': 'true' },
                svg('title', {}, climateHits.join('、')),
                svg('rect', { x: x + cellW - 24, y: y + cellH - 20, width: 18, height: 16, rx: 2 }),
                svg('text', { x: x + cellW - 15, y: y + cellH - 12, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, '調')));
            }
          } else {
            node.append(svg('text', { x: x + cellW / 2, y: y + cellH / 2 + 6, class: 'bazi-cell-unknown', 'text-anchor': 'middle', 'dominant-baseline': 'central' },
              candidates.length ? candidates.map((ganzhi) => part === 'stem' ? ganzhi[0] : ganzhi[1]).join('／') : '未知'));
          }
          if (pillar) {
            const choose = () => {
              cell = isSelected ? null : { side, position, part };
              selected = null;
              render(false);
            };
            node.addEventListener('click', choose);
            node.addEventListener('keydown', (event) => {
              const key = /** @type {KeyboardEvent} */ (event).key;
              if (key === 'Enter' || key === ' ') {
                event.preventDefault();
                choose();
              }
            });
          }
          (side === 'a' ? aCells : bCells).push(node);
        }
      }
      if (pair) {
        const glyph = personGlyph(side, 28);
        const y = side === 'a' ? midY - 96 - cellH - 3 - 14 : midY + 96 + cellH + 3 - 14;
        glyph.setAttribute('x', '6');
        glyph.setAttribute('y', String(y));
        const mark = svg('g', { class: `bazi-person person-${side}` }, svg('title', {}, pair[side].nickname), glyph);
        (side === 'a' ? aCells : bCells).unshift(mark);
      }
    }
    board.append(...aCells, ...bCells);

    /** @type {Element[]} */
    const lineLayers = [];
    if (data && (layer === 'stem' || layer === 'branch')) {
      const links = data.cross.filter((link) => link.layer === layer);
      for (const link of links) {
        /** @type {[number, number]} */
        const from = [columnX[link.a] + cellW / 2, cellY('a', link.layer, layer) + cellH + 2];
        /** @type {[number, number]} */
        const to = [columnX[link.b] + cellW / 2, cellY('b', link.layer, layer) - 2];
        link.relations.forEach((relation, index) => {
          const offset = (index - (link.relations.length - 1) / 2) * 9;
          const key = linkKey(link, index);
          const line = relationLine(lineKind(relation), [from[0] + offset, from[1]], [to[0] + offset, to[1]],
            { title: `${positions[link.a]}${link.charA}・${positions[link.b]}${link.charB} ${relation.name}` });
          line.classList.add('zodiac-chord', `zodiac-kind-${relation.kind}`, 'bazi-link');
          const dim = cell && !(link.layer === cell.part && link[cell.side] === cell.position);
          if (dim) line.classList.add('is-dim');
          if (selected === key) line.classList.add('is-selected');
          line.setAttribute('tabindex', '0');
          line.setAttribute('role', 'button');
          line.setAttribute('data-key', `link:${key}`);
          line.setAttribute('aria-label', `${nameOf('a')} ${positions[link.a]}${link.charA} 與 ${nameOf('b')} ${positions[link.b]}${link.charB}：${relation.name}，查看依據`);
          const choose = () => { selected = selected === key ? null : key; render(false); };
          line.addEventListener('click', choose);
          line.addEventListener('keydown', (event) => {
            const pressed = /** @type {KeyboardEvent} */ (event).key;
            if (pressed === 'Enter' || pressed === ' ') {
              event.preventDefault();
              choose();
            }
          });
          lineLayers.push(line);
        });
      }
      if (!links.length) {
        lineLayers.push(svg('text', { x: width / 2 + 20, y: midY + 5, class: 'bazi-empty', 'text-anchor': 'middle' },
          layer === 'stem' ? '兩盤天干之間沒有五合或同干' : '兩盤地支之間沒有傳統關係'));
      }
    }
    if (data && layer === 'element') {
      const max = Math.max(1, ...data.elements.flatMap(({ a, b }) => [a, b]));
      data.elements.forEach(({ element, a, b }, index) => {
        const cx = 110 + index * 92;
        const [ha, hb] = [a / max * 52, b / max * 52];
        const tone = tones[/** @type {keyof typeof tones} */ (element)];
        lineLayers.push(svg('g', { class: `bazi-bars tone-${tone}` },
          svg('title', {}, `${element}：${nameOf('a')} ${a}、${nameOf('b')} ${b}`),
          svg('rect', { x: cx - 16, y: midY - 14 - ha, width: 32, height: ha, class: 'bazi-bar person-a' }),
          svg('rect', { x: cx - 16, y: midY + 14, width: 32, height: hb, class: 'bazi-bar person-b' }),
          svg('text', { x: cx, y: midY, class: 'bazi-bar-label', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, element),
          svg('text', { x: cx, y: midY - 20 - ha, class: 'bazi-bar-count', 'text-anchor': 'middle' }, `${short(nameOf('a'))} ${a}`),
          svg('text', { x: cx, y: midY + 26 + hb, class: 'bazi-bar-count', 'text-anchor': 'middle', 'dominant-baseline': 'hanging' }, `${short(nameOf('b'))} ${b}`)));
      });
    }
    if (data && layer === 'ten-god' && data.dayMasters) {
      const { a: ma, b: mb, aSeesB, bSeesA } = data.dayMasters;
      const x = columnX[2] + cellW / 2;
      /** @type {[number, number]} */
      const from = [x - 18, cellY('a', 'stem', layer) + cellH + 2];
      /** @type {[number, number]} */
      const to = [x - 18, cellY('b', 'stem', layer) - 2];
      lineLayers.push(relationLine('one-way', from, to, { source: 'a', title: `${nameOf('a')} 日主${ma}看 ${nameOf('b')} 日主${mb}：${aSeesB}` }),
        relationLine('one-way', [x + 18, from[1]], [x + 18, to[1]], { source: 'b', title: `${nameOf('b')} 日主${mb}看 ${nameOf('a')} 日主${ma}：${bSeesA}` }),
        svg('text', { x: x - 26, y: midY + 4, class: 'bazi-god-label god-a', 'text-anchor': 'end' }, `${short(nameOf('a'))}看${aSeesB}`),
        svg('text', { x: x + 26, y: midY + 4, class: 'bazi-god-label god-b' }, `${short(nameOf('b'))}看${bSeesA}`));
    }
    board.append(...lineLayers);

    if (data && settings.internal) {
      for (const side of /** @type {const} */ (['a', 'b'])) {
        for (const relation of data.people[side].internal) {
          const xs = relation.positions.map((position) => columnX[position] + cellW / 2);
          const edge = side === 'a' ? cellY('a', 'stem', layer) === midY - 96 - cellH ? cellY('a', 'branch', layer) : cellY('a', 'stem', layer)
            : Math.max(cellY('b', 'stem', layer), cellY('b', 'branch', layer)) + cellH;
          const lift = side === 'a' ? -1 : 1;
          const [start, end] = [Math.min(...xs), Math.max(...xs)];
          board.append(svg('path', { class: `bazi-internal person-${side}`,
            d: `M${start} ${edge}Q${(start + end) / 2} ${edge + lift * (16 + (end - start) / 12)} ${end} ${edge}` },
          svg('title', {}, `${nameOf(side)} 盤內 ${relation.kind}：${relation.chars}`)));
        }
      }
    }

    board.setAttribute('aria-label', pair && data
      ? `八字雙柱工作台，${layers.find(({ value }) => value === layer)?.label}圖層。${pair.a.nickname}四柱 ${pillarText(data, 'a')}；${pair.b.nickname}四柱 ${pillarText(data, 'b')}。`
      : '八字雙柱工作台。選好人物 A 與 B 後顯示兩人的四柱。');
    stage.replaceChildren(board);
    currentSvg = board;
    renderSummary(pair, data);
    renderPanel(pair, data);
    if (focusedKey) /** @type {HTMLElement | SVGElement | null} */ (root.querySelector(`[data-key="${focusedKey}"]`))?.focus();

    // 「雙柱交織」：A 的柱位由上落下、B 的柱位由下升起，再揭示跨盤的線。
    motionScope?.abort();
    motionScope = new AbortController();
    signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
    const sequence = [...aCells, ...bCells, ...lineLayers];
    const motion = diagramMotion(sequence, motionScope.signal, { replay: '重播雙柱交織', skip: '跳過雙柱交織' }, (node, index) => {
      if (index < aCells.length) return node.animate([{ opacity: 0, transform: 'translateY(-22px)' }, { opacity: 1, transform: 'none' }],
        { delay: index * 70, duration: 360, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
      if (index < aCells.length + bCells.length) return node.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }],
        { delay: 300 + (index - aCells.length) * 70, duration: 360, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
      return node.animate([{ opacity: 0 }, { opacity: 1 }],
        { delay: 1100 + (index - aCells.length - bCells.length) * 110, duration: 320, fill: 'backwards', easing: 'ease-out' });
    });
    for (const node of sequence) node.setAttribute('style', 'transform-box: fill-box; transform-origin: center');
    motionSlot.replaceChildren(motion.controls);
    if (animate) motion.start();
  }

  /** @param {{ a: Profile; b: Profile } | null} pair @param {BaziPairData | null} data */
  function renderPanel(pair, data) {
    if (!pair) {
      panelHeading.textContent = '八字合盤';
      panelBody.replaceChildren(el('p', {}, '選好人物 A 與 B 後，上下兩排會並列兩人的四柱，並畫出跨命盤的天干、地支關係與雙向十神。'));
      return;
    }
    if (!data) {
      panelHeading.textContent = '八字合盤';
      panelBody.replaceChildren(el('p', {}, result ? '' : '計算中…'));
      return;
    }
    if (selected) {
      const found = data.cross.flatMap((link) => link.relations.map((relation, index) => ({ link, relation, key: linkKey(link, index) })))
        .find(({ key }) => key === selected);
      if (found) {
        const { link, relation } = found;
        panelHeading.textContent = relation.name;
        panelBody.replaceChildren(el('div', { class: 'zodiac-detail' },
          el('p', {}, `${pair.a.nickname} ${positions[link.a]}${link.layer === 'stem' ? '干' : '支'}${link.charA} ・ ${pair.b.nickname} ${positions[link.b]}${link.layer === 'stem' ? '干' : '支'}${link.charB}`),
          el('p', {}, relation.basis),
          'missing' in relation && relation.missing ? el('p', { class: 'zodiac-partial' }, icon('info'), `完整組合還需要${relation.missing}；兩盤各占一支不成局。`) : '',
          link.a === 2 || link.b === 2 ? el('p', { class: 'zodiac-symmetric' }, `涉及日柱。傳統以日支為配偶宮、日干為自身；此處只標位置，不據此推斷事件。`) : '',
          el('p', { class: 'zodiac-symmetric' }, '對稱關係：交換兩人，關係本身不變。')),
        button('回到總覽', 'outline', () => { selected = null; render(false); }));
        return;
      }
    }
    if (cell) {
      const ref = cell;
      const person = data.people[ref.side];
      const other = ref.side === 'a' ? 'b' : 'a';
      const pillar = /** @type {NonNullable<typeof person.pillars[number]>} */ (person.pillars[ref.position]);
      const char = pillar[ref.part];
      const own = person.dayMaster;
      const viewer = data.people[other].dayMaster;
      const stemsHere = ref.part === 'stem' ? [char] : pillar.hidden;
      const links = data.cross.filter((link) => link.layer === ref.part && link[ref.side] === ref.position);
      panelHeading.textContent = `${pair[ref.side].nickname}・${positions[ref.position]}${ref.part === 'stem' ? '干' : '支'} ${char}`;
      panelBody.replaceChildren(
        el('dl', { class: 'zodiac-facts' },
          el('dt', {}, '五行'), el('dd', {}, elementOf(char)),
          el('dt', {}, '柱位'), el('dd', {}, positionMeanings[ref.position]),
          ...(ref.part === 'branch' ? [el('dt', {}, '藏干'), el('dd', {}, pillar.hidden.join('、'))] : []),
          el('dt', {}, `${pair[ref.side].nickname}自看`), el('dd', {}, own ? stemsHere.map((stem) => `${stem}${ref.part === 'stem' && ref.position === 2 ? '日主' : tenGod(own, stem)}`).join('、') : '日主未定'),
          el('dt', {}, `${pair[other].nickname}看`), el('dd', {}, viewer ? stemsHere.map((stem) => `${stem}${tenGod(viewer, stem)}`).join('、') : '對方日主未定')),
        el('h3', {}, '與對方命盤的關係'),
        links.length ? el('ul', { class: 'zodiac-relations' }, ...links.flatMap((link) => link.relations.map((relation) =>
          el('li', { class: `zodiac-relation zodiac-kind-${relation.kind}` }, el('strong', {}, `${positions[link[other]]}${ref.part === 'stem' ? '干' : '支'}${other === 'a' ? link.charA : link.charB}・${relation.name}`),
            el('span', { class: 'zodiac-relation-kind' }, kindLabel(relation)), el('p', {}, relation.basis)))))
          : el('p', {}, '這一格與對方命盤沒有傳統的合、沖、刑、害、破。'),
        button('回到總覽', 'outline', () => { cell = null; render(false); }));
      return;
    }
    panelHeading.textContent = '兩人的四柱';
    const relationType = bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation;
    const crossItems = data.cross.flatMap((link) => link.relations.map((relation, index) => ({ link, relation, key: linkKey(link, index) })));
    /** @param {'stem' | 'branch'} part */
    const crossList = (part) => {
      const items = crossItems.filter(({ link }) => link.layer === part);
      return items.length ? el('ul', { class: 'zodiac-relation-buttons' }, ...items.map(({ link, relation, key }) => {
        const choose = el('button', { type: 'button', class: `zodiac-relation-button zodiac-kind-${relation.kind}`, 'aria-pressed': 'false' },
          el('span', { class: 'zodiac-swatch', 'aria-hidden': 'true' }), `${positions[link.a]}${link.charA}・${positions[link.b]}${link.charB} ${relation.name}`,
          'complete' in relation && relation.complete === false ? el('small', {}, '部分組合') : '');
        choose.addEventListener('click', () => { layer = part; selected = key; cell = null; syncLayer(); render(false); });
        return el('li', {}, choose);
      })) : el('p', { class: 'zodiac-symmetric' }, part === 'stem' ? '沒有跨盤的天干五合或同干。' : '沒有跨盤的地支關係。');
    };
    panelBody.replaceChildren(
      el('ul', { class: 'zodiac-people' }, ...(/** @type {const} */ (['a', 'b'])).map((side) => el('li', {},
        personMark(side, pair[side].nickname), el('strong', {}, pillarText(data, side)),
        el('small', {}, data.people[side].dayMaster ? `日主${data.people[side].dayMaster}（${elementOf(data.people[side].dayMaster ?? '')}）` : '日主未定')))),
      el('h3', {}, '日主'),
      data.dayMasters ? el('div', { class: 'zodiac-detail' },
        el('p', {}, `${pair.a.nickname}日主${data.dayMasters.a}看${pair.b.nickname}日主${data.dayMasters.b}為${data.dayMasters.aSeesB}；${pair.b.nickname}看${pair.a.nickname}為${data.dayMasters.bSeesA}。`),
        el('p', {}, `五行：${data.dayMasters.elements}${data.dayMasters.stems.length ? `；${data.dayMasters.stems.map(({ name }) => name).join('、')}` : ''}。`),
        el('p', { class: 'zodiac-symmetric' }, '十神有方向：交換觀察者，名稱通常不同。'))
        : el('p', { class: 'form-error' }, '至少一方的日柱未定（出生時間跨換日邊界），十神無法比對。'),
      el('h3', {}, '天干關係'), crossList('stem'),
      el('h3', {}, '地支關係'), crossList('branch'),
      el('h3', {}, '雙向十神'), tenGodTable(pair, data),
      el('h3', {}, '五行對照'), elementTable(pair, data),
      el('h3', {}, '調候對照'), climateBlock(pair, data),
      scanBlock(pair),
      relationType ? el('p', { class: 'zodiac-symmetric' }, `已儲存的關係類型：${relationKinds.find(({ value }) => value === relationType)?.label ?? ''}。關係類型不影響計算。`) : '');
  }

  /** 一句話抬頭（日主對望卡）與亮點條。 @param {{ a: Profile; b: Profile } | null} pair @param {BaziPairData | null} data */
  function renderSummary(pair, data) {
    if (!pair || !data || !result) {
      summarySlot.replaceChildren();
      return;
    }
    const stems = data.cross.filter(({ layer: kind }) => kind === 'stem').reduce((sum, link) => sum + link.relations.length, 0);
    const branchCount = data.cross.filter(({ layer: kind }) => kind === 'branch').reduce((sum, link) => sum + link.relations.length, 0);
    const day = (/** @type {Side} */ side) => data.people[side].pillars[2]?.ganzhi ?? '未定';
    const headline = pairHeadline({
      lead: data.dayMasters ? masterCard(pair, data.dayMasters) : '至少一方的日柱未定（出生時間跨換日邊界），日主無法對望。',
      facts: [
        { label: `${pair.a.nickname}日柱`, value: day('a'), basis: 'tradition' },
        { label: `${pair.b.nickname}日柱`, value: day('b'), basis: 'tradition' },
        ...(data.dayMasters ? [{ label: '日主五行', value: data.dayMasters.elements, basis: /** @type {const} */ ('tradition') }] : []),
        { label: '跨盤天干關係', value: `${stems} 項`, basis: 'count' },
        { label: '跨盤地支關係', value: `${branchCount} 項`, basis: 'count' },
      ],
    });
    const strip = pairHighlightStrip({ systemId: 'bazi', result, isDefault: settings.zi === 'same' && settings.selfPunishment,
      onShow: (signalId) => {
        const key = signalId.replace(/^bazi:/, '');
        const part = key.startsWith('branch:') ? 'branch' : 'stem';
        layer = part;
        selected = key;
        cell = null;
        syncLayer();
        render(false);
        panel.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      } });
    summarySlot.replaceChildren(headline, strip);
  }

  /** 日主對望卡：「甲→庚：七殺｜庚→甲：偏財」，按一下翻到另一個方向。
   * @param {{ a: Profile; b: Profile }} pair @param {NonNullable<BaziPairData['dayMasters']>} masters */
  function masterCard(pair, masters) {
    /** @param {Side} from */
    const face = (from) => {
      const to = from === 'a' ? 'b' : 'a';
      const [x, y] = [masters[from], masters[to]];
      const god = from === 'a' ? masters.aSeesB : masters.bSeesA;
      return el('span', { class: `bazi-flip-face face-${from}`, 'aria-hidden': String((from === 'b') !== flipped) },
        el('small', {}, `${pair[from].nickname} 看 ${pair[to].nickname}`), el('strong', {}, `${x}→${y}：${god}`));
    };
    const line = `${masters.a}→${masters.b}：${masters.aSeesB}｜${masters.b}→${masters.a}：${masters.bSeesA}`;
    const card = el('button', { type: 'button', class: `bazi-flip${flipped ? ' is-flipped' : ''}`, 'aria-pressed': String(flipped),
      'aria-label': `日主對望，目前${flipped ? `${pair.b.nickname}看${pair.a.nickname}` : `${pair.a.nickname}看${pair.b.nickname}`}，按一下換位看` },
    el('span', { class: 'bazi-flip-inner' }, face('a'), face('b')), icon('swap'));
    card.addEventListener('click', () => {
      flipped = !flipped;
      card.classList.toggle('is-flipped', flipped);
      card.setAttribute('aria-pressed', String(flipped));
      card.setAttribute('aria-label', `日主對望，目前${flipped ? `${pair.b.nickname}看${pair.a.nickname}` : `${pair.a.nickname}看${pair.b.nickname}`}，按一下換位看`);
      card.querySelector('.face-a')?.setAttribute('aria-hidden', String(flipped));
      card.querySelector('.face-b')?.setAttribute('aria-hidden', String(!flipped));
    });
    return el('span', { class: 'bazi-master-lead' }, el('span', { class: 'bazi-master-line' }, line), card);
  }

  /** 出生時間未知的一方：十二時辰掃描。只在記憶體計算，不進匯出。 @param {{ a: Profile; b: Profile }} pair */
  function scanBlock(pair) {
    const sides = /** @type {Side[]} */ ((/** @type {const} */ (['a', 'b'])).filter((side) => pair[side].birth.time.precision === 'unknown'));
    if (!sides.length) return '';
    const key = `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}:${settings.zi}:${settings.selfPunishment}`;
    if (scanCache?.key !== key) {
      const context = makePairContext(pair.a, pair.b, { topic: bond.current.topic, rulesetId: baziPairEngine.ruleset.id,
        settings: { zi: settings.zi, selfPunishment: settings.selfPunishment } });
      scanCache = { key, scans: sides.map((side) => hourScan(pair.a, pair.b, context, side)) };
    }
    return el('div', { class: 'bazi-scan' }, ...scanCache.scans.flatMap((scan) => [
      el('h3', {}, `${pair[scan.side].nickname}的十二時辰掃描`),
      scan.items.length ? el('ul', { class: 'bazi-scan-list' }, ...scan.items.map((item) => el('li', {},
        el('span', { class: 'bazi-scan-count', 'aria-label': `${scan.runs} 個時辰中有 ${item.hours.length} 個` },
          el('b', {}, String(item.hours.length)), `／${scan.runs}`),
        el('span', { class: 'bazi-scan-bar', 'aria-hidden': 'true' }, el('span', { style: `inline-size: ${(item.hours.length / Math.max(1, scan.runs) * 100).toFixed(1)}%` })),
        el('strong', {}, item.label), el('small', {}, item.hours.join('、')))))
        : el('p', { class: 'zodiac-symmetric' }, '十二個時辰的時柱與對方命盤都沒有傳統關係。'),
    ]), el('p', { class: 'zodiac-symmetric' }, '出生時間未知，時柱不參與上方比對。這裡逐一代入十二時辰，計數涉及時柱的跨盤關係出現在幾個時辰；只是計數，不推定出生時辰，也不存檔或匯出。'));
  }

  function syncLayer() {
    layerPicker.querySelectorAll('[role="radio"]').forEach((option, index) => {
      const checked = layers[index].value === layer;
      option.setAttribute('aria-checked', String(checked));
      /** @type {HTMLElement} */ (option).tabIndex = checked ? 0 : -1;
    });
  }

  /** @param {{ a: Profile; b: Profile }} pair @param {BaziPairData} data */
  function tenGodTable(pair, data) {
    const { aSeesB, bSeesA } = data.tenGods;
    /** @param {typeof aSeesB} list @param {number} position */
    const cellText = (list, position) => {
      const item = list?.[position];
      return item ? `${item.stem}${item.tenGod}（藏 ${item.hidden.map(({ stem, tenGod: god }) => `${stem}${god}`).join('、')}）` : '—';
    };
    return el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '雙向十神表，可橫向捲動' },
      el('table', { class: 'zodiac-table bazi-god-table' },
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '柱'),
          el('th', { scope: 'col', class: 'god-a' }, `${pair.a.nickname}看${pair.b.nickname}`),
          el('th', { scope: 'col', class: 'god-b' }, `${pair.b.nickname}看${pair.a.nickname}`))),
        el('tbody', {}, ...positions.map((name, position) => el('tr', {}, el('th', { scope: 'row' }, name),
          el('td', {}, cellText(aSeesB, position)), el('td', {}, cellText(bSeesA, position)))))));
  }

  /** @param {{ a: Profile; b: Profile }} pair @param {BaziPairData} data */
  function elementTable(pair, data) {
    return el('div', { class: 'bazi-element-row' }, ...data.elements.map(({ element, a, b }) =>
      el('span', { class: 'label-chip', 'data-tone': tones[/** @type {keyof typeof tones} */ (element)] }, el('b', {}, element), el('span', {}, `${short(pair.a.nickname)} ${a}・${short(pair.b.nickname)} ${b}`))),
    el('p', { class: 'zodiac-symmetric' }, '只數已確定柱位的天干與地支本字，不含藏干，也不判定誰補誰；旺衰與喜用屬單盤判斷，本頁不跨盤推論。'));
  }

  /** @param {{ a: Profile; b: Profile }} pair @param {BaziPairData} data */
  function climateBlock(pair, data) {
    const rows = /** @type {const} */ (['a', 'b']).map((side) => {
      const other = side === 'a' ? 'b' : 'a';
      const found = data.climate[side];
      if (!found) return el('li', {}, `${pair[side].nickname}：月柱或日柱未定，無法查調候表。`);
      const hits = found.shown.map(({ stem, stems, hidden }) => stems.length || hidden.length
        ? `${stem}見於${pair[other].nickname}的${[...stems, ...hidden.map((item) => `${item}藏干`)].join('、')}`
        : `${stem}不見於${pair[other].nickname}盤中`);
      return el('li', {}, el('strong', {}, `${pair[side].nickname}的調候用神 ${found.stems.join('、')}${found.supplemented ? '（補註）' : ''}`), el('p', {}, hits.join('；') + '。'));
    });
    return el('div', {}, el('ul', { class: 'zodiac-relations bazi-climate' }, ...rows),
      el('p', { class: 'zodiac-symmetric' }, '依《窮通寶鑑》日干 × 月令查表，只核對對方盤中是否出現該天干；不推論誰對誰有利。'));
  }

  function exportBazi() {
    const pair = bond.pairProfiles;
    if (!pair || !result) return;
    const current = result;
    openBondExport({
      title: '匯出八字合盤', filename: 'oracle-lab-bazi-synastry', signal, returnFocus: exportButton,
      diagram: () => currentSvg ? standaloneSvg(currentSvg) : null,
      snapshot: () => ({
        system: '八字合盤', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current,
        summaries: { a: pillarText(current.data, 'a'), b: pillarText(current.data, 'b') },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: scopeNotes(current.data),
      }),
    });
  }

  bond.addEventListener('change', () => { void compute(); }, { signal });
  store.addEventListener('change', () => { void compute(); }, { signal });
  render(false);
  void compute();
  return root;
}

/** @param {BaziPairData} data @param {Side} side */
export function pillarText(data, side) {
  const person = data.people[side];
  return person.pillars.map((pillar, index) => pillar ? pillar.ganzhi
    : person.candidates[index].length ? person.candidates[index].join('/') : '時柱未知').join(' ');
}

/** @param {BaziPairData} data */
export function scopeNotes(data) {
  return [
    `子時：${data.zi === 'next' ? '23:00 換日' : '午夜換日'}；自刑：${data.selfPunishment ? '取' : '不取'}。`,
    '跨盤關係只比對兩人已確定的柱位；未知或有候選的柱位不參與。',
    '跨盤的天干五合、地支六合只標示相合，不判定合化；兩盤各占一支的三合、三會、三刑只是部分組合，不成局。',
    '十神以觀察者日主為參照，A 看 B 與 B 看 A 分開列出。',
    '旺衰、扶抑喜用屬單盤判斷且依流派而異，本頁不以此跨盤推論誰補誰。',
    '藏干暗合、合婚（如三元命卦、年命納音配婚）與神煞配對因流派分歧大，本階段不實作。',
    '本頁不評分，也不代表兩人是否適合。',
  ];
}

function reference() {
  const notes = [
    ['天干五合', '甲己合土、乙庚合金、丙辛合水、丁壬合木、戊癸合火。跨盤的合只標示相合，是否合化須回到各自命盤的月令與透干判斷。'],
    ['地支關係', '六合、三合、三會、六沖、刑、六害、六破的定義與「生肖關係儀」相同；兩盤各占一支時只是部分組合。'],
    ['柱位', positions.map((name, index) => `${name}柱：${positionMeanings[index]}`).join('；') + '。這是傳統的位置說明，不據此推斷事件。'],
    ['十神', '以觀察者的日干為「我」：同我比劫、我生食傷、我剋財、剋我官殺、生我印；再依陰陽同異分偏正。'],
    ['調候', '《窮通寶鑑》依日干與月令列出所需天干。本頁只核對對方命盤中是否出現。'],
    ['不實作', '藏干暗合、合婚法、神煞配對、以旺衰喜用跨盤推論。流派差異大，且站內沒有可驗證的單一規則。'],
  ];
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '合盤規則與依據', icon('chevron')),
      el('dl', { class: 'zodiac-summary' }, ...notes.flatMap(([term, text]) => [el('dt', {}, term), el('dd', {}, text)])),
      el('ul', { class: 'zodiac-sources' }, ...sources.map(({ label, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, label))))));
}
