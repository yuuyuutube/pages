import { href } from '../../app/config.js';
import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { yearPicker } from '../../ui/calendar-fields.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { picker } from '../../ui/fields.js';
import { bodygraph } from './bodygraph.js';
import { lifeCycles } from './cycles.js';
import { authorities, bodyNames, centerData } from './data.js';
import { calculateHumanDesign, gateAt, transitAt } from './engine.js';
import { channelMeanings, gateMeanings } from './knowledge.js';
import { chartGates, connectionChannels, transitOverlay } from './overlays.js';

/** @typedef {import('./engine.js').Chart} Chart */
/** @typedef {import('./engine.js').Activation} Activation */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

const meanings = /** @type {const} */ ({
  electromagnetic: ['電磁', '兩人各帶一端，合在一起才接成完整通道。'],
  companionship: ['陪伴', '兩人各自都有這條完整通道，可能比較容易辨識彼此的做法。'],
  dominance: ['支配', '一方有完整通道，另一方沒有啟動其中的任何一端。'],
  compromise: ['妥協', '一方有完整通道，另一方只有其中一端。'],
});

/** @param {string} title @param {...(HTMLElement | null)} contents */
const panel = (title, ...contents) => el('details', { class: 'paper hd-more hd-addendum' }, el('summary', {}, title), ...contents);

/** @param {number} instant @param {boolean} [estimate] */
const timeLabel = (instant, estimate = false) => new Date(instant).toISOString().replace('T', ' ').slice(0, estimate ? 10 : 16) + ' UTC';

/** @param {Activation[]} first @param {Activation[]} second @param {string} labelA @param {string} labelB */
function overlayMap(first, second, labelA, labelB) {
  const review = el('p', { class: 'hd-meta', 'aria-live': 'polite' }, '點中心或閘門號碼可查看啟動來源。');
  const left = new Set(first.map(({ gate }) => gate));
  const right = new Set(second.map(({ gate }) => gate));
  const graph = bodygraph({ personality: first, design: second }, (id, gate) => {
    const displayGate = gate ?? 0;
    graph.display('both', id, displayGate);
    if (gate == null) {
      review.textContent = centerData[id].name;
      return;
    }
    const sources = [left.has(gate) ? labelA : '', right.has(gate) ? labelB : ''].filter(Boolean).join('、');
    const entry = gateMeanings[/** @type {keyof typeof gateMeanings} */ (gate)];
    review.textContent = `${gate} 號閘門 · ${entry?.title ?? ''}${sources ? ' · ' + sources : ' · 未啟動'}。`;
  });
  graph.node.setAttribute('aria-label', `${labelA}與${labelB}的九中心疊圖`);
  graph.display('both', 'head', 0);
  const legend = el('div', { class: 'hd-overlay-legend' }, el('span', { 'data-tone': 'personality' }, labelA),
    el('span', { 'data-tone': 'design' }, labelB), el('span', { 'data-tone': 'both' }, '雙方皆啟動'));
  return el('div', { class: 'hd-overlay-map' }, legend, graph.node, review);
}

/** @param {ReturnType<typeof connectionChannels>[number]['channel']} channel */
function channelTitle(channel) {
  const key = channel.gates.join('–');
  const swapped = [...channel.gates].reverse().join('–');
  const meaning = channelMeanings[/** @type {keyof typeof channelMeanings} */ (key)]
    ?? channelMeanings[/** @type {keyof typeof channelMeanings} */ (swapped)];
  return `${channel.gates.join('–')}${meaning ? ' · ' + meaning.title : ''}`;
}

/** @param {Chart} chart @param {number} instant */
function transitContent(chart, instant) {
  const result = transitOverlay(chart, transitAt(instant));
  const activated = [...chart.personality, ...chart.design];
  return el('div', { class: 'hd-overlays' }, overlayMap(activated, result.moving, '本命', '行運'),
    el('div', {}, el('p', {}, `行運時點 · ${timeLabel(instant)}`),
      el('p', {}, result.newCenters.length
        ? `新增定義中心 · ${result.newCenters.map((id) => centerData[id].name).join('、')}` : '這個時刻的疊圖沒有新增定義中心。'),
      result.graph.authority !== chart.authority ? el('p', { class: 'hd-meta' },
        `疊圖權威對照 · ${authorities[chart.authority].name} → ${authorities[result.graph.authority].name}`) : null,
      el('h4', {}, '行運接通的通道'),
      result.newChannels.length ? el('ul', { class: 'hd-overlay-list' },
        ...result.newChannels.map(({ channel, left, right }) => el('li', {}, el('strong', {}, channelTitle(channel)),
          el('p', {}, left.length ? `本命 ${left.join('、')} · 行運補 ${right.filter((gate) => !left.includes(gate)).join('、')}`
            : `行運啟動 ${right.join('、')} · 兩端皆來自行運`)))) : el('p', {}, '這個時刻沒有接通新的通道。'),
      el('details', {}, el('summary', {}, '行運星體閘門'),
        el('ul', { class: 'hd-overlay-list' }, ...result.moving.map(({ id, gate, line, nearBoundary }) => el('li', {},
          `${bodyNames[id]} · ${gate}.${line}${nearBoundary ? ' · 近爻界' : ''}`))))));
}

/** @param {Chart} chart @param {AbortSignal} signal */
export function transitPanel(chart, signal) {
  const now = new Date().toISOString();
  const date = datePicker('行運日期（UTC）', { value: now.slice(0, 10), signal, minYear: firstYear, maxYear: lastYear, utc: true });
  const clock = timePicker('行運時分（UTC）', { value: now.slice(11, 16), signal });
  const output = el('div', { 'aria-live': 'polite' });
  const form = el('form', { class: 'inline-tools hd-overlay-fields' }, date.node, clock.node,
    el('button', { class: 'button outline', type: 'submit' }, '查看行運疊圖'));
  function render() {
    const instant = Date.parse(`${date.value}T${clock.value}:00Z`);
    output.replaceChildren(Number.isFinite(instant) ? transitContent(chart, instant)
      : el('p', { role: 'alert', class: 'form-error' }, '請填有效的日期與時分。'));
  }
  const section = panel('行運閘門疊圖',
    el('p', { class: 'hd-meta' }, '行運層取指定時刻的 13 組星體定位。可在同一張圖查看行運補上的半條通道、全由行運啟動的通道及新增中心。'),
    form, output);
  section.addEventListener('toggle', () => { if (section.open && !output.hasChildNodes()) render(); }, { signal });
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
  return section;
}

/** @param {Chart} chart @param {number} birth @param {AbortSignal} signal */
export function cyclesPanel(chart, birth, signal) {
  const birthYear = new Date(birth).getUTCFullYear();
  let year = Math.max(birthYear, new Date().getUTCFullYear());
  let request = 0;
  const output = el('div', { 'aria-live': 'polite' });
  const selectedPass = el('div', { class: 'hd-cycle-chart' });
  const selector = yearPicker('選擇太陽回歸年份', String(year), (value) => { year = Number(value); void render(); }, signal, birthYear, 2160);
  const view = panel('人生週期與回歸',
    el('p', { class: 'hd-meta' }, '以這張候選圖的出生時刻為基準。逆行可能讓一個週期有多次精確交會。凱龍以 JPL 五日黃經樣本內插並以日期呈現。'),
    selector.node, output, selectedPass);
  async function render() {
    const current = ++request;
    output.textContent = '正在核對回歸日期…';
    selectedPass.replaceChildren();
    try {
      const data = await lifeCycles(birth, year);
      if (current !== request || signal.aborted) return;
      output.replaceChildren(...data.map(({ name, about, target, estimated, missing, passes }) => el('section', {},
        el('h4', {}, name), el('p', { class: 'hd-meta' }, about),
        target === null ? el('p', { role: 'alert', class: 'form-error' }, missing)
          : el('p', { class: 'hd-meta' }, `目標黃經 ${target.toFixed(3)}°${estimated ? ' · 凱龍星曆估算' : ' · ' + gateAt(target).gate + ' 號閘門'}`),
        target === null ? null : passes.length ? el('ul', { class: 'hd-overlay-list' }, ...passes.map(({ instant, direction }) => {
          const show = el('button', { type: 'button', class: 'button outline' }, estimated ? '看估算時刻疊圖' : '查看此時的疊圖');
          show.addEventListener('click', () => {
            selectedPass.replaceChildren(el('h4', { tabindex: -1 }, name), transitContent(chart, instant));
            selectedPass.querySelector('h4')?.focus();
          });
          return el('li', {}, el('strong', {}, timeLabel(instant, estimated)), el('span', {}, ` · ${direction}`), show);
        })) : el('p', {}, '在本站設定的查詢時段內未找到精確交會。'))));
    } catch (error) {
      if (current !== request || signal.aborted) return;
      output.replaceChildren(el('p', { role: 'alert', class: 'form-error' }, error instanceof Error ? error.message : '暫時無法計算星體週期。'));
    }
  }
  view.addEventListener('toggle', () => { if (view.open && !output.hasChildNodes()) void render(); }, { signal });
  return view;
}

/** @param {Chart} chart @param {Profile} profile @param {Profile[]} choices @param {AbortSignal} signal */
export function partnerPanel(chart, profile, choices, signal) {
  const partners = choices.filter(({ id }) => id !== profile.id);
  if (!partners.length) return panel('雙人連線與合圖', el('p', {}, '新增另一張生辰卡，即可比對兩人各自有哪一端閘門。'),
    el('a', { class: 'button outline', href: href('profiles') + '/new' }, '新增生辰卡'));
  const result = el('div', { 'aria-live': 'polite' });
  const candidates = el('div');
  const first = chartGates(chart);
  const select = picker('第二張人類圖生辰卡', partners.map(({ id, nickname }) => ({ value: id, label: nickname })), '', (id) => {
    candidates.replaceChildren();
    const person = partners.find((item) => item.id === id);
    if (!person) return;
    try {
      const { candidates: charts, warnings } = calculateHumanDesign(person.birth);
      if (warnings.length) candidates.append(el('p', { class: 'hd-meta' }, warnings.join(' ')));
      if (charts.length > 1) candidates.append(picker('第二人人類圖候選', charts.map(({ chart }, i) =>
        ({ value: String(i), label: `候選 ${i + 1} · 人生角色 ${chart.profile.join('/')}` })), '0',
      (value) => render(charts[Number(value)].chart, person.nickname), signal).node);
      render(charts[0].chart, person.nickname);
    } catch (error) {
      result.replaceChildren(el('p', { role: 'alert', class: 'form-error' }, error instanceof Error ? error.message : '無法疊合這兩張人類圖。'));
    }
  }, signal);

  /** @param {Chart} other @param {string} label */
  function render(other, label) {
    const channels = connectionChannels(first, chartGates(other));
    result.replaceChildren(el('div', { class: 'hd-overlays' },
      overlayMap([...chart.personality, ...chart.design], [...other.personality, ...other.design], profile.nickname, label),
      el('div', {}, ...Object.entries(meanings).map(([key, [title, explanation]]) => {
        const found = channels.filter(({ kind }) => kind === key);
        return el('details', {}, el('summary', {}, `${title} · ${found.length} 條`), el('p', {}, explanation),
          el('ul', { class: 'hd-overlay-list' }, ...found.map(({ channel, left, right }) =>
            el('li', {}, el('strong', {}, channelTitle(channel)),
              el('p', { class: 'hd-meta' }, `${profile.nickname} ${left.join('、') || '無'} · ${label} ${right.join('、') || '無'}`)))));
      }))));
  }

  return panel('雙人連線與合圖', el('p', { class: 'hd-meta' }, `第一人為${profile.nickname}。疊圖顏色可辨識每個閘門來自哪一張圖。`), select.node, candidates, result);
}
