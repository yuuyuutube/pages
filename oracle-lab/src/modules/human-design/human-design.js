import { cyclesPanel, partnerPanel, transitPanel } from './extra-view.js';
import { href } from '../../app/config.js';
import { displayDate } from '../../core/profiles-model.js';
import { iconButton } from '../../ui/buttons.js';
import { timePicker } from '../../ui/date-time-picker.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { picker, segments } from '../../ui/fields.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { bodygraph, layerGates } from './bodygraph.js';
import { bodyNames, centerData, centerIds, channels, gateHexagrams, streams, types } from './data.js';
import { approximateWindow, calculateHumanDesign } from './engine.js';
import { openHumanDesignExport } from './exports.js';
import { channelMeanings, gateMeanings, knowledgeSources } from './knowledge.js';
import { centerSummary, cycleTimeline, highlightBlock, nearChannels, overviewCard, profileGrid, sensitivityCard } from './overview-view.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('./data.js').CenterId} CenterId */
/** @typedef {import('./data.js').Layer} Layer */
/** @typedef {import('./data.js').Stream} Stream */
/** @typedef {import('./engine.js').Chart} Chart */
/** @typedef {import('./engine.js').HumanDesignResult} HumanDesignResult */

const centerName = (/** @type {CenterId} */ id) => centerData[id].name;

/** @param {Chart} chart @param {Stream} stream */
function activationList(chart, stream) {
  return el('section', { class: 'hd-activation-column', 'aria-label': `${streams[stream]}星體定位` },
    el('h3', {}, streams[stream]),
    el('ul', {}, ...chart[stream].map(({ id, gate, line, longitude, nearBoundary }) => el('li', {},
      el('span', {}, bodyNames[id]), el('strong', { class: 'hd-activation-code', 'data-tone': stream }, `${gate}.${line}`),
      el('span', { class: 'hd-meta' }, `${longitude.toFixed(2)}°${nearBoundary ? ' · 近爻界' : ''}`)))));
}

/** @param {Chart} chart */
function channelList(chart) {
  const defined = new Set(chart.definedChannels.map(({ key }) => key));
  const active = layerGates(chart, 'both');
  return el('details', { class: 'paper hd-more' }, el('summary', {}, `通道 · ${defined.size}／${channels.length} 有定義`),
    el('p', {}, '兩端閘門都啟動時，通道才有定義。以下可查看所有通道在人類圖中的主題。'),
    el('ul', { class: 'hd-channel-list' }, ...channels.map(({ key, gates, centers }) => {
      const meaning = channelMeanings[key];
      const connected = defined.has(key);
      const lit = gates.filter((gate) => active(gate) !== 'inactive');
      const status = connected ? '已定義' : lit.length ? '單端啟動' : '未啟動';
      // 單端啟動時，把啟動那一端的閘門號碼換成人格／設計／兩側的顏色。
      const label = connected || !lit.length ? [key] : gates.flatMap((gate, index) => {
        const tone = active(gate);
        const text = tone === 'inactive' ? String(gate) : el('span', { class: 'hd-channel-end', 'data-tone': tone,
          title: `閘門 ${gate}：${tone === 'both' ? '兩側' : streams[tone]}啟動` }, String(gate));
        return index ? ['–', text] : [text];
      });
      return el('li', { 'data-defined': String(connected) },
        el('div', { class: 'hd-channel-heading' }, el('h3', {}, ...label, ' · ', meaning.title),
          el('small', {}, status)),
        el('p', { class: 'hd-meta' }, centers.map(centerName).join(' ↔ ')),
        el('p', { class: 'hd-channel-meaning' }, meaning.text));
    })));
}

/** @param {Chart} chart @param {AbortSignal} signal @param {{ birth: number; certain: boolean }} context */
function chartView(chart, signal, context) {
  /** @type {Layer} */
  let layer = 'both';
  /** @type {CenterId} */
  let selected = 'identity';
  let chosenGate = centerData[selected].gates.find((gate) => layerGates(chart, layer)(gate) !== 'inactive') ?? centerData[selected].gates[0];
  const graphic = bodygraph(chart, selectCenter);
  const motion = diagramMotion(graphic.layers, signal, { replay: '重播人類圖', skip: '跳過人類圖動畫' });
  const centerDetail = el('div', { class: 'hd-center-detail' });
  const gateDetail = el('div', { class: 'hd-gate-detail', 'aria-live': 'polite' });
  const state = el('p', { class: 'hd-meta' });
  const layerPicker = segments('顯示方式', Object.entries(streams).map(([value, label]) => ({ value, label })), layer, (value) => {
    if (value !== 'both' && value !== 'personality' && value !== 'design') return;
    layer = value;
    showCenter();
  });
  const centerControls = centerIds.map((id) => {
    const control = el('button', { type: 'button', class: 'button outline' }, centerData[id].short);
    control.addEventListener('click', () => selectCenter(id));
    return { id, control };
  });

  /** @param {CenterId} id @param {number} [gate] */
  function selectCenter(id, gate) {
    if (gate !== undefined) {
      selected = id;
      chosenGate = gate;
    } else if (selected !== id) {
      selected = id;
      const tone = layerGates(chart, layer);
      chosenGate = centerData[id].gates.find((gate) => tone(gate) !== 'inactive') ?? centerData[id].gates[0];
    }
    showCenter();
  }

  function showCenter() {
    const center = centerData[selected];
    const tone = layerGates(chart, layer);
    const defined = channels.some(({ gates, centers }) =>
      centers.includes(selected) && gates.every((gate) => tone(gate) !== 'inactive'));
    centerControls.forEach(({ id, control }) => {
      control.setAttribute('aria-pressed', String(id === selected));
      control.dataset.defined = String(chart.definedCenters.includes(id));
    });
    state.textContent = `${streams[layer]}層顯示 · ${defined ? '此層有完整通道' : '此層未形成完整通道'}`;
    const gates = center.gates.map((gate) => {
      const value = tone(gate);
      const stateLabel = value === 'inactive' ? '未啟動' : value === 'both' ? '兩側啟動' : `${streams[value]}啟動`;
      const control = el('button', { type: 'button', class: 'hd-gate', 'data-tone': value,
        'aria-label': `閘門 ${gate}，${stateLabel}`, 'aria-pressed': String(chosenGate === gate) }, gate);
      control.addEventListener('click', () => {
        chosenGate = gate;
        gates.forEach((button) => button.setAttribute('aria-pressed', String(button === control)));
        showGate();
      });
      return control;
    });
    centerDetail.replaceChildren(el('h3', {}, center.name), state, el('p', {}, center.text),
      el('div', { class: 'hd-gate-grid', role: 'group', 'aria-label': `${center.name}的閘門` }, ...gates));
    showGate();
  }

  function showGate() {
    graphic.display(layer, selected, chosenGate);
    const markers = (/** @type {Stream} */ stream) => chart[stream].filter(({ gate }) => gate === chosenGate)
      .map(({ id, line, nearBoundary }) => el('li', {},
        el('strong', { 'data-tone': stream, class: 'hd-activation-code' }, streams[stream]),
        `${bodyNames[id]} · 第 ${line} 爻`, nearBoundary ? el('small', { class: 'hd-meta' }, '接近爻界') : null));
    const entries = layer === 'both' ? [...markers('personality'), ...markers('design')] : markers(layer);
    const meaning = gateMeanings[chosenGate];
    const related = channels.filter(({ gates }) => gates.includes(chosenGate))
      .map(({ key }) => `${key} ${channelMeanings[key].title}`);
    gateDetail.replaceChildren(el('h3', {}, `閘門 ${chosenGate}`),
      el('p', {}, el('strong', {}, meaning.title)),
      el('p', {}, meaning.text),
      el('p', { class: 'hd-meta' }, `《易經》卦序對照：${gateHexagrams[chosenGate - 1]}`),
      el('p', { class: 'hd-meta' }, `相連通道 · ${related.join('、')}`),
      entries.length ? el('ul', {}, ...entries) : el('p', {}, '此顯示層未啟動這個閘門。'));
  }

  selectCenter(selected);
  const graphGrid = el('div', { class: 'hd-graph-grid' },
      el('div', { class: 'paper hd-graph-panel' },
        el('div', { class: 'hd-toolbar' }, layerPicker, motion.controls), graphic.node,
        el('div', { class: 'hd-key' },
          el('span', { class: 'hd-activation-code', 'data-tone': 'personality' }, '人格'),
          el('span', { class: 'hd-activation-code', 'data-tone': 'design' }, '設計'),
          el('span', { class: 'hd-activation-code', 'data-tone': 'both' }, '兩側啟動'))),
      el('section', { class: 'paper hd-inspect', 'aria-label': '中心與閘門' },
        el('h2', {}, '中心與閘門'),
        el('div', { class: 'hd-center-controls', role: 'group', 'aria-label': '選擇中心' }, ...centerControls.map(({ control }) => control)),
        centerDetail, gateDetail));
  const node = el('div', { class: 'hd-chart' }, overviewCard(chart), graphGrid,
    centerSummary(chart, (id) => {
      selectCenter(id);
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      graphGrid.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    }),
    el('div', { class: 'west-pair-grid' }, nearChannels(chart), sensitivityCard(chart, context.birth)),
    profileGrid(chart),
    el('details', { class: 'paper hd-more' }, el('summary', {}, '人格與設計的星體定位'),
      el('div', { class: 'hd-activations' }, activationList(chart, 'personality'), activationList(chart, 'design'))),
    channelList(chart));
  node.querySelector('.hd-overview')?.after(highlightBlock(chart, node, context.certain));
  return { node, play: motion.start };
}

/** @param {HumanDesignResult} result @param {Profile} profile @param {Profile[]} profiles @param {AbortSignal} signal @param {boolean} animate */
function resultView(result, profile, profiles, signal, animate) {
  let index = 0;
  let animation = new AbortController();
  const section = el('div', { class: 'hd-result' });
  signal.addEventListener('abort', () => animation.abort(), { once: true });
  const exportButton = iconButton('export', '匯出人類圖', () => openHumanDesignExport(result, index, profile, signal));
  const title = el('h2', { tabindex: -1 }, result.completeness === 'complete' ? '你的人類圖' : '候選人類圖');

  const localTime = new Intl.DateTimeFormat('zh-TW', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    timeZone: profile.birth.place.timeZone });
  const options = result.candidates.map(({ chart, example }, i) => ({
    value: String(i),
    label: `候選 ${i + 1} · ${localTime.format(example)} · ${types[chart.type].name} ${chart.profile.join('/')}`,
  }));
  const selection = options.length > 1 ? picker('選擇候選圖', options, '0', (value) => render(Number(value), false), signal).node : null;
  const note = el('div', { class: 'hd-result-meta' });
  const body = el('div');
  section.append(el('div', { class: 'hd-result-head' }, title, exportButton), note);
  if (selection) section.append(selection);
  if (result.warnings.length) section.append(el('ul', { class: 'hd-warnings', 'aria-label': '排圖說明' },
    ...result.warnings.map((warning) => el('li', {}, warning))));
  section.append(body);

  /** @param {number} value @param {boolean} [play] */
  function render(value, play = true) {
    index = value;
    animation.abort();
    animation = new AbortController();
    const { chart, example } = result.candidates[index];
    const time = new Date(example).toISOString();
    const design = new Date(chart.designEpoch).toISOString();
    const utcLabel = (/** @type {string} */ iso) => iso.replace('T', ' ').slice(0, 16);
    note.replaceChildren(el('p', { class: 'hd-meta' },
      `人格 ${utcLabel(time)} UTC · 設計 ${utcLabel(design)} UTC · ${result.ruleset.lunarNodes}`),
    result.range ? el('p', { class: 'hd-meta' },
      `出生地時段 ${result.range.start}–${result.range.end} · ${result.sampleCount} 個取樣點 · ${result.candidates.length} 張候選圖`) : '');
    const view = chartView(chart, animation.signal, { birth: example, certain: result.completeness === 'complete' });
    body.replaceChildren(view.node, cycleTimeline(example, animation.signal),
      transitPanel(chart, animation.signal), cyclesPanel(chart, example, animation.signal), partnerPanel(chart, profile, profiles, animation.signal));
    // 切換候選圖時不重播整段動畫，只換內容。
    if (play) view.play();
  }

  render(0, animate);
  return { section, title };
}

function basics() {
  return el('details', { class: 'paper hd-more hd-basics' }, el('summary', {}, '怎麼讀人類圖'),
    el('p', {}, '人格取出生時刻，設計取太陽黃經回推 88°的時刻。每個星體的黃經對應一個閘門和一爻。'),
    el('p', {}, '一條通道的兩端都啟動時，才定義相連的兩個中心。人生角色由人格太陽和設計太陽的爻數組成。'),
    el('p', {}, '輪迴交叉用來描述生命主題。以人生角色判定右角度、並列或左角度，再對照人格與設計的太陽及地球閘門。'),
    el('ul', { class: 'hd-knowledge-sources', 'aria-label': '人類圖解說參考' },
      ...knowledgeSources.map(({ label, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, label)))));
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  /** @type {Profile | undefined} */
  let previous;
  /** @type {AbortController | undefined} */
  let running;
  const setup = el('div', { class: 'paper hd-setup' });
  const output = el('div', { class: 'hd-output' });
  const page = el('section', { class: 'content-wrap hd-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '人類圖')), setup, output, basics());
  signal.addEventListener('abort', () => running?.abort(), { once: true });

  function update() {
    const profile = store.active;
    if (profile?.id === previous?.id && profile?.updatedAt === previous?.updatedAt && setup.childElementCount) return;
    previous = profile;
    running?.abort();
    output.replaceChildren();
    if (!profile) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('選一張生辰卡，就能查看你的人格與設計。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') },
          hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }
    const exact = profile.birth.time.precision === 'exact';
    const start = timePicker('人類圖起始時分', { signal, clearable: true });
    const end = timePicker('人類圖結束時分', { signal, clearable: true });
    const button = el('button', { type: 'button', class: 'button primary' }, '排人類圖');
    const edit = el('button', { type: 'button', class: 'button outline' }, '編輯生辰卡');
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    edit.addEventListener('click', () => editProfile(store, signal, profile, () => setup.querySelector('.hd-edit button')));
    /** @param {boolean} interactive */
    const draw = (interactive) => {
      running?.abort();
      running = new AbortController();
      output.replaceChildren();
      error.hidden = true;
      try {
        const window = !exact && (start.value || end.value) ? { start: start.value, end: end.value } : null;
        const result = calculateHumanDesign(profile.birth, window);
        const view = resultView(result, profile, store.current.profiles, running.signal, interactive);
        output.replaceChildren(view.section);
        if (interactive) view.title.focus({ preventScroll: true });
      } catch (issue) {
        running.abort();
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡暫時無法排圖。';
        error.hidden = false;
      }
    };
    button.addEventListener('click', () => draw(true));
    const clock = profile.birth.time;
    const description = el('div', {}, el('strong', {}, profile.nickname), el('p', { class: 'hd-meta' },
      `${displayDate(profile.birth.date)} · ${clock.precision === 'unknown' ? '時間不詳' : clock.value}`));
    const tools = el('div', { class: 'inline-tools hd-edit' }, edit, button);
    const timeWindow = el('details', { class: 'hd-window' }, el('summary', {}, '限定出生時間範圍'),
      el('p', { class: 'hd-meta' }, profile.birth.time.precision === 'approximate' ? `可填同一天的起訖。留空時取樣約略時間前後 30 分鐘（${approximateWindow(profile.birth.time)?.start}–${approximateWindow(profile.birth.time)?.end}），與緣分篇相同。` : '可填同一天的起訖。留空時取樣出生地的整天。'),
      el('div', { class: 'inline-tools' }, start.node, end.node));
    setup.replaceChildren(el('div', { class: 'hd-setup-top' }, description, tools), ...(exact ? [] : [timeWindow]), error);
    // 有出生時間與時區時進頁直接排圖；時間不詳仍需先選時段。
    if (clock.precision !== 'unknown' && profile.birth.place.timeZone) draw(false);
  }
  store.addEventListener('change', update, { signal });
  update();
  return { node: page };
}
