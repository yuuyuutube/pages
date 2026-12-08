import { href } from '../../app/config.js';
import { button, iconButton } from '../../ui/buttons.js';
import { datePicker } from '../../ui/date-time-picker.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { field, segments } from '../../ui/fields.js';
import { cycles, dayNames, fromBirthDate, fromGregorian, fromKin, fromLongCount, haabMonths, maxKin,
  references, ruleset, units } from './engine.js';
import { openMayaExport } from './exports.js';
import { mountDreamspell } from './dreamspell/dreamspell.js';
import { calendarWheel, ringOffsets } from './wheel.js';
import { localToday, nextReturn, onNewDay, todayGlance } from './cycles.js';
import { kinLabel } from './dreamspell/engine.js';

/** @typedef {import('./engine.js').MayaDay} MayaDay */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

const examples = [
  { title: '長紀曆換算零點', count: '0.0.0.0.0', note: 'Quiriguá C 碑用 13.0.0.0.0 記神話中的創世日，此處以累計零日作為換算起點。', source: references[3] },
  { title: '萊頓玉牌', count: '8.14.3.1.12', note: '玉牌的紀日寫作 1 Eb’ · 0 Yaxk’in，可對照回推公曆 320 年 9 月 15 日。', source: references[2] },
  { title: '2012 年長紀曆進位', count: '13.0.0.0.0', note: '從 12.19.19.17.19 進到 13.0.0.0.0。再往後一天，最右一位接著計到 1。', source: references[0] },
];

function today() {
  return fromGregorian(localToday());
}

/** 今日一覽：不需要生辰卡。史實瑪雅曆與 Dreamspell 是兩套不同的紀日，並排列出、不互相換算。 */
function glanceCard() {
  const body = el('dl', { class: 'maya-glance-facts' });
  const date = el('p', { class: 'maya-glance-date' });
  const render = () => {
    const { date: stamp, historical, modern } = todayGlance();
    const { moon, special } = modern.calendar;
    date.textContent = `今日 ${stamp}（本機日期）`;
    body.replaceChildren(
      el('div', { 'data-cycle': 'tzolkin' }, el('dt', {}, '史實 Tzolk’in'), el('dd', {}, historical.tzolkin.label)),
      el('div', { 'data-cycle': 'haab' }, el('dt', {}, '史實 Haab’'), el('dd', {}, historical.haab.label)),
      el('div', {}, el('dt', {}, '長紀曆'), el('dd', {}, historical.countLabel)),
      el('div', { class: 'maya-glance-modern' }, el('dt', {}, 'Dreamspell'), el('dd', {}, kinLabel(modern.signature))),
      el('div', { class: 'maya-glance-modern' }, el('dt', {}, '十三月亮曆'),
        el('dd', {}, moon ? `${moon.name}第 ${moon.day} 日` : special.startsWith('0.0') ? '閏日（月序之外）' : '月序之外的一日')));
  };
  render();
  return { node: el('section', { class: 'paper maya-card maya-glance', 'aria-label': '今日一覽' }, date, body,
    el('p', { class: 'maya-meta' }, '左側三項是史實瑪雅曆（GMT 584283），右側兩項是現代 Dreamspell，兩套起算不同。')), render };
}

/** 生日倒數：下一個同 Tzolk’in 日與下一次曆輪回歸，都以今天起算。
 * @param {MayaDay} birth @param {(day: MayaDay) => void} show */
function returnsCard(birth, show) {
  const now = today();
  const rows = [
    { length: 260, title: 'Tzolk’in 生日', unit: '輪', control: '查看下一個 Tzolk’in 生日' },
    { length: 18_980, title: '曆輪回歸', unit: '次', control: '查看下一次曆輪回歸' },
  ].map(({ length, title, unit, control }) => {
    const { round, days, day } = nextReturn(birth.kin, now.kin, length);
    const label = length === 260 ? birth.tzolkin.label : `${birth.tzolkin.label} · ${birth.haab.label}`;
    const text = !day ? '超出查詢範圍' : days === 0
      ? `就是今天 · 出生後第 ${round} ${unit}` : `${day.stamp} · ${days.toLocaleString('zh-TW')} 日後 · 出生後第 ${round} ${unit}`;
    const go = button('查看', 'outline', () => { if (day) show(day); });
    go.setAttribute('aria-label', control);
    go.disabled = !day;
    return el('li', {}, el('div', {}, el('strong', {}, `${title} · ${label}`),
      el('span', { class: 'maya-meta' }, `每 ${length.toLocaleString('zh-TW')} 日 · ${text}`)), go);
  });
  return el('section', { class: 'paper maya-card maya-returns' }, el('h2', {}, '生日倒數'),
    el('p', { class: 'maya-meta' }, '以今天為起點，數到下一個和出生當日相同的 Tzolk’in 日，以及日名、日數與 Haab’ 月日同時重合的曆輪回歸。'),
    el('ul', {}, ...rows));
}

/** @param {MayaDay} day */
function resultFacts(day) {
  return el('dl', { class: 'maya-facts' },
    el('div', { 'data-cycle': 'tzolkin' }, el('dt', {}, 'Tzolk’in · 260 日'),
      el('dd', {}, el('strong', {}, day.tzolkin.label),
        el('span', { class: 'maya-meta' }, `日數 ${day.tzolkin.number} ／ 13 · 日名第 ${day.tzolkin.index + 1} ／ 20`))),
    el('div', { 'data-cycle': 'haab' }, el('dt', {}, 'Haab’ · 365 日'),
      el('dd', {}, el('strong', {}, day.haab.label),
        el('span', { class: 'maya-meta' }, `${day.haab.monthLength === 5 ? '年末五日 · ' : ''}月內編號 0–${day.haab.monthLength - 1} · 年內第 ${day.haab.index + 1} 日`))),
    el('div', { class: 'maya-count' }, el('dt', {}, '長紀曆 · Long Count'),
      el('dd', {}, el('strong', {}, day.countLabel),
        el('div', { class: 'maya-count-units' }, ...units.map(([name, length], index) =>
          el('span', {}, el('b', {}, day.longCount[index]), el('i', { lang: 'yua' }, name),
            el('small', {}, length.toLocaleString('zh-TW') + ' 日')))))),
    el('div', { class: 'maya-round-fact' }, el('dt', {}, '曆輪 · 18,980 日'),
      el('dd', {}, el('strong', {}, day.tzolkin.label + ' · ' + day.haab.label),
        el('span', { class: 'maya-meta' }, '兩套紀日同時重複的週期約為 52 年。'))));
}

/** @param {(day: MayaDay) => void} show */
function historicalGuide(show) {
  return el('section', { class: 'paper maya-card maya-guide' }, el('h2', {}, '瑪雅曆怎麼看'),
    el('details', {}, el('summary', {}, '歷史紀日範例'),
      ...examples.map(({ title, count, note, source }) => {
        const day = fromLongCount(count);
        return el('article', { class: 'maya-example' },
          el('div', {}, el('h3', {}, title), el('p', { class: 'maya-meta' }, `${day.stamp} · ${count}`),
            el('p', {}, note), el('a', { href: source.url, rel: 'noopener noreferrer', target: '_blank' }, source.title)),
          button('查看' + title, 'outline', () => show(day)));
      })),
    el('details', {}, el('summary', {}, '日數、日名與月份'),
      el('p', {}, 'Tzolk’in 的日數從 1 到 13，日名有 20 個，兩者每天各往前一位。Haab’ 有 18 個 20 日的月，月內從 0 開始編號，年末 Wayeb’ 另有 5 日。Haab’ 每輪固定 365 日。'),
      el('p', {}, '日名與月份採常見的尤卡坦瑪雅語轉寫。現今不同瑪雅社群仍傳承各自的稱呼與用途，例如基切語稱 260 日曆為 Chol Q’ij。'),
      el('div', { class: 'maya-name-lists' },
        el('section', {}, el('h3', {}, 'Tzolk’in 日名順序'), el('ol', {}, ...dayNames.map((name) => el('li', { lang: 'yua' }, name)))),
        el('section', {}, el('h3', {}, 'Haab’ 月份順序'), el('ol', {}, ...haabMonths.map((name) => el('li', { lang: 'yua' }, name)))))),
    el('details', {}, el('summary', {}, '換算口徑與參考資料'),
      el('p', {}, ruleset.dayBoundary, ' ', ruleset.origin),
      el('p', {}, '本頁採 Goodman–Martínez–Thompson（GMT）584283。回推格里曆將今天用的公曆規則延伸到早期日期，因此可能和使用儒略曆或其他常數的對照表相差數日。'),
      el('p', {}, '這是歷史紀日換算。Dreamspell 和現代十三月亮曆有自己的起算方式與解讀。'),
      el('ul', {}, ...references.map(({ title, url }) =>
        el('li', {}, el('a', { href: url, rel: 'noopener noreferrer', target: '_blank' }, title))))));
}

/** @param {import('../../app/config.js').PageContext} context */
function mountHistorical({ store, signal }) {
  let day = today();
  /** @type {MayaDay | undefined} */
  let birth;
  /** @type {Profile | undefined} */
  let profile;
  let derivedFromBirth = false;
  let syncing = false;
  let wheelRun = new AbortController();
  signal.addEventListener('abort', () => wheelRun.abort(), { once: true });

  const status = el('p', { class: 'sr-only', role: 'status' });
  const dateHeading = el('h2', { class: 'maya-date-heading' });
  const profileBar = el('div', { class: 'maya-profile' });
  const wheelSlot = el('div', { class: 'maya-wheel-slot' });
  const facts = el('div', { class: 'maya-fact-slot' });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const longCount = field('長紀曆數字', { type: 'text', value: day.countLabel, placeholder: '13.0.0.0.0',
    inputmode: 'decimal', maxlength: 24, autocomplete: 'off' });
  const date = datePicker('公曆日期（西元 1 年起）', { value: day.stamp, signal, onChange: () => {
    if (syncing || !date.value) return;
    show(fromGregorian(date.value));
  } });
  const dateInput = el('div', { class: 'maya-date-input' }, date.node);
  const longInput = el('div', { class: 'maya-date-input', hidden: true }, longCount.node,
    el('button', { type: 'submit', class: 'button primary' }, '換算長紀曆'));
  const modes = segments('換算方式', [{ label: '公曆日期', value: 'date' }, { label: '長紀曆', value: 'count' }], 'date', (value) => {
    dateInput.hidden = value === 'count';
    longInput.hidden = value !== 'count';
    error.hidden = true;
  });
  const form = el('form', { class: 'paper maya-card maya-input' }, modes, dateInput, longInput, error);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (longInput.hidden) return;
    try {
      show(fromLongCount(longCount.input.value));
    } catch (issue) {
      error.textContent = issue instanceof Error ? issue.message : '無法換算長紀曆。';
      error.hidden = false;
      longCount.input.focus();
    }
  });

  const previousDay = iconButton('left', '前一天', () => step(-1));
  const nextDay = iconButton('right', '後一天', () => step(1));
  const compare = el('p', { class: 'maya-meta maya-compare', hidden: true });
  const returnsSlot = el('div', {});
  const recurrenceBase = el('p', { class: 'maya-meta' });
  const recurrence = cycles.map(({ label, length }) => {
    const dateText = el('span', {});
    const control = button('查看', 'outline', () => step(length));
    control.setAttribute('aria-label', '查看下次' + label);
    return { length, control, dateText, node: el('li', {}, el('div', {}, el('strong', {}, label),
      el('span', { class: 'maya-meta' }, `每 ${length.toLocaleString('zh-TW')} 日 · `, dateText)), control) };
  });
  const share = iconButton('export', '匯出瑪雅曆', () => openMayaExport(day, derivedFromBirth ? profile : undefined, signal));
  const node = el('div', { class: 'maya-historical' },
    el('section', { class: 'paper maya-card maya-profile-card' }, profileBar, compare), form,
    el('section', { class: 'paper maya-card maya-result' },
      el('div', { class: 'maya-heading' }, dateHeading, el('div', { class: 'inline-tools' }, previousDay, nextDay)),
      el('div', { class: 'maya-result-grid' }, wheelSlot, facts), status),
    returnsSlot,
    el('section', { class: 'paper maya-card maya-recurrence' }, el('h2', {}, '下一次重逢'), recurrenceBase,
      el('ul', {}, ...recurrence.map(({ node }) => node))), historicalGuide((sample) => show(sample)));

  /** @param {number} days */
  function step(days) {
    const next = day.kin + days;
    if (next < 0 || next > maxKin) return;
    show(fromKin(next), derivedFromBirth);
  }

  /** @param {MayaDay} next @param {boolean} [fromBirth] */
  function show(next, fromBirth = false) {
    const before = day;
    day = next;
    derivedFromBirth = fromBirth;
    error.hidden = true;
    syncing = true;
    date.value = day.gregorian.year < 1 ? '' : day.stamp;
    longCount.input.value = day.countLabel;
    syncing = false;
    render(before.kin === day.kin ? undefined : before);
  }

  /** @param {MayaDay} [before] */
  function render(before) {
    const { node, layers } = calendarWheel(day);
    wheelRun.abort();
    wheelRun = new AbortController();
    const offsets = ringOffsets(day, before);
    const motion = diagramMotion(layers, wheelRun.signal, { replay: '重播瑪雅曆輪', skip: '跳過瑪雅曆輪動畫' },
      (layer, index) => layer.animate(
        [{ transform: `rotate(${offsets[index]}deg)` }, { transform: 'rotate(0deg)' }],
        { delay: index * 115, duration: 550, easing: 'cubic-bezier(.22,.66,.24,1)', fill: 'backwards' }));
    wheelSlot.replaceChildren(el('div', { class: 'maya-wheel-heading' }, el('h3', {}, '瑪雅曆輪'), motion.controls), node,
      el('p', { class: 'maya-meta maya-wheel-caption' }, '由內向外依序是 13 個日數、20 個日名、Haab’ 的月份與日序。'));
    facts.replaceChildren(resultFacts(day));
    dateHeading.textContent = day.stamp;
    status.textContent = `${day.stamp}，${day.tzolkin.label}，${day.haab.label}。`;
    previousDay.disabled = day.kin === 0;
    nextDay.disabled = day.kin === maxKin;
    recurrenceBase.textContent = `以上方目前顯示的 ${day.stamp} 為起點往後數；生日倒數另以今天為起點。`;
    recurrence.forEach(({ length, control, dateText }) => {
      const next = day.kin + length;
      control.disabled = next > maxKin;
      dateText.textContent = next > maxKin ? '超出查詢範圍' : fromKin(next).stamp;
    });
    updateComparison();
    motion.start();
  }

  function updateComparison() {
    compare.hidden = birth === undefined;
    if (birth) {
      const delta = day.kin - birth.kin;
      compare.textContent = delta === 0 ? '目前讀取生辰當日。' : `目前日期在出生${delta < 0 ? '前' : '後'} ${Math.abs(delta).toLocaleString('zh-TW')} 日。`;
    }
  }

  function updateProfile() {
    const person = store.active;
    if (profile === person && profileBar.childElementCount) return;
    const wasBirth = derivedFromBirth;
    const initial = !profileBar.childElementCount;
    profile = person;
    birth = undefined;
    let issue = '';
    if (person) {
      try {
        birth = fromBirthDate(person.birth.date);
      } catch (failure) {
        issue = failure instanceof Error ? failure.message : '無法換算這張生辰卡。';
      }
    }
    const birthDay = birth;
    returnsSlot.replaceChildren(...(birthDay ? [returnsCard(birthDay, (sample) => show(sample))] : []));
    profileBar.replaceChildren(
      person ? el('strong', {}, person.nickname) : el('span', { class: 'maya-meta' }, '可直接查詢，也可用生辰卡換算出生當日。'),
      ...(birthDay ? [button('查看生辰曆輪', 'outline', () => show(birthDay, true))] : []),
      ...(person ? [] : [el('a', { class: 'button outline', href: store.current.profiles.length ? href('profiles') : href('profiles') + '/new' },
        store.current.profiles.length ? '選擇生辰卡' : '新增生辰卡')]),
      ...(issue ? [el('p', { class: 'form-error' }, issue)] : []));
    if (birthDay && (initial || wasBirth)) show(birthDay, true);
    else if (wasBirth) show(today());
    else if (initial) render();
    else updateComparison();
  }

  store.addEventListener('change', updateProfile, { signal });
  updateProfile();
  return { node, share,
    /** 跨過午夜：仍停在昨天的「今天」改顯示新的今天，生日倒數重算。 @param {string} previous */
    newDay(previous) {
      if (!derivedFromBirth && day.stamp === previous) show(today());
      if (birth) returnsSlot.replaceChildren(returnsCard(birth, (sample) => show(sample)));
    } };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount(context) {
  const historical = mountHistorical(context);
  const glance = glanceCard();
  const modern = el('div', { hidden: true });
  /** @type {ReturnType<typeof mountDreamspell> | undefined} */
  let dreamspell;
  let shownDay = localToday();
  onNewDay(context.signal, (next) => {
    const previous = shownDay;
    shownDay = next;
    glance.render();
    historical.newDay(previous);
    dreamspell?.newDay(previous);
  });
  const modes = segments('曆法', [{ label: '歷史瑪雅曆', value: 'historical' },
    { label: 'Dreamspell', value: 'dreamspell' }], 'historical', (value) => {
    const isDreamspell = value === 'dreamspell';
    historical.node.hidden = isDreamspell;
    historical.share.hidden = isDreamspell;
    modern.hidden = !isDreamspell;
    if (isDreamspell && !dreamspell) {
      dreamspell = mountDreamspell(context, localToday);
      modern.append(dreamspell.node);
    }
  });
  return { node: el('section', { class: 'content-wrap maya-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '瑪雅曆'), historical.share),
    glance.node, el('div', { class: 'maya-modes' }, modes), historical.node, modern) };
}
