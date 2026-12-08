import { href } from '../../app/config.js';
import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { displayDate, isGregorianDate } from '../../core/profiles-model.js';
import { iconButton } from '../../ui/buttons.js';
import { datePicker } from '../../ui/date-time-picker.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { segments } from '../../ui/fields.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { beginning, birthWeekday, boundaries, calculateSukuyodo, compatibilityFor, end, roleFrom, shiftDate } from './engine.js';
import { openSukuyodoExport } from './exports.js';
import { compatibilityKinds, mansionGroups, mansionProfiles, mansions, references, roles, weekdays } from './knowledge.js';
import { calendarPanel, pairPanel, skyPanel } from './extra-view.js';
import { renderRing } from './ring.js';
import { sukuyodoChart } from './highlights.js';
import { birthdayCard, dayBand, nineRings, peopleMap, sukuyodoHighlights } from './overview-view.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').Boundary} Boundary */
/** @typedef {import('./engine.js').SukuyodoResult} SukuyodoResult */
/** @typedef {SukuyodoResult['days'][number]} MansionDay */

/** @param {MansionDay} day */
function lunarLabel({ lunar, start, effectiveMonth }) {
  return `農曆 ${lunar.year} 年${lunar.leap ? '閏' : ''}${lunar.month} 月 ${lunar.day} 日 · 朔日 ${start}宿${effectiveMonth !== lunar.month ? ' · 採第 ' + effectiveMonth + ' 月朔日宿' : ''}`;
}

/** @param {MansionDay} natal @param {string} civilBirthday */
function profilePanel(natal, civilBirthday) {
  const { name, group } = mansions[natal.index];
  const weekday = birthWeekday(civilBirthday);
  return el('section', { class: 'paper suyao-inspect suyao-profile' },
    el('h3', {}, '你的本命宿性格'),
    el('div', { class: 'suyao-profile-copy' }, el('strong', {}, name + '宿'), el('p', {}, mansionProfiles[name])),
    el('details', { class: 'suyao-picker' }, el('summary', {}, '根據七宿進行分類'),
      el('div', { class: 'suyao-profile-copy' }, el('strong', {}, group + '宿'), el('p', {}, mansionGroups[group])),
      el('p', { class: 'suyao-meta' }, '以下沿用《宿曜經》卷上的七類宿名，解說採現代生活取象。'),
      el('dl', { class: 'suyao-reference-list' }, ...Object.entries(mansionGroups).map(([type, text]) =>
        el('div', { 'data-current': type === group ? '' : null },
          el('dt', {}, type + '宿'),
          el('dd', {}, el('strong', {}, mansions.filter((entry) => entry.group === type).map((entry) => entry.name).join('、')), ' · ' + text))))),
    el('details', { class: 'suyao-picker' }, el('summary', {}, '根據星期進行分類'),
      el('div', { class: 'suyao-profile-copy' }, el('strong', {}, `${weekday.name}出生 · ${weekday.ruler}`), el('p', {}, weekday.text)),
      el('p', { class: 'suyao-meta' }, '以出生當地民用日期的星期取七曜，本命宿另依上方的換日設定。'),
      el('dl', { class: 'suyao-reference-list' }, ...weekdays.map((entry) =>
        el('div', { 'data-current': entry === weekday ? '' : null }, el('dt', {}, entry.name),
          el('dd', {}, el('strong', {}, entry.ruler), ' · ' + entry.text))))));
}

/** @param {MansionDay} natal */
function compatibilityPanel(natal) {
  const entries = mansions.map(({ name }, index) => ({ name, ...compatibilityFor(natal.index, index) }));
  return el('details', { class: 'paper suyao-forecast suyao-compatibility' },
    el('summary', {}, '相性分類一覽'),
    el('p', { class: 'suyao-meta' }, `以你的${natal.name}宿對照二十七宿，包含同宿。關係取三九位置，近、中、遠是現代宿曜對宿位間隔的分法。`),
    ...Object.entries(compatibilityKinds).map(([kind, text]) =>
      el('section', { class: 'suyao-relation' }, el('h4', {}, kind), el('p', {}, text),
        el('ul', { class: 'suyao-relation-list' }, ...entries.filter((entry) => entry.kind === kind)
          .map(({ name, distance, fromNatal, fromOther }) => el('li', {},
            el('div', {}, el('strong', {}, name + '宿'), distance ? el('span', { class: 'suyao-meta' }, distance) : null),
            el('p', { class: 'suyao-meta' }, `你看對方 ${fromNatal} · 對方看你 ${fromOther}`)))))));
}

/** @param {SukuyodoResult} result @param {Profile} person @param {Profile[]} profiles @param {AbortSignal} signal
 * @param {{ initial: number, animate: boolean, chooseCandidate: (index: number) => void, chooseDate: (date: string) => void }} controls */
function resultView(result, person, profiles, signal, controls) {
  let selected = controls.initial;
  let animation = new AbortController();
  signal.addEventListener('abort', () => animation.abort(), { once: true });

  const title = el('h2', { tabindex: -1 }, result.candidates.length > 1 ? '本命宿候選' : '宿曜結果');
  const share = iconButton('export', '匯出宿曜占星', () => openSukuyodoExport(result, selected, person, signal));
  const choice = result.candidates.length > 1 ? segments('選擇本命宿候選', result.candidates.map(({ name, solar }, i) => ({
    value: String(i), label: `${name}宿 · ${solar}`,
  })), String(selected), (value) => render(Number(value), true)) : null;
  const output = el('div', { class: 'suyao-result-content' });
  const section = el('section', { class: 'suyao-result' }, el('div', { class: 'suyao-header' }, title, share),
    result.warning ? el('p', { class: 'suyao-warning' }, result.warning) : null, choice, output);

  /** @param {number} value @param {boolean} [play] */
  function render(value, play = controls.animate) {
    selected = value;
    controls.chooseCandidate(value);
    animation.abort();
    animation = new AbortController();
    const natal = result.candidates[selected];
    const day = result.days[0];
    const daily = roleFrom(natal.index, day.index);
    const detail = el('div', { class: 'suyao-mansion-detail', 'aria-live': 'polite' });
    const diagram = renderRing(natal.index, day.index, inspect);
    const motion = diagramMotion(diagram.layers, animation.signal, { replay: '重播宿位環', skip: '跳過宿位環動畫' });
    const buttons = mansions.map(({ name }, index) => {
      const control = el('button', { type: 'button', class: 'button outline' }, name + '宿');
      control.addEventListener('click', () => inspect(index));
      return control;
    });

    /** @param {number} index */
    function inspect(index) {
      diagram.select(index);
      buttons.forEach((control, i) => control.setAttribute('aria-pressed', String(i === index)));
      const mansion = mansions[index];
      const relation = roleFrom(natal.index, index);
      detail.replaceChildren(el('h3', {}, mansion.name + '宿'),
        el('p', { class: 'suyao-meta' }, `古籍分類 ${mansion.group}宿 · 從本命順數 ${relation.offset} 步`),
        el('p', {}, mansion.text), el('p', { class: 'suyao-meta' }, `三九位置 ${relation.role} · 第 ${relation.round} 組`));
    }

    const summary = el('dl', { class: 'paper suyao-summary' },
      el('div', {}, el('dt', {}, '本命宿'), el('dd', {}, el('strong', {}, natal.name + '宿'), el('span', { class: 'suyao-meta' }, lunarLabel(natal)))),
      el('div', {}, el('dt', {}, `當日宿 · ${day.solar}`), el('dd', {}, el('strong', {}, day.name + '宿'), el('span', { class: 'suyao-meta' }, lunarLabel(day)))),
      el('div', {}, el('dt', {}, '當日三九位置'), el('dd', {}, el('strong', {}, daily.role), el('span', {}, roles[daily.role]))));
    const wheel = el('div', { class: 'paper suyao-wheel' },
      el('div', { class: 'suyao-header' }, el('h3', {}, '宿位環'), motion.controls), diagram.node,
      el('div', { class: 'suyao-legend' }, ...(natal.index === day.index
        ? [el('span', { 'data-tone': 'both' }, '本命宿與當日宿相同')]
        : [el('span', { 'data-tone': 'birth' }, '本命宿'), el('span', { 'data-tone': 'day' }, '當日宿')])));
    const glossary = el('div', { class: 'paper suyao-inspect' }, el('h3', {}, '宿位解說'), detail,
      el('details', { class: 'suyao-picker' }, el('summary', {}, '查看其他宿'), el('div', { class: 'suyao-mansion-buttons' }, ...buttons)));
    const forecast = el('details', { class: 'paper suyao-forecast' },
      el('summary', {}, `日運走勢 · ${result.days.length} 天`),
      el('p', { class: 'suyao-meta' }, '從查詢日逐日查表。農曆換月後依該月初一重新定位，宿位可能重複或跳過。'),
      el('ol', { class: 'suyao-dates' }, ...result.days.map((date) => {
        const role = roleFrom(natal.index, date.index).role;
        const change = el('button', { type: 'button', class: 'button outline',
          'aria-label': `查看 ${date.solar} · ${date.name}宿 · ${role}` },
        el('time', { datetime: date.solar }, date.solar), el('span', {}, date.name + '宿'), el('strong', {}, role));
        change.addEventListener('click', () => controls.chooseDate(date.solar));
        return el('li', {}, change);
      })));
    inspect(natal.index);
    const chart = sukuyodoChart(natal, person.birth, result.leap);
    const certain = result.candidates.length === 1 && result.boundary === 'midnight' && result.leap === 'base' ? chart : null;
    output.replaceChildren(summary, birthdayCard(chart, result.original.solar), sukuyodoHighlights(certain, output),
      el('div', { class: 'suyao-diagram' }, wheel, glossary),
      el('div', { class: 'west-pair-grid' }, dayBand(result.days, natal, result.leap), nineRings(natal, (index) => {
        inspect(index);
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        detail.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      })),
      profilePanel(natal, result.original.solar), compatibilityPanel(natal), peopleMap(natal, person, profiles, result) ?? '',
      pairPanel(result, natal, person, profiles, animation.signal),
      forecast, calendarPanel(result, natal), skyPanel(result, natal, person, animation.signal));
    if (play) motion.start();
  }
  render(selected);
  return { section, title };
}

function method() {
  return el('details', { class: 'paper suyao-method' }, el('summary', {}, '曆法與三九怎麼看'),
    el('p', {}, '以本站共用農曆日期查二十七宿。閏月沿用同名月份的朔日宿，從閏月初一重新查表。也能選擇從農曆十六換用下月的朔日宿。預設午夜換日，23:00 選項只套用生辰卡。'),
    el('p', {}, '從本命宿順數三組九宿，各組以命、業、胎起首，其餘順序為榮、衰、安、危、成、壞、友、親。宿的舊分類是古籍用語，日運解說提供傳統取象。'),
    el('ul', { class: 'suyao-sources', 'aria-label': '宿曜資料來源' }, ...references.map(({ name, url }) =>
      el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name)))));
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  const setup = el('div', { class: 'paper suyao-setup' });
  const output = el('div', { class: 'suyao-output' });
  const node = el('section', { class: 'content-wrap suyao-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '宿曜占星')), setup, output, method());
  /** @type {Profile | undefined} */
  let previous;
  /** @type {AbortController | undefined} */
  let run;
  /** @type {Boundary} */
  let boundary = 'midnight';
  /** @type {import('./engine.js').LeapPolicy} */
  let leap = 'base';
  let query = new Date().toLocaleDateString('sv-SE');
  let selected = 0;
  signal.addEventListener('abort', () => run?.abort(), { once: true });

  function update() {
    const person = store.active;
    if (previous?.id === person?.id && previous?.updatedAt === person?.updatedAt && setup.childElementCount) return;
    previous = person;
    selected = 0;
    run?.abort();
    output.replaceChildren();
    if (!person) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('選一張生辰卡，我幫你在二十七宿裡找本命宿。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') }, hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }

    const date = datePicker('查詢日期', { value: query, minYear: firstYear, maxYear: lastYear, onChange: syncDateButtons, signal });
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    const edit = el('button', { type: 'button', class: 'button outline' }, '編輯生辰卡');
    edit.addEventListener('click', () => editProfile(store, signal, person, () => setup.querySelector('button')));
    const calculateButton = el('button', { type: 'submit', class: 'button primary' }, '排宿曜');
    const before = el('button', { type: 'button', class: 'button outline' }, '前一日');
    const after = el('button', { type: 'button', class: 'button outline' }, '後一日');

    function syncDateButtons() {
      const valid = isGregorianDate(date.value);
      before.disabled = !valid || date.value <= beginning || date.value > end;
      after.disabled = !valid || date.value < beginning || date.value >= end;
    }
    const calculate = (focus = false, animate = true) => {
      run?.abort();
      run = new AbortController();
      error.hidden = true;
      output.replaceChildren();
      try {
        const result = calculateSukuyodo(person.birth, date.value, boundary, leap);
        query = date.value;
        const view = resultView(result, person, store.current.profiles, run.signal, {
          initial: Math.min(selected, result.candidates.length - 1),
          animate,
          chooseCandidate: (value) => { selected = value; },
          chooseDate: (value) => {
            date.value = value;
            keepPlace(() => calculate(false, false), value);
          },
        });
        output.append(view.section);
        if (focus) view.title.focus();
      } catch (issue) {
        run.abort();
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡暫時無法排出宿曜。';
        error.hidden = false;
      }
    };
    const boundaryInput = segments('本命換日', Object.entries(boundaries).map(([value, label]) => ({ value, label })), boundary, (value) => {
      boundary = value === 'lateZi' ? 'lateZi' : 'midnight';
      if (output.childElementCount) calculate();
    });
    const leapInput = segments('閏月取法', [{ value: 'base', label: '沿用同名月份' }, { value: 'split', label: '十六日起用下月' }],
      leap, (value) => {
        leap = value === 'split' ? 'split' : 'base';
        if (output.childElementCount) calculate();
      });
    const form = el('form', { class: 'suyao-form' }, el('div', { class: 'suyao-header' },
      el('div', {}, el('strong', {}, person.nickname), el('p', { class: 'suyao-meta' }, displayDate(person.birth.date))), edit),
    el('div', { class: 'suyao-form-row' }, boundaryInput, leapInput),
    el('div', { class: 'suyao-form-row' }, date.node,
      el('div', { class: 'inline-tools' }, before, after, calculateButton)), error);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      calculate(true);
    });
    for (const [button, step] of /** @type {const} */ ([[before, -1], [after, 1]])) {
      button.addEventListener('click', () => {
        date.value = shiftDate(date.value, step);
        calculate();
      });
    }
    syncDateButtons();
    setup.replaceChildren(form);
    // 宿曜只需要出生日期，進頁直接排盤，不播動畫也不搶焦點。
    calculate(false, false);
  }

  /** 點日運日期時整頁重算：保留展開中的面板與捲動位置，焦點回到同一天的按鈕。
   * @param {() => void} rerender @param {string} value */
  function keepPlace(rerender, value) {
    const summaryText = (/** @type {Element} */ node) => node.querySelector(':scope > summary')?.textContent ?? '';
    const opened = new Set([...output.querySelectorAll('details[open]')].map(summaryText));
    const anchor = document.activeElement instanceof Element ? document.activeElement.closest('details') : null;
    const anchorText = anchor ? summaryText(anchor) : '';
    const before = anchor?.getBoundingClientRect().top ?? 0;
    rerender();
    output.querySelectorAll('details').forEach((node) => { if (opened.has(summaryText(node))) node.open = true; });
    const after = anchorText ? [...output.querySelectorAll('details')].find((node) => summaryText(node) === anchorText) : null;
    if (after) window.scrollBy(0, after.getBoundingClientRect().top - before);
    const button = [...output.querySelectorAll('.suyao-dates button')].find((node) => node.getAttribute('aria-label')?.startsWith(`查看 ${value}`));
    if (button instanceof HTMLElement) button.focus({ preventScroll: true });
  }
  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
