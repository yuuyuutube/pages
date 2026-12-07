import { href } from '../../app/config.js';
import { displayDate } from '../../core/profiles-model.js';
import { button, iconButton } from '../../ui/buttons.js';
import { yearPicker } from '../../ui/calendar-fields.js';
import { el } from '../../ui/dom.js';
import { timePicker } from '../../ui/date-time-picker.js';
import { checkbox, picker, segments } from '../../ui/fields.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { annualProjection, calculateQimen, currentSolarYear, projectPeriod } from './engine.js';
import { openQimenExport } from './exports.js';
import { eventPanel } from './event.js';
import { comparePanel, palaceFacts, scanPanel, stagesPanel, topicsPanel } from './panels.js';
import { palaceName } from './plate.js';
import { boardView, diagramFacts, guideView, methodDetails } from './view.js';

/** @typedef {import('./engine.js').Candidate} Candidate */
/** @typedef {import('./engine.js').Result} Result */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {ReturnType<typeof annualProjection>} Annual */
/** @typedef {Result['data']['periods'][number]} Period */

/** @param {Candidate} chart @param {number} initial @param {(flow: Annual) => void} choose @param {AbortSignal} signal */
function annualView(chart, initial, choose, signal) {
  const last = Math.max(chart.year + 119, initial);
  const details = el('div', { class: 'qimen-orbit-summary', 'aria-live': 'polite' });
  let year = Math.max(initial, chart.year);
  const years = yearPicker('查詢流年', String(year), (value) => render(Number(value) || year), signal, chart.year, last);

  /** @param {number} next */
  function render(next) {
    year = next;
    years.setValue(String(year));
    const annual = annualProjection(chart, year);
    details.replaceChildren(el('strong', {}, `${annual.year} 節年 · ${annual.ganzhi} · 虛歲 ${annual.age}`),
      el('p', {}, `流年地支 ${annual.ganzhi[1]} · ${palaceName(annual.branch)}`),
      el('p', { class: 'qimen-meta' }, `流年干 ${annual.ganzhi[0] === '甲' ? '甲遁' : ''}${annual.stem} · 天盤${palaceName(annual.sky)} · 地盤${palaceName(annual.earth)}`),
      ...[...new Set([annual.branch, annual.sky, annual.earth])].map((palace) => el('p', { class: 'qimen-meta' },
        `${palaceName(palace)} · ${palaceFacts(chart, palace)}`)));
    choose(annual);
  }

  render(year);
  return el('section', { class: 'paper qimen-card qimen-orbit' }, el('div', { class: 'qimen-heading' },
    el('h3', {}, '流年落宮'), years.node), details,
  el('p', { class: 'qimen-meta' }, '出生節年為虛歲一歲。年支循十二支，以立春換年，圖上的「運」以地支宮標示。'));
}

/** @param {Candidate} chart @param {Period[]} periods @param {(period: Period) => void} choose @param {AbortSignal} signal */
function decadalView(chart, periods, choose, signal) {
  const title = el('summary', {}, '八字十年大運對照');
  if (!periods.length) return el('details', { class: 'paper qimen-card qimen-orbit' }, title,
    el('p', {}, '生辰卡有確切時分、可確定的交運時點及傳統排盤參數時，這裡會列出十年大運。'));
  const detail = el('div', { class: 'qimen-orbit-summary', 'aria-live': 'polite' });
  const options = [{ value: '-1', label: '童限 · 起運前' }, ...periods.map(({ ganzhi }, i) => ({ value: String(i), label: `第 ${i + 1} 運 · ${ganzhi}` }))];
  let selected = 0;
  const current = picker('選擇大運', options, '0', (value) => render(Number(value)), signal);

  /** @param {number} index */
  function render(index) {
    selected = index;
    const period = periods[index];
    if (!period) {
      detail.replaceChildren(el('strong', {}, '童限 · 出生至首次交運'),
        el('p', {}, '從本命及當年流年看早年階段。首次交運為 UTC+8 ' + periods[0].startBeijing + '。'));
      locate.hidden = true;
      return;
    }
    locate.hidden = false;
    const projected = projectPeriod(chart, period.ganzhi);
    detail.replaceChildren(el('strong', {}, `${period.ganzhi}運 · 運干 ${projected.stem}`),
      el('p', {}, `天盤${palaceName(projected.sky)} · 地盤${palaceName(projected.earth)} · 地支${palaceName(projected.branch)}`),
      el('p', { class: 'qimen-meta' }, `UTC+8 · ${period.startBeijing} 起，至 ${period.endBeijing} 之前。`),
      ...[...new Set([projected.sky, projected.earth, projected.branch])].map((palace) =>
        el('p', { class: 'qimen-meta' }, `${palaceName(palace)} · ${palaceFacts(chart, palace)}`)));
  }

  const locate = button('標示此運天盤落宮', 'outline', () => choose(periods[selected]));
  render(0);
  return el('details', { class: 'paper qimen-card qimen-orbit' }, title,
    el('div', { class: 'qimen-heading' }, current.node, locate), detail,
    el('p', { class: 'qimen-meta' }, '交運時刻沿用八字探索的計算。切換大運後可把運干的天盤宮標到本命九宮。'));
}

/** @param {Result} result @param {Profile} person @param {AbortSignal} signal */
function resultView(result, person, signal) {
  let candidate = 0;
  let queryYear = currentSolarYear();
  /** @type {Annual | undefined} */
  let annual;
  /** @type {Period | undefined} */
  let selectedPeriod;
  let run = new AbortController();
  signal.addEventListener('abort', () => run.abort(), { once: true });
  const heading = el('h2', { tabindex: -1 }, result.data.candidates.length > 1 ? '奇門終身局候選' : '終身局結果');
  const area = el('div', { class: 'qimen-result-stack' });
  const share = iconButton('export', '匯出奇門終身局', () => {
    if (annual) openQimenExport(result, candidate, annual, selectedPeriod, person, signal);
  });
  const options = result.data.candidates.map(({ term, pillars, plate, comparison }, i) => ({
    value: String(i), label: `${term} · ${pillars[2]}日 ${pillars[3]}時 · ${plate.dun}${plate.ju}局${comparison ? ' · 真太陽時' : ''}`,
  }));
  const choices = options.length > 1 ? picker('選擇出生候選盤', options, '0', (value) => {
    candidate = Number(value);
    render();
  }, signal) : null;

  function render() {
    run.abort();
    run = new AbortController();
    selectedPeriod = undefined;
    const chart = result.data.candidates[candidate];
    const board = boardView(chart, run.signal);
    const years = annualView(chart, queryYear, (flow) => {
      annual = flow;
      queryYear = flow.year;
      selectedPeriod = undefined;
      board.markOrbit(flow.branch);
    }, run.signal);
    const periods = decadalView(chart, result.data.periods, (period) => {
      selectedPeriod = period;
      const projected = projectPeriod(chart, period.ganzhi);
      board.markOrbit(projected.sky);
      board.inspect(projected.sky);
    }, run.signal);
    const show = (/** @type {number} */ palace) => {
      board.inspect(palace);
      board.node.scrollIntoView({ block: 'nearest' });
    };
    area.replaceChildren(diagramFacts(chart), board.node, methodDetails(chart),
      comparePanel(chart, result.normalized.solarDate, result.normalized.zi, person.birth.place, run.signal), years, periods,
      topicsPanel(chart, person.birth.traditionalParameter, show, run.signal),
      stagesPanel(chart, result.normalized.solarDate, person.birth.traditionalParameter, show, run.signal),
      scanPanel(chart, result.normalized.zi, run.signal));
    board.play();
  }

  render();
  return { heading, node: el('section', { class: 'qimen-result' },
    el('div', { class: 'qimen-heading' }, heading, share),
    ...result.warnings.map(({ message }) => el('p', { class: 'qimen-warning' }, message)), choices?.node, area) };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  /** @type {Profile | undefined} */
  let previous;
  /** @type {'same' | 'next'} */
  let zi = 'same';
  /** @type {import('./engine.js').QimenOptions} */
  const options = {};
  let useWindow = false;
  let activeRun = new AbortController();
  const setup = el('div', { class: 'paper qimen-card qimen-setup' });
  const output = el('div');
  const natal = el('div', { class: 'qimen-result-stack' }, setup, output, guideView());
  const event = el('div', { hidden: true });
  const modes = segments('奇門用途', [{ label: '出生終身局', value: 'natal' }, { label: '事件局與擇時', value: 'event' }], 'natal',
    (value) => {
      natal.hidden = value === 'event';
      event.hidden = value !== 'event';
      if (!event.hidden && !event.hasChildNodes()) event.append(eventPanel(signal, store.active?.birth.place.timeZone || 'Asia/Taipei'));
    });
  const node = el('section', { class: 'content-wrap qimen-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '奇門終身局')), modes, natal, event);
  signal.addEventListener('abort', () => activeRun.abort(), { once: true });

  function update() {
    const person = store.active;
    if (person === previous && setup.childElementCount) return;
    previous = person;
    activeRun.abort();
    output.replaceChildren();
    if (!person) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('挑一張生辰卡，我幫你按出生時刻排九宮，找出年命落在哪一宮。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') },
          hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }
    const edit = button('編輯生辰卡', 'outline', () => editProfile(store, signal, person, () => edit));
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    function clear() {
      activeRun.abort();
      output.replaceChildren();
      error.hidden = true;
    }
    const rangeStart = timePicker('生時範圍起點', { value: options.window?.start ?? '', signal, onChange: clear });
    const rangeEnd = timePicker('生時範圍終點', { value: options.window?.end ?? '', signal, onChange: clear });
    const windowFields = el('div', { class: 'inline-tools qimen-fields', hidden: !useWindow }, rangeStart.node, rangeEnd.node);
    setup.replaceChildren(el('div', { class: 'qimen-heading' }, el('div', {}, el('strong', {}, person.nickname),
      el('p', { class: 'qimen-meta' }, displayDate(person.birth.date))), edit),
    el('details', {}, el('summary', {}, '進階起局設定'),
      el('div', { class: 'inline-tools qimen-fields' },
        segments('出生布盤', [{ label: '轉盤', value: 'rotate' }, { label: '九宮全飛', value: 'fly' }], options.method ?? 'rotate',
          (value) => { options.method = value === 'fly' ? 'fly' : 'rotate'; clear(); }),
        segments('出生定局', [{ label: '拆補', value: 'chaibu' }, { label: '置閏', value: 'zhirun' }], options.ju ?? 'chaibu',
          (value) => { options.ju = value === 'zhirun' ? 'zhirun' : 'chaibu'; clear(); })),
      el('div', { class: 'inline-tools qimen-fields' },
        checkbox('對照出生地真太陽時', options.solarClock ?? false, (checked) => { options.solarClock = checked; clear(); }),
        checkbox('自訂出生當日的生時範圍', useWindow, (checked) => { useWindow = checked; windowFields.hidden = !checked; clear(); })),
      windowFields),
    segments('晚子時換日', [{ label: '午夜', value: 'same' }, { label: '23:00', value: 'next' }], zi, (value) => {
      zi = value === 'next' ? 'next' : 'same';
      clear();
    }), button('排奇門終身局', 'primary', () => {
      clear();
      activeRun = new AbortController();
      try {
        options.window = useWindow ? { start: rangeStart.value, end: rangeEnd.value } : undefined;
        const view = resultView(calculateQimen(person.birth, zi, options), person, activeRun.signal);
        output.replaceChildren(view.node);
        view.heading.focus();
      } catch (issue) {
        activeRun.abort();
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡無法排奇門終身局。';
        error.hidden = false;
      }
    }), error);
  }

  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
