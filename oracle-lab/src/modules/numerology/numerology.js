import { href } from '../../app/config.js';
import { displayDate } from '../../core/profiles-model.js';
import { iconButton } from '../../ui/buttons.js';
import { datePicker } from '../../ui/date-time-picker.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { birthGrid } from './birth-grid.js';
import { calculateNumerology, describeReduction, ruleset } from './engine.js';
import { openNumerologyExport } from './exports.js';
import { lifePathFlow } from './flow.js';
import { personalDayRule } from './cycles.js';
import { nineYearRing, numerologyHeadline, numerologyHighlights, personalDayStrip } from './cycle-view.js';
import { numberNotes, cycleNotes, birthdayNotes, methodDifferences, profiles, references } from './knowledge.js';

/** @typedef {import('./engine.js').NumerologyResult} NumerologyResult */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

/** @param {NumerologyResult} result */
function calculationSteps(result) {
  const [birthMonth, birthDay] = result.solar.split('-').slice(1).map(Number);
  return el('details', { class: 'paper num-rules' }, el('summary', {}, '查看逐步算式'), el('ul', {},
    ...result.components.map((value, i) => el('li', {}, el('strong', {}, '出生' + ['年', '月', '日'][i]), describeReduction(value))),
    el('li', {}, el('strong', {}, '生命數'), `${result.components.map(({ value }) => value).join(' + ')} = ${describeReduction(result.lifePath)}`),
    el('li', {}, el('strong', {}, '生日數'), `${result.birthday.value} 日 · 根數 ${describeReduction(result.birthday.root)}`),
    el('li', {}, el('strong', {}, '個人年'), `${birthMonth} + ${birthDay} + ${result.year} = ${describeReduction(result.personalYear)}`),
    el('li', {}, el('strong', {}, '個人月'), `${result.personalYear.value} + ${result.month} = ${describeReduction(result.personalMonth)}`)));
}

/** @param {NumerologyResult} result @param {Profile} person @param {(month: number) => void} selectMonth
 * @param {(year: number) => void} selectYear @param {AbortSignal} signal */
function resultView(result, person, selectMonth, selectYear, signal) {
  const life = numberNotes[result.lifePath.value];
  const personality = profiles[result.lifePath.value];
  const title = el('h2', { tabindex: -1 }, '生命靈數結果');
  const share = iconButton('export', '匯出生命靈數', () => openNumerologyExport(result, person, signal));
  const flow = lifePathFlow(result);
  const grid = birthGrid(result.grid, signal);
  const motion = diagramMotion(flow.layers, signal, { replay: '重播生命數算式', skip: '跳過算式動畫' });
  const core = el('div', { class: 'num-card-grid' },
    el('section', { class: 'paper num-card num-life' },
      el('h3', {}, '關鍵輪廓'),
      el('div', { class: 'num-life-identity' }, el('strong', { class: 'num-value' }, result.lifePath.value),
        el('p', { class: 'num-theme' }, `生命數 · ${life.title}${result.lifePath.master ? ' · 主數' : ''}`)),
      el('p', {}, life.text),
      el('dl', { class: 'num-personality' }, el('dt', {}, '性格與優勢'), el('dd', {}, personality.strengths),
        el('dt', {}, '容易遇到的課題'), el('dd', {}, personality.challenge))),
    el('section', { class: 'paper num-card num-birthday' },
      el('h3', {}, '生日數'), el('strong', { class: 'num-value' }, result.birthday.value),
      el('p', { class: 'num-theme' }, `根數 ${result.birthday.root.value}`), el('p', {}, birthdayNotes[result.birthday.value - 1])));
  const graph = el('section', { class: 'paper num-diagram' },
    el('div', { class: 'num-header' }, el('h3', {}, '生命數怎麼算'), motion.controls), flow.node);
  const now = new Date();
  const monthButtons = result.months.map(({ month, number }) => {
    // 本月以 data-now 標記，樣式另加虛線外框，不只靠顏色。
    const button = el('button', { type: 'button', class: 'num-month', 'aria-pressed': String(month === result.month),
      'aria-label': `${month} 月 · 個人月 ${number.value}`, 'data-month': month,
      'data-now': result.year === now.getFullYear() && month === now.getMonth() + 1 ? 'true' : undefined },
    el('span', {}, `${month} 月`), el('strong', {}, number.value));
    button.addEventListener('click', () => selectMonth(month));
    return button;
  });
  const cycle = el('section', { class: 'paper num-cycle' }, el('h3', {}, `${result.year} 年週期`),
    el('dl', { class: 'num-cycle-summary' },
      el('div', {}, el('dt', {}, '個人年'), el('dd', {}, el('strong', {}, result.personalYear.value),
        el('span', {}, cycleNotes[result.personalYear.value]))),
      el('div', {}, el('dt', {}, `${result.month} 月 · 個人月`), el('dd', {}, el('strong', {}, result.personalMonth.value),
        el('span', {}, cycleNotes[result.personalMonth.value])))),
    el('div', { class: 'num-months', role: 'group', 'aria-label': '選擇個人月' }, ...monthButtons));
  const section = el('section', { class: 'num-result' }, el('div', { class: 'num-header' }, title, share),
    person.birth.date.calendar === 'lunar'
      ? el('p', { class: 'num-meta' }, `農曆生辰換算為公曆 ${result.solar}`) : null,
    numerologyHeadline(result), numerologyHighlights(result),
    core, grid.section, graph, cycle,
    el('div', { class: 'num-cycle-pair' }, nineYearRing(result, selectYear), personalDayStrip(result)),
    calculationSteps(result));
  return { section, title, play() { grid.play(); motion.start(); } };
}

function method() {
  return el('details', { class: 'paper num-rules' }, el('summary', {}, '計算口徑、流派差異與參考'),
    el('ul', {}, ...[ruleset.calendar, ruleset.lifePath, ruleset.grid, ruleset.birthday, ruleset.personalYear, ruleset.personalMonth, personalDayRule]
      .map((value) => el('li', {}, value))),
    el('h2', {}, '流派與解讀差異'),
    el('dl', { class: 'num-method-differences' }, ...methodDifferences.map(({ title, text }) =>
      el('div', {}, el('dt', {}, title), el('dd', {}, text)))),
    el('ul', { class: 'num-sources', 'aria-label': '生命靈數資料來源' }, ...references.map(({ name, url }) =>
      el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name)))));
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  const setup = el('div', { class: 'paper num-setup' });
  const output = el('div', { class: 'num-output' });
  const node = el('section', { class: 'content-wrap num-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '生命靈數')), setup, output, method());
  const today = new Date();
  let query = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  /** @type {Profile | undefined} */
  let previous;
  /** @type {AbortController | undefined} */
  let run;
  let formControls = new AbortController();
  signal.addEventListener('abort', () => {
    run?.abort();
    formControls.abort();
  }, { once: true });

  function update() {
    const profile = store.active;
    if (previous?.id === profile?.id && previous?.updatedAt === profile?.updatedAt && setup.childElementCount) return;
    previous = profile;
    run?.abort();
    formControls.abort();
    formControls = new AbortController();
    output.replaceChildren();
    if (!profile) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('選一張生辰卡，就能把日期拆開，算出生命數和個人週期。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') },
          hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }

    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    const edit = el('button', { type: 'button', class: 'button outline' }, '編輯生辰卡');
    edit.addEventListener('click', () => editProfile(store, signal, profile, () => edit));
    const go = el('button', { type: 'submit', class: 'button primary' }, '計算生命靈數');

    const calculate = (animate = false) => {
      run?.abort();
      run = new AbortController();
      error.hidden = true;
      output.replaceChildren();
      try {
        const [year, month] = query.split('-').map(Number);
        const result = calculateNumerology(profile.birth.date, year, month);
        const view = resultView(result, profile, (value) => {
          date.value = `${query.slice(0, 4)}-${String(value).padStart(2, '0')}`;
          const current = output.querySelector(`button[data-month="${value}"]`);
          if (current instanceof HTMLButtonElement) current.focus();
        }, (value) => {
          date.value = `${String(value).padStart(4, '0')}-${query.slice(5, 7)}`;
          const current = [...output.querySelectorAll('.num-ring-node')].find((node) => node.textContent?.endsWith(String(value)));
          if (current instanceof HTMLButtonElement) current.focus();
        }, run.signal);
        output.append(view.section);
        if (animate) {
          view.title.focus({ preventScroll: true });
          view.play();
        }
      } catch (issue) {
        run.abort();
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡暫時無法計算生命靈數。';
        error.hidden = false;
      }
    };

    const date = datePicker('查詢月份', { value: query, mode: 'month', signal: formControls.signal, onChange: () => {
      query = date.value;
      if (output.childElementCount) calculate();
    } });
    const form = el('form', { class: 'num-form' }, el('div', { class: 'num-header' },
      el('div', {}, el('strong', {}, profile.nickname), el('p', { class: 'num-meta' }, displayDate(profile.birth.date))), edit),
      el('div', { class: 'num-fields' }, date.node, go), error);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      calculate(true);
    });
    setup.replaceChildren(form);
    // 已選生辰卡時直接算出結果，不播放動畫；按鈕仍可重新計算並重播。
    calculate();
  }

  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
