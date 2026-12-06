import { el } from './dom.js';
import { picker } from './fields.js';

/** @param {number} value @param {number} [length] */
export const padded = (value, length = 2) => String(value).padStart(length, '0');

/** @param {number} from @param {number} to @param {string} unit @param {number} [length] */
function options(from, to, unit, length = 2) {
  return [{ value: '', label: unit }, ...Array.from({ length: to - from + 1 }, (_, index) => {
    const value = padded(from + index, length);
    return { value, label: `${value} ${unit}` };
  })];
}

/** @param {string} year @param {string} month */
export function lastDay(year, month) {
  if (!month) return 31;
  const date = new Date(0);
  date.setUTCFullYear(Number(year) || 2000, Number(month), 0);
  return date.getUTCDate();
}

/** @param {string} label @param {string} value @param {(value: string) => void} onChange
 * @param {AbortSignal} [signal] @param {number} [min] @param {number} [max] */
export function yearPicker(label, value, onChange, signal, min = 1, max = 9999) {
  const current = Math.min(max, Math.max(min, new Date().getFullYear()));
  const [blank, ...years] = options(min, max, '年', 4);
  return picker(label, [blank, ...years.reverse()], value, onChange, signal, { searchAround: padded(current, 4) });
}

/** @param {string} label @param {string} value @param {(value: string) => void} onChange @param {AbortSignal} [signal] */
export function monthPicker(label, value, onChange, signal) {
  return picker(label, options(1, 12, '月'), value, onChange, signal);
}
