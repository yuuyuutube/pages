import { el, idFor } from './dom.js';
import { icon } from './icons.js';
import { openDialog } from './dialog.js';

/** @typedef {{value: string; label: string}} Option */

/** @param {string} label @param {Option[]} options @param {string} value @param {(value: string) => void} onChange
 * @param {AbortSignal} [signal] @param {{searchAround: string; searchLabel?: string; placeholder?: string}} [searchable] */
export function picker(label, options, value, onChange, signal, searchable) {
  const caption = el('span', { class: 'field-label', id: idFor('picker') }, label);
  const trigger = el('button', {
    class: 'picker', type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false',
  });
  const selected = el('span', { id: idFor('selected') });
  trigger.setAttribute('aria-labelledby', `${caption.id} ${selected.id}`);
  trigger.append(selected, icon('chevron'));
  const update = () => {
    selected.textContent = options.find((option) => option.value === value)?.label ?? '請選擇';
    trigger.classList.toggle('has-value', value !== '');
  };
  update();
  trigger.addEventListener('click', () => {
    const list = el('div', { class: 'picker-options', role: 'listbox', 'aria-label': label });
    const search = searchable ? el('input', { type: 'search', inputmode: 'numeric', class: 'picker-search',
      'aria-label': searchable.searchLabel ?? '搜尋年份', placeholder: searchable.placeholder ?? '輸入年份' }) : null;
    const empty = el('p', { class: 'picker-empty', role: 'status', hidden: true }, '找不到符合的選項。');
    /** @type {HTMLButtonElement[]} */
    let buttons = [];
    function render() {
      let entries = options;
      if (search && searchable) {
        const query = search.value.trim();
        const anchor = options.findIndex((option) => option.value === (value || searchable.searchAround));
        const start = Math.max(0, anchor - 22);
        entries = query ? options.filter((option) => option.value.includes(query)).slice(0, 90) : options.slice(start, start + 90);
        if (!query && start && options[0]?.value === '') entries.unshift(options[0]);
      }
      const selectedIndex = entries.findIndex((option) => option.value === value);
      buttons = entries.map((option, i) => {
        const choose = el('button', {
          type: 'button', role: 'option', 'aria-selected': String(i === selectedIndex),
          tabindex: i === Math.max(selectedIndex, 0) ? 0 : -1,
        }, option.label, i === selectedIndex ? icon('check') : null);
        choose.addEventListener('click', () => {
          value = option.value;
          update();
          onChange(value);
          dialog.close();
        });
        return choose;
      });
      list.replaceChildren(...buttons);
      empty.hidden = buttons.length > 0;
      return buttons[Math.max(selectedIndex, 0)];
    }
    const first = render();
    list.addEventListener('keydown', (event) => {
      const current = buttons.findIndex((item) => item === document.activeElement);
      let next;
      if (event.key === 'ArrowDown') next = (current + 1) % buttons.length;
      else if (event.key === 'ArrowUp') next = (current + buttons.length - 1) % buttons.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = buttons.length - 1;
      else return;
      event.preventDefault();
      buttons.forEach((item, i) => { item.tabIndex = i === next ? 0 : -1; });
      buttons[next]?.focus();
    });
    search?.addEventListener('input', render);
    search?.addEventListener('keydown', (event) => {
      if ((event.key === 'ArrowDown' || event.key === 'Enter') && buttons.length) {
        event.preventDefault();
        buttons.find((button) => button.tabIndex === 0)?.focus();
      }
    });
    const dialog = openDialog({ title: label, content: search ? el('div', {}, search, empty, list) : list, sheet: true, signal });
    trigger.setAttribute('aria-expanded', 'true');
    dialog.addEventListener('close', () => trigger.setAttribute('aria-expanded', 'false'), { once: true });
    (search ?? first)?.focus();
  });
  return { node: el('div', { class: 'field' }, caption, trigger), trigger,
    /** @param {string} next */
    setValue(next) { value = next; update(); },
    /** @param {Option[]} next */
    setOptions(next) { options = next; update(); },
  };
}

/** @param {string} label @param {Option[]} options @param {string} value @param {(value: string) => void} onChange */
export function segments(label, options, value, onChange) {
  const caption = el('span', { class: 'field-label', id: idFor('segments') }, label);
  const group = el('div', { class: 'segments', role: 'radiogroup', 'aria-labelledby': caption.id });
  const choices = options.map((option) => {
    const choice = el('button', {
      type: 'button', role: 'radio', 'aria-checked': String(option.value === value),
      tabindex: option.value === value ? 0 : -1,
    }, option.label);
    choice.addEventListener('click', () => activate(option.value));
    return choice;
  });
  /** @param {string} next */
  function activate(next) {
    for (const [index, option] of options.entries()) {
      const checked = option.value === next;
      choices[index].tabIndex = checked ? 0 : -1;
      choices[index].setAttribute('aria-checked', String(checked));
    }
    onChange(next);
  }
  group.addEventListener('keydown', (event) => {
    const direction = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 :
      ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : 0;
    if (!direction) return;
    event.preventDefault();
    const current = choices.findIndex((item) => item === document.activeElement);
    const next = (current + direction + choices.length) % choices.length;
    activate(options[next].value);
    choices[next].focus();
  });
  group.append(...choices);
  return el('div', { class: 'field' }, caption, group);
}

/** @param {string} label @param {boolean} value @param {(value: boolean) => void} onChange */
export function checkbox(label, value, onChange) {
  const box = el('button', { class: 'checkbox', type: 'button', role: 'checkbox', 'aria-checked': String(value) },
    el('span', { class: 'check-mark' }, icon('check')), label);
  box.addEventListener('click', () => {
    value = !value;
    box.setAttribute('aria-checked', String(value));
    onChange(value);
  });
  return box;
}

/** @param {string} label @param {Record<string, string | number | boolean | undefined>} attrs */
export function field(label, attrs) {
  const input = el('input', { id: idFor('field'), ...attrs });
  return { node: el('label', { class: 'field', for: input.id }, el('span', { class: 'field-label' }, label), input), input };
}
