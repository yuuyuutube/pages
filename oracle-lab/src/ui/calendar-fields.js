import { el } from './dom.js';
import { picker } from './fields.js';

/** @param {number} value @param {number} [length] */
const padded = (value, length = 2) => String(value).padStart(length, '0');

/** @param {number} from @param {number} to @param {string} unit @param {number} [length] */
function options(from, to, unit, length = 2) {
  return [{ value: '', label: unit }, ...Array.from({ length: to - from + 1 }, (_, index) => {
    const value = padded(from + index, length);
    return { value, label: `${value} ${unit}` };
  })];
}

/** @param {string[]} parts @param {string} separator */
function settled(parts, separator) {
  return parts.every(Boolean) ? parts.join(separator) : '';
}

/** @param {string} year @param {string} month */
function lastDay(year, month) {
  if (!month) return 31;
  const date = new Date(0);
  date.setUTCFullYear(Number(year) || 2000, Number(month), 0);
  return date.getUTCDate();
}

/** @param {string} label @param {{value?: string, minYear?: number, maxYear?: number, signal?: AbortSignal, onChange?: () => void}} [options_] */
export function dateField(label, { value = '', minYear = 1, maxYear = 9999, signal, onChange } = {}) {
  let [year = '', month = '', day = ''] = value.split('-');
  const current = Math.min(maxYear, Math.max(minYear, new Date().getFullYear()));
  const [blank, ...yearOptions] = options(minYear, maxYear, '年', 4);
  const years = [blank, ...yearOptions.reverse()];
  const yearField = picker(label + ' 年', years, year, (selected) => {
    year = selected;
    updateDays();
  }, signal, { searchAround: padded(current, 4) });
  const monthField = picker(label + ' 月', options(1, 12, '月'), month, (selected) => {
    month = selected;
    updateDays();
  }, signal);
  const dayField = picker(label + ' 日', options(1, lastDay(year, month), '日'), day, (selected) => {
    day = selected;
    onChange?.();
  }, signal);

  function updateDays() {
    const limit = lastDay(year, month);
    if (Number(day) > limit) day = '';
    dayField.setOptions(options(1, limit, '日'));
    dayField.setValue(day);
    onChange?.();
  }

  return {
    node: el('fieldset', { class: 'calendar-field' }, el('legend', { class: 'field-label' }, label),
      el('div', { class: 'calendar-field-parts calendar-date-parts' }, yearField.node, monthField.node, dayField.node)),
    get value() { return settled([year, month, day], '-'); },
    set value(next) {
      [year = '', month = '', day = ''] = next.split('-');
      yearField.setValue(year);
      monthField.setValue(month);
      updateDays();
    },
  };
}

/** @param {string} label @param {{value?: string, signal?: AbortSignal}} [options_] */
export function timeField(label, { value = '', signal } = {}) {
  let [hour = '', minute = ''] = value.split(':');
  const hourField = picker(label + ' 時', options(0, 23, '時'), hour, (selected) => { hour = selected; }, signal);
  const minuteField = picker(label + ' 分', options(0, 59, '分'), minute, (selected) => { minute = selected; }, signal);
  return {
    node: el('fieldset', { class: 'calendar-field' }, el('legend', { class: 'field-label' }, label),
      el('div', { class: 'calendar-field-parts calendar-time-parts' }, hourField.node, minuteField.node)),
    get value() { return settled([hour, minute], ':'); },
    get hasParts() { return Boolean(hour || minute); },
  };
}
