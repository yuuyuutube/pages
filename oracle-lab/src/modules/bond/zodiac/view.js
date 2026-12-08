import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { relationKinds } from '../../../core/bond-model.js';
import { personGlyph, personMark, relationLine, standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor } from '../../../ui/dom.js';
import { checkbox, segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { openBondExport } from '../export.js';
import { pairSelector } from '../pair-selector.js';
import { pairHeadline } from '../pair-headline.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import { basisContrast, completers, headlineText, yearBases, yearBranch, yearLabel, zodiacEngine } from './engine.js';
import {
  animals, branchInfo, branchRelations, branches, breaks, clashes, groupsOfBranch, harms, kindLines, kindNames,
  punishments, relationsOfBranch, seasons, selfPunishing, sixHarmonies, sources, triads,
} from './knowledge.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<import('./engine.js').ZodiacData>} ZodiacResult */
/** @typedef {import('./knowledge.js').BranchRelation} BranchRelation */

const ns = 'http://www.w3.org/2000/svg';
const size = 560;
const center = size / 2;
const ringRadius = 180;
const nodeRadius = 31;

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** 子在正上方，順時針排列。 @param {number} index @param {number} radius @param {number} [nudge] @returns {[number, number]} */
function point(index, radius, nudge = 0) {
  const angle = (index * 30 - 90 + nudge) * Math.PI / 180;
  return [center + radius * Math.cos(angle), center + radius * Math.sin(angle)];
}

/** @param {string} branch */
const label = (branch) => `${branch}${animals[branches.indexOf(branch)]}`;

/** 一條地支之間的關係弦，端點退到節點邊緣，多條關係平行錯開。
 * @param {BranchRelation} relation @param {string} x @param {string} y @param {number} offset */
function chord(relation, x, y, offset) {
  const [x1, y1] = point(branches.indexOf(x), ringRadius);
  const [x2, y2] = point(branches.indexOf(y), ringRadius);
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const [nx, ny] = [-uy * offset, ux * offset];
  const inset = nodeRadius + 3;
  const line = relationLine(kindLines[relation.kind], [x1 + ux * inset + nx, y1 + uy * inset + ny], [x2 - ux * inset + nx, y2 - uy * inset + ny],
    { title: relation.name });
  line.classList.add('zodiac-chord', `zodiac-kind-${relation.kind}`);
  return line;
}

/** 同支：以環繞節點的圓圈表示；自刑再加一圈虛線。 @param {BranchRelation} relation @param {string} branch @param {number} order */
function halo(relation, branch, order) {
  const [cx, cy] = point(branches.indexOf(branch), ringRadius);
  const group = svg('g', { class: `relation zodiac-chord zodiac-kind-${relation.kind}`, 'data-relation': kindLines[relation.kind] },
    svg('title', {}, relation.name), svg('circle', { cx, cy, r: nodeRadius + 7 + order * 6, class: 'zodiac-halo' }));
  return group;
}

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  const settings = { basis: /** @type {import('./engine.js').YearBasis} */ ('lichun'), selfPunishment: true, everyone: true };
  /** @type {string | null} */
  let focus = null;
  /** @type {[string, string] | null} */
  let explore = null;
  /** @type {number | null} */
  let selected = null;
  let comboIndex = 0;
  /** @type {ZodiacResult | null} */
  let result = null;
  let pairKey = '';
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;
  /** @type {SVGSVGElement | null} */
  let currentSvg = null;
  /** @type {Map<string, { version: string; year: import('./engine.js').YearBranch }>} */
  const everyoneCache = new Map();

  const selector = pairSelector({ store, bond, signal, compact: true });
  const basisNote = el('p', { class: 'zodiac-basis-note' });
  const basis = segments('年界口徑', yearBases.map(({ value, label: text }) => ({ value, label: text })), settings.basis, (value) => {
    settings.basis = /** @type {import('./engine.js').YearBasis} */ (value);
    void compute();
  });
  const selfPunishment = checkbox('取辰午酉亥自刑', true, (value) => { settings.selfPunishment = value; void compute(); });
  const everyone = checkbox('標出所有人物的生肖', true, (value) => { settings.everyone = value; render(false); });
  const exportButton = button('匯出', 'outline', () => exportZodiac());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const toolbar = el('div', { class: 'zodiac-toolbar' }, basis, el('div', { class: 'zodiac-toggles' }, selfPunishment, everyone),
    el('div', { class: 'zodiac-actions' }, motionSlot, exportButton));
  const stage = el('div', { class: 'zodiac-ring-wrap' });
  // 抬頭與亮點條放在結果最上方，隨結果重畫。
  const summarySlot = el('div', { class: 'zodiac-summary-slot' });
  const crowdList = el('div', { class: 'zodiac-crowd-names' });
  const panelHeading = el('h2', { id: idFor('zodiac-panel') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  const root = el('div', { class: 'zodiac-app' }, selector.node, toolbar, basisNote, summarySlot,
    el('div', { class: 'zodiac-stage paper' }, el('div', { class: 'zodiac-ring-column' }, stage, crowdList), panel), encyclopedia());

  /** @param {Profile} profile */
  function yearOf(profile) {
    const key = `${profile.id}:${settings.basis}`;
    const cached = everyoneCache.get(key);
    if (cached?.version === profile.updatedAt) return cached.year;
    const year = yearBranch(profile, settings.basis);
    everyoneCache.set(key, { version: profile.updatedAt, year });
    return year;
  }

  async function compute() {
    running?.abort();
    const controller = new AbortController();
    running = controller;
    signal.addEventListener('abort', () => controller.abort(), { once: true });
    const pair = bond.pairProfiles;
    const nextKey = pair ? `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}:${settings.basis}:${settings.selfPunishment}` : '';
    const changed = nextKey !== pairKey;
    if (!pair) {
      result = null;
      pairKey = '';
      render(false);
      return;
    }
    try {
      const next = /** @type {ZodiacResult} */ (await runPair(zodiacEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: zodiacEngine.ruleset.id,
        settings: { basis: settings.basis, selfPunishment: settings.selfPunishment },
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      result = next;
      if (changed) {
        pairKey = nextKey;
        comboIndex = 0;
        selected = null;
        focus = null;
        explore = null;
      }
      render(changed && shouldPlay(`zodiac:${pair.a.id}:${pair.b.id}`));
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

  /** 目前要畫的關係：探索兩支、聚焦一支或兩人組合。 */
  function visibleRelations() {
    const options = { selfPunishment: settings.selfPunishment };
    if (explore) return [{ x: explore[0], y: explore[1], relations: branchRelations(explore[0], explore[1], options) }];
    if (focus) return relationsOfBranch(focus, options).map(({ other, relations }) => ({ x: focus ?? '', y: other, relations }));
    const combo = currentCombo();
    return combo ? [{ x: combo.a, y: combo.b, relations: combo.relations }] : [];
  }

  /** @param {boolean} animate */
  function render(animate) {
    const active = document.activeElement;
    const focusedKey = active instanceof Element && root.contains(active) ? active.getAttribute('data-key') : null;
    const pair = bond.pairProfiles;
    const combo = currentCombo();
    basisNote.textContent = yearBases.find(({ value }) => value === settings.basis)?.note ?? '';
    exportButton.disabled = !result;

    const ring = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: `0 0 ${size} ${size}`, class: 'zodiac-ring', role: 'group',
      'aria-label': '十二地支環，子在上方順時針排列' }));
    ring.append(svg('circle', { cx: center, cy: center, r: ringRadius, class: 'zodiac-orbit' }));
    const chords = svg('g', { class: 'zodiac-chords' });
    ring.append(chords);
    /** @type {Element[]} */
    const chordLayers = [];
    const groups = visibleRelations();
    const missing = new Set();
    for (const { x, y, relations } of groups) {
      const lines = relations.filter(({ kind }) => kind !== 'same' && kind !== 'self-punishment');
      lines.forEach((relation, index) => {
        const isPair = !explore && !focus;
        const line = chord(relation, x, y, (index - (lines.length - 1) / 2) * 8);
        decorate(line, relation, isPair ? (combo?.relations.indexOf(relation) ?? -1) : -1, x, y);
        chords.append(line);
        chordLayers.push(line);
        const pairIndex = isPair ? (combo?.relations.indexOf(relation) ?? -1) : -1;
        if (relation.missing && (explore || (isPair && pairIndex === selected))) missing.add(relation.missing);
      });
      relations.filter(({ kind }) => kind === 'same' || kind === 'self-punishment').forEach((relation, order) => {
        const ring = halo(relation, x, order);
        decorate(ring, relation, !explore && !focus ? (combo?.relations.indexOf(relation) ?? -1) : -1, x, y);
        chords.append(ring);
        chordLayers.push(ring);
      });
    }
    if (selected !== null && combo && !explore && !focus) {
      const relation = combo.relations[selected];
      if (relation?.missing) {
        for (const from of [combo.a, combo.b]) {
          const [x1, y1] = point(branches.indexOf(from), ringRadius);
          const [x2, y2] = point(branches.indexOf(relation.missing), ringRadius);
          chords.append(svg('line', { x1, y1, x2, y2, class: 'zodiac-gap' }));
        }
      }
    }

    // 所有已儲存人物的位置（不含目前 A/B），候選以虛線外框標示。
    /** @type {Map<string, { names: string[]; candidates: number }>} */
    const crowd = new Map();
    if (settings.everyone) {
      for (const profile of store.current.profiles) {
        if (pair && (profile.id === pair.a.id || profile.id === pair.b.id)) continue;
        const year = yearOf(profile);
        for (const branch of year.branches) {
          const entry = crowd.get(branch) ?? { names: [], candidates: 0 };
          entry.names.push(profile.nickname + (year.status === 'candidates' ? '（候選）' : ''));
          if (year.status === 'candidates') entry.candidates += 1;
          crowd.set(branch, entry);
        }
      }
    }

    const nodeLayers = [...branches].map((branch, index) => {
      const info = branchInfo(branch);
      const [cx, cy] = point(index, ringRadius);
      const people = crowd.get(branch);
      const isA = Boolean(combo && combo.a === branch);
      const isB = Boolean(combo && combo.b === branch);
      const node = svg('g', {
        class: ['zodiac-node', `element-${info.element}`, isA && 'is-a', isB && 'is-b', focus === branch && 'is-focus',
          explore?.includes(branch) && 'is-explore', missing.has(branch) && 'is-missing'].filter(Boolean).join(' '),
        tabindex: 0, role: 'button', 'data-key': `node:${branch}`, 'data-branch': branch,
        'aria-pressed': String(focus === branch),
        'aria-label': `${branch}・${info.animal}，${info.polarity}${info.element}${people ? `，${people.names.length} 位人物` : ''}${missing.has(branch) ? '，組合所缺的地支' : ''}`,
      },
      svg('circle', { cx, cy, r: nodeRadius, class: 'zodiac-node-disc' }),
      svg('text', { x: cx, y: cy - 4, class: 'zodiac-node-branch', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, branch),
      svg('text', { x: cx, y: cy + 15, class: 'zodiac-node-animal', 'text-anchor': 'middle', 'dominant-baseline': 'central' }, info.animal));
      if (missing.has(branch)) {
        node.append(svg('text', { x: cx, y: cy - nodeRadius - 8, class: 'zodiac-missing-label', 'text-anchor': 'middle' }, '缺'));
      }
      if (people) {
        const [px, py] = point(index, ringRadius - 58);
        node.append(svg('g', { class: `zodiac-crowd${people.candidates === people.names.length ? ' is-candidate' : ''}` },
          svg('title', {}, people.names.join('、')),
          svg('circle', { cx: px, cy: py, r: 11 }),
          svg('text', { x: px, y: py + 0.5, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, String(people.names.length))));
      }
      node.addEventListener('click', () => toggleFocus(branch));
      node.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleFocus(branch);
        } else if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
          event.preventDefault();
          const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : 11;
          /** @type {SVGGElement | null} */ (ring.querySelector(`[data-branch="${branches[(index + step) % 12]}"]`))?.focus();
        }
      });
      return node;
    });
    ring.append(...nodeLayers);

    /** @type {Element[]} */
    const markers = [];
    if (pair && result) {
      for (const side of /** @type {const} */ (['a', 'b'])) {
        const year = result.data.years[side];
        year.branches.forEach((branch) => {
          const index = branches.indexOf(branch);
          const shared = result?.data.years.a.branches.includes(branch) && result.data.years.b.branches.includes(branch);
          const [mx, my] = point(index, ringRadius + 52, shared ? (side === 'a' ? -7 : 7) : 0);
          const chosen = combo?.[side] === branch;
          const glyph = personGlyph(side, 26);
          glyph.setAttribute('x', String(mx - 13));
          glyph.setAttribute('y', String(my - 13));
          // 人名直接寫在記號旁，不只放在 title。
          const name = pair[side].nickname;
          const marker = svg('g', { class: `zodiac-person person-${side}${chosen ? '' : ' is-candidate'}` },
            svg('title', {}, `${name}・${label(branch)}${year.status === 'candidates' ? '（候選）' : ''}`), glyph,
            svg('text', { x: mx, y: my + (side === 'b' ? 25 : -17), class: 'zodiac-person-name', 'text-anchor': 'middle', 'aria-hidden': 'true' },
              name.length > 5 ? `${name.slice(0, 5)}…` : name));
          markers.push(marker);
        });
      }
      ring.append(...markers);
    }
    ring.setAttribute('aria-label', pair && combo
      ? `十二地支環。${pair.a.nickname}在${label(combo.a)}，${pair.b.nickname}在${label(combo.b)}。${combo.relations.length ? '關係：' + combo.relations.map(({ name }) => name).join('、') : '沒有傳統地支關係'}。`
      : '十二地支環，子在上方順時針排列。點選地支可查看它的所有關係。');
    stage.replaceChildren(ring);
    currentSvg = ring;
    crowdList.replaceChildren(...(crowd.size ? [el('ul', { class: 'zodiac-crowd-list', 'aria-label': '環上其他人物' },
      ...[...branches].filter((branch) => crowd.has(branch)).map((branch) =>
        el('li', {}, el('strong', {}, label(branch)), el('span', {}, crowd.get(branch)?.names.join('、') ?? ''))))] : []));
    renderSummary(pair, combo);
    renderPanel(pair, combo);
    if (focusedKey) /** @type {HTMLElement | SVGElement | null} */ (root.querySelector(`[data-key="${focusedKey}"]`))?.focus();

    // 「十二生肖相遇」：地支環依序建立 → A 定位 → B 定位 → 依規則揭示關係。
    motionScope?.abort();
    motionScope = new AbortController();
    signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
    const layers = [...nodeLayers, ...markers, ...chordLayers];
    const motion = diagramMotion(layers, motionScope.signal, { replay: '重播十二生肖相遇', skip: '跳過十二生肖相遇' }, (layer, index) => {
      if (index < 12) return layer.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }],
        { delay: index * 55, duration: 300, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
      const markerIndex = index - 12;
      if (markerIndex < markers.length) return layer.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }],
        { delay: 760 + markerIndex * 260, duration: 380, fill: 'backwards', easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
      return layer.animate([{ opacity: 0 }, { opacity: 1 }],
        { delay: 760 + markers.length * 260 + 120 + (index - 12 - markers.length) * 140, duration: 320, fill: 'backwards', easing: 'ease-out' });
    });
    for (const layer of layers) layer.setAttribute('style', 'transform-box: fill-box; transform-origin: center');
    motionSlot.replaceChildren(motion.controls);
    if (animate) motion.start();
  }

  /** 關係弦可點、可用鍵盤選取。 @param {Element} line @param {BranchRelation} relation @param {number} index @param {string} x @param {string} y */
  function decorate(line, relation, index, x, y) {
    line.setAttribute('tabindex', '0');
    line.setAttribute('role', 'button');
    line.setAttribute('data-key', `chord:${x}${y}:${relation.kind}:${relation.group ?? ''}`);
    line.setAttribute('aria-label', `${relation.name}，查看計算依據`);
    if (index >= 0 && selected === index) line.classList.add('is-selected');
    const choose = () => {
      if (index >= 0) selected = selected === index ? null : index;
      else explore = [x, y];
      render(false);
    };
    line.addEventListener('click', choose);
    line.addEventListener('keydown', (event) => {
      if (/** @type {KeyboardEvent} */ (event).key === 'Enter' || /** @type {KeyboardEvent} */ (event).key === ' ') {
        event.preventDefault();
        choose();
      }
    });
  }

  /** @param {string} branch */
  function toggleFocus(branch) {
    explore = null;
    focus = focus === branch ? null : branch;
    render(false);
  }

  /** 一句話抬頭與亮點條。 @param {{ a: Profile; b: Profile } | null} pair @param {ReturnType<typeof currentCombo>} combo */
  function renderSummary(pair, combo) {
    if (!pair || !result || !combo) {
      summarySlot.replaceChildren();
      return;
    }
    const years = result.data.years;
    const candidates = result.data.combos.length > 1;
    const headline = pairHeadline({
      lead: candidates ? `${headlineText(combo)}（候選組合 ${comboIndex + 1}／${result.data.combos.length}）` : headlineText(combo),
      facts: [
        ...(/** @type {const} */ (['a', 'b'])).map((side) => ({ label: pair[side].nickname, value: yearLabel(years[side]) || '無法判定',
          note: years[side].basis, basis: /** @type {const} */ ('tradition') })),
        { label: '傳統地支關係', value: `${combo.relations.length} 項`, basis: /** @type {const} */ ('count') },
      ],
    });
    const strip = pairHighlightStrip({ systemId: 'zodiac', result, isDefault: settings.basis === 'lichun' && settings.selfPunishment,
      onShow: (signalId) => showSignal(signalId) });
    summarySlot.replaceChildren(headline, strip);
  }

  /** 亮點條「查看依據」：選到對應的組合與關係。 @param {string} signalId */
  function showSignal(signalId) {
    const found = result?.signals.find(({ id }) => id === signalId);
    if (!result || !found) return;
    const raw = /** @type {Record<string, any>} */ (found.raw ?? {});
    const index = result.data.combos.findIndex((item) => item.a === raw.a && item.b === raw.b);
    if (index < 0) return;
    comboIndex = index;
    focus = null;
    explore = null;
    const relationIndex = result.data.combos[index].relations.findIndex((item) => item.kind === raw.kind && (item.group ?? null) === raw.group);
    selected = relationIndex < 0 ? null : relationIndex;
    render(false);
    panel.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /** 補一支成組：部分三合、三會、三刑缺的那一支，以及已存人物中屬該支的人。 @param {{ a: Profile; b: Profile }} pair @param {NonNullable<ReturnType<typeof currentCombo>>} combo */
  function completerBlock(pair, combo) {
    const items = completers(combo.relations, store.current.profiles, settings.basis, [pair.a.id, pair.b.id], yearOf);
    if (!items.length) return '';
    return el('div', { class: 'zodiac-completers' }, el('h3', {}, '補一支成組'),
      el('ul', {}, ...items.map((item) => el('li', {},
        el('strong', {}, `${item.name}：缺${label(item.missing)}`),
        el('span', {}, item.people.length
          ? `已存人物中屬${label(item.missing)}：${item.people.map(({ nickname, candidate }) => nickname + (candidate ? '（候選）' : '')).join('、')}`
          : `已存人物中沒有屬${label(item.missing)}的人。`)))),
      el('p', { class: 'zodiac-symmetric' }, `依目前的年界口徑（${yearBases.find(({ value }) => value === settings.basis)?.label}）判定年支。三人湊齊只表示三支都在，不代表任何吉凶。`));
  }

  /** 立春候選並排：年支有候選時，所有組合並列；兩種年界口徑給出不同年支時另列對照。 @param {{ a: Profile; b: Profile }} pair */
  function candidateBlock(pair) {
    if (!result) return '';
    const combos = result.data.combos;
    const contrasts = (/** @type {const} */ (['a', 'b'])).map((side) => ({ side, ...basisContrast(pair[side]) })).filter(({ differs }) => differs);
    const cards = combos.length > 1 ? el('ul', { class: 'zodiac-candidates', 'aria-label': '候選組合並排' }, ...combos.map((item, index) => {
      const choose = el('button', { type: 'button', class: 'zodiac-candidate', 'aria-pressed': String(index === comboIndex) },
        el('span', { class: 'zodiac-candidate-pair' }, `${pair.a.nickname} ${label(item.a)} × ${pair.b.nickname} ${label(item.b)}`),
        el('small', {}, item.relations.length ? item.relations.map(({ name }) => name).join('、') : '沒有傳統地支關係'));
      choose.addEventListener('click', () => { comboIndex = index; selected = null; render(false); });
      return el('li', {}, choose);
    })) : '';
    const table = contrasts.length ? el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '年界口徑對照，可橫向捲動' },
      el('table', { class: 'zodiac-table zodiac-basis-table' },
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '人物'), ...yearBases.map(({ label: text }) => el('th', { scope: 'col' }, text)))),
        el('tbody', {}, ...contrasts.map(({ side, lichun, lunar }) => el('tr', {}, el('th', { scope: 'row' }, pair[side].nickname),
          el('td', { class: settings.basis === 'lichun' ? 'is-current' : '' }, yearLabel(lichun) || '無法判定'),
          el('td', { class: settings.basis === 'lunar-new-year' ? 'is-current' : '' }, yearLabel(lunar) || '無法判定')))))) : '';
    if (!cards && !table) return '';
    return el('div', { class: 'zodiac-candidate-block' }, el('h3', {}, '年支候選'), cards, table,
      table ? el('p', { class: 'zodiac-symmetric' }, '出生日落在立春與農曆新年之間，兩種年界口徑的年支不同。') : '');
  }

  /** @param {BranchRelation} relation */
  function relationCard(relation) {
    return el('li', { class: `zodiac-relation zodiac-kind-${relation.kind}` },
      el('strong', {}, relation.name),
      el('span', { class: 'zodiac-relation-kind' }, kindNames[relation.kind], relation.complete === false ? '・部分組合' : ''),
      el('p', {}, relation.basis));
  }

  /** @param {{ a: Profile; b: Profile } | null} pair @param {ReturnType<typeof currentCombo>} combo */
  function renderPanel(pair, combo) {
    const back = button('回到兩人關係', 'outline', () => { focus = null; explore = null; render(false); });
    if (explore) {
      const [x, y] = explore;
      const relations = branchRelations(x, y, { selfPunishment: settings.selfPunishment });
      panelHeading.textContent = `${label(x)} 與 ${label(y)}`;
      panelBody.replaceChildren(
        relations.length ? el('ul', { class: 'zodiac-relations' }, ...relations.map(relationCard))
          : el('p', {}, '這兩個地支之間沒有六合、三合、三會、沖、刑、害、破等傳統關係。'),
        el('div', { class: 'zodiac-panel-tools' },
          button(`回到${label(x)}`, 'outline', () => { explore = null; focus = x; render(false); }), back));
      return;
    }
    if (focus) {
      const info = branchInfo(focus);
      const groups = groupsOfBranch(focus);
      const related = relationsOfBranch(focus, { selfPunishment: settings.selfPunishment });
      const people = settings.everyone ? store.current.profiles.filter((profile) => yearOf(profile).branches.includes(focus ?? ''))
        .map((profile) => profile.nickname + (yearOf(profile).status === 'candidates' ? '（候選）' : '')) : [];
      panelHeading.textContent = `${info.branch}・${info.animal}`;
      panelBody.replaceChildren(
        el('dl', { class: 'zodiac-facts' },
          el('dt', {}, '五行・陰陽'), el('dd', {}, `${info.element}・${info.polarity}`),
          el('dt', {}, '月令'), el('dd', {}, info.month),
          el('dt', {}, '時辰'), el('dd', {}, info.hours),
          el('dt', {}, '方位'), el('dd', {}, `${info.bearing}°（北為 0°，順時針）`),
          el('dt', {}, '三合組'), el('dd', {}, groups.triad?.name ?? ''),
          el('dt', {}, '三會方'), el('dd', {}, groups.season?.name ?? ''),
          el('dt', {}, '自刑'), el('dd', {}, selfPunishing.includes(focus) ? '逢同支自刑（依流派）' : '無'),
          ...(people.length ? [el('dt', {}, '人物'), el('dd', {}, people.join('、'))] : [])),
        el('h3', {}, '與其他地支的關係'),
        el('ul', { class: 'zodiac-explore-list' }, ...related.map(({ other, relations }) => {
          const go = el('button', { type: 'button', class: 'zodiac-explore' },
            el('strong', {}, label(other)), el('span', {}, relations.map(({ kind }) => kindNames[kind]).join('・')), icon('right'));
          go.addEventListener('click', () => { explore = [focus ?? other, other]; render(false); });
          return el('li', {}, go);
        })),
        pair ? el('div', { class: 'zodiac-panel-tools' }, back) : '');
      return;
    }
    if (!pair) {
      panelHeading.textContent = '十二生肖關係';
      panelBody.replaceChildren(el('p', {}, '選好人物 A 與 B 後，環上會標出兩人的年支並揭示彼此的地支關係。現在也可以直接點任一地支，查看它與其他地支的所有關係。'));
      return;
    }
    if (!result || !combo) {
      panelHeading.textContent = '兩人的生肖';
      const years = result?.data.years;
      panelBody.replaceChildren(el('p', { class: 'form-error' },
        years ? [years.a, years.b].filter(({ status }) => status === 'unavailable').map(({ note }) => note).join(' ') || '年支無法判定。' : '計算中…'));
      return;
    }
    const years = result.data.years;
    panelHeading.textContent = '兩人的生肖';
    const relation = selected !== null ? combo.relations[selected] : null;
    const relationList = combo.relations.length ? el('ul', { class: 'zodiac-relation-buttons' }, ...combo.relations.map((item, index) => {
      const choose = el('button', { type: 'button', class: `zodiac-relation-button zodiac-kind-${item.kind}`, 'aria-pressed': String(selected === index) },
        el('span', { class: 'zodiac-swatch', 'aria-hidden': 'true' }), item.name, item.complete === false ? el('small', {}, '部分組合') : '');
      choose.addEventListener('click', () => { selected = selected === index ? null : index; render(false); });
      return el('li', {}, choose);
    })) : el('p', {}, `${label(combo.a)}與${label(combo.b)}之間沒有六合、三合、三會、沖、刑、害、破等傳統地支關係。`);
    const relationType = bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation;
    panelBody.replaceChildren(
      el('ul', { class: 'zodiac-people' }, ...(/** @type {const} */ (['a', 'b'])).map((side) => el('li', {},
        personMark(side, pair[side].nickname), el('strong', {}, yearLabel(years[side]) || '無法判定'),
        el('small', {}, `${years[side].basis}・${years[side].note}`)))),
      candidateBlock(pair),
      relationList,
      relation ? el('div', { class: 'zodiac-detail' }, el('h3', {}, relation.name), el('p', {}, relation.basis),
        relation.missing ? el('p', { class: 'zodiac-partial' }, icon('info'), `完整組合還需要${label(relation.missing)}。兩人同屬一組不等於完整局。`) : '',
        el('p', { class: 'zodiac-symmetric' }, '對稱關係：交換 A 與 B，結果不變。')) : '',
      completerBlock(pair, combo),
      relationType ? el('p', { class: 'zodiac-symmetric' }, `已儲存的關係類型：${relationKinds.find(({ value }) => value === relationType)?.label ?? ''}。關係類型不影響計算。`) : '');
  }

  function exportZodiac() {
    const pair = bond.pairProfiles;
    if (!pair || !result) return;
    const current = result;
    openBondExport({
      title: '匯出生肖關係', filename: 'oracle-lab-zodiac', signal, returnFocus: exportButton,
      diagram: () => currentSvg ? standaloneSvg(currentSvg) : null,
      snapshot: () => ({
        system: '生肖關係儀', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current,
        summaries: { a: yearLabel(current.data.years.a) || '年支無法判定', b: yearLabel(current.data.years.b) || '年支無法判定' },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: [
          `年界口徑：${yearBases.find(({ value }) => value === current.data.basis)?.note ?? ''}`,
          `自刑：${current.data.selfPunishment ? '取辰午酉亥逢同支自刑' : '不取自刑'}。`,
          '三合、三會、三刑由兩人各占一支時只是部分組合，不成完整的局或方。',
          '本頁只列出地支之間的傳統關係，不評分，也不代表兩人是否適合。',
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

/** 十二生肖百科與地支關係總表：純資料對照，不含吉凶評語。 */
function encyclopedia() {
  const rows = [...branches].map((branch) => {
    const info = branchInfo(branch);
    const groups = groupsOfBranch(branch);
    const other = (/** @type {string | undefined} */ pair) => pair ? [...pair].find((item) => item !== branch) ?? branch : '';
    const harm = harms.find((pair) => pair.includes(branch));
    const broken = breaks.find((pair) => pair.includes(branch));
    const punish = punishments.filter(({ members }) => members.includes(branch)).map(({ members, name }) => `${members}${name}`);
    if (selfPunishing.includes(branch)) punish.push(`${branch}${branch}自刑`);
    return el('tr', {}, el('th', { scope: 'row' }, `${branch}${info.animal}`), el('td', {}, `${info.polarity}${info.element}`),
      el('td', {}, info.month), el('td', {}, info.hours), el('td', {}, groups.triad?.name ?? ''), el('td', {}, groups.season?.name ?? ''),
      el('td', {}, other(groups.harmony?.[0])), el('td', {}, other(groups.clash)), el('td', {}, other(harm)), el('td', {}, other(broken)),
      el('td', {}, punish.join('、')));
  });
  const table = el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '十二生肖對照表，可橫向捲動' },
    el('table', { class: 'zodiac-table' },
      el('thead', {}, el('tr', {}, ...['地支生肖', '陰陽五行', '月令', '時辰', '三合', '三會', '六合', '六沖', '六害', '六破', '刑']
        .map((text) => el('th', { scope: 'col' }, text)))),
      el('tbody', {}, ...rows)));
  const summary = [
    ['六合', sixHarmonies.map(([pair, element]) => `${pair}（合化${element}）`).join('、')],
    ['三合局', triads.map(({ name }) => name).join('、') + '。三支依序為長生、帝旺、墓庫；兩支含帝旺稱半合，生墓兩支相拱缺帝旺稱拱合，皆不是完整三合局。'],
    ['三會方', seasons.map(({ name }) => name).join('、') + '。兩支同方只是部分組合。'],
    ['六沖', clashes.join('、') + '。環上相隔六位、正對的兩支。'],
    ['刑', punishments.map(({ members, name }) => `${members}${name}`).join('、') + `；${[...selfPunishing].join('')}逢同支為自刑（依流派可不取）。刑名依《三命通會》，部分書籍寅巳申與丑戌未的名稱互換。`],
    ['六害', harms.join('、') + '。又稱六穿。'],
    ['六破', breaks.join('、') + '。部分流派不取破。'],
    ['年界', '立春口徑以立春交節時刻換年，與八字、八宅、九星一致；農曆新年口徑以正月初一換年，與紫微斗數一致。兩者在一月底到二月中可能給出不同生肖。'],
  ];
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '十二生肖百科', icon('chevron')), table),
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '地支關係總表與依據', icon('chevron')),
      el('dl', { class: 'zodiac-summary' }, ...summary.flatMap(([term, text]) => [el('dt', {}, term), el('dd', {}, text)])),
      el('ul', { class: 'zodiac-sources' }, ...sources.map(({ label: text, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, text))))));
}
