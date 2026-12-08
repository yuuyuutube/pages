// 占星、印度、七政、人類圖、宿曜共用的小工具：本機時區時刻欄位與「查看依據」的定位。
import { firstYear, lastYear, resolveCivilDate } from '../../core/chinese-calendar.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { segments } from '../../ui/fields.js';

/** 瀏覽器所在時區。 */
export const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

/** 某一瞬間在指定時區的民用日期與時分。 @param {number} instant @param {string} zone */
export function wallClock(instant, zone) {
  const text = new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(instant);
  return { date: text.slice(0, 10), time: text.slice(11, 16) };
}

/** 民用日期時分換成 UTC 瞬間。時鐘跳過的時分回傳 null；回撥重複的時分取較早者並標記。
 * @param {string} date @param {string} time @param {string} zone */
export function civilToInstant(date, time, zone) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  if (zone === 'UTC') {
    const value = Date.parse(`${date}T${time}:00Z`);
    return Number.isFinite(value) ? { instant: value, folded: false } : null;
  }
  const found = resolveCivilDate(date, zone).at(time);
  return found.length ? { instant: found[0], folded: found.length > 1 } : null;
}

/** @param {string} zone @param {string | null | undefined} birthZone */
const zoneLabel = (zone, birthZone) => zone === 'UTC' ? 'UTC' : zone === birthZone ? `出生地 · ${zone}` : `本機 · ${zone}`;

/** 以出生地或本機時區輸入的時刻欄位，內部換成 UTC。
 * @param {string} prefix 欄位名稱前綴，例如「行運」
 * @param {{ zone?: string | null; signal?: AbortSignal; initial?: number; withTime?: boolean; timeWord?: string }} options */
export function localMomentFields(prefix, { zone, signal, initial = Date.now(), withTime = true, timeWord = '時間' }) {
  const choices = [...new Set(/** @type {string[]} */ ([zone, browserZone(), 'UTC'].filter((value) => typeof value === 'string' && value)))];
  let current = /** @type {string} */ (choices[0]);
  const start = wallClock(initial, current);
  const date = datePicker(`${prefix}日期`, { value: start.date, minYear: firstYear, maxYear: lastYear, signal });
  const time = withTime ? timePicker(`${prefix}${timeWord}`, { value: start.time, signal }) : null;
  const read = () => civilToInstant(date.value, time ? time.value : '12:00', current);
  const zoneField = segments(`${prefix}時區`, choices.map((value) => ({ value, label: zoneLabel(value, zone) })), current, (value) => {
    // 換時區時保留同一瞬間，改寫欄位上的民用時刻。
    const moment = read();
    current = value;
    if (!moment) return;
    const wall = wallClock(moment.instant, value);
    date.value = wall.date;
    if (time) time.value = wall.time;
  });
  zoneField.classList.add('west-zone-field');
  return {
    nodes: [date.node, ...(time ? [time.node] : []), zoneField],
    read,
    get zone() { return current; },
    /** @param {number} instant */
    describe(instant) {
      const wall = wallClock(instant, current);
      return `${wall.date}${time ? ' ' + wall.time : ''} ${current === 'UTC' ? 'UTC' : current}`;
    },
  };
}

/** 「查看依據」：捲到目標、短暫標亮並移交焦點，尊重減少動態設定。 @param {Element | null | undefined} node */
export function spotlight(node) {
  if (!(node instanceof HTMLElement || node instanceof SVGElement)) return;
  const details = node.closest('details');
  if (details instanceof HTMLDetailsElement) details.open = true;
  if (node instanceof HTMLDetailsElement) node.open = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  node.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
  node.classList.add('west-spotlight');
  setTimeout(() => node.classList.remove('west-spotlight'), 1600);
  const focusable = node.matches('button, summary, [tabindex]') ? node : node.querySelector('button, summary, [tabindex]');
  if (focusable instanceof HTMLElement || focusable instanceof SVGElement) focusable.focus({ preventScroll: true });
}

/** 亮點區塊在資料不確定時的替代說明。 @param {string} title @param {string} text */
export function highlightUnavailable(title, text) {
  return el('section', { class: 'paper highlight-section west-highlight-muted', 'aria-label': title },
    el('h2', {}, title), el('p', { class: 'highlight-lead' }, text));
}
