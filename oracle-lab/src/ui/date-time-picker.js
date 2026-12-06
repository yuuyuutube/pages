import { button, iconButton } from './buttons.js';
import { lastDay, monthPicker, padded, yearPicker } from './calendar-fields.js';
import { openDialog } from './dialog.js';
import { el, idFor } from './dom.js';
import { icon } from './icons.js';

/** @typedef {{ value?: string; signal?: AbortSignal; onChange?: () => void }} PickerOptions */

/** @param {string} label @param {PickerOptions} options
 * @param {(value: string, commit: (next: string) => void, trigger: HTMLButtonElement) => HTMLDialogElement} open */
function pickerField(label, { value = '', onChange }, open) {
  const caption = el('span', { class: 'field-label', id: idFor('picker-label') }, label);
  const selected = el('span', { id: idFor('picker-value') }, value || '請選擇');
  const trigger = el('button', { class: 'picker date-time-trigger', type: 'button', 'aria-haspopup': 'dialog',
    'aria-expanded': 'false', 'aria-labelledby': `${caption.id} ${selected.id}` }, selected, icon('chevron'));

  /** @param {string} next */
  function update(next) {
    if (next === value) return;
    value = next;
    selected.textContent = value || '請選擇';
    onChange?.();
  }

  trigger.addEventListener('click', () => {
    const dialog = open(value, update, trigger);
    trigger.setAttribute('aria-expanded', String(dialog.open));
    dialog.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'), { once: true });
  });

  return { node: el('div', { class: 'field' }, caption, trigger),
    get value() { return value; }, set value(next) { update(next); } };
}

/** @param {HTMLElement} grid @param {number} columns */
function navigateChoices(grid, columns) {
  grid.addEventListener('keydown', (event) => {
    const choices = [...grid.querySelectorAll('button')];
    const current = choices.findIndex((choice) => choice === document.activeElement);
    if (current < 0) return;
    const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = choices.length - 1;
    else if (Object.hasOwn(offset, event.key)) {
      next = Math.max(0, Math.min(choices.length - 1, current + offset[/** @type {keyof typeof offset} */ (event.key)]));
    } else return;
    event.preventDefault();
    choices[current].tabIndex = -1;
    choices[next].tabIndex = 0;
    choices[next].focus();
  });
}

/** @param {string} label
 * @param {PickerOptions & { minYear?: number; maxYear?: number; mode?: 'date' | 'month'; utc?: boolean; lunarMonthLength?: (year: number, month: number) => number }} [options] */
export function datePicker(label, options = {}) {
  const { signal, minYear = 1, maxYear = 9999, mode = 'date', utc, lunarMonthLength } = options;
  const monthOnly = mode === 'month';
  return pickerField(label, options, (value, commit, trigger) => {
    const now = new Date();
    const currentYear = utc ? now.getUTCFullYear() : now.getFullYear();
    const currentMonth = (utc ? now.getUTCMonth() : now.getMonth()) + 1;
    const currentDay = utc ? now.getUTCDate() : now.getDate();
    const today = `${padded(currentYear, 4)}-${padded(currentMonth)}-${padded(currentDay)}`;
    const [selectedYear, selectedMonth] = value.split('-').map(Number);
    let year = Math.min(maxYear, Math.max(minYear, selectedYear || currentYear));
    let month = selectedMonth || currentMonth;
    const dateKey = () => `${padded(year, 4)}-${padded(month)}`;
    const heading = el('p', { class: 'date-time-period', id: idFor('calendar-period'), 'aria-live': 'polite' });
    const grid = el('div', { class: `date-time-grid ${monthOnly ? 'date-time-months' : 'date-time-days'}`, role: 'group',
      'aria-labelledby': heading.id });
    const empty = el('p', { class: 'date-time-empty', role: 'status', hidden: true }, '這一年沒有這個農曆月份，請選擇其他年月。');
    navigateChoices(grid, monthOnly ? 3 : 7);

    /** @param {string} next */
    function apply(next) {
      dialog.close();
      commit(next);
    }

    /** @param {number} offset */
    function move(offset) {
      if (monthOnly) year += offset;
      else {
        const next = year * 12 + month - 1 + offset;
        year = Math.floor(next / 12);
        month = next % 12 + 1;
      }
      render();
    }

    const previous = iconButton('left', monthOnly ? '上一年' : '上一月', () => move(-1));
    const next = iconButton('right', monthOnly ? '下一年' : '下一月', () => move(1));
    const jumpYear = yearPicker('跳至年份', padded(year, 4), (selected) => {
      if (selected) year = Number(selected);
      render();
    }, signal, minYear, maxYear);
    const jumpMonth = monthOnly ? null : monthPicker('跳至月份', padded(month), (selected) => {
      if (selected) month = Number(selected);
      render();
    }, signal);

    function render() {
      heading.textContent = monthOnly ? `${year} 年` : `${year} 年 ${month} 月`;
      jumpYear.setValue(padded(year, 4));
      jumpMonth?.setValue(padded(month));
      previous.disabled = year === minYear && (monthOnly || month === 1);
      next.disabled = year === maxYear && (monthOnly || month === 12);
      const count = monthOnly ? 12 : lunarMonthLength?.(year, month) ?? lastDay(String(year), String(month));
      const choices = Array.from({ length: count }, (_, index) => {
        const unit = index + 1;
        const candidate = monthOnly ? `${padded(year, 4)}-${padded(unit)}` : `${dateKey()}-${padded(unit)}`;
        const isToday = !lunarMonthLength && candidate === (monthOnly ? today.slice(0, 7) : today);
        const choice = el('button', { type: 'button', tabindex: -1, 'aria-pressed': String(candidate === value),
          'aria-current': isToday ? 'date' : undefined, 'aria-label': monthOnly ? `${unit} 月` : `${unit} 日` }, unit);
        choice.addEventListener('click', () => apply(candidate));
        return choice;
      });
      const focused = choices.find((choice) => choice.getAttribute('aria-pressed') === 'true')
        ?? choices.find((choice) => choice.hasAttribute('aria-current')) ?? choices[0];
      empty.hidden = choices.length > 0;
      if (focused) focused.tabIndex = 0;
      if (monthOnly || lunarMonthLength) grid.replaceChildren(...choices);
      else {
        const first = new Date(0);
        first.setUTCFullYear(year, month - 1, 1);
        const weekdays = '日一二三四五六'.split('').map((day) => el('span', { class: 'date-time-weekday', 'aria-hidden': true }, day));
        choices[0].style.gridColumnStart = String(first.getUTCDay() + 1);
        grid.replaceChildren(...weekdays, ...choices);
      }
      return focused;
    }

    const focused = render();
    const todayButton = !lunarMonthLength && currentYear >= minYear && currentYear <= maxYear
      ? button(monthOnly ? '本月' : '今天', 'outline', () => apply(monthOnly ? today.slice(0, 7) : today)) : null;
    const content = el('div', { class: 'dialog-body date-time-panel' },
      el('div', { class: 'date-time-jump' }, jumpYear.node, jumpMonth?.node),
      el('div', { class: 'date-time-nav' }, previous, heading, next), grid, empty,
      todayButton ? el('div', { class: 'dialog-actions' }, todayButton) : null);
    const dialog = openDialog({ title: label, content, sheet: true, signal, returnFocus: trigger });
    (focused ?? jumpMonth?.trigger ?? jumpYear.trigger).focus();
    return dialog;
  });
}

/** @param {string} label @param {PickerOptions & { clearable?: boolean }} [options] */
export function timePicker(label, options = {}) {
  const { signal, clearable } = options;
  return pickerField(label, options, (value, commit, trigger) => {
    let [hour = '', minute = ''] = value.split(':');
    let unit = 'hour';
    const grid = el('div', { class: 'date-time-grid date-time-clock', role: 'group' });
    navigateChoices(grid, 6);
    const hours = button('', 'outline', () => changeUnit('hour'));
    const minutes = button('', 'outline', () => changeUnit('minute'));
    const apply = button('確定', 'primary', () => finish(`${hour}:${minute}`));

    /** @param {string} next */
    function finish(next) {
      dialog.close();
      commit(next);
    }

    /** @param {'hour' | 'minute'} next */
    function changeUnit(next) {
      unit = next;
      render().focus();
    }

    function render() {
      const choosingHour = unit === 'hour';
      hours.textContent = `${hour || '––'} 時`;
      minutes.textContent = `${minute || '––'} 分`;
      hours.setAttribute('aria-pressed', String(choosingHour));
      minutes.setAttribute('aria-pressed', String(!choosingHour));
      apply.disabled = !hour || !minute;
      grid.setAttribute('aria-label', choosingHour ? '選擇小時' : '選擇分鐘');
      const choices = Array.from({ length: choosingHour ? 24 : 60 }, (_, index) => {
        const candidate = padded(index);
        const choice = el('button', { type: 'button', tabindex: -1,
          'aria-pressed': String((choosingHour ? hour : minute) === candidate),
          'aria-label': `${candidate} ${choosingHour ? '時' : '分'}` }, candidate);
        choice.addEventListener('click', () => {
          if (choosingHour) {
            hour = candidate;
            changeUnit('minute');
          } else {
            minute = candidate;
            render().focus();
          }
        });
        return choice;
      });
      const focused = choices.find((choice) => choice.getAttribute('aria-pressed') === 'true') ?? choices[0];
      focused.tabIndex = 0;
      grid.replaceChildren(...choices);
      return focused;
    }

    const focused = render();
    const content = el('div', { class: 'dialog-body date-time-panel' },
      el('div', { class: 'date-time-units', role: 'group', 'aria-label': '時與分' }, hours, minutes), grid,
      el('div', { class: 'dialog-actions' }, clearable && value ? button('清除', 'outline', () => finish('')) : null, apply));
    const dialog = openDialog({ title: label, content, sheet: true, signal, returnFocus: trigger });
    focused.focus();
    return dialog;
  });
}
