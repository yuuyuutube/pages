import { href } from '../../app/config.js';
import { iconButton } from '../../ui/buttons.js';
import { el } from '../../ui/dom.js';
import { field, picker } from '../../ui/fields.js';
import { speech } from '../../ui/npc.js';
import { civilSolar, lastYear, firstYear } from '../../core/chinese-calendar.js';
import { editProfile } from '../profiles/profile-form.js';
import { calculateZiwei, hourIndex, hourWindows } from './engine.js';
import { openZiweiExports } from './exports.js';
import { encyclopedia, explanation, palaceView } from './palace-view.js';
import { glossary } from './knowledge.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('./exports.js').ZiweiLayer} ZiweiLayer */
/** @typedef {ReturnType<typeof calculateZiwei>} Reading */

function isoLunarYear() {
  const date = new Date();
  const civil = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  return civilSolar(civil).getLunar().getYear();
}

const phases = ['十二宮定位', '命宮與身宮定位', '紫微系入宮', '天府系入宮', '輔煞與雜曜入宮', '四化入盤'];

/** @param {HTMLElement} surface @param {AbortSignal} signal */
function reveal(surface, signal) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const status = el('span', { class: 'zi-motion-status' });
  const play = iconButton('play', '重播安星', () => start());
  const skip = iconButton('skip', '跳過安星', () => stop());
  const controls = el('div', { class: 'zi-motion' }, status, play, skip);
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  let stage = 0;
  let playing = false;
  function stop() {
    clearTimeout(timer);
    playing = false;
    surface.removeAttribute('data-reveal');
    status.textContent = '';
    if (document.activeElement === skip && !signal.aborted) play.focus();
    skip.disabled = true;
  }
  function step() {
    surface.dataset.reveal = String(stage);
    status.textContent = phases[stage];
    timer = setTimeout(() => {
      stage++;
      if (stage >= phases.length) stop();
      else step();
    }, 420);
  }
  function start() {
    stop();
    if (reduced.matches) return;
    playing = true;
    stage = 0;
    skip.disabled = false;
    step();
  }
  document.addEventListener('keydown', (event) => {
    if (playing && event.key === 'Escape' && !document.querySelector('dialog[open]')) stop();
  }, { signal });
  reduced.addEventListener('change', stop, { signal });
  signal.addEventListener('abort', stop, { once: true });
  stop();
  return { controls, start, stop };
}

/** @param {Reading} reading @param {Profile} person @param {AbortSignal} signal @param {boolean} animate */
function chartModule({ result, forYear }, person, signal, animate) {
  const minYear = Math.max(firstYear, result.normalized.lunar.year);
  let layer = /** @type {ZiweiLayer} */ ('本命');
  let year = forYear(Math.max(minYear, Math.min(lastYear, isoLunarYear())));
  const canvas = el('div', { class: 'zi-map-output' });
  const motion = reveal(canvas, signal);
  const scope = el('div', { class: 'zi-scope', 'aria-live': 'polite' });
  const yearInput = field('農曆流年', { type: 'number', min: minYear, max: lastYear, step: 1, required: true, value: year.year });
  const yearError = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const yearForm = el('form', { class: 'zi-year-form' }, yearInput.node,
    el('button', { type: 'submit', class: 'button outline' }, '查看'));
  /** @type {ZiweiLayer[]} */
  const options = ['本命', '大限', '流年'];
  const layerButtons = options.map((name) => {
    const key = el('button', { type: 'button', class: 'button outline', 'aria-pressed': String(layer === name) }, name);
    key.addEventListener('click', () => {
      if (layer === name) return;
      layer = name;
      display();
    });
    return key;
  });
  const schedule = el('ol', { class: 'zi-schedule' }, ...result.data.schedule.map((period) => {
    const yearStart = Math.max(period.startYear, minYear);
    const enabled = yearStart <= Math.min(period.endYear, lastYear);
    const key = el('button', {
      type: 'button', disabled: !enabled, 'aria-pressed': 'false',
      'aria-label': `虛歲${period.startAge}至${period.endAge} ${period.stem}${period.branch}`,
    },
    el('strong', {}, period.stem + period.branch), el('span', {}, `${period.startAge}–${period.endAge}`),
    el('small', {}, `${period.startYear}–${period.endYear}`));
    key.addEventListener('click', () => changeYear(yearStart, '大限'));
    return el('li', {}, key);
  }));
  /** @param {number} target @param {ZiweiLayer} [nextLayer] */
  function changeYear(target, nextLayer = layer) {
    yearError.hidden = true;
    try {
      year = forYear(target);
      yearInput.input.value = String(target);
      layer = nextLayer;
      display();
    } catch (issue) {
      yearError.textContent = issue instanceof Error ? issue.message : '這個流年暫時排不了。';
      yearError.hidden = false;
    }
  }
  yearForm.addEventListener('submit', (event) => {
    event.preventDefault();
    changeYear(yearInput.input.valueAsNumber, layer === '本命' ? '流年' : layer);
  });
  const exportButton = iconButton('export', '匯出紫微', () => openZiweiExports(result, year, layer, person, signal));
  const currentLunar = result.normalized.lunar;
  const summary = el('div', { class: 'paper zi-box zi-summary' },
    el('dl', {},
      el('dt', {}, '命宮'), el('dd', {}, result.data.soulBranch),
      el('dt', {}, '身宮'), el('dd', {}, result.data.bodyBranch),
      el('dt', {}, '五行局'), el('dd', {}, result.data.bureau),
      el('dt', {}, '命主'), el('dd', {}, result.data.soulStar),
      el('dt', {}, '身主'), el('dd', {}, result.data.bodyStar)),
    el('p', { class: 'zi-small' }, `${result.normalized.calendarYear}年 · 農曆 ${currentLunar.leap ? '閏' : ''}${currentLunar.month} 月 ${currentLunar.day} 日 · ${result.normalized.hour.label}`),
    result.completeness === 'candidates' ? el('p', { class: 'zi-candidate' }, '候選命盤') : null,
    result.normalized.effectiveDate !== result.normalized.civilDate ? el('p', { class: 'zi-small' },
      `晚子時由 ${result.normalized.civilDate} 轉到 ${result.normalized.effectiveDate} 排盤。`) : null);
  function display() {
    motion.stop();
    layerButtons.forEach((key, i) => key.setAttribute('aria-pressed', String(options[i] === layer)));
    exportButton.disabled = layer === '大限' && year.decadal === null;
    [...schedule.querySelectorAll('button')].forEach((key, i) =>
      key.setAttribute('aria-pressed', String(layer === '大限' && result.data.schedule[i].branch === year.decadal?.branch)));
    const target = layer === '大限' ? year.decadal : layer === '流年' ? year.yearly : {
      anchorBranch: result.data.soulBranch,
      byBranch: result.data.palaces.map(({ branch, name }) => ({ branch, name })),
      transformations: result.data.natalTransformations,
    };
    if (layer === '流年') scope.textContent = `${year.year} ${year.yearly.ganzhi} · 虛歲 ${year.age} · ${year.startDate} 起至 ${year.endDate} 前`;
    else if (layer === '大限') scope.textContent = year.decadal
      ? `${year.decadal.ganzhi} · 虛歲 ${year.decadal.startAge}–${year.decadal.endAge} · 農曆 ${year.decadal.startYear}–${year.decadal.endYear}`
      : `虛歲 ${year.age} 沒有對應大限。可以在下方挑選已排出的十年段落。`;
    else scope.textContent = '本命十二宮';
    if (!target) {
      canvas.replaceChildren();
      motion.controls.hidden = true;
      return;
    }
    motion.controls.hidden = false;
    canvas.replaceChildren(palaceView(result, { ...target, label: layer }).node);
  }

  const warnings = result.warnings.filter(({ code }) => code !== 'assumed-hour');
  const toolbar = el('div', { class: 'paper zi-box zi-toolbar', tabindex: -1 },
    el('div', { class: 'zi-layer-field' }, el('span', { class: 'field-label' }, '圖層'),
      el('div', { class: 'zi-layer-buttons', role: 'group', 'aria-label': '命盤圖層' }, ...layerButtons)),
    yearForm, motion.controls, yearError);
  const main = el('div', { class: 'zi-content' }, summary,
    warnings.length ? el('div', { class: 'paper zi-box zi-warnings' },
      el('ul', {}, ...warnings.map(({ message }) => el('li', {}, message)))) : null,
    toolbar, scope, canvas,
    el('section', { class: 'paper zi-box zi-time-index' }, el('h2', {}, '大限起迄 · ' + result.data.direction), schedule,
      explanation('大限與流年怎麼讀', el('p', {}, glossary.大限), el('p', {}, glossary.流年))),
    encyclopedia());
  display();
  if (animate) motion.start();
  return { main, exportButton, toolbar };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  /** @type {AbortController | undefined} */
  let chartRun;
  /** @type {AbortController | undefined} */
  let setupRun;
  /** @type {Profile | undefined} */
  let previous;
  const headingTools = el('div', { class: 'inline-tools' });
  const setup = el('div', {});
  const output = el('div', {});
  const page = el('section', { class: 'content-wrap zi-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '紫微斗數'), headingTools), setup, output);
  signal.addEventListener('abort', () => { chartRun?.abort(); setupRun?.abort(); }, { once: true });

  function renderSetup() {
    setupRun?.abort();
    chartRun?.abort();
    const controller = new AbortController();
    setupRun = controller;
    const person = store.active;
    output.replaceChildren();
    headingTools.replaceChildren();
    if (!person) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(el('div', { class: 'paper zi-box zi-setup' },
        speech('帶一張生辰卡來，我幫你安星。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') },
          hasProfiles ? '選擇生辰卡' : '新增生辰卡')));
      return;
    }
    const exact = person.birth.time.precision === 'exact';
    const precision = person.birth.time;
    const advice = !person.birth.traditionalParameter ? '請先補傳統排盤參數，才能安星及排大限。'
      : !exact ? '出生時間尚未確定。選一個時辰，可以查看候選命盤。' : '';
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    const edit = el('button', { type: 'button', class: 'button outline' }, '編輯生辰卡');
    edit.addEventListener('click', () => editProfile(store, signal, person, () => setup.querySelector('button')));
    /** @type {number | null} */
    let selectedHour = null;
    const go = el('button', { type: 'button', class: 'button primary', disabled: !exact }, '排紫微盤');
    const hours = exact ? null : picker('候選出生時辰', [{ value: '', label: '請選擇' },
      ...hourWindows.map((option) => ({
        value: String(option.index),
        label: option.label + (precision.precision === 'approximate' && hourIndex(precision.value) === option.index ? ' · 接近卡片時間' : ''),
      }))], '', (value) => {
        selectedHour = value === '' ? null : Number(value);
        go.disabled = selectedHour === null;
      }, controller.signal).node;
    go.addEventListener('click', () => {
      const run = new AbortController();
      chartRun?.abort();
      chartRun = run;
      error.hidden = true;
      headingTools.replaceChildren();
      output.replaceChildren();
      try {
        const reading = chartModule(calculateZiwei(person.birth, selectedHour), person, run.signal, true);
        headingTools.append(reading.exportButton);
        output.replaceChildren(reading.main);
        birthDetails.open = false;
        reading.toolbar.focus({ preventScroll: true });
        reading.toolbar.scrollIntoView({ block: 'start' });
      } catch (issue) {
        run.abort();
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡暫時排不出來。';
        error.hidden = false;
      }
    });
    const birthDetails = el('details', { class: 'paper zi-birth-details', open: true },
      el('summary', {}, '排盤資料'),
      el('div', { class: 'zi-box zi-setup' }, advice ? speech(advice) : null, person.birth.traditionalParameter ? hours : null,
        el('div', { class: 'inline-tools' }, edit, person.birth.traditionalParameter ? go : null), error));
    setup.replaceChildren(birthDetails);
  }
  const update = () => {
    const active = store.active;
    if (active?.id === previous?.id && active?.updatedAt === previous?.updatedAt && setup.childElementCount) return;
    previous = active;
    renderSetup();
  };
  store.addEventListener('change', update, { signal });
  update();
  return { node: page };
}
