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
import { labEvidence, topicIndex, researchExport } from './research.js';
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

/** @param {Study} study @param {(id: string) => void} choose */
function threadDiagram(study, choose) {
  const diagram = svg('svg', { viewBox: '0 0 420 396', class: 'red-thread-diagram', role: 'group', 'aria-label': '雙人與九個合盤體系的紅線圖' });
  const threads = svg('g', { class: 'red-thread-strands', 'aria-hidden': 'true' });
  const hub = svg('g', { 'aria-hidden': 'true', class: 'red-thread-hub' });
  const seals = /** @type {const} */ (['a', 'b']).map((side, index) => {
    const glyph = personGlyph(side, 36);
    glyph.setAttribute('x', String(152 + 80 * index));
    glyph.setAttribute('y', '28');
    return glyph;
  });
  hub.append(svg('path', { d: 'M170 64Q170 92 210 108M250 64Q250 92 210 108' }),
    svg('circle', { cx: 210, cy: 108, r: 5 }));
  const nodes = study.systems.map(({ id, name, state }, index) => {
    const x = 80 + (index % 3) * 130;
    const y = 162 + Math.floor(index / 3) * 93;
    const group = svg('g', { class: `red-thread-node is-${state}`, role: 'button', tabindex: 0,
      'aria-label': `${name}，${stateLabel[state]}`, 'aria-pressed': 'false', 'data-system': id });
    // 每道弧線代表一個可查詢的體系，點線保留部分可用或缺資料的狀態。
    threads.append(svg('path', { class: `is-${state}`, 'data-thread': id,
      d: `M210 108 C${210 + (x - 210) * .22} ${114 + (y - 162) * .52} ${x} ${y - 46} ${x} ${y}` }));
    group.append(svg('rect', { x: x - 58, y: y - 19, width: 116, height: 52, rx: 4 }),
      svg('text', { x, y: y + 1, class: 'red-thread-system-name' }, name),
      svg('text', { x, y: y + 21, class: 'red-thread-system-state' }, stateLabel[state]));
    group.addEventListener('click', () => choose(id));
    group.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      choose(id);
    });
    return group;
  });
  diagram.append(threads, hub, ...seals, ...nodes);
  return { diagram, threads, hub, seals, nodes };
}

/** @param {string} source */
function sourceLink(source) {
  const url = source.match(/https:\/\/\S+$/)?.[0];
  return url ? el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, source.slice(0, -url.length).trim() || url) : source;
}

/** @param {Evidence} entry */
function evidenceRow({ signal, mappings }) {
  return el('details', { class: 'red-thread-evidence' },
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
  const heading = el('h2', { id: idFor('red-thread-evidence'), tabindex: -1 }, '證據工作台');
  const evidencePanel = el('div', { class: 'red-thread-results' });
  const structures = el('section', { class: 'paper red-thread-structures' });
  const workspace = el('div', { class: 'red-thread-workspace', hidden: true },
    el('section', { class: 'paper red-thread-atlas' }, el('h2', {}, '雙人紅線圖'),
      el('p', {}, '選取體系查看證據。紅線表示索引，點線表示部分可用或資料不足。'), figure, overview),
    el('section', { class: 'paper red-thread-workbench', 'aria-labelledby': heading.id }, heading, evidencePanel));
  const root = el('div', { class: 'red-thread-lab' }, selector.node,
    el('div', { class: 'paper red-thread-toolbar' }, topicPicker.node, date.node, exportButton, motionControls),
    el('p', { class: 'red-thread-caption' }, '研究日期僅供週期使用。各體系的訊號沿用原始算法，沒有跨體系總分。'),
    status, workspace, structures);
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
    for (const node of currentDiagram?.querySelectorAll('[data-system]') ?? []) {
      const id = node.getAttribute('data-system');
      node.setAttribute('aria-pressed', String(id === chosen.id));
      const highlight = id === chosen.id || (topic !== 'all' && matching.some((item) => item.id === id));
      currentDiagram?.querySelector(`[data-thread="${id}"]`)?.classList.toggle('is-highlighted', highlight);
    }
    evidencePanel.replaceChildren(...systemDetail(chosen, evidence, topic));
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
      const drawn = threadDiagram(result, (id) => { selected = id; showEvidence(); });
      currentDiagram = drawn.diagram;
      figure.replaceChildren(currentDiagram);
      workspace.hidden = false;
      structures.hidden = false;
      structures.replaceChildren(el('h2', {}, '本命結構對照'),
        el('p', {}, '以下保留各生辰引擎的盤面與候選，供兩張本命盤並列查閱。'),
        ...result.structures.map(structureDetail));
      showEvidence(true);
      exportButton.disabled = false;
      status.textContent = '';
      animation = new AbortController();
      const motion = diagramMotion([...drawn.seals, drawn.hub, ...drawn.nodes, drawn.threads], animation.signal,
        { replay: '重播紅線成形', skip: '跳過紅線成形' }, (layer, index) => layer.animate(
          [{ opacity: 0, transform: index < 2 ? `translateX(${index ? 16 : -16}px)` : 'scale(.97)' },
            { opacity: 1, transform: 'none' }],
          { delay: index < 3 ? index * 190 : index === 12 ? 1040 : 510 + (index - 3) * 55, duration: 320, fill: 'backwards', easing: 'ease-out' }));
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
