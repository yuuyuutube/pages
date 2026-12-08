import { href } from '../../../app/config.js';
import { samePeople } from '../../../core/bond-model.js';
import { personGlyph, standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { datePicker } from '../../../ui/date-time-picker.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor } from '../../../ui/dom.js';
import { picker } from '../../../ui/fields.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { openBondExport } from '../export.js';
import { pairSelector } from '../pair-selector.js';
import { labLimitations, mansionContrast, studyPair } from './engine.js';
import { bundleKinds, labEvidence, researchExport, studyHighlights, threadBundles, threadSummary, topicIndex } from './research.js';
import { highlightVersion, rarityText } from './highlights.js';
import { rarityTable } from './rarity.js';
import { mappingVersion, topics } from './topics.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('./engine.js').Study} Study */
/** @typedef {import('./engine.js').System} System */
/** @typedef {ReturnType<typeof labEvidence>[number]} Evidence */

const stateLabel = { ready: '可用', partial: '部分可用', blocked: '資料不足' };
const directions = { 'a-to-b': 'A → B', 'b-to-a': 'B → A', mutual: '雙向', shared: '共有', none: '無方向' };
const statuses = { complete: '確定', partial: '部分可用', candidates: '候選', unavailable: '無法判定' };
const missingLabel = { time: '出生時間', place: '出生地或時區', coordinates: '座標', sex: '傳統排盤參數', 'gregorian-date': '有效生日' };
const svgNs = 'http://www.w3.org/2000/svg';

/** @template {keyof SVGElementTagNameMap} Tag
 * @param {Tag} tag @param {Record<string, string | number>} attrs @param {string} [label] */
function svg(tag, attrs, label) {
  const node = document.createElementNS(svgNs, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (label) node.textContent = label;
  return node;
}

const shortNames = /** @type {Record<string, string>} */ ({
  zodiac: '生肖', bazi: '八字', ziwei: '紫微', sukuyodo: '宿曜', astrology: '占星',
  'human-design': '人類圖', vedic: '印度', numerology: '靈數', galactic: '銀河',
});
const center = 220;
const ring = 166;
const core = 58;
const nodeRadius = 36;

/** 關係星圖：A、B 在研究中心，九個體系環繞；每條紅線束依線型分股，粗細依訊號數。
 * @param {Study} study @param {(id: string) => void} choose */
function threadDiagram(study, choose) {
  const diagram = svg('svg', { viewBox: '0 0 440 440', class: 'red-thread-diagram', role: 'group', 'aria-label': '雙人與九個合盤體系的紅線圖' });
  const bundles = threadBundles(study);
  const hub = svg('g', { class: 'red-thread-hub', 'aria-hidden': 'true' });
  hub.append(svg('circle', { cx: center, cy: center, r: core, class: 'red-thread-core' }),
    svg('path', { d: `M${center - 24} ${center} H${center + 24}`, class: 'red-thread-knot-line' }),
    svg('circle', { cx: center, cy: center, r: 4.5, class: 'red-thread-knot' }));
  const seals = /** @type {const} */ (['a', 'b']).map((side, index) => {
    const glyph = personGlyph(side, 32);
    glyph.setAttribute('x', String(center - 50 + index * 68));
    glyph.setAttribute('y', String(center - 16));
    hub.append(glyph);
    return glyph;
  });
  /** @type {SVGGElement[]} */
  const strands = [];
  /** @type {SVGGElement[]} */
  const nodes = [];
  study.systems.forEach(({ id, name, state }, index) => {
    const angle = -Math.PI / 2 + index * (2 * Math.PI / study.systems.length);
    const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
    const [px, py] = [-uy, ux];
    const x = center + ux * ring;
    const y = center + uy * ring;
    const bundle = bundles[index];
    const kinds = bundleKinds.filter(({ id: kind }) => bundle.counts[kind] > 0);
    const group = svg('g', { class: `red-thread-bundle is-${state}`, 'data-thread': id, 'aria-hidden': 'true' });
    // 每股從研究中心邊緣出發，在中段張開後收進體系節點；股距隨股數平均分配。
    const from = core + 2;
    const to = ring - nodeRadius - 2;
    const mid = (from + to) / 2;
    (kinds.length ? kinds : [null]).forEach((kind, k, all) => {
      const offset = (k - (all.length - 1) / 2) * 7;
      const point = (/** @type {number} */ r, /** @type {number} */ spread) => `${center + ux * r + px * spread} ${center + uy * r + py * spread}`;
      const count = kind ? bundle.counts[kind.id] : 0;
      group.append(svg('path', {
        d: `M${point(from, offset * .35)} Q${point(mid, offset * 1.6)} ${point(to, offset * .45)}`,
        class: kind ? `strand kind-${kind.id}` : 'strand kind-none', pathLength: 1,
        'stroke-width': kind ? Math.min(9, 1.4 + 1.5 * Math.sqrt(count)).toFixed(2) : 1.4,
      }));
    });
    strands.push(group);
    const node = svg('g', { class: `red-thread-node is-${state}`, role: 'button', tabindex: 0, 'data-system': id, 'aria-pressed': 'false',
      'aria-label': `${name}，${stateLabel[state]}，${bundle.total} 筆訊號${kinds.length ? `：${kinds.map(({ id: kind, label }) => `${label} ${bundle.counts[kind]}`).join('、')}` : ''}` });
    node.append(svg('circle', { cx: x, cy: y, r: nodeRadius }),
      svg('text', { x, y: y - 2, class: 'red-thread-system-name' }, shortNames[id] ?? name),
      svg('text', { x, y: y + 15, class: 'red-thread-system-state' }, state === 'blocked' ? '資料不足' : `${bundle.total} 筆`));
    node.addEventListener('click', () => choose(id));
    node.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (step) {
        event.preventDefault();
        /** @type {SVGGElement} */ (nodes[(index + step + nodes.length) % nodes.length]).focus();
        return;
      }
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      choose(id);
    });
    nodes.push(node);
  });
  diagram.append(...strands, hub, ...nodes);
  return { diagram, hub, seals, strands, nodes };
}

function bundleLegend() {
  return el('ul', { class: 'red-thread-legend', 'aria-label': '紅線股別' }, ...bundleKinds.map(({ id, label }) => {
    const mark = svg('svg', { viewBox: '0 0 28 10', width: 28, height: 10, 'aria-hidden': 'true' });
    mark.append(svg('path', { d: 'M1 5H27', class: `strand kind-${id}`, 'stroke-width': 3 }));
    return el('li', {}, mark, label);
  }), el('li', {}, '線愈粗，該類訊號愈多'));
}

/** @param {string} source */
function sourceLink(source) {
  const url = source.match(/https:\/\/\S+$/)?.[0];
  return url ? el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, source.slice(0, -url.length).trim() || url) : source;
}

/** @param {Evidence} entry */
function evidenceRow({ signal, mappings, variant }) {
  return el('details', { class: 'red-thread-evidence', 'data-signal': signal.id, 'data-variant': variant },
    el('summary', {}, el('strong', {}, signal.type),
      el('small', {}, `${directions[signal.direction]} · ${signal.symmetric ? '對稱 · ' : ''}${statuses[signal.completeness]}`)),
    el('p', {}, signal.basis),
    signal.elements.length ? el('ul', {}, ...signal.elements.map(({ owner, label }) =>
      el('li', {}, `${owner === 'both' ? '共有' : owner.toUpperCase()} · ${label}`))) : null,
    signal.limitations.length ? el('ul', { class: 'red-thread-notes' }, ...signal.limitations.map((note) => el('li', {}, note))) : null,
    ...mappings.map(({ concept, topic, reason, knowledge }) => el('p', { class: 'red-thread-mapping' },
      el('strong', {}, topics.find(({ id }) => id === topic)?.label ?? topic),
      ` · ${concept} · ${reason}`, knowledge.length ? el('small', {}, knowledge.join(' · ')) : null)));
}

/** @param {System} system @param {Evidence[]} evidence @param {string} topic */
function systemDetail(system, evidence, topic) {
  const matching = evidence.filter((entry) => entry.id === system.id && (topic === 'all' || entry.mappings.some((item) => item.topic === topic)));
  return [
    el('header', { class: 'red-thread-detail-title' }, el('h3', {}, system.name),
      el('a', { href: `${href('bond')}/${system.id}` }, '開啟詳細合盤 →')),
    el('p', {}, system.note),
    ...(system.missing.length ? [el('ul', { class: 'red-thread-notes' }, ...system.missing.map(({ participant, field, effect }) =>
      el('li', {}, `${participant.toUpperCase()} · ${missingLabel[field]} · ${effect}`)))] : []),
    ...system.variants.map(({ name, result }) => {
      const rows = matching.filter((entry) => entry.variant === name);
      return el('section', { class: 'red-thread-variant' },
        name ? el('h4', {}, name) : null,
        result ? el('p', { class: 'red-thread-version' }, `${result.engine.id} ${result.engine.version} · ${result.ruleset.id} ${result.ruleset.version}`) : null,
        ...(result?.warnings ?? []).map(({ message }) => el('p', { class: 'red-thread-notes' }, message)),
        !result ? el('p', {}, '這個口徑未能完成計算，可到詳細合盤核對。')
          : rows.length ? el('div', {}, ...rows.map(evidenceRow))
          : el('p', {}, topic === 'all' ? '此口徑沒有可列出的互動訊號。' : '此口徑沒有對應這個主題的訊號。'),
        result?.sources.length ? el('details', { class: 'red-thread-sources' },
          el('summary', {}, '計算與知識來源'), el('ul', {}, ...result.sources.map((source) => el('li', {}, sourceLink(source))))) : null);
    }),
  ];
}

/** @param {Study['structures'][number]} structure */
function structureDetail({ id, name, fields, a, b }) {
  const ruleset = a.result?.ruleset ?? b.result?.ruleset;
  return el('details', { class: 'red-thread-structure' }, el('summary', {}, name),
    el('div', { class: 'red-thread-structure-sides' }, ...[a, b].map(({ result, issue }, index) =>
      el('section', {}, el('h4', {}, index ? '人物 B' : '人物 A'),
        issue ? el('p', {}, issue) : null,
        result?.precisionNote ? el('p', { class: 'red-thread-notes' }, result.precisionNote) : null,
        ...(result?.candidates ?? []).map((values, index, rows) => el('div', { class: 'red-thread-structure-row' },
          rows.length > 1 ? el('strong', {}, `候選 ${index + 1}`) : null,
          el('dl', {}, ...fields.flatMap((field, i) => [el('dt', {}, field), el('dd', {}, values[i] || '資料不足')]))))))),
    ruleset ? el('p', { class: 'red-thread-version' }, `${ruleset.id} ${ruleset.version}`) : null,
    ruleset?.sources.length ? el('ul', { class: 'red-thread-notes' }, ...ruleset.sources.map((source) => el('li', {}, sourceLink(source)))) : null,
    el('a', { href: `#/${id}` }, '開啟本命單元 →'));
}

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal }) {
  const selector = pairSelector({ store, bond, signal, compact: true });
  const today = new Date();
  const stamp = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  const date = datePicker('研究日期', { value: stamp, signal, onChange: () => { void compute(); } });
  const topicPicker = picker('研究主題', [{ value: 'all', label: '所有主題' }, ...topics.map(({ id, label }) => ({ value: id, label }))],
    'all', (next) => { topic = next; showEvidence(true); }, signal);
  const exportButton = button('匯出研究', 'outline', () => exportStudy());
  const motionControls = el('div', { class: 'red-thread-motion' });
  const status = el('p', { role: 'status', class: 'red-thread-status' });
  const figure = el('div', { class: 'red-thread-figure' });
  const overview = el('section', { class: 'red-thread-overview', 'aria-label': '跨體系主題概觀' });
  const highlightSection = el('section', { class: 'paper red-thread-highlights', 'aria-labelledby': idFor('red-thread-highlights'), hidden: true });
  const heading = el('h2', { id: idFor('red-thread-evidence'), tabindex: -1 }, '證據工作台');
  const evidencePanel = el('div', { class: 'red-thread-results' });
  const structures = el('section', { class: 'paper red-thread-structures' });
  const workspace = el('div', { class: 'red-thread-workspace', hidden: true },
    el('section', { class: 'paper red-thread-atlas' }, el('h2', {}, '雙人紅線圖'),
      el('p', {}, '選取體系查看證據。每束紅線依關係線型分股，點線表示資料不足。'), figure, bundleLegend(), overview),
    el('section', { class: 'paper red-thread-workbench', 'aria-labelledby': heading.id }, heading, evidencePanel));
  const root = el('div', { class: 'red-thread-lab' }, selector.node,
    el('div', { class: 'paper red-thread-toolbar' }, topicPicker.node, date.node, exportButton, motionControls),
    el('p', { class: 'red-thread-caption' }, '研究日期僅供週期使用。各體系的訊號沿用原始算法，沒有跨體系總分。'),
    status, highlightSection, workspace, structures);
  let topic = 'all';
  let selected = '';
  let key = '';
  let pairKey = '';
  /** @type {AbortController | null} */
  let request = null;
  /** @type {AbortController | null} */
  let animation = null;
  /** @type {Study | null} */
  let study = null;
  /** @type {Evidence[]} */
  let evidence = [];
  /** @type {SVGSVGElement | null} */
  let currentDiagram = null;

  /** @param {boolean} [followTopic] */
  function showEvidence(followTopic = false) {
    if (!study) return;
    const index = topicIndex(evidence);
    const matching = topic === 'all' ? evidence : evidence.filter(({ mappings }) => mappings.some((item) => item.topic === topic));
    if (followTopic && matching.length && !matching.some(({ id }) => id === selected)) selected = matching[0].id;
    const chosen = study.systems.find(({ id }) => id === selected) ?? study.systems[0];
    const classified = study.systems.filter(({ state }) => state !== 'blocked').length;
    const solo = index.filter(({ systems }) => systems.length === 1);
    const contrast = mansionContrast(study.systems.find(({ id }) => id === 'sukuyodo') ?? chosen);
    const topicSystems = index.find(({ id }) => id === topic)?.systems ?? [];
    const viewpoints = topicSystems.length > 1 ? topicSystems.map((system) => {
      const concepts = new Set(matching.flatMap(({ mappings }) => mappings
        .filter((item) => item.system === system && item.topic === topic).map(({ concept }) => concept)));
      return el('li', {}, el('strong', {}, system), ` · ${[...concepts].join('、')}`);
    }) : [];
    const comparison = {
      unavailable: '兩種宿曜口徑未能同時取得結果。',
      same: '農曆與恆星月亮的三九分類一致。',
      overlap: '農曆與恆星月亮的三九分類有部分候選重疊。',
      different: '農曆與恆星月亮的三九分類不同。',
    }[contrast];
    const topicButton = (/** @type {typeof index[number]} */ entry) => button(`${entry.label} · ${entry.systems.join('、')}`, 'outline', () => {
      topic = entry.id;
      topicPicker.setValue(entry.id);
      showEvidence(true);
      heading.focus();
    });
    overview.replaceChildren(
      el('h3', {}, '資料可用性'), el('p', {}, `${classified}／${study.systems.length} 個體系可提供至少部分研究資料。`),
      el('h3', {}, '共同主題'), el('p', {}, `映射 v${mappingVersion} · 並列閱讀各體系的原始概念。`),
      el('div', { class: 'red-thread-theme-buttons' }, ...index.filter(({ systems }) => systems.length > 1).map(topicButton)),
      ...(!index.some(({ systems }) => systems.length > 1) ? [el('p', {}, '目前沒有同時出現在多個體系的映射主題。')] : []),
      el('h3', {}, '單一體系的觀察'), solo.length
        ? el('div', { class: 'red-thread-theme-buttons' }, ...solo.map(topicButton))
        : el('p', {}, '目前沒有只在單一體系出現的映射主題。'),
      el('h3', {}, '分歧觀點'),
      ...(viewpoints.length ? [el('p', {}, '這個主題下，各體系取用的原始概念不同。'), el('ul', {}, ...viewpoints)] : []),
      el('p', {}, comparison),
      button('比較宿曜口徑', 'outline', () => {
        topic = 'all';
        topicPicker.setValue(topic);
        selected = 'sukuyodo';
        showEvidence();
        heading.focus();
      }));
    currentDiagram?.classList.toggle('is-filtered', topic !== 'all');
    for (const node of currentDiagram?.querySelectorAll('[data-system]') ?? []) {
      const id = node.getAttribute('data-system');
      node.setAttribute('aria-pressed', String(id === chosen.id));
      const inTopic = topic !== 'all' && matching.some((item) => item.id === id);
      node.classList.toggle('is-in-topic', inTopic);
      const bundle = currentDiagram?.querySelector(`[data-thread="${id}"]`);
      bundle?.classList.toggle('is-highlighted', id === chosen.id);
      bundle?.classList.toggle('is-in-topic', inTopic);
    }
    evidencePanel.replaceChildren(...systemDetail(chosen, evidence, topic));
  }

  /** @param {Study} result */
  function renderHighlights(result) {
    const summary = threadSummary(result);
    const items = studyHighlights(result);
    const title = el('h2', { id: highlightSection.getAttribute('aria-labelledby') ?? '' }, '紅線亮點');
    const facts = [
      summary.shared ? `${summary.shared} 個體系出現共有結構` : '',
      summary.complement ? `${summary.complement} 個出現互補結構` : '',
      summary.direction ? `${summary.direction} 個帶有方向性關係` : '',
    ].filter(Boolean);
    highlightSection.replaceChildren(title,
      el('p', { class: 'red-thread-lede' },
        el('strong', {}, `${summary.usable}／${summary.total}`), ` 個體系可以計算，共 ${summary.signals} 筆訊號${facts.length ? `。${facts.join('、')}` : ''}。`),
      items.length ? el('ol', { class: 'red-thread-cards' }, ...items.map((item) => {
        const system = result.systems.find(({ id }) => id === item.systemId);
        const share = Math.max(item.rate, 1 / item.pairs);
        return el('li', { class: 'red-thread-card' },
          el('small', {}, system?.name ?? item.systemId),
          el('h3', {}, item.name),
          el('p', { class: 'red-thread-card-title' }, item.title),
          el('p', { class: 'red-thread-rarity' }, rarityText(item)),
          el('span', { class: 'red-thread-meter', 'aria-hidden': 'true' },
            el('span', { style: `inline-size: ${Math.max(2, Math.min(100, Math.sqrt(share) * 100)).toFixed(1)}%` })),
          button('查看證據', 'outline', () => showSignal(item.systemId, item.signalId, item.variant)));
      })) : el('p', {}, '這組人物沒有抽樣比例低於 35% 的亮點結構，可以從下方的紅線圖逐一查看。'),
      el('p', { class: 'red-thread-notes' },
        `罕見度：偵測器 v${highlightVersion} 對 ${rarityTable.pairs.toLocaleString('en-US')} 對隨機生日的抽樣比例。${rarityTable.note}只描述結構出現的頻率，不代表吉凶或相合程度。`));
    highlightSection.hidden = false;
  }

  /** @param {string} system @param {string} signalId @param {string} variant */
  function showSignal(system, signalId, variant) {
    topic = 'all';
    topicPicker.setValue(topic);
    selected = system;
    showEvidence();
    const row = [...evidencePanel.querySelectorAll('details[data-signal]')].find((node) =>
      node.getAttribute('data-signal') === signalId && node.getAttribute('data-variant') === variant);
    if (row instanceof HTMLDetailsElement) {
      row.open = true;
      row.classList.add('is-spotlight');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      row.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
      row.querySelector('summary')?.focus({ preventScroll: true });
    } else heading.focus();
  }

  // 窄版的證據工作台排在紅線圖下方，選取體系後捲到工作台，焦點留在圖上。
  function revealWorkbench() {
    const box = heading.getBoundingClientRect();
    if (box.top >= 0 && box.bottom <= innerHeight) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    heading.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
  }

  async function compute() {
    const pair = bond.pairProfiles;
    const nextPair = pair ? JSON.stringify([pair.a.id, pair.a.updatedAt, pair.b.id, pair.b.updatedAt]) : '';
    const nextKey = `${nextPair}/${date.value}`;
    if (key === nextKey && (study || request)) return;
    key = nextKey;
    request?.abort();
    animation?.abort();
    study = null;
    currentDiagram = null;
    workspace.hidden = true;
    structures.hidden = true;
    highlightSection.hidden = true;
    exportButton.disabled = true;
    motionControls.replaceChildren();
    if (!pair) {
      request = null;
      pairKey = '';
      status.textContent = '選擇兩位人物開始研究。';
      return;
    }
    status.textContent = '正在整理合盤與本命結構…';
    const controller = new AbortController();
    request = controller;
    try {
      const result = await studyPair(pair.a, pair.b, date.value, AbortSignal.any([controller.signal, signal]));
      if (controller.signal.aborted || signal.aborted) return;
      study = result;
      evidence = labEvidence(result);
      const drawn = threadDiagram(result, (id) => {
        selected = id;
        showEvidence();
        revealWorkbench();
      });
      currentDiagram = drawn.diagram;
      figure.replaceChildren(currentDiagram);
      workspace.hidden = false;
      structures.hidden = false;
      structures.replaceChildren(el('h2', {}, '本命結構對照'),
        el('p', {}, '以下保留各生辰引擎的盤面與候選，供兩張本命盤並列查閱。'),
        ...result.structures.map(structureDetail));
      renderHighlights(result);
      showEvidence(true);
      exportButton.disabled = false;
      status.textContent = '';
      animation = new AbortController();
      // 成形：A、B 先在研究中心落位，紅線束由內向外拉出，體系節點隨後點亮。
      const layers = [...drawn.seals, drawn.hub, ...drawn.strands, ...drawn.nodes];
      const strandStart = 3;
      const nodeStart = strandStart + drawn.strands.length;
      const motion = diagramMotion(layers, animation.signal, { replay: '重播紅線成形', skip: '跳過紅線成形' }, (layer, index) => {
        if (index < 2) return layer.animate([{ opacity: 0, transform: `translateX(${index ? 22 : -22}px)` }, { opacity: 1, transform: 'none' }],
          { delay: index * 160, duration: 420, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
        if (index < strandStart) return layer.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 0, duration: 260, fill: 'backwards' });
        if (index < nodeStart) {
          const order = index - strandStart;
          // 線段長 1、間隔 3，起點偏移略大於 1，零長度時不留下圓頭端點。
          return layer.classList.contains('is-blocked')
            ? layer.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 520 + order * 90, duration: 420, fill: 'backwards' })
            : layer.animate([{ strokeDasharray: '1 3', strokeDashoffset: 1.05 }, { strokeDasharray: '1 3', strokeDashoffset: 0 }],
              { delay: 520 + order * 90, duration: 560, fill: 'backwards', easing: 'ease-out' });
        }
        const order = index - nodeStart;
        return layer.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }],
          { delay: 860 + order * 90, duration: 380, fill: 'backwards', easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
      });
      motionControls.replaceChildren(motion.controls);
      if (nextPair !== pairKey && shouldPlay(`red-thread:${pair.a.id}:${pair.b.id}`)) motion.start();
      pairKey = nextPair;
    } catch {
      if (!controller.signal.aborted && !signal.aborted) status.textContent = '研究資料無法整理。請重新選擇人物後再試。';
    } finally {
      if (request === controller) request = null;
    }
  }

  function exportStudy() {
    const pair = bond.pairProfiles;
    if (!pair || !study || !currentDiagram) return;
    const result = study;
    // 匯出固定使用成形後的圖，避免截到正在播放的透明圖層。
    for (const node of currentDiagram.querySelectorAll('*')) node.getAnimations().forEach((motion) => motion.finish());
    const diagram = standaloneSvg(currentDiagram);
    const research = researchExport(result, evidence, topic, bond.current.topic);
    const relation = bond.current.saved.find((item) => samePeople(item, { aId: pair.a.id, bId: pair.b.id }))?.relation;
    openBondExport({ title: '匯出紅線研究所', filename: 'oracle-lab-red-thread', signal, returnFocus: exportButton,
      diagram: () => diagram,
      snapshot: () => ({ system: '紅線研究所', ...pair, topic: bond.current.topic, relation,
        research, availability: research.data.availability, limitations: labLimitations }),
    });
  }

  bond.addEventListener('change', () => { void compute(); }, { signal });
  store.addEventListener('change', () => { void compute(); }, { signal });
  signal.addEventListener('abort', () => { request?.abort(); animation?.abort(); }, { once: true });
  void compute();
  return root;
}
