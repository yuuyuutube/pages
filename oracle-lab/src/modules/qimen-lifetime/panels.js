import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { button } from '../../ui/buttons.js';
import { datePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { checkbox, picker } from '../../ui/fields.js';
import { palaceAnalysis, topicPalaces } from './analysis.js';
import { chartReader } from './engine.js';
import { southUp } from './view.js';
import { palaceName } from './plate.js';
import { lifetimeStages, scanNatalDates, stageModels } from './timing.js';

/** @typedef {import('./engine.js').Candidate} Candidate */
/** @typedef {import('./engine.js').ZiRule} ZiRule */
/** @typedef {import('./timing.js').StageModel} StageModel */
/** @typedef {import('./timing.js').Anchor} Anchor */

/** @param {Candidate} chart @param {number} palace */
export function palaceFacts(chart, palace) {
  const cell = chart.plate.cells[palace - 1];
  const patterns = palaceAnalysis(cell, chart.plate, chart.pillars[3]).patterns.map(({ name }) => name);
  return [...[cell.star, cell.door, cell.god].filter(Boolean), ...new Set(patterns)].join(' · ');
}

/** @param {Candidate} chart @param {'male'|'female'|null} param @param {(palace: number) => void} show @param {AbortSignal} signal */
export function topicsPanel(chart, param, show, signal) {
  const groups = topicPalaces(chart, param);
  const result = el('div', { class: 'qimen-orbit-summary' });
  const field = picker('選擇人生主題', groups.map(({ name }, i) => ({ value: String(i), label: name })), '0',
    (value) => render(Number(value)), signal);
  /** @param {{ number: number; reasons: string[] }[]} palaces @param {string} name */
  const row = (palaces, name) => el('div', {}, el('h3', {}, name), ...(palaces.length ? [] : [el('p', { class: 'qimen-meta' }, '盤中沒有對應宮位。')]), ...palaces.map(({ number, reasons }) =>
    el('p', {}, button(palaceName(number), 'outline', () => show(number)), ' ',
      el('strong', {}, reasons.join('、')), ' · ', palaceFacts(chart, number))));
  /** @param {number} index */
  function render(index) {
    const group = groups[index];
    result.replaceChildren(el('p', {}, group.basis), ...(group.note ? [el('p', { class: 'qimen-meta qimen-topic-note' }, group.note)] : []),
      row(group.primary, '主宮'), row(group.secondary, '輔宮'));
  }
  render(0);
  return el('details', { class: 'paper qimen-card qimen-orbit' }, el('summary', {}, '人生主題取宮'),
    field.node, result);
}

/** @param {Candidate} chart @param {string} date @param {'male'|'female'|null} param @param {(palace: number) => void} show @param {AbortSignal} signal */
export function stagesPanel(chart, date, param, show, signal) {
  const view = el('div', { class: 'qimen-orbit-summary' });
  const rule = el('p', { class: 'qimen-meta' });
  /** @type {StageModel} */
  let model = 'pillars';
  /** @type {Anchor} */
  let anchor = 'birthday';
  /** @type {'male'|'female'|null} */
  let direction = param;
  let nominal = false;
  let years = 10;
  const span = picker('巡行每段年數', Array.from({ length: 100 }, (_, i) => ({ label: `${i + 1} 年`, value: String(i + 1) })),
    String(years), (value) => { years = Number(value); refresh(); }, signal);
  const models = picker('選擇分限模型', Object.entries(stageModels).map(([value, { label }]) => ({ label, value })),
    model, (value) => { model = /** @type {StageModel} */ (value); refresh(); }, signal);
  const anchors = picker('階段起點', [{ label: '出生地公曆生日', value: 'birthday' }, { label: '立春（UTC+8）', value: 'lichun' },
    { label: '農曆元旦', value: 'lunar' }], anchor, (value) => { anchor = /** @type {Anchor} */ (value); refresh(); }, signal);
  const directions = picker('巡行順逆參數', [{ label: '未指定', value: '' }, { label: '男命', value: 'male' },
    { label: '女命', value: 'female' }], direction ?? '', (value) => { direction = value === 'male' || value === 'female' ? value : null; refresh(); }, signal);
  const age = checkbox('以虛歲顯示階段年齡', false, (checked) => { nominal = checked; refresh(); });
  function refresh() {
    span.node.hidden = model !== 'palaces';
    directions.node.hidden = model !== 'palaces';
    const { rule: text, limitation } = stageModels[model];
    rule.textContent = `${text}${limitation}${nominal ? '虛歲一律以周歲加 1 計。' : ''}依 Mingyu 終身局分限規則。`;
    if (model === 'palaces' && !direction) {
      view.replaceChildren(el('p', {}, '請選巡行順逆參數。'));
      return;
    }
    const stages = lifetimeStages(chart, date, model, direction, anchor, years, nominal);
    view.replaceChildren(el('ol', { class: 'qimen-stage-list' }, ...stages.map((stage) =>
      el('li', {}, el('strong', {}, stage.name),
        el('p', {}, `${nominal ? '虛歲' : '周歲'} ${stage.ageStart}–${stage.ageEnd} 歲 · ${stage.start} 起，至 ${stage.end} 前`),
        el('p', { class: 'qimen-meta' }, stage.basis), ...stage.palaces.map((palace) =>
          el('p', {}, button(palaceName(palace), 'outline', () => show(palace)), ' ', palaceFacts(chart, palace)))))));
  }
  refresh();
  return el('details', { class: 'paper qimen-card qimen-orbit' }, el('summary', {}, '奇門階段分限'),
    el('div', { class: 'inline-tools qimen-fields' }, models.node, anchors.node, directions.node, span.node), age, rule, view);
}

/** @param {Candidate} chart @param {ZiRule} zi @param {AbortSignal} signal */
export function scanPanel(chart, zi, signal) {
  const now = new Date();
  const initial = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-');
  const settings = { value: initial, minYear: firstYear, maxYear: lastYear, signal };
  const start = datePicker('掃描起日', settings);
  const end = datePicker('掃描迄日', settings);
  const result = el('div', { 'aria-live': 'polite' });
  const show = button('掃描歲運日期', 'outline', () => {
    try {
      const events = scanNatalDates(chart, start.value, end.value, zi);
      let page = 0;
      const size = 30;
      const list = el('ul', { class: 'qimen-stage-list' });
      const count = el('span', {});
      const prev = button('上一批', 'outline', () => { page--; render(); });
      const next = button('下一批', 'outline', () => { page++; render(); });
      function render() {
        const offset = page * size;
        list.replaceChildren(...events.slice(offset, offset + size).map(({ date, name, detail }) =>
          el('li', {}, el('strong', {}, `${date} · ${name}`), el('p', { class: 'qimen-meta' }, detail))));
        count.textContent = `第 ${offset + 1}–${Math.min(events.length, offset + size)} 筆，共 ${events.length} 筆`;
        prev.disabled = page === 0;
        next.disabled = offset + size >= events.length;
      }
      render();
      result.replaceChildren(el('div', { class: 'inline-tools' }, prev, count, next), list);
    } catch (error) {
      result.replaceChildren(el('p', { class: 'form-error' }, error instanceof Error ? error.message : '查詢失敗。'));
    }
  });
  return el('details', { class: 'paper qimen-card qimen-orbit' }, el('summary', {}, '歲運日期掃描'),
    el('p', { class: 'qimen-meta' }, '查 UTC+8 的立春換年、沖年支的月建交節、時旬空與時馬對應的日支。'),
    el('div', { class: 'inline-tools qimen-fields' }, start.node, end.node, show), result);
}

/** @param {Candidate} chart @param {string} date @param {ZiRule} zi @param {import('../../core/contracts.js').BirthInput['place']} place @param {AbortSignal} signal */
export function comparePanel(chart, date, zi, place, signal) {
  const body = el('div', { 'aria-live': 'polite' });
  const options = [{ label: '轉盤與九宮全飛', value: 'method' }, { label: '拆補與置閏', value: 'ju' }];
  if (place.longitude != null) options.push({ label: '標準時間與真太陽時', value: 'clock' });
  let choice = 'method';
  const basis = picker('比較起局口徑', options, choice, (value) => { choice = value; render(); }, signal);
  /** @param {Candidate} item */
  const title = (item) => `${item.flying ? '九宮全飛' : '轉盤'} · ${item.intercalated ? '置閏' : '拆補'} · ${item.comparison ? '真太陽時' : 'UTC+8'}`;
  /** @param {Candidate} item */
  const snapshot = (item) => el('article', { class: 'qimen-compare-chart' }, el('h4', {}, title(item)),
    el('p', { class: 'qimen-meta' }, `${item.comparison?.local ? item.comparison.local + ' → ' : ''}${item.clock} · ${item.pillars[3]}時`),
    el('p', {}, `${item.term} · ${item.yuan} · ${item.plate.dun}${item.plate.ju}局`),
    el('div', { class: 'qimen-compare-board' }, ...southUp.map((number) => {
      const cell = item.plate.cells[number - 1];
      return el('div', {}, el('strong', {}, palaceName(number)),
        el('span', {}, [cell.star, cell.door].filter(Boolean).join(' · ') || '天禽寄出'),
        el('span', {}, [cell.god, cell.sky ? `天${cell.sky}` : '', `地${cell.earth}`].filter(Boolean).join(' · ')));
    })));
  function render() {
    try {
      const flying = choice === 'method' ? !chart.flying : chart.flying;
      const intercalated = choice === 'ju' ? !chart.intercalated : chart.intercalated;
      const solar = choice === 'clock' ? !chart.comparison : Boolean(chart.comparison);
      const other = chartReader(date, place.timeZone ?? 'Asia/Taipei', zi, {
        method: flying ? 'fly' : 'rotate', ju: intercalated ? 'zhirun' : 'chaibu',
      }, solar ? place.longitude : null).read(chart.instant);
      const changed = chart.plate.cells.filter((cell, index) => {
        const comparison = other.plate.cells[index];
        return ['star', 'door', 'god', 'sky', 'earth', 'skyGuest', 'earthGuest'].some((part) =>
          cell[/** @type {keyof typeof cell} */ (part)] !== comparison[/** @type {keyof typeof comparison} */ (part)]);
      });
      const summary = changed.length > 0 ? '九宮有變動 · ' + changed.map(({ number }) => palaceName(number)).join('、') : '兩盤九宮配置一致';
      body.replaceChildren(el('p', { class: 'qimen-meta' }, summary),
        el('div', { class: 'qimen-compare' }, snapshot(chart), snapshot(other)));
    } catch (error) {
      body.replaceChildren(el('p', { class: 'form-error' }, error instanceof Error ? error.message : '這組口徑無法比較。'));
    }
  }
  const section = el('details', { class: 'paper qimen-card' }, el('summary', {}, '同一生時比較兩張盤'), basis.node, body);
  section.addEventListener('toggle', () => { if (section.open && !body.hasChildNodes()) render(); }, { signal });
  return section;
}
