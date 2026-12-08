import { href } from '../../app/config.js';
import { iconButton } from '../../ui/buttons.js';
import { el } from '../../ui/dom.js';
import { checkbox, picker } from '../../ui/fields.js';
import { padded, yearPicker } from '../../ui/calendar-fields.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { speech } from '../../ui/npc.js';
import { civilSolar, lastYear, firstYear } from '../../core/chinese-calendar.js';
import { editProfile } from '../profiles/profile-form.js';
import { calculateZiwei, hourWindows } from './engine.js';
import { openZiweiExports } from './exports.js';
import { encyclopedia, explanation, palaceView } from './palace-view.js';
import { glossary, palaceLabel } from './knowledge.js';
import { patternRules, patternSource } from './patterns.js';
import { sihuaSchool, sihuaSchools } from './sihua.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { lifeTimeline } from '../../ui/life-timeline.js';
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { detectors, highlightVersion } from './highlights.js';
import { rarityTable } from './rarity.js';
import { threeSidesAndOpposite } from './engine.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('./exports.js').ZiweiLayer} ZiweiLayer */
/** @typedef {ReturnType<typeof calculateZiwei>} Reading */
/** @typedef {import('./engine.js').DateLayers} DateLayers */

const pad = (/** @type {number} */ value) => String(value).padStart(2, '0');

function localNow() {
  const date = new Date();
  return { date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`, clock: `${pad(date.getHours())}:${pad(date.getMinutes())}` };
}

/** @param {string} date */
function lunarYearOf(date) {
  return civilSolar(date).getLunar().getYear();
}

/** @type {ZiweiLayer[]} */
const layerOptions = ['本命', '大限', '流年', '小限', '流月', '流日', '流時'];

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

/** @param {{ name: string; brightness: string | null; transformation: string | null }} star */
const starText = (star) => `${star.name}${star.brightness ? `（${star.brightness}）` : ''}${star.transformation ?? ''}`;

/** 命盤骨架：命宮主星、身宮、五行局、命主身主、生年四化落宮。
 * @param {Reading['result']} result @param {(branch: string) => void} show */
function headline(result, show) {
  const { data } = result;
  const palaceOf = (/** @type {string} */ branch) => data.palaces.find((palace) => palace.branch === branch);
  const soul = palaceOf(data.soulBranch);
  const majors = (soul?.stars ?? []).filter(({ category }) => category === '主星');
  const { opposite } = threeSidesAndOpposite(data.soulBranch);
  const borrowed = (palaceOf(opposite)?.stars ?? []).filter(({ category }) => category === '主星');
  const body = palaceOf(data.bodyBranch);
  const empty = data.palaces.filter((palace) => !palace.stars.some(({ category }) => category === '主星')).length;
  /** @type {import('../../ui/highlights.js').Fact[]} */
  const facts = [
    {
      label: '命宮主星', primary: true, basis: 'tradition', action: () => show(data.soulBranch),
      value: majors.length ? majors.map(starText).join('、') : `命無正曜，借對宮${opposite}`,
      note: majors.length ? `命宮 ${soul?.stem ?? ''}${data.soulBranch}` : `對宮主星：${borrowed.map(starText).join('、') || '無'}（傳統借對宮主星來讀）`,
    },
    {
      label: '身宮', basis: 'tradition', action: () => show(data.bodyBranch),
      value: `${data.bodyBranch} · ${palaceLabel(body?.name ?? '')}`,
      note: data.bodyBranch === data.soulBranch ? '命身同宮' : undefined,
    },
    { label: '五行局', value: data.bureau, basis: 'tradition', note: '決定起大限的虛歲' },
    { label: '命主', value: data.soulStar, basis: 'tradition' },
    { label: '身主', value: data.bodyStar, basis: 'tradition' },
    ...data.natalTransformations.map((mark) => ({
      label: `生年${mark.type}`, basis: /** @type {const} */ ('tradition'),
      value: mark.branch ? `${mark.star} → ${palaceLabel(palaceOf(mark.branch)?.name ?? '')}` : `${mark.star} · 未安入盤面`,
      action: mark.branch ? () => show(/** @type {string} */ (mark.branch)) : undefined,
    })),
    { label: '空宮', value: `${empty} 宮`, basis: /** @type {const} */ ('count'), note: '沒有十四主星的宮位數' },
  ];
  return headlineCard({ facts, className: 'zi-headline' });
}

/** @param {Reading['result']} result @param {(branch: string) => void} show */
function highlights(result, show) {
  const picked = pickChartHighlights(result.data, detectors, rarityTable, highlightVersion, 3);
  const school = result.ruleset.sihua.id === sihuaSchools[0].id ? '' : '抽樣使用預設四化表，與四化有關的項目在異表下僅供參考。';
  return highlightSection({
    title: '亮點', unit: '張', className: 'zi-highlights',
    items: picked.map(({ detector, found, rarity }) => ({
      name: detector.name, title: found.title, rarity,
      onShow: found.target ? () => show(/** @type {string} */ (found.target)) : undefined,
    })),
    empty: '這張盤沒有抽樣比例低於 35% 的亮點結構，可以從下方的格局對照逐條查看。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, `${samplingNote}${school}`, '張'),
  });
}

/** @param {Reading} reading @param {Profile} person @param {AbortSignal} signal @param {boolean} animate */
function chartModule({ result, forYear, forDate }, person, signal, animate) {
  const minYear = Math.max(firstYear, result.normalized.lunar.year);
  let layer = /** @type {ZiweiLayer} */ ('本命');
  const now = localNow();
  let query = now;
  /** @type {DateLayers} */
  let moment;
  try {
    moment = forDate(now.date, now.clock);
  } catch {
    query = { date: forYear(Math.max(minYear, Math.min(lastYear, lunarYearOf(now.date)))).startDate, clock: '12:00' };
    moment = forDate(query.date, query.clock);
  }
  const view = { extras: false, selfMarks: false, flights: true };
  // 「現在」的虛歲：查詢時間就是今天時才標，退回其他年份時不標。
  const nowAge = query === now ? moment.age : null;
  /** @type {ReturnType<typeof palaceView> | null} */
  let board = null;
  const canvas = el('div', { class: 'zi-map-output' });
  const motion = reveal(canvas, signal);
  const scope = el('div', { class: 'zi-scope', 'aria-live': 'polite' });
  // 流年以站內年份選單切換，與八字一致，不使用原生數字欄位。
  const yearInput = yearPicker('農曆流年', padded(moment.year, 4), (value) => {
    if (value) changeYear(Number(value), layer === '本命' ? '流年' : layer);
  }, signal, minYear, lastYear);
  const yearError = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const dateField = datePicker('運限日期', { value: query.date, minYear: firstYear, maxYear: lastYear, signal, onChange: () => changeMoment(dateField.value, timeField.value) });
  const timeField = timePicker('運限時間', { value: query.clock, signal, onChange: () => changeMoment(dateField.value, timeField.value) });
  const layerButtons = layerOptions.map((name) => {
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
    el('small', {}, `${period.startYear}–${period.endYear}`),
    nowAge !== null && nowAge >= period.startAge && nowAge <= period.endAge ? el('em', { class: 'zi-now-tag' }, '現在') : null);
    if (nowAge !== null && nowAge >= period.startAge && nowAge <= period.endAge) key.setAttribute('aria-current', 'true');
    key.addEventListener('click', () => changeYear(yearStart, '大限'));
    return el('li', {}, key);
  }));

  /** @param {unknown} issue */
  function showError(issue) {
    yearError.textContent = issue instanceof Error ? issue.message : '這個時間暫時排不了。';
    yearError.hidden = false;
  }
  /** @param {string} date @param {string} clock @param {ZiweiLayer} [nextLayer] */
  function changeMoment(date, clock, nextLayer = layer) {
    yearError.hidden = true;
    try {
      moment = forDate(date, clock);
      query = { date, clock };
      if (dateField.value !== date) dateField.value = date;
      if (timeField.value !== clock) timeField.value = clock;
      yearInput.setValue(padded(moment.year, 4));
      layer = nextLayer;
      display();
    } catch (issue) {
      showError(issue);
    }
  }
  /** 換流年時，若目前日期已在該年就保留，否則移到該年正月初一。 @param {number} target @param {ZiweiLayer} [nextLayer] */
  function changeYear(target, nextLayer = layer) {
    yearError.hidden = true;
    try {
      const date = moment.year === target ? query.date : forYear(target).startDate;
      changeMoment(date, query.clock, nextLayer);
    } catch (issue) {
      showError(issue);
    }
  }
  const exportButton = iconButton('export', '匯出紫微', () => openZiweiExports(result, moment, layer, person, signal));
  const currentLunar = result.normalized.lunar;
  const summary = el('div', { class: 'paper zi-box zi-summary' },
    el('dl', {},
      el('dt', {}, '命宮'), el('dd', {}, result.data.soulBranch),
      el('dt', {}, '身宮'), el('dd', {}, result.data.bodyBranch),
      el('dt', {}, '五行局'), el('dd', {}, result.data.bureau),
      el('dt', {}, '命主'), el('dd', {}, result.data.soulStar),
      el('dt', {}, '身主'), el('dd', {}, result.data.bodyStar)),
    el('p', { class: 'zi-small' }, `${result.normalized.calendarYear}年 · 農曆 ${currentLunar.leap ? '閏' : ''}${currentLunar.month} 月 ${currentLunar.day} 日 · ${result.normalized.hour.label}`),
    el('p', { class: 'zi-small' }, `四化表：${result.ruleset.sihua.label}`),
    result.completeness === 'candidates' ? el('p', { class: 'zi-candidate' }, '候選命盤') : null,
    result.normalized.effectiveDate !== result.normalized.civilDate ? el('p', { class: 'zi-small' },
      `晚子時由 ${result.normalized.civilDate} 轉到 ${result.normalized.effectiveDate} 排盤。`) : null);

  function target() {
    if (layer === '大限') return moment.decadal;
    if (layer === '流年') return moment.yearly;
    if (layer === '小限') return moment.smallLimit;
    if (layer === '流月') return moment.monthly;
    if (layer === '流日') return moment.daily;
    if (layer === '流時') return moment.hourly;
    return {
      anchorBranch: result.data.soulBranch,
      byBranch: result.data.palaces.map(({ branch, name }) => ({ branch, name })),
      transformations: result.data.natalTransformations,
    };
  }
  function scopeText() {
    const lunar = `農曆 ${moment.lunar.year} 年${moment.lunar.leap ? '閏' : ''}${moment.lunar.month} 月 ${moment.lunar.day} 日`;
    const shifted = moment.effectiveDate !== moment.date ? `；23:00 起改用 ${moment.effectiveDate} 早子時` : '';
    const anchor = (/** @type {{anchorBranch: string}} */ item) => {
      const natal = result.data.palaces.find(({ branch }) => branch === item.anchorBranch);
      return `命宮在${item.anchorBranch}（本命${palaceLabel(natal?.name ?? '')}）`;
    };
    switch (layer) {
      case '流年': return `${moment.year} ${moment.yearly.ganzhi} · 虛歲 ${moment.age} · ${moment.startDate} 起至 ${moment.endDate} 前`;
      case '大限': return moment.decadal
        ? `${moment.decadal.ganzhi} · 虛歲 ${moment.decadal.startAge}–${moment.decadal.endAge} · 農曆 ${moment.decadal.startYear}–${moment.decadal.endYear}`
        : `虛歲 ${moment.age} 沒有對應大限。可以在下方挑選已排出的十年段落。`;
      case '小限': return `${moment.year} 年虛歲 ${moment.age} · 小限${anchor(moment.smallLimit)} · 四化用宮干${moment.smallLimit.ganzhi[0]}`;
      case '流月': return `${lunar.replace(/ \d+ 日$/, '')}（${moment.monthly.ganzhi}月）· ${anchor(moment.monthly)}${moment.lunar.leap && moment.lunar.day > 15 ? ' · 閏月十六日起算下一月' : ''}`;
      case '流日': return `${moment.effectiveDate} ${moment.daily.ganzhi}日 · ${lunar} · ${anchor(moment.daily)}`;
      case '流時': return `${moment.hour.label.split(' ')[0]} ${moment.hourly.ganzhi}時 · ${moment.effectiveDate} · ${anchor(moment.hourly)}${shifted}`;
      default: return '本命十二宮';
    }
  }
  function display() {
    motion.stop();
    layerButtons.forEach((key, i) => key.setAttribute('aria-pressed', String(layerOptions[i] === layer)));
    exportButton.disabled = layer === '大限' && moment.decadal === null;
    [...schedule.querySelectorAll('button')].forEach((key, i) =>
      key.setAttribute('aria-pressed', String(layer === '大限' && result.data.schedule[i].branch === moment.decadal?.branch)));
    scope.textContent = scopeText();
    const current = target();
    if (!current) {
      canvas.replaceChildren();
      board = null;
      motion.controls.hidden = true;
      return;
    }
    motion.controls.hidden = false;
    board = palaceView(result, { ...current, label: layer }, view);
    canvas.replaceChildren(board.node);
    if (layer === '大限' && moment.decadal) timeline.select(moment.decadal.branch);
  }

  /** 切回本命圖層並選宮，給骨架卡與亮點的「查看依據」用。 @param {string} branch */
  function showNatal(branch) {
    if (layer !== '本命') { layer = '本命'; display(); }
    board?.select(branch);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const chosen = canvas.querySelector('.zi-palace[aria-pressed="true"]');
    chosen?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    if (chosen instanceof HTMLElement) chosen.focus({ preventScroll: true });
  }

  // 大限時間軸：與下方大限按鈕同一份資料，點段等於點該段按鈕。
  const timeline = lifeTimeline({
    label: '大限時間軸', unit: '歲', now: nowAge, nowLabel: `現在 · 虛歲 ${nowAge ?? ''}`, signal,
    segments: result.data.schedule.map((period) => ({
      key: period.branch, start: period.startAge, end: period.endAge + 1, label: period.stem + period.branch,
      sub: palaceLabel(period.palace), detail: `農曆 ${period.startYear}–${period.endYear} 年`,
    })),
    onSelect(segment) {
      const period = result.data.schedule.find(({ branch }) => branch === segment.key);
      if (!period) return;
      const yearStart = Math.max(period.startYear, minYear);
      if (yearStart <= Math.min(period.endYear, lastYear)) changeYear(yearStart, '大限');
    },
  });

  const warnings = result.warnings.filter(({ code }) => code !== 'assumed-hour');
  const toggles = el('div', { class: 'zi-view-toggles' },
    checkbox('顯示更多星曜', false, (checked) => { view.extras = checked; display(); }),
    checkbox('標示自化', false, (checked) => { view.selfMarks = checked; display(); }),
    checkbox('顯示飛化線', true, (checked) => { view.flights = checked; display(); }));
  const toolbar = el('div', { class: 'paper zi-box zi-toolbar', tabindex: -1 },
    el('div', { class: 'zi-layer-field' }, el('span', { class: 'field-label' }, '圖層'),
      el('div', { class: 'zi-layer-buttons', role: 'group', 'aria-label': '命盤圖層' }, ...layerButtons)),
    el('div', { class: 'zi-year-form' }, yearInput.node), el('div', { class: 'zi-moment-fields' }, dateField.node, timeField.node), toggles, motion.controls, yearError);
  const patterns = el('section', { class: 'paper zi-box zi-patterns' }, el('h2', {}, '格局對照'),
    result.data.patterns.length ? el('ul', {}, ...result.data.patterns.map((item) => el('li', {},
      el('p', {}, el('strong', {}, item.name), el('small', {}, item.group)),
      el('p', { class: 'zi-small' }, item.rule, item.note ? ` ${item.note}` : ''),
      el('div', { class: 'zi-pattern-hits' }, el('span', {}, item.stars.join('・')),
        ...item.palaces.map((branch) => {
          const name = result.data.palaces.find((palace) => palace.branch === branch)?.name ?? branch;
          const go = el('button', { type: 'button', class: 'button outline', 'aria-label': `${item.name}：查看本命${palaceLabel(name)}${branch}` }, `${name}${branch}`);
          go.addEventListener('click', () => {
            if (layer !== '本命') { layer = '本命'; display(); }
            board?.select(branch);
            canvas.querySelector(`.zi-palace[aria-pressed="true"]`)?.scrollIntoView({ block: 'nearest' });
          });
          return go;
        })))))
      : el('p', { class: 'zi-small' }, '這張盤沒有符合本站目前收錄的格局條件。'),
    explanation('格局怎麼讀', el('p', {}, glossary.格局),
      el('p', {}, `目前收錄主星組合、日月、殺破狼、四化與祿馬、輔佐夾宮及煞曜共 ${patternRules.length} 條，只用本命星曜與生年四化判斷。`),
      el('a', { href: patternSource, target: '_blank', rel: 'noopener noreferrer' }, '格局條件來源')));
  const main = el('div', { class: 'zi-content' }, summary,
    warnings.length ? el('div', { class: 'paper zi-box zi-warnings' },
      el('ul', {}, ...warnings.map(({ message }) => el('li', {}, message)))) : null,
    toolbar, scope, canvas,
    headline(result, showNatal),
    highlights(result, showNatal),
    el('section', { class: 'paper zi-box zi-time-index' }, el('h2', {}, '大限起迄 · ' + result.data.direction), timeline.node, schedule,
      explanation('大限與流年怎麼讀', el('p', {}, glossary.大限), el('p', {}, glossary.流年)),
      explanation('小限、流月、流日與流時', el('p', {}, glossary.小限), el('p', {}, glossary.流月), el('p', {}, glossary.流日),
        el('p', {}, glossary.流時), el('p', {}, glossary.流曜))),
    patterns,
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
  let school = sihuaSchools[0].id;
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
    const timed = person.birth.time.precision !== 'unknown';
    const advice = !person.birth.traditionalParameter ? '請先補傳統排盤參數，才能安星及排大限。'
      : !timed ? '出生時間尚未確定。選一個時辰，可以查看候選命盤。' : '';
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    const edit = el('button', { type: 'button', class: 'button outline' }, '編輯生辰卡');
    edit.addEventListener('click', () => editProfile(store, signal, person, () => setup.querySelector('button')));
    /** @type {number | null} */
    let selectedHour = null;
    const go = el('button', { type: 'button', class: 'button primary', disabled: !timed }, '排紫微盤');
    const hours = timed ? null : picker('候選出生時辰', [{ value: '', label: '請選擇' },
      ...hourWindows.map((option) => ({
        value: String(option.index),
        label: option.label,
      }))], '', (value) => {
        selectedHour = value === '' ? null : Number(value);
        go.disabled = selectedHour === null;
      }, controller.signal).node;
    const schoolNote = el('p', { class: 'zi-small zi-school-note' });
    const showSchool = () => {
      const chosen = sihuaSchool(school);
      schoolNote.replaceChildren(chosen.note, ' ', el('a', { href: chosen.source, target: '_blank', rel: 'noopener noreferrer' }, '四化表來源'));
    };
    showSchool();
    const schools = picker('四化表', sihuaSchools.map(({ id, label }) => ({ value: id, label })), school, (value) => {
      school = value;
      showSchool();
      if (output.childElementCount && !go.disabled) go.click();
    }, controller.signal).node;
    /** @param {boolean} animate @param {boolean} focus */
    function draw(animate, focus) {
      if (!person) return;
      const run = new AbortController();
      chartRun?.abort();
      chartRun = run;
      error.hidden = true;
      headingTools.replaceChildren();
      output.replaceChildren();
      try {
        const reading = chartModule(calculateZiwei(person.birth, selectedHour, { sihua: school }), person, run.signal, animate);
        headingTools.append(reading.exportButton);
        output.replaceChildren(reading.main);
        // 自動排盤時保留排盤資料展開，「排紫微盤」按鈕仍可直接點。
        if (focus) {
          birthDetails.open = false;
          reading.toolbar.focus({ preventScroll: true });
          reading.toolbar.scrollIntoView({ block: 'start' });
        }
      } catch (issue) {
        run.abort();
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡暫時排不出來。';
        error.hidden = false;
      }
    }
    go.addEventListener('click', () => draw(true, true));
    const birthDetails = el('details', { class: 'paper zi-birth-details', open: true },
      el('summary', {}, '排盤資料'),
      el('div', { class: 'zi-box zi-setup' }, advice ? speech(advice) : null, person.birth.traditionalParameter ? hours : null,
        person.birth.traditionalParameter ? schools : null,
        el('div', { class: 'inline-tools' }, edit, person.birth.traditionalParameter ? go : null),
        person.birth.traditionalParameter ? schoolNote : null, error));
    setup.replaceChildren(birthDetails);
    // 首次進頁且資料足夠時直接排盤，不播動畫也不搶焦點；之後換人或編輯維持原本流程。
    if (autoDraw && timed && person.birth.traditionalParameter) draw(false, false);
  }
  let autoDraw = true;
  const update = () => {
    const active = store.active;
    if (active?.id === previous?.id && active?.updatedAt === previous?.updatedAt && setup.childElementCount) return;
    previous = active;
    renderSetup();
    autoDraw = false;
  };
  store.addEventListener('change', update, { signal });
  update();
  return { node: page };
}
