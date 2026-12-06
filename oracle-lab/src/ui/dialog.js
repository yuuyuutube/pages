import { el, idFor } from './dom.js';
import { button, iconButton } from './buttons.js';

const focusable = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** @param {{ title: string; content: HTMLElement; sheet?: boolean; wide?: boolean; signal?: AbortSignal; returnFocus?: HTMLElement | (() => HTMLElement | null) }} options */
export function openDialog({ title, content, sheet, wide, signal, returnFocus }) {
  const opener = returnFocus ?? document.activeElement;
  const heading = el('h2', { id: idFor('dialog-title') }, title);
  const dialog = el('dialog', {
    class: `dialog ${sheet ? 'dialog-sheet' : ''} ${wide ? 'dialog-wide' : ''}`,
    'aria-labelledby': heading.id,
  });
  const closeButton = iconButton('close', '關閉', () => dialog.close());
  dialog.append(el('div', { class: 'dialog-header' }, heading, closeButton), content);
  document.body.append(dialog);
  const cancel = () => { if (dialog.open) dialog.close(); };
  signal?.addEventListener('abort', cancel, { once: true });
  dialog.addEventListener('close', () => {
    signal?.removeEventListener('abort', cancel);
    dialog.remove();
    const target = typeof opener === 'function' ? opener() : opener;
    if (!signal?.aborted && target instanceof HTMLElement && target.isConnected) target.focus();
  }, { once: true });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const stops = [...dialog.querySelectorAll(focusable)].filter((node) => node instanceof HTMLElement && node.tabIndex >= 0 && node.getClientRects().length);
    const first = stops[0];
    const last = stops.at(-1);
    if (event.shiftKey && document.activeElement === first && last instanceof HTMLElement) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last && first instanceof HTMLElement) {
      event.preventDefault();
      first.focus();
    }
  });
  if (signal?.aborted) dialog.remove();
  else dialog.showModal();
  return dialog;
}

/** @param {{ title: string; message: string; submit: string; run: () => void | Promise<void>; signal?: AbortSignal; returnFocus?: HTMLElement }} options */
export function confirmAction({ title, message, submit, run, signal, returnFocus }) {
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const cancel = button('取消', 'outline', () => dialog.close());
  const apply = button(submit, 'primary', async () => {
    apply.disabled = true;
    try {
      await run();
      if (dialog.open) dialog.close();
    } catch (cause) {
      error.hidden = false;
      error.textContent = cause instanceof Error ? cause.message : '這次沒有完成，再試一次？';
      apply.disabled = false;
    }
  });
  const content = el('div', { class: 'dialog-body' },
    el('p', { class: 'dialog-copy' }, message), error, el('div', { class: 'dialog-actions' }, cancel, apply));
  const dialog = openDialog({ title, content, signal, returnFocus });
  cancel.focus();
  return dialog;
}
