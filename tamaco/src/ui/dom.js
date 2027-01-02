// Small DOM helpers and the custom controls (no native select / checkbox).
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'html') el.innerHTML = v; else if (v === true) el.setAttribute(k, ''); else if (v !== false && v != null) el.setAttribute(k, v); }
  for (const kid of kids.flat()) if (kid != null) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
}

// One choice out of several; arrow keys move. items: { id, label, note, node }
export function choices(name, items, current, pick, cls = '') {
  const group = h('div', { class: `choices ${cls}`, role: 'radiogroup', 'aria-label': name }, items.map(it => {
    const on = it.id === current;
    return h('button', { class: 'choice', role: 'radio', 'aria-checked': String(on), tabindex: on ? 0 : -1, 'data-pick': it.id, 'aria-label': it.node ? it.label : null, onclick: () => pick(it.id) },
      it.node || it.label, it.note ? h('small', {}, it.note) : null);
  }));
  group.addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault(); e.stopPropagation();
    const all = [...group.children]; all[(all.indexOf(document.activeElement) + step + all.length) % all.length].click();
  });
  return group;
}

export function slider(label, value, min, max, step, fmt, set) {
  const out = h('output', {}, fmt(value));
  const input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => { const v = Number(e.target.value); out.textContent = fmt(v); set(v); } });
  return h('div', { class: 'field' }, h('label', {}, label), input, out);
}

export function toggle(label, on, set) {
  return h('button', { class: 'switch', role: 'switch', 'aria-checked': String(!!on), onclick: e => { const v = e.currentTarget.getAttribute('aria-checked') !== 'true'; e.currentTarget.setAttribute('aria-checked', String(v)); set(v); } }, h('i'), label);
}

// Keep Tab inside a dialog.
export function trapTab(el, e) {
  if (e.key !== 'Tab') return;
  const all = [...el.querySelectorAll('button:not(:disabled):not([tabindex="-1"]), a[href], input')].filter(x => x.offsetParent), i = all.indexOf(document.activeElement);
  if (all.length && (e.shiftKey ? i <= 0 : i === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
}

const PETALS = '<path d="M12 11.2C8.4 9.8 8.6 4 12.4 2.6c3 1.9 3 6.900-.4 8.600z"/><path d="M12.300 11.400c1.900-3.500 6.900-3.600 8.500-.200-1.700 3.200-6.300 3.400-8.500.200z"/><path d="M11.700 11.600c-2.700 2.800-7.600 1.400-8.200-2 2.600-2.300 7.200-1.200 8.200 2z"/><path d="M12.200 12c3.200.7 4.700 5 2.500 7.400-3-.3-4.500-4.400-2.500-7.400z"/><path d="M11.700 12c.6 3.200-2.700 6.300-5.600 5.200-.4-3 2.300-5.800 5.600-5.200z"/>';
export const bloomPaths = [...PETALS.matchAll(/ d="([^"]+)"/g)].map(m => m[1]);
export const bloomSvg = '<svg viewBox="0 0 24 24" aria-hidden="true">' + PETALS + '</svg>';
export function blooms(n, total = 5) {
  return `<span class="blooms" role="img" aria-label="${n} 朵花">${Array.from({ length: total }, (_, i) => `<i${i < n ? ' class="on"' : ''}>${bloomSvg}</i>`).join('')}</span>`;
}
