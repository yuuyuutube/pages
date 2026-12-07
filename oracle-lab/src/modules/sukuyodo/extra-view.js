import { href } from '../../app/config.js';
import { resolveCivilDate } from '../../core/chinese-calendar.js';
import { timePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { picker, segments } from '../../ui/fields.js';
import { calendarTags, dutyMansion, natalSkyMansions, skyMansions, specialNotes } from './astronomy.js';
import { calculateSukuyodo, compatibilityFor, roleFrom, shiftDate } from './engine.js';
import { compatibilityKinds, mansions } from './knowledge.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').SukuyodoResult} Result */
/** @typedef {Result['candidates'][number]} MansionDay */

/** @param {string} title @param {...(HTMLElement | null)} contents */
const panel = (title, ...contents) => el('details', { class: 'paper suyao-forecast suyao-extra' }, el('summary', {}, title), ...contents);

/** @param {ReturnType<typeof skyMansions>} sky */
function skyDetails(sky) {
  return el('div', {},
    el('p', {}, el('strong', {}, `恆星月亮 · ${sky.name}宿 第 ${sky.pada} 足`),
      el('span', { class: 'suyao-meta' }, ` · Lahiri 黃經 ${sky.sidereal.toFixed(2)}°`)),
    el('p', {}, `二十八宿距星定位 · 太陽在${sky.sun28.mansion}宿 ${sky.sun28.mansionDegree.toFixed(2)}° · 月亮在${sky.moon28.mansion}宿 ${sky.moon28.mansionDegree.toFixed(2)}°`));
}

/** @param {Result} result @param {MansionDay} natal @param {Profile} profile @param {AbortSignal} signal */
export function skyPanel(result, natal, profile, signal) {
  const timeZone = profile.birth.place.timeZone;
  const date = result.days[0].solar;
  const time = timePicker('天文宿查詢時分', { value: '12:00', signal });
  const now = el('div', { 'aria-live': 'polite' });
  const birth = el('div', {});
  const dayMarkers = el('div', {});
  const form = el('form', { class: 'inline-tools suyao-panel-fields' }, time.node,
    el('button', { type: 'submit', class: 'button outline' }, '查詢天文宿'));
  /** @type {'dou'|'nu'} */
  let ox = 'dou';
  const grouping = segments('牛宿轉入二十七宿', [{ value: 'dou', label: '併入斗宿' }, { value: 'nu', label: '併入女宿' }], 'dou',
    (value) => { ox = value === 'nu' ? 'nu' : 'dou'; renderDuty(); });

  function renderDuty() {
    dayMarkers.replaceChildren(...[['出生民用日', result.original.solar], ['查詢日', date]].map(([label, day]) => {
      const value = dutyMansion(day, ox);
      const relationship = roleFrom(natal.index, value.index27);
      return el('p', {}, `${label} · 值日${value.name}${value.element}宿 · 轉入二十七宿為${value.merged}宿 · 相對本命 ${relationship.role}`);
    }));
  }

  function query() {
    if (!timeZone) {
      now.replaceChildren(el('p', {}, '請補上生辰卡時區，用來換算時間的 UTC 對應。'));
      return;
    }
    const times = resolveCivilDate(date, timeZone).at(time.value);
    now.replaceChildren(...(times.length ? times.map((instant) => el('section', {},
      el('p', { class: 'suyao-meta' }, `${date} ${time.value} · ${timeZone} · ${new Date(instant).toISOString().slice(11, 16)} UTC`),
      skyDetails(skyMansions(instant)))) : [el('p', { class: 'form-error', role: 'alert' }, '這個時分落在當地時鐘跳過的區間。')]));
  }
  const details = panel('恆星月宿與二十八宿',
    el('p', { class: 'suyao-meta' }, '恆星月亮使用 Lahiri 黃道的 27 等分。二十八宿的天文宿以當日距星的真黃經為界。值日宿則按民用日期走固定的 28 日循環。'),
    el('h4', {}, '值日宿'), grouping, dayMarkers,
    el('h4', {}, '出生天文宿'), birth, el('h4', {}, '查詢日天文宿'), form, now);
  details.addEventListener('toggle', () => {
    if (!details.open || birth.hasChildNodes()) return;
    const candidates = natalSkyMansions(profile.birth);
    birth.replaceChildren(el('p', {}, `農曆查表本命 · ${natal.name}宿`),
      ...(candidates.length ? candidates.map(skyDetails)
        : [el('p', {}, '出生時區或出生地民用日無法換算時點。')]),
      candidates.length > 1 ? el('p', { class: 'suyao-meta' }, '以上列出可辨識的出生時點候選。') : '');
    renderDuty();
    query();
  }, { signal });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    query();
  });
  return details;
}

/** @param {Result} result @param {MansionDay} natal */
export function calendarPanel(result, natal) {
  const rows = result.days.map((day) => ({ day, ...calendarTags(day, result.leap, natal.index) }));
  const birth = calendarTags(natal, result.leap, natal.index);
  const today = rows[0];
  /** @type {{from: string; to: string}[]} */
  const intervals = [];
  const rangeEnd = rows.at(-1)?.day.solar ?? today.day.solar;
  for (const { ryohan } of rows) {
    if (!ryohan || ryohan.from > rangeEnd || ryohan.to < today.day.solar) continue;
    const current = intervals.at(-1);
    if (current && shiftDate(current.to, 1) >= ryohan.from) {
      if (ryohan.to > current.to) current.to = ryohan.to;
    } else {
      intervals.push({ from: ryohan.from, to: ryohan.to });
    }
  }
  return panel('特殊日與凌犯期',
    el('p', { class: 'suyao-meta' }, '特殊日依《宿曜經》的星期與宿位組合查表，金剛峯日月曜取女宿。特殊日、凌犯期與六害沿用八雲院現代曆例，按日本舊曆（日本標準時的朔與中氣）重新查宿；朔在北京時間午夜前後時，日本舊曆初一可能晚一天，標記宿會與上方日運不同。凌犯期由舊曆月與朔日星期決定。六害名稱另按本命宿和標記宿的距離查表。'),
    el('p', {}, `本命查表日 · ${birth.special.join('、') || '一般日'}`),
    el('p', {}, `查詢日 · ${today.special.join('、') || '一般日'} · ${today.ryohan?.active ? '凌犯期內' : '凌犯期外'}${today.harm ? ' · 六害 ' + today.harm : ''}`),
    el('h4', {}, '查詢範圍內的凌犯區間'),
    intervals.length ? el('ul', { class: 'suyao-extra-list' }, ...intervals.map(({ from, to }) => el('li', {}, `${from} 至 ${to}（含首末日）`)))
      : el('p', {}, '此段沒有查得凌犯區間。'),
    el('h4', {}, '查詢日起逐日標記'),
    el('ul', { class: 'suyao-extra-list' }, ...rows.filter(({ special, ryohan }) => special.length || ryohan?.active)
      .map(({ day, special, ryohan, harm, name }) => el('li', {}, el('strong', {}, `${day.solar} · ${day.name}宿${name === day.name ? '' : `（日本舊曆 ${name}宿）`}`),
        el('p', {}, [ryohan?.active ? '凌犯期' : '', harm ?? '', ...special].filter(Boolean).join(' · ')),
        ...special.map((name) => el('p', { class: 'suyao-meta' }, specialNotes[name]))))));
}

/** @param {Result} result @param {MansionDay} natal @param {Profile} first @param {Profile[]} profiles @param {AbortSignal} signal */
export function pairPanel(result, natal, first, profiles, signal) {
  const options = profiles.filter(({ id }) => id !== first.id);
  if (!options.length) return panel('兩人宿曜合盤', el('p', {}, '新增另一張生辰卡就能直接核對兩人的本命宿。'),
    el('a', { class: 'button outline', href: href('profiles') + '/new' }, '新增生辰卡'));
  const output = el('div', { 'aria-live': 'polite' });
  /** @type {Profile | undefined} */
  let partner;
  let sky = false;
  const selector = picker('第二張宿曜生辰卡', options.map(({ id, nickname }) => ({ value: id, label: nickname })), '',
    (value) => { partner = options.find(({ id }) => id === value); render(); }, signal);
  const basis = segments('合盤宿位口徑', [{ value: 'lunar', label: '農曆查表' }, { value: 'sky', label: '恆星月亮' }], 'lunar',
    (value) => { sky = value === 'sky'; render(); });

  function render() {
    if (!partner) return;
    try {
      const indices = sky ? [...new Set(natalSkyMansions(first.birth).map(({ index }) => index))] : [natal.index];
      const others = sky ? [...new Set(natalSkyMansions(partner.birth).map(({ index }) => index))]
        : calculateSukuyodo(partner.birth, result.days[0].solar, result.boundary, result.leap).candidates.map(({ index }) => index);
      if (!indices.length || !others.length) throw new Error('恆星月亮的合盤需要兩張生辰卡都有可換算的出生時區。');
      const nameA = first.nickname;
      const nameB = partner.nickname;
      output.replaceChildren(el('ul', { class: 'suyao-extra-list' },
        ...indices.flatMap((a) => others.map((b) => {
          const value = compatibilityFor(a, b);
          return el('li', {}, el('strong', {}, `${nameA} · ${mansions[a].name}宿 ／ ${nameB} · ${mansions[b].name}宿`),
            el('p', {}, [value.kind, value.distance].filter(Boolean).join(' · ')),
            el('p', {}, `${nameA}看${nameB}為${value.fromNatal}。${nameB}看${nameA}為${value.fromOther}。`),
            el('p', { class: 'suyao-meta' }, compatibilityKinds[value.kind]));
        }))));
    } catch (error) {
      output.replaceChildren(el('p', { class: 'form-error', role: 'alert' },
        error instanceof Error ? error.message : '無法比較這兩張生辰卡。'));
    }
  }
  return panel('兩人宿曜合盤', el('p', { class: 'suyao-meta' }, `第一人為${first.nickname}。若生時有多個可成立的宿，會列出每組配對。`),
    selector.node, basis, output);
}
