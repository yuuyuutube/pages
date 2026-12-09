// Stage 06 個人命理總覽：一張生辰卡，並列生辰篇各體系的本命結構。
import { href } from '../../app/config.js';
import { displayDate } from '../../core/profiles-model.js';
import { samplingNote } from '../../core/rarity.js';
import { button, iconButton } from '../../ui/buttons.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el, idFor } from '../../ui/dom.js';
import { segments } from '../../ui/fields.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { npcTip, speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { openOracleExport } from './exports.js';
import { auditLabel, statusLabel } from './labels.js';
import { buildOverview, gapMatrix, requirementsOf, unitHighlights } from './model.js';
import { mappingVersion, sharedLimit, unmapped } from './topics.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('./model.js').Overview} Overview */
/** @typedef {import('./model.js').Entry} Entry */

const rings = /** @type {const} */ ([
  { id: 'date', label: '只需日期' },
  { id: 'time', label: '需要時間' },
  { id: 'place', label: '需要時間與地點' },
]);

/** 三圈半徑（星圖寬度的百分比）。 */
const radii = [22, 35, 46];
const offsets = [0, Math.PI / 4, 0];
/** 星圖上的短名，避免長名互相重疊。 */
const mapName = /** @type {Record<string, string>} */ ({ maya: '瑪雅曆', dreamspell: 'Dreamspell', 'seven-luminaries': '七政四餘' });

/** @param {Entry} entry */
const ringOf = (entry) => {
  const needs = requirementsOf(entry.system);
  return needs.includes('place') ? 'place' : needs.includes('time') ? 'time' : 'date';
};

/** 命理星圖：生辰卡在中心，體系依所需資料排成三圈。 @param {Overview} overview @param {Profile} profile @param {AbortSignal} signal */
function starMap(overview, profile, signal) {
  const nodes = rings.flatMap((ring, depth) => {
    const members = overview.entries.filter((entry) => ringOf(entry) === ring.id);
    return members.map((entry, i) => {
      const angle = (i / members.length) * Math.PI * 2 - Math.PI / 2 + offsets[depth];
      const radius = radii[depth];
      const node = el('a', {
        class: 'oracle-node', href: `#oracle-${entry.id}`, 'data-status': entry.reading.status, 'data-ring': ring.id,
        style: `left: ${(50 + Math.cos(angle) * radius).toFixed(2)}%; top: ${(50 + Math.sin(angle) * radius).toFixed(2)}%`,
        'aria-label': `${entry.name}，${statusLabel[entry.reading.status]}`,
      }, mapName[entry.id] ?? entry.name);
      node.addEventListener('click', (event) => {
        event.preventDefault();
        const card = document.getElementById(`oracle-${entry.id}`);
        card?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        card?.focus({ preventScroll: true });
      });
      return { node, depth };
    });
  });
  const center = el('div', { class: 'oracle-core' }, el('strong', {}, profile.nickname), el('span', {}, displayDate(profile.birth.date)));
  const orbits = rings.map((ring, depth) => el('span', { class: 'oracle-orbit', style: `--r: ${radii[depth] * 2}%`, 'aria-hidden': 'true' }));
  const ringLabels = rings.map((ring, depth) => el('span', { class: 'oracle-ring-label', 'data-ring': ring.id, 'aria-hidden': 'true' }, `第 ${depth + 1} 圈 · ${ring.label}`));
  const map = el('nav', { class: 'oracle-map', 'aria-label': '命理星圖：依所需資料排成三圈，點選跳到體系卡' }, ...orbits, center, ...ringLabels, ...nodes.map(({ node }) => node));
  const motion = diagramMotion([center, ...nodes.map(({ node }) => node)], signal, { replay: '重播命理星圖', skip: '跳過命理星圖動畫' },
    (node, i) => node.animate([{ opacity: 0, scale: '.6' }, { opacity: node.dataset.status === 'unavailable' ? .55 : 1, scale: '1' }],
      { delay: i * 70, duration: 320, fill: 'backwards', easing: 'ease-out' }));
  const legend = el('ul', { class: 'oracle-legend' },
    ...rings.map((ring, depth) => el('li', {}, `第 ${depth + 1} 圈 · ${ring.label}`)),
    el('li', { class: 'is-dashed' }, '虛線：這張生辰卡目前不可算'));
  return { section: el('section', { class: 'paper oracle-map-card', 'aria-label': '命理星圖' },
    el('div', { class: 'oracle-heading' }, el('h2', {}, '命理星圖'), motion.controls), map, legend), motion };
}

/** @param {Overview} overview @param {() => void} edit */
function missingNotice(overview, edit) {
  const { time, approximate, place, parameter } = overview.missing;
  const items = [time && '出生時間', place && '出生地經緯度', parameter && '傳統排盤參數'].filter(Boolean);
  if (!items.length && !approximate) return null;
  return el('section', { class: 'paper oracle-notice', role: 'note' },
    el('p', {}, items.length ? `這張生辰卡還沒有${items.join('、')}，部分體系只能列候選或不可算。` : '',
      approximate ? '出生時間是約略值，各引擎會依自己的規則列出候選。' : ''),
    button('補資料', 'outline', edit));
}

/** @param {Entry} entry */
function systemCard(entry) {
  const { system, reading } = entry;
  const heading = el('h3', {}, system.name);
  const facts = reading.facts.map(({ label, value, basis, primary, note, pending }) => ({
    label, basis, primary, note: [note, pending ? '待對照' : ''].filter(Boolean).join(' · ') || undefined, value,
  }));
  return el('article', { class: 'paper oracle-system', id: `oracle-${entry.id}`, tabindex: '-1', 'data-status': reading.status, 'aria-labelledby': heading.id = idFor('oracle-system') },
    el('header', {}, heading,
      el('span', { class: `oracle-chip status-${reading.status}` }, statusLabel[reading.status]),
      el('span', { class: `oracle-chip audit-${system.audit}`, title: system.auditNote }, auditLabel[system.audit])),
    facts.length ? headlineCard({ title: '本命核心事實', facts, className: 'oracle-facts' }) : null,
    ...reading.notes.map((note) => el('p', { class: 'oracle-note' }, note)),
    el('p', { class: 'oracle-meta' },
      reading.ruleset ? `規則 ${reading.ruleset.id} ${reading.ruleset.version} · ` : '', system.auditNote),
    el('a', { class: 'button outline', href: href(system.route) }, `開啟${system.route === 'maya' && system.id === 'dreamspell' ? '瑪雅曆（Dreamspell）' : system.name}單元`));
}

/** @param {Overview} overview */
function topicView(overview) {
  const panel = el('div', { class: 'oracle-topic-panel', 'aria-live': 'polite' });
  /** @param {string} id */
  const show = (id) => {
    const topic = overview.topics.find((item) => item.id === id) ?? overview.topics[0];
    const coverage = { multi: `${topic.systems} 個體系提到`, single: '只有一個體系提到', none: '這張生辰卡目前沒有體系談到' }[topic.coverage];
    panel.replaceChildren(el('p', { class: 'oracle-coverage', 'data-coverage': topic.coverage }, coverage),
      ...(topic.items.length ? [el('ul', { class: 'oracle-topic-items' }, ...topic.items.map((item) => el('li', {},
        el('small', {}, item.systemName), el('strong', {}, `${item.label}：${item.value}`),
        el('p', {}, item.reason, item.limit ? ` ${item.limit}` : ''),
        el('a', { href: item.source.url, target: '_blank', rel: 'noopener noreferrer' }, item.source.title))))] : []));
  };
  const choose = segments('主題', overview.topics.map(({ id, label, systems }) => ({ value: id, label: `${label}${systems ? ` ${systems}` : ''}` })), overview.topics[0].id, show);
  show(overview.topics[0].id);
  return el('section', { class: 'paper oracle-topics', 'aria-label': '主題索引' },
    el('h2', {}, '主題索引'),
    el('p', { class: 'oracle-meta' }, `映射 v${mappingVersion}。${sharedLimit}`),
    choose, panel,
    el('p', { class: 'oracle-meta' }, ...Object.entries(unmapped).map(([id, text]) => `${overview.entries.find((entry) => entry.id === id)?.name ?? id}未映射：${text}`)));
}

/** @param {Overview} overview */
function lineageView(overview) {
  if (!overview.lineages.length) return null;
  return el('section', { class: 'paper oracle-lineage', 'aria-label': '同源標記' },
    el('h2', {}, '同源標記'),
    el('p', { class: 'oracle-meta' }, '下面每一組共用同一個上游。組內結果一致是必然，不代表互相印證。'),
    el('ul', {}, ...overview.lineages.map(({ label, note, systems }) => el('li', {}, el('strong', {}, label), el('span', {}, systems.join('、')), el('p', {}, note)))));
}

/** @param {Overview} overview @param {Profile} profile */
function gapView(overview, profile) {
  const body = el('div', { class: 'oracle-gap-body' });
  const details = el('details', { class: 'paper oracle-gaps' }, el('summary', {}, '資料缺口與候選'), body);
  details.addEventListener('toggle', () => {
    if (!details.open || body.childElementCount) return;
    const matrix = gapMatrix(profile.birth, overview.entries);
    const effectText = { unavailable: '不可算', lost: '不可算：', candidates: '變成候選：', current: '目前：', none: '不受影響' };
    body.replaceChildren(
      el('p', { class: 'oracle-meta' }, '這張表是把生辰卡的某一項拿掉後實際重算各引擎得到的，不是手寫的對照表。已經缺的項目顯示目前狀態。'),
      el('div', { class: 'oracle-gap-scroll' }, el('table', { class: 'oracle-gap-table' },
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '體系'), ...matrix.map(({ label, present }) => el('th', { scope: 'col' }, present ? label : `${label}（目前）`)))),
        el('tbody', {}, ...overview.entries.map((entry, row) => el('tr', {}, el('th', { scope: 'row' }, entry.name),
          ...matrix.map(({ rows }) => {
            const { effect } = rows[row];
            return el('td', { 'data-effect': effect.kind }, effectText[effect.kind], effect.items.join('、'));
          })))))),
      ...(overview.sensitivity.length ? [el('div', { class: 'oracle-sensitivity' }, el('h3', {}, '目前有候選的項目'),
        el('p', { class: 'oracle-meta' }, '沿用各引擎自己的候選輸出。候選可能來自出生時間、交節或換宿的邊界，或缺少傳統排盤參數。'),
        el('ul', {}, ...overview.sensitivity.flatMap(({ name, facts }) => facts.map(({ label, values }) =>
          el('li', {}, el('strong', {}, `${name} · ${label}`), el('span', {}, values.join('、')))))))] : []));
  });
  return details;
}

/** @param {Overview} overview */
function sourcesView(overview) {
  return el('details', { class: 'paper oracle-sources' }, el('summary', {}, '各體系規則與參考資料'),
    ...overview.entries.filter(({ reading }) => reading.sources.length).map(({ name, reading }) => el('section', {},
      el('h3', {}, name), el('ul', {}, ...reading.sources.map(({ title, url }) => el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, title)))))));
}

/** @param {Overview} overview @param {Profile} profile @param {AbortSignal} signal */
function resultView(overview, profile, signal) {
  const highlightSlot = el('div', { class: 'oracle-highlights' });
  void unitHighlights(profile, overview.entries).then((items) => {
    if (signal.aborted) return;
    highlightSlot.replaceChildren(highlightSection({
      title: '各單元亮點', lead: '每個體系最多一則，按抽樣比例由少到多排列。結果有候選的體系不取亮點。',
      items: items.map((item) => ({ system: item.system, name: item.name, title: item.title, rarity: item.rarity, onShow: () => { location.hash = href(item.route); } })),
      footnote: rarityFootnote('各單元', items[0]?.rarity.pairs ?? 10000, samplingNote),
    }));
  });
  const map = starMap(overview, profile, signal);
  const grid = el('div', { class: 'oracle-grid' }, ...overview.entries.map(systemCard));
  return { node: el('div', { class: 'oracle-result' }, map.section, topicView(overview), highlightSlot,
    el('section', { 'aria-label': '體系總覽板' }, el('h2', { class: 'oracle-section-title' }, '體系總覽板'),
      el('p', { class: 'oracle-meta' }, '各體系用自己的術語與尺度並列，不給總分，也不合併成一句結論。'), grid),
    lineageView(overview), gapView(overview, profile), sourcesView(overview)), motion: map.motion };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  /** @type {Profile | undefined} */
  let previous;
  let run = new AbortController();
  const setup = el('section', { class: 'paper oracle-setup' });
  const output = el('div', {});
  const heading = el('h1', { tabindex: '-1' }, '個人命理總覽');
  const node = el('section', { class: 'content-wrap oracle-page' }, el('div', { class: 'page-heading' }, heading), setup, output);
  signal.addEventListener('abort', () => run.abort(), { once: true });
  /** @type {Map<string, Overview>} */
  const cache = new Map();

  function update() {
    const person = store.active;
    if (person === previous && setup.childElementCount) return;
    previous = person;
    run.abort();
    run = new AbortController();
    output.replaceChildren();
    if (!person) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('挑一張生辰卡，我把各個體系的本命結構排在同一頁。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') }, hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }
    const key = `${person.id}:${person.updatedAt}`;
    const overview = cache.get(key) ?? buildOverview(person.birth);
    cache.clear();
    cache.set(key, overview);
    const edit = () => editProfile(store, signal, person, () => editButton);
    const editButton = button('編輯生辰卡', 'outline', edit);
    const exportButton = iconButton('export', '匯出個人命理總覽', () => openOracleExport(overview, person, signal));
    setup.replaceChildren(el('div', {}, el('strong', {}, person.nickname), el('p', { class: 'oracle-meta' }, displayDate(person.birth.date))),
      el('div', { class: 'inline-tools' }, editButton, exportButton));
    const view = resultView(overview, person, run.signal);
    output.replaceChildren(...[missingNotice(overview, edit),
      npcTip('oracle-compare', '各體系的規則不同，並排只是方便對照，不代表彼此互相印證。看不懂的地方，點進各篇可以看完整的說明與出處。'), view.node]
      .filter((item) => item !== null));
    view.motion.start();
  }

  store.addEventListener('change', update, { signal });
  update();
  return { node, focus: heading };
}
