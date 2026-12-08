import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { relationKinds } from '../../../core/bond-model.js';
import { standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor, rememberFocus } from '../../../ui/dom.js';
import { checkbox, picker, segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { calculateNumerology, describeReduction, ruleset as natalRuleset } from '../../numerology/engine.js';
import { cycleNotes, lineThemes, methodDifferences, numberNotes, references } from '../../numerology/knowledge.js';
import { openBondExport } from '../export.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import { pairHeadline } from '../pair-headline.js';
import { pairSelector } from '../pair-selector.js';
import { componentKeys, componentLabels, cycleNote, headlineText, noRulesNote, numerologyPairEngine, reductionSteps, relationLabels, rootOf } from './engine.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').NumerologyPairData} NumerologyPairData */
/** @typedef {import('./engine.js').ReadyNumbers} ReadyNumbers */
/** @typedef {import('./engine.js').Relation} Relation */
/** @typedef {import('../../numerology/engine.js').NumerologyResult} NumerologyResult */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<NumerologyPairData>} NumerologyBondResult */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'core' | 'grid' | 'cycle'} Level */
/** @typedef {'life-path' | 'component-year' | 'component-month' | 'component-day' | 'birthday'} CoreKey */
/** @typedef {{ type: 'number'; key: CoreKey } | { type: 'digit'; digit: number } | { type: 'cycle'; kind: 'year' | 'month'; at: number } | null} Selection */

const ns = 'http://www.w3.org/2000/svg';
const sides = /** @type {const} */ (['a', 'b']);
const width = 940;
const column = 420;
const relationMark = { same: '＝', 'same-root': '≈', different: '≠' };
const coreNames = { 'life-path': '生命數', 'component-year': '出生年歸約', 'component-month': '出生月歸約', 'component-day': '出生日歸約', birthday: '生日數' };
// 九宮格由上到下 1、4、7／2、5、8／3、6、9（與生辰篇相同）：數字 d 在第 (d-1)%3 列、第 floor((d-1)/3) 行。
const gridPosition = (/** @type {number} */ digit) => ({ x: 54 + Math.floor((digit - 1) / 3) * 108, y: 54 + ((digit - 1) % 3) * 108 });

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** @param {number} value */
const theme = (value) => numberNotes[value] ? `${value}：${numberNotes[value].title}` : String(value);

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  const today = new Date();
  /** @type {Level} */
  let level = 'core';
  let highlight = true;
  let year = today.getFullYear();
  let month = today.getMonth() + 1;
  /** @type {Selection} */
  let selected = null;
  /** @type {NumerologyBondResult | null} */
  let result = null;
  /** 計算路徑只在畫面上用，從生辰卡現算，不放進匯出資料。 @type {Record<Side, NumerologyResult | null>} */
  let paths = { a: null, b: null };
  let pairKey = '';
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;
  /** @type {SVGSVGElement | null} */
  let currentSvg = null;
  let narrow = false;
  /** 選到核心數字時逐步播放一次歸約。 */
  let playReduction = false;

  const selector = pairSelector({ store, bond, signal, compact: true });
  const levelSlot = el('div', { class: 'bdnm-levels' });
  const highlightBox = checkbox('標示相同數字', true, (value) => { highlight = value; render(false); });
  const dateSlot = el('div', { class: 'bdnm-dates' });
  const exportButton = button('匯出', 'outline', () => exportNumbers());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const toolbar = el('div', { class: 'zodiac-toolbar bdnm-toolbar' }, levelSlot, highlightBox, dateSlot,
    el('div', { class: 'zodiac-actions' }, motionSlot, exportButton));
  const notice = el('p', { class: 'bdnm-notice' }, icon('info'), noRulesNote);
  const stage = el('div', { class: 'bdnm-figure' });
  const headSlot = el('div', { class: 'bdnm-head' });
  const mergeSlot = el('div', { class: 'bdnm-merge-slot' });
  const panelHeading = el('h2', { id: idFor('numerology-bond') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  const root = el('div', { class: 'zodiac-app bdnm-app' }, selector.node, toolbar, notice, headSlot,
    el('div', { class: 'zodiac-stage paper bdnm-stage' }, stage, panel), mergeSlot, encyclopedia());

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
      const next = /** @type {NumerologyBondResult} */ (await runPair(numerologyPairEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: numerologyPairEngine.ruleset.id, referenceDate: `${year}-${String(month).padStart(2, '0')}-01`,
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      result = next;
      const pathOf = (/** @type {Profile} */ profile) => {
        try { return calculateNumerology(profile.birth.date, year, month); } catch { return null; }
      };
      paths = { a: pathOf(pair.a), b: pathOf(pair.b) };
      const changed = nextKey !== pairKey;
      if (changed) selected = null;
      pairKey = nextKey;
      render(replay || (changed && shouldPlay(`numerology:${pair.a.id}:${pair.b.id}`)));
    } catch {
      if (!controller.signal.aborted) {
        result = null;
        render(false);
      }
    }
  }

  /** @param {Selection} next */
  function select(next) {
    selected = next && selected && JSON.stringify(next) === JSON.stringify(selected) ? null : next;
    playReduction = selected?.type === 'number';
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
    renderControls();
    const data = result?.data;
    if (!pair || !data || data.natal.a.status !== 'ready' || data.natal.b.status !== 'ready' || !data.compare) {
      motionScope?.abort();
      motionSlot.replaceChildren();
      currentSvg = null;
      stage.replaceChildren(el('div', { class: 'bdnm-empty' }, icon('info'), !pair ? '選好人物 A 與 B，就能比較兩人的出生數字。'
        : data ? sides.map((side) => data.natal[side].status === 'unavailable' ? `${pair[side].nickname}：${data.natal[side].note}` : '').filter(Boolean).join(' ') : '計算中。'));
      panelHeading.textContent = '生命靈數關係';
      panelBody.replaceChildren(el('p', {}, '兩人都有有效的公曆生日後，這裡會列出數字的比較。'));
      headSlot.replaceChildren();
      mergeSlot.replaceChildren();
      return;
    }
    narrow = stage.clientWidth > 0 && stage.clientWidth < 620;
    const people = { a: /** @type {ReadyNumbers} */ (data.natal.a), b: /** @type {ReadyNumbers} */ (data.natal.b) };
    const drawn = level === 'core' ? drawCore(pair, people, data) : level === 'grid' ? drawGrid(pair, people, data) : drawCycle(pair, people, data);
    drawn.graph.classList.toggle('is-narrow', narrow);
    stage.replaceChildren(drawn.graph);
    currentSvg = drawn.graph;
    renderHead(pair, people, data);
    mergeSlot.replaceChildren(...(level === 'grid' ? [mergedGrid(pair, people, data)] : []));
    renderPanel(pair, people, data);
    restoreFocus();

    motionScope?.abort();
    motionScope = new AbortController();
    signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
    const motion = diagramMotion(drawn.sequence, motionScope.signal, { replay: '重播數字共鳴', skip: '跳過數字共鳴' }, drawn.animate);
    motionSlot.replaceChildren(motion.controls);
    if (animate) motion.start();
  }

  /** 人名與 A/B 記號（實心圓／虛線菱形）。 @param {{ a: Profile; b: Profile }} pair @param {Side} side @param {string} [extra] */
  function personTitle(pair, side, extra = '') {
    return svg('g', { class: `bdnm-person side-${side}` },
      side === 'a' ? svg('circle', { cx: 12, cy: 18, r: 10, class: 'bdnm-mark-a' })
        : svg('path', { d: 'M12 6 L24 18 L12 30 L0 18 Z', class: 'bdnm-mark-b' }),
      svg('text', { x: 34, y: 25, class: 'bdnm-name' }, `${pair[side].nickname}${extra}`));
  }

  /** 寬版左右並排；窄版 A 在上、B 在下。 @param {Side} side @param {number} across @param {number} down */
  const place = (side, across, down) => side === 'a' ? 'translate(0 0)' : narrow ? `translate(0 ${down})` : `translate(${across} 0)`;

  /** 核心數字：出生年月日 → 分項歸約 → 生命數，生日數另列；兩人之間標出相同、同根或不同。
   * @param {{ a: Profile; b: Profile }} pair @param {Record<Side, ReadyNumbers>} people @param {NumerologyPairData} data */
  function drawCore(pair, people, data) {
    const compare = /** @type {NonNullable<NumerologyPairData['compare']>} */ (data.compare);
    const across = width - column;
    const down = 480;
    const graph = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: narrow ? `0 0 ${column} 870` : `0 0 ${width} 400`, class: 'bdnm-graph', role: 'group',
      'aria-label': `${pair.a.nickname}與${pair.b.nickname}的出生數字：生命數 ${people.a.lifePath.value} 與 ${people.b.lifePath.value}，生日數 ${people.a.birthday.value} 與 ${people.b.birthday.value}。` }));
    /** @type {Element[]} */ const raws = [];
    /** @type {Element[]} */ const chips = [];
    /** @type {Element[]} */ const finals = [];
    /** @type {Element[]} */ const links = [];
    const all = (/** @type {Side} */ side) => [people[side].lifePath.value, people[side].birthday.value, ...people[side].components.map(({ value }) => value)];
    const echo = (/** @type {Side} */ side, /** @type {number} */ value) => highlight && all(side === 'a' ? 'b' : 'a').includes(value);
    const componentX = (/** @type {number} */ i) => 70 + i * 140;
    const cx = column / 2;
    for (const side of sides) {
      const path = paths[side];
      const block = svg('g', { transform: place(side, across, down), class: `bdnm-block side-${side}` }, personTitle(pair, side));
      people[side].components.forEach((item, i) => {
        const x = componentX(i);
        const key = /** @type {CoreKey} */ (`component-${componentKeys[i]}`);
        const raw = svg('g', { class: 'bdnm-raw-box' }, svg('rect', { x: x - 62, y: 44, width: 124, height: 58, rx: 3 }),
          svg('text', { x, y: 64, class: 'bdnm-caption', 'text-anchor': 'middle' }, componentLabels[i]),
          svg('text', { x, y: 93, class: 'bdnm-raw', 'text-anchor': 'middle' }, path ? String(path.components[i].initial) : '—'));
        raws.push(raw);
        const chip = svg('g', { class: `bdnm-chip${item.master ? ' is-master' : ''}${echo(side, item.value) ? ' is-echo' : ''}` },
          svg('rect', { x: x - 34, y: 128, width: 68, height: 46, rx: 3 }),
          svg('text', { x, y: 161, 'text-anchor': 'middle', class: 'bdnm-value' }, String(item.value)));
        makeInteractive(chip, `${pair[side].nickname}的${coreNames[key]} ${item.value}`, { type: 'number', key });
        chips.push(chip);
        block.append(svg('line', { x1: x, x2: x, y1: 102, y2: 128, class: 'bdnm-connector' }),
          svg('line', { x1: x, x2: cx, y1: 174, y2: 214, class: 'bdnm-connector' }), raw, chip);
      });
      const life = svg('g', { class: `bdnm-chip bdnm-life${people[side].lifePath.master ? ' is-master' : ''}${echo(side, people[side].lifePath.value) ? ' is-echo' : ''}` },
        svg('rect', { x: cx - 80, y: 214, width: 160, height: 62, rx: 3 }),
        svg('text', { x: cx, y: 236, 'text-anchor': 'middle', class: 'bdnm-caption' }, people[side].lifePath.master ? '生命數（主數）' : '生命數'),
        svg('text', { x: cx, y: 268, 'text-anchor': 'middle', class: 'bdnm-value' }, String(people[side].lifePath.value)));
      makeInteractive(life, `${pair[side].nickname}的生命數 ${people[side].lifePath.value}`, { type: 'number', key: 'life-path' });
      const day = svg('g', { class: `bdnm-chip bdnm-day${echo(side, people[side].birthday.value) ? ' is-echo' : ''}` },
        svg('rect', { x: cx - 80, y: 314, width: 160, height: 62, rx: 3 }),
        svg('text', { x: cx, y: 336, 'text-anchor': 'middle', class: 'bdnm-caption' }, `生日數（根數 ${people[side].birthday.root}）`),
        svg('text', { x: cx, y: 368, 'text-anchor': 'middle', class: 'bdnm-value' }, String(people[side].birthday.value)));
      makeInteractive(day, `${pair[side].nickname}的生日數 ${people[side].birthday.value}`, { type: 'number', key: 'birthday' });
      finals.push(life, day);
      block.append(life, day);
      graph.append(block);
    }
    // 關係標記：寬版放在兩人之間，窄版放在 A、B 之間的橫帶。
    const marks = /** @type {const} */ ([[compare.lifePath, 'life-path', 245], [compare.birthday, 'birthday', 345]]);
    marks.forEach(([relation, key, y], i) => {
      const [bx, by] = narrow ? [column / 4 + i * column / 2, 440] : [width / 2, y];
      const badge = svg('g', { class: `bdnm-badge relation-${relation}` },
        narrow ? svg('text', { x: bx, y: by - 30, 'text-anchor': 'middle', class: 'bdnm-caption' }, coreNames[key])
          : svg('line', { x1: cx + 80, x2: across + cx - 80, y1: by, y2: by, class: 'bdnm-bridge' }),
        svg('circle', { cx: bx, cy: by, r: 22 }), svg('text', { x: bx, y: by + 8, 'text-anchor': 'middle' }, relationMark[relation]));
      makeInteractive(badge, `${coreNames[key]}${relationLabels[relation]}`, { type: 'number', key });
      links.push(badge);
      graph.append(badge);
    });
    if (highlight && !narrow) compare.components.forEach((relation, i) => {
      if (relation === 'different') return;
      const [xa, xb] = [componentX(i), across + componentX(i)];
      const arc = svg('path', { d: `M${xa} 174 C ${xa} 200, ${xb} 200, ${xb} 174`, class: `bdnm-arc relation-${relation}` });
      links.push(arc);
      graph.insertBefore(arc, graph.firstChild);
    });
    const sequence = [...raws, ...chips, ...finals, ...links];
    // 「數字共鳴」：出生年月日浮現 → 各自歸約落下 → 匯成生命數與生日數 → 兩人之間的相同、同根標記亮起。
    /** @param {Element} node @param {number} index */
    const animate = (node, index) => {
      if (index < raws.length) return node.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }],
        { delay: index * 90, duration: 360, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
      let i = index - raws.length;
      if (i < chips.length) return node.animate([{ opacity: 0, transform: 'translateY(-26px)' }, { opacity: 1, transform: 'none' }],
        { delay: 700 + i * 110, duration: 420, fill: 'backwards', easing: 'cubic-bezier(.3, 1.4, .5, 1)' });
      i -= chips.length;
      if (i < finals.length) return node.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }],
        { delay: 1500 + i * 160, duration: 440, fill: 'backwards', easing: 'cubic-bezier(.3, 1.4, .5, 1)' });
      i -= finals.length;
      return node.animate([{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'none' }], { delay: 2300 + i * 160, duration: 420, fill: 'backwards', easing: 'ease-out' });
    };
    for (const node of [...chips, ...finals, ...links]) node.setAttribute('style', 'transform-box: fill-box; transform-origin: center');
    return { graph, sequence, animate };
  }

  /** 九宮格：兩人並列，共有的數字與一方補上另一方缺數的格子另外標示。
   * @param {{ a: Profile; b: Profile }} pair @param {Record<Side, ReadyNumbers>} people @param {NumerologyPairData} data */
  function drawGrid(pair, people, data) {
    const grid = /** @type {NonNullable<NumerologyPairData['compare']>} */ (data.compare).grid;
    const size = 380;
    const scale = size / 324;
    const down = 450;
    const graph = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: narrow ? `0 0 ${column} ${down * 2 - 10}` : `0 0 ${width} 440`, class: 'bdnm-graph', role: 'group',
      'aria-label': `兩人的生日九宮格。共有數字 ${grid.shared.join('、') || '無'}；兩人都缺 ${grid.bothMissing.join('、') || '無'}。` }));
    /** @type {Element[]} */ const sequence = [];
    for (const side of sides) {
      const own = people[side];
      const other = people[side === 'a' ? 'b' : 'a'];
      const fills = side === 'a' ? grid.bFillsA : grid.aFillsB;
      const board = svg('g', { transform: `translate(${(column - size) / 2} 44) scale(${scale})`, class: 'bdnm-board' },
        svg('rect', { x: .5, y: .5, width: 323, height: 323, class: 'bdnm-board-paper' }),
        svg('path', { d: 'M108 9v306M216 9v306M9 108h306M9 216h306', class: 'bdnm-board-rule' }));
      for (const line of own.grid.lines) {
        const [first, , last] = line.split('-').map(Number);
        const [p, q] = [gridPosition(first), gridPosition(last)];
        board.append(svg('line', { x1: p.x, y1: p.y, x2: q.x, y2: q.y, class: `bdnm-line${highlight && other.grid.lines.includes(line) ? ' is-shared' : ''}` }));
      }
      for (let digit = 1; digit <= 9; digit += 1) {
        const { x, y } = gridPosition(digit);
        const count = own.grid.counts[digit - 1];
        const shared = highlight && grid.shared.includes(digit);
        const filled = highlight && fills.includes(digit);
        const cell = svg('g', { class: `bdnm-cell${count ? '' : ' is-missing'}${shared ? ' is-echo' : ''}${filled ? ' is-filled' : ''}` },
          svg('rect', { x: x - 52, y: y - 52, width: 104, height: 104, class: 'bdnm-cell-hit' }),
          ...Array.from({ length: count }, (_, i) => svg('circle', { cx: x, cy: y, r: 22 + i * 6, class: 'bdnm-ring' })),
          svg('text', { x, y: y + 9, 'text-anchor': 'middle', class: 'bdnm-digit' }, String(digit)),
          filled ? svg('text', { x, y: y + 45, 'text-anchor': 'middle', class: 'bdnm-cell-note' }, `${pair[side === 'a' ? 'b' : 'a'].nickname}有`) : '');
        makeInteractive(cell, `${pair[side].nickname}的數字 ${digit}：${count ? `出現 ${count} 次` : '缺數'}`, { type: 'digit', digit });
        board.append(cell);
        sequence.push(cell);
      }
      graph.append(svg('g', { transform: place(side, width - column, down), class: `bdnm-block side-${side}` },
        personTitle(pair, side, `　缺 ${own.grid.missing.join('、') || '無'}`), board));
    }
    if (!narrow) graph.append(svg('text', { x: width / 2, y: 238, 'text-anchor': 'middle', class: 'bdnm-mid-note' }, `共有 ${grid.shared.length}`));
    /** @param {Element} node @param {number} index */
    const animate = (node, index) => node.animate([{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'none' }],
      { delay: (index % 9) * 70 + Math.floor(index / 9) * 400, duration: 320, fill: 'backwards', easing: 'ease-out' });
    for (const node of sequence) node.setAttribute('style', 'transform-box: fill-box; transform-origin: center');
    return { graph, sequence, animate };
  }

  /** 時間週期：九年一輪的個人年，以及所選年份的十二個個人月。窄版的月份分兩排。
   * @param {{ a: Profile; b: Profile }} pair @param {Record<Side, ReadyNumbers>} people @param {NumerologyPairData} data */
  function drawCycle(pair, people, data) {
    const compare = /** @type {NonNullable<NumerologyPairData['compare']>} */ (data.compare);
    const total = narrow ? column : width;
    const left = narrow ? 64 : 110;
    const months = people.a.months.map((item, i) => ({ at: item.month, label: `${item.month} 月`, a: item.value, b: people.b.months[i].value, current: item.month === month }));
    const bands = [
      { kind: /** @type {const} */ ('year'), heading: `個人年（相差 ${compare.yearOffset} 步，每年固定）`,
        items: people.a.years.map((item, i) => ({ at: item.year, label: String(item.year), a: item.value, b: people.b.years[i].value, current: item.year === year })) },
      ...(narrow ? [months.slice(0, 6), months.slice(6)] : [months]).map((items, i) => ({ kind: /** @type {const} */ ('month'), heading: i ? '' : `${year} 年個人月（相差 ${compare.monthOffset} 步）`, items })),
    ];
    const graph = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: `0 0 ${total} ${bands.length * 190 + 10}`, class: 'bdnm-graph', role: 'group',
      'aria-label': `兩人的個人年與個人月。個人年相差 ${compare.yearOffset} 步，個人月相差 ${compare.monthOffset} 步，每年固定。` }));
    /** @type {Element[]} */ const sequence = [];
    const radius = narrow ? 15 : 17;
    bands.forEach(({ kind, heading, items }, row) => {
      const top = 34 + row * 190;
      const step = (total - left) / items.length;
      if (heading) graph.append(svg('text', { x: 0, y: top - 14, class: 'bdnm-band-title' }, heading));
      for (const side of sides) graph.append(svg('text', { x: 0, y: top + (side === 'a' ? 32 : 85), class: `bdnm-band-name side-${side}` }, pair[side].nickname));
      items.forEach((item, i) => {
        const x = left + step * i + step / 2;
        const same = item.a === item.b;
        const group = svg('g', { class: `bdnm-cycle${item.current ? ' is-current' : ''}${highlight && same ? ' is-echo' : ''}` },
          svg('rect', { x: x - step / 2 + 2, y: top, width: step - 4, height: 112, class: 'bdnm-cycle-col' }),
          highlight && same ? svg('line', { x1: x, x2: x, y1: top + 26 + radius, y2: top + 79 - radius, class: 'bdnm-bridge' }) : '',
          svg('circle', { cx: x, cy: top + 26, r: radius, class: 'bdnm-cycle-a' }),
          svg('text', { x, y: top + 32, 'text-anchor': 'middle', class: 'bdnm-cycle-value' }, String(item.a)),
          svg('path', { d: `M${x} ${top + 79 - radius - 2} L${x + radius + 2} ${top + 79} L${x} ${top + 81 + radius} L${x - radius - 2} ${top + 79} Z`, class: 'bdnm-cycle-b' }),
          svg('text', { x, y: top + 85, 'text-anchor': 'middle', class: 'bdnm-cycle-value' }, String(item.b)),
          svg('text', { x, y: top + 136, 'text-anchor': 'middle', class: 'bdnm-cycle-label' }, narrow && kind === 'year' ? `’${String(item.at).slice(2)}` : item.label));
        makeInteractive(group, `${kind === 'year' ? `${item.label} 年` : `${year} 年 ${item.label}`}：${pair.a.nickname} ${item.a}、${pair.b.nickname} ${item.b}`, { type: 'cycle', kind, at: item.at });
        graph.append(group);
        sequence.push(group);
      });
    });
    /** @param {Element} node @param {number} index */
    const animate = (node, index) => node.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { delay: index * 60, duration: 300, fill: 'backwards', easing: 'ease-out' });
    return { graph, sequence, animate };
  }

  /** 一句話抬頭與亮點條。 @param {{ a: Profile; b: Profile }} pair @param {Record<Side, ReadyNumbers>} people @param {NumerologyPairData} data */
  function renderHead(pair, people, data) {
    const compare = /** @type {NonNullable<NumerologyPairData['compare']>} */ (data.compare);
    const goto = (/** @type {Level} */ next, /** @type {Selection} */ target) => () => {
      level = next;
      selected = target;
      playReduction = target?.type === 'number';
      render(false);
    };
    headSlot.replaceChildren(
      pairHeadline({
        lead: headlineText(people.a, people.b, compare.lifePath, compare.yearOffset),
        facts: [
          { label: '生命數', value: `${people.a.lifePath.value} 與 ${people.b.lifePath.value}・${relationLabels[compare.lifePath]}`, basis: 'tradition', primary: true,
            action: goto('core', { type: 'number', key: 'life-path' }) },
          { label: '生日數', value: `${people.a.birthday.value} 與 ${people.b.birthday.value}・${relationLabels[compare.birthday]}`, basis: 'tradition',
            action: goto('core', { type: 'number', key: 'birthday' }) },
          { label: '九宮格共有', value: `${compare.grid.shared.length} 個數字`, note: compare.grid.bothMissing.length ? `兩人都缺 ${compare.grid.bothMissing.join('、')}` : '沒有兩人都缺的數字',
            basis: 'count', action: goto('grid', null) },
          { label: '個人年', value: compare.yearOffset ? `相差 ${compare.yearOffset} 步` : '同步', note: '個人年是出生月＋日＋年的數根，兩人每年同加一，差不會變。',
            basis: 'calc', action: goto('cycle', null) },
        ],
      }),
      pairHighlightStrip({ systemId: 'numerology', result, isDefault: true, onShow: (signalId) => {
        if (signalId === 'numerology:life-path') goto('core', { type: 'number', key: 'life-path' })();
        else if (signalId === 'numerology:birthday') goto('core', { type: 'number', key: 'birthday' })();
        else goto('grid', compare.grid.shared.length ? { type: 'digit', digit: compare.grid.shared[0] } : null)();
        stage.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      } }));
  }

  /** 合併九宮格：同一格並列兩人出現的次數；兩人都缺的數字以斜線網底標示（不只靠顏色）。
   * @param {{ a: Profile; b: Profile }} pair @param {Record<Side, ReadyNumbers>} people @param {NumerologyPairData} data */
  function mergedGrid(pair, people, data) {
    const grid = /** @type {NonNullable<NumerologyPairData['compare']>} */ (data.compare).grid;
    const heading = el('h2', { id: idFor('numerology-merge') }, '合併九宮格');
    const marks = (/** @type {Side} */ side, /** @type {number} */ count) => {
      const holder = svg('svg', { viewBox: `0 0 ${Math.max(1, count) * 14} 14`, width: Math.max(1, count) * 14, height: 14, 'aria-hidden': 'true', class: `bdnm-merge-marks side-${side}` });
      for (let i = 0; i < count; i += 1) {
        holder.append(side === 'a' ? svg('circle', { cx: i * 14 + 7, cy: 7, r: 5, class: 'bdnm-mark-a' })
          : svg('path', { d: `M${i * 14 + 7} 1 L${i * 14 + 13} 7 L${i * 14 + 7} 13 L${i * 14 + 1} 7 Z`, class: 'bdnm-mark-b' }));
      }
      return holder;
    };
    const cells = Array.from({ length: 9 }, (_, i) => {
      const digit = i + 1;
      const [ca, cb] = [people.a.grid.counts[i], people.b.grid.counts[i]];
      const both = grid.bothMissing.includes(digit);
      const target = /** @type {Selection} */ ({ type: 'digit', digit });
      const cell = el('button', { type: 'button', class: `bdnm-merge-cell${both ? ' is-both-missing' : ''}${ca && cb ? ' is-shared' : ''}`,
        style: `grid-row: ${((digit - 1) % 3) + 1}; grid-column: ${Math.floor((digit - 1) / 3) + 1}`,
        'aria-pressed': String(selected?.type === 'digit' && selected.digit === digit),
        'aria-label': `數字 ${digit}：${pair.a.nickname} ${ca ? `${ca} 次` : '缺'}、${pair.b.nickname} ${cb ? `${cb} 次` : '缺'}${both ? '，兩人都缺' : ''}` },
      el('strong', {}, String(digit)),
      el('span', { class: 'bdnm-merge-row' }, ca ? marks('a', ca) : el('small', {}, '—')),
      el('span', { class: 'bdnm-merge-row' }, cb ? marks('b', cb) : el('small', {}, '—')),
      both ? el('small', { class: 'bdnm-merge-note' }, '兩人都缺') : '');
      cell.addEventListener('click', () => select(target));
      return cell;
    });
    return el('section', { class: 'paper bdnm-merge', 'aria-labelledby': heading.id }, heading,
      el('div', { class: 'bdnm-merge-grid', role: 'group', 'aria-label': '合併九宮格，由上到下 1、4、7／2、5、8／3、6、9' }, ...cells),
      el('p', { class: 'bdnm-merge-legend' }, el('span', {}, marks('a', 1), pair.a.nickname), el('span', {}, marks('b', 1), pair.b.nickname),
        el('span', {}, el('i', { class: 'bdnm-merge-swatch', 'aria-hidden': 'true' }), '斜線：兩人都缺')),
      el('p', { class: 'zodiac-symmetric' }, `共有 ${grid.shared.length} 個數字，兩人都缺 ${grid.bothMissing.length} 個。只是生日數字的計數，不代表合不合。`));
  }

  function renderControls() {
    levelSlot.replaceChildren(segments('數字層級', [{ value: 'core', label: '核心數字' }, { value: 'grid', label: '九宮格' }, { value: 'cycle', label: '時間週期' }], level, (value) => {
      level = value === 'grid' || value === 'cycle' ? value : 'core';
      selected = null;
      render(true);
    }));
    const years = Array.from({ length: 21 }, (_, i) => today.getFullYear() - 10 + i);
    dateSlot.replaceChildren(
      picker('參考年份', years.map((value) => ({ value: String(value), label: `${value} 年` })), String(year), (value) => { year = Number(value); void compute(); }, signal).node,
      picker('參考月份', Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: `${i + 1} 月` })), String(month), (value) => { month = Number(value); void compute(); }, signal).node);
  }

  /** @param {{ a: Profile; b: Profile }} pair @param {Record<Side, ReadyNumbers>} people @param {NumerologyPairData} data */
  function renderPanel(pair, people, data) {
    const compare = /** @type {NonNullable<NumerologyPairData['compare']>} */ (data.compare);
    const back = button('回到總覽', 'outline', () => select(null));
    const sourceList = (/** @type {number[]} */ indexes) => el('ul', { class: 'zodiac-sources' }, ...indexes.map((i) =>
      el('li', {}, el('a', { href: references[i].url, target: '_blank', rel: 'noopener noreferrer' }, references[i].name))));

    if (selected?.type === 'number') {
      const key = selected.key;
      const index = componentKeys.findIndex((item) => key === `component-${item}`);
      const valueOf = (/** @type {Side} */ side) => key === 'life-path' ? people[side].lifePath.value : key === 'birthday' ? people[side].birthday.value : people[side].components[index].value;
      const pathOf = (/** @type {Side} */ side) => {
        const path = paths[side];
        if (!path) return '—';
        if (key === 'life-path') return `${path.components.map(({ value }) => value).join(' + ')} = ${describeReduction(path.lifePath)}`;
        if (key === 'birthday') return `日數 ${path.birthday.value}，根數 ${describeReduction(path.birthday.root)}`;
        return describeReduction(path.components[index]);
      };
      // 逐步歸約：每一步一列，可重播；減少動態時直接全部顯示。
      /** @type {HTMLElement[]} */
      const stepNodes = [];
      const stepList = (/** @type {Side} */ side) => {
        const path = paths[side];
        if (!path) return '—';
        const steps = key === 'life-path' ? reductionSteps(path.lifePath, path.components.map(({ value }) => value).join(' + '))
          : key === 'birthday' ? [`日數 ${path.birthday.value}`, ...reductionSteps(path.birthday.root).slice(1)]
            : reductionSteps(path.components[index]);
        const items = steps.map((text, i) => el('li', { class: i === steps.length - 1 ? 'is-final' : '' }, text));
        stepNodes.push(...items);
        return el('ol', { class: 'bdnm-steps', 'aria-label': pathOf(side) }, ...items);
      };
      const replay = () => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        stepNodes.forEach((node, i) => node.animate([{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }],
          { delay: i * 260, duration: 320, fill: 'backwards', easing: 'ease-out' }));
      };
      const replayButton = button('重播歸約', 'outline', replay);
      replayButton.prepend(icon('play'));
      const relation = key === 'life-path' ? compare.lifePath : key === 'birthday' ? compare.birthday : compare.components[index];
      panelHeading.textContent = coreNames[key];
      panelBody.replaceChildren(
        el('p', { class: `bdnm-relation relation-${relation}` }, `${relationMark[relation]} ${relationLabels[relation]}`),
        el('dl', { class: 'zodiac-facts' },
          ...sides.flatMap((side) => [el('dt', {}, `${pair[side].nickname} 的計算路徑`), el('dd', { class: 'bdnm-path' }, stepList(side))]),
          el('dt', {}, '規則'), el('dd', {}, key === 'birthday' ? natalRuleset.birthday : natalRuleset.lifePath),
          el('dt', {}, '同根數'), el('dd', {}, '數字不同、但歸約成單位數後相同，例如 11 與 2、22 與 4、29 與 11 與 2。'),
          ...sides.flatMap((side) => {
            const value = valueOf(side);
            const note = numberNotes[value] ?? numberNotes[rootOf(value)];
            return [el('dt', {}, `${value} 的主題`), el('dd', {}, note ? `${note.title}。${note.text}` : '')];
          })),
        el('p', { class: 'zodiac-symmetric' }, '數字主題是本站依數字編寫的入門解說，不是兩人合不合的判斷。'),
        el('div', { class: 'bdnm-panel-actions' }, replayButton, back),
        sourceList(key === 'birthday' ? [1, 4] : [0, 4]));
      if (playReduction) replay();
      playReduction = false;
      return;
    }

    if (selected?.type === 'digit') {
      const digit = selected.digit;
      const lines = Object.keys(lineThemes).filter((line) => line.split('-').map(Number).includes(digit));
      panelHeading.textContent = `九宮格數字 ${digit}`;
      panelBody.replaceChildren(
        el('dl', { class: 'zodiac-facts' },
          ...sides.flatMap((side) => {
            const count = people[side].grid.counts[digit - 1];
            return [el('dt', {}, pair[side].nickname), el('dd', {}, count ? `出現 ${count} 次` : '缺數')];
          }),
          el('dt', {}, '經過的連線'), el('dd', {}, lines.map((line) => `${line} ${lineThemes[line].title}（${sides.filter((side) => people[side].grid.lines.includes(line)).map((side) => pair[side].nickname).join('、') || '兩人都沒有'}）`).join('；')),
          el('dt', {}, '主題'), el('dd', {}, `${numberNotes[digit].title}。${numberNotes[digit].text}`),
          el('dt', {}, '規則'), el('dd', {}, natalRuleset.grid)),
        el('p', { class: 'zodiac-symmetric' }, '一方有、另一方缺的數字只是生日數字的差異，不代表誰能補足誰。'),
        sourceList([3, 5]), back);
      return;
    }

    if (selected?.type === 'cycle') {
      const { kind, at } = selected;
      const value = (/** @type {Side} */ side) => kind === 'year' ? people[side].years.find((item) => item.year === at)?.value ?? 0 : people[side].months[at - 1].value;
      panelHeading.textContent = kind === 'year' ? `${at} 年個人年` : `${year} 年 ${at} 月個人月`;
      panelBody.replaceChildren(
        el('dl', { class: 'zodiac-facts' },
          ...sides.flatMap((side) => [el('dt', {}, `${pair[side].nickname}：${value(side)}`), el('dd', {}, cycleNotes[value(side)])]),
          el('dt', {}, '規則'), el('dd', {}, kind === 'year' ? natalRuleset.personalYear : natalRuleset.personalMonth),
          el('dt', {}, '兩人的差'), el('dd', {}, cycleNote)),
        sourceList([2, 6]), back);
      return;
    }

    panelHeading.textContent = '數字對照';
    const relationRow = (/** @type {string} */ label, /** @type {Relation} */ relation, /** @type {number} */ x, /** @type {number} */ y, /** @type {Selection} */ target) => {
      const node = el('button', { type: 'button', class: `zodiac-explore bdnm-row relation-${relation}`, 'data-key': JSON.stringify(target) },
        el('strong', {}, `${relationMark[relation]} ${label}`), el('span', {}, `${pair.a.nickname} ${x}・${pair.b.nickname} ${y}・${relationLabels[relation]}`));
      node.addEventListener('click', () => select(target));
      return node;
    };
    const relationType = bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation;
    panelBody.replaceChildren(
      el('div', { class: 'zodiac-explore-list' },
        relationRow('生命數', compare.lifePath, people.a.lifePath.value, people.b.lifePath.value, { type: 'number', key: 'life-path' }),
        ...componentKeys.map((key, i) => relationRow(`${componentLabels[i]}歸約`, compare.components[i], people.a.components[i].value, people.b.components[i].value, { type: 'number', key: /** @type {CoreKey} */ (`component-${key}`) })),
        relationRow('生日數', compare.birthday, people.a.birthday.value, people.b.birthday.value, { type: 'number', key: 'birthday' })),
      el('dl', { class: 'zodiac-facts' },
        el('dt', {}, '九宮格共有'), el('dd', {}, compare.grid.shared.join('、') || '無'),
        el('dt', {}, '兩人都缺'), el('dd', {}, compare.grid.bothMissing.join('、') || '無'),
        el('dt', {}, `${pair.a.nickname}缺、${pair.b.nickname}有`), el('dd', {}, compare.grid.bFillsA.join('、') || '無'),
        el('dt', {}, `${pair.b.nickname}缺、${pair.a.nickname}有`), el('dd', {}, compare.grid.aFillsB.join('、') || '無'),
        el('dt', {}, '共同連線'), el('dd', {}, compare.grid.sharedLines.map((line) => `${line} ${lineThemes[line].title}`).join('、') || '無'),
        el('dt', {}, `${year} 年個人年`), el('dd', {}, `${people.a.personalYear} 與 ${people.b.personalYear}，${compare.yearOffset ? `相差 ${compare.yearOffset} 步` : '同步'}`),
        el('dt', {}, `${month} 月個人月`), el('dd', {}, `${people.a.personalMonth} 與 ${people.b.personalMonth}，${compare.monthOffset ? `相差 ${compare.monthOffset} 步` : '同步'}`)),
      ...sides.map((side) => data.natal[side].status === 'ready' && /** @type {ReadyNumbers} */ (data.natal[side]).note
        ? el('p', { class: 'zodiac-partial' }, icon('info'), `${pair[side].nickname}：${/** @type {ReadyNumbers} */ (data.natal[side]).note}`) : ''),
      el('p', { class: 'zodiac-symmetric' }, '點任何數字、格子或週期，可以看計算路徑、規則與來源。'),
      relationType ? el('p', { class: 'zodiac-symmetric' }, `已儲存的關係類型：${relationKinds.find(({ value }) => value === relationType)?.label ?? ''}。關係類型不影響計算。`) : '');
  }

  /** 匯出用的圖：遮住出生年月日原數，只留歸約後的數字。 */
  function exportDiagram() {
    if (!currentSvg) return null;
    const clone = standaloneSvg(currentSvg);
    for (const node of clone.querySelectorAll('.bdnm-raw')) node.textContent = '••';
    return clone;
  }

  function exportNumbers() {
    const pair = bond.pairProfiles;
    if (!pair || !result) return;
    const current = result;
    const summary = (/** @type {Side} */ side) => {
      const item = current.data.natal[side];
      return item.status === 'ready' ? `生命數 ${item.lifePath.value}・生日數 ${item.birthday.value}` : '生命靈數無法計算';
    };
    openBondExport({
      title: '匯出生命靈數關係', filename: 'oracle-lab-numerology-relationship', signal, returnFocus: exportButton,
      diagram: exportDiagram,
      snapshot: () => ({
        system: '生命靈數關係', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current, summaries: { a: summary('a'), b: summary('b') },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: [noRulesNote, cycleNote, '匯出資料只含歸約後的數字；分享圖中的出生年月日原數已遮住。'],
      }),
    });
  }

  bond.addEventListener('change', () => { void compute(); }, { signal });
  store.addEventListener('change', () => { void compute(); }, { signal });
  // 寬窄版跨過門檻時才重畫。
  const resize = new ResizeObserver(() => {
    if (result && stage.clientWidth > 0 && (stage.clientWidth < 620) !== narrow) render(false);
  });
  resize.observe(stage);
  signal.addEventListener('abort', () => resize.disconnect(), { once: true });
  render(false);
  void compute();
  return root;
}

/** 數字比較百科。 */
function encyclopedia() {
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '生命靈數比較百科', icon('chevron')),
      el('p', { class: 'zodiac-partial' }, icon('info'), noRulesNote),
      el('dl', { class: 'zodiac-summary' },
        el('dt', {}, '生命數'), el('dd', {}, natalRuleset.lifePath),
        el('dt', {}, '生日數'), el('dd', {}, natalRuleset.birthday),
        el('dt', {}, '九宮格'), el('dd', {}, natalRuleset.grid),
        el('dt', {}, '個人年與個人月'), el('dd', {}, `${natalRuleset.personalYear}${natalRuleset.personalMonth}${cycleNote}`),
        el('dt', {}, '比較方式'), el('dd', {}, '相同：數字完全相同。同根數：數字不同，但歸約成 1–9 後相同（主數 11、22、33 分別歸到 2、4、6）。不同：其餘情況，只列出兩個數字，不分好壞。'),
        el('dt', {}, '曆法'), el('dd', {}, natalRuleset.calendar),
        ...methodDifferences.flatMap(({ title, text }) => [el('dt', {}, title), el('dd', {}, text)])),
      el('ul', { class: 'zodiac-sources' }, ...references.map(({ name, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))))));
}
