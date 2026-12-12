// 導覽：把頁面上真正的元件打亮，旁邊由店員說明、小鳥補一句旁白。
// 第一次打開某頁時自動播放該頁的導覽（看過就記在瀏覽器裡），右上角「導覽」按鈕可以隨時重看。
// 找不到目標的步驟（例如還沒選生辰卡，結果區不存在）會自動略過。
import { birdFace, face } from './art.js';
import { el, idFor } from './dom.js';
import { saveField, snapshot } from '../cloud/local.js';
import { tourIds } from '../cloud/schema.js';

/** 目標可以是選擇器（多個時取第一個看得到的），或回傳元素的函式（例如依按鈕文字找）。
 * @typedef {{ target?: string | string[] | ((scope: ParentNode) => Element | null | undefined); title: string; text: string; aside?: string }} TourStep */
/** @typedef {{ id: string; version: number; steps: TourStep[] }} Tour */
/** @typedef {Pick<Storage, 'getItem' | 'setItem'>} KeyStore */

const seenKey = 'oracle-lab.tours';
// 自動化測試用：設為 off 時不自動播放（按鈕仍可手動開啟）。
export const autoKey = 'oracle-lab.tours.auto';
const gap = 8;

/** @returns {KeyStore | null} */
function storage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** @param {KeyStore | null} store @returns {Record<string, number>} */
function readSeen(store) {
  try {
    const data = JSON.parse(store?.getItem(seenKey) ?? '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

/** @param {Tour} tour @param {KeyStore | null} [store] */
export const tourSeen = (tour, store) => {
  if (store !== undefined || !tourIds.includes(tour.id)) return (readSeen(store ?? storage())[tour.id] ?? 0) >= tour.version;
  return Number(snapshot()['tour:' + tour.id]?.value ?? 0) >= tour.version;
};

/** @param {Tour} tour @param {KeyStore | null} [store] */
export function markTourSeen(tour, store) {
  if (store === undefined && tourIds.includes(tour.id)) {
    if (!tourSeen(tour)) saveField('tour:' + tour.id, tour.version);
    return;
  }
  if (store === undefined) store = storage();
  try {
    store?.setItem(seenKey, JSON.stringify({ ...readSeen(store), [tour.id]: tour.version }));
  } catch {
    // 無痕模式等無法寫入時，只是下次會再播一次。
  }
}

/** @param {KeyStore | null} [store] */
export function autoplayAllowed(store = storage()) {
  try {
    return store?.getItem(autoKey) !== 'off';
  } catch {
    return true;
  }
}

/** 目標必須在畫面上看得到（不在收起的區塊或隱藏元素內）。 @param {Element} node */
function visible(node) {
  if (!(node instanceof HTMLElement || node instanceof SVGElement)) return false;
  if (node.closest('[hidden]')) return false;
  const closed = node.parentElement?.closest('details:not([open])');
  if (closed && !node.closest('summary')) return false;
  const rect = node.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/** @param {TourStep} step @param {ParentNode} [scope] @returns {Element | null | undefined} undefined 代表這步不需要目標。 */
export function resolveTarget(step, scope = document) {
  if (!step.target) return undefined;
  if (typeof step.target === 'function') {
    const found = step.target(scope);
    return found && visible(found) ? found : null;
  }
  for (const selector of [step.target].flat()) {
    const found = [...scope.querySelectorAll(selector)].find(visible);
    if (found) return found;
  }
  return null;
}

/** @param {Tour} tour @param {ParentNode} [scope] */
export const availableSteps = (tour, scope = document) => tour.steps.filter((step) => resolveTarget(step, scope) !== null);

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const docked = () => globalThis.matchMedia?.('(max-width: 599px)').matches ?? false;

/** @type {(() => void) | null} */
let closeActive = null;

/** 播放中的導覽（換頁或重新開啟時先關掉）。 */
export function closeTour() {
  closeActive?.();
}

/**
 * @param {Tour} tour
 * @param {{ signal?: AbortSignal; returnFocus?: HTMLElement | null; onClose?: () => void }} [options]
 * @returns {boolean} 沒有任何可顯示的步驟時回傳 false。
 */
export function runTour(tour, { signal, returnFocus = null, onClose } = {}) {
  closeTour();
  const steps = availableSteps(tour);
  if (!steps.length || signal?.aborted) return false;
  markTourSeen(tour);
  const app = document.getElementById('app');
  const previousFocus = returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);

  const spotlight = el('div', { class: 'tour-spotlight', 'aria-hidden': 'true' });
  const title = el('h2', { id: idFor('tour-title'), class: 'tour-title' });
  const text = el('p', { id: idFor('tour-text'), class: 'tour-text' });
  const asideText = el('p', { class: 'tour-aside-text' });
  const aside = el('div', { class: 'tour-aside' }, birdFace(), asideText);
  const count = el('p', { class: 'tour-count', 'aria-live': 'polite' });
  const back = el('button', { type: 'button', class: 'button outline tour-back' }, '上一步');
  const next = el('button', { type: 'button', class: 'button primary tour-next' }, '下一步');
  const skip = el('button', { type: 'button', class: 'tour-skip' }, '跳過導覽');
  const card = el('div', { class: 'tour-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': title.id, 'aria-describedby': text.id },
    el('div', { class: 'tour-speech' }, face(), el('div', { class: 'tour-words' }, title, text)),
    aside,
    el('div', { class: 'tour-actions' }, count, el('div', { class: 'tour-buttons' }, skip, back, next)));
  const layer = el('div', { class: 'tour-layer', 'data-tour-id': tour.id }, el('div', { class: 'tour-blocker' }), spotlight, card);
  if (reducedMotion()) layer.dataset.still = '';

  let index = 0;
  /** @type {Element | null | undefined} */
  let target;
  let frame = 0;
  let open = true;

  function place() {
    if (!open) return;
    const view = { width: document.documentElement.clientWidth, height: window.innerHeight };
    const rect = target?.getBoundingClientRect();
    const isDocked = docked();
    layer.toggleAttribute('data-docked', isDocked);
    if (rect && target?.isConnected) {
      const top = Math.max(rect.top - gap, 4);
      const left = Math.max(rect.left - gap, 4);
      const bottom = Math.min(rect.bottom + gap, view.height - 4);
      const right = Math.min(rect.right + gap, view.width - 4);
      spotlight.hidden = bottom <= top || right <= left;
      Object.assign(spotlight.style, { top: `${top}px`, left: `${left}px`, width: `${Math.max(right - left, 0)}px`, height: `${Math.max(bottom - top, 0)}px` });
      layer.removeAttribute('data-center');
    } else {
      spotlight.hidden = true;
      layer.toggleAttribute('data-center', !isDocked);
    }
    if (isDocked) {
      Object.assign(card.style, { top: '', left: '' });
    } else if (rect && target?.isConnected) {
      const size = card.getBoundingClientRect();
      const clampX = (/** @type {number} */ x) => Math.min(Math.max(x, 16), view.width - size.width - 16);
      const clampY = (/** @type {number} */ y) => Math.min(Math.max(y, 8), view.height - size.height - 8);
      const below = rect.bottom + gap * 2;
      const above = rect.top - gap * 2 - size.height;
      const right = rect.right + gap * 2;
      const left = rect.left - gap * 2 - size.width;
      /** @type {[number, number]} */
      let spot;
      if (below + size.height <= view.height - 8) spot = [clampX(rect.left), below];
      else if (above >= 8) spot = [clampX(rect.left), above];
      else if (right + size.width <= view.width - 16) spot = [right, clampY(rect.top)];
      else if (left >= 16) spot = [left, clampY(rect.top)];
      else spot = [clampX(view.width - size.width), clampY(view.height - size.height - 16)];
      Object.assign(card.style, { left: `${Math.max(spot[0], 8)}px`, top: `${Math.max(spot[1], 8)}px` });
    } else {
      Object.assign(card.style, { top: '', left: '' });
    }
  }

  function loop() {
    place();
    frame = requestAnimationFrame(loop);
  }

  /** @param {number} at */
  function show(at) {
    index = at;
    const step = steps[index];
    target = resolveTarget(step);
    title.textContent = step.title;
    text.textContent = step.text;
    asideText.textContent = step.aside ?? '';
    aside.hidden = !step.aside;
    count.textContent = `${index + 1}／${steps.length}`;
    back.disabled = index === 0;
    next.textContent = index === steps.length - 1 ? '完成' : '下一步';
    if (target instanceof HTMLElement || target instanceof SVGElement) {
      const element = /** @type {HTMLElement} */ (target);
      const { height } = element.getBoundingClientRect();
      element.style.scrollMarginTop = docked() ? '72px' : '96px';
      element.style.scrollMarginBottom = docked() ? `${card.getBoundingClientRect().height + 24}px` : '24px';
      element.scrollIntoView({ block: docked() || height > window.innerHeight * 0.55 ? 'start' : 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
    }
    place();
    next.focus({ preventScroll: true });
  }

  /** @param {number} direction */
  function move(direction) {
    let at = index + direction;
    // 播放中目標消失（例如換了人物）就略過那一步。
    while (at >= 0 && at < steps.length && resolveTarget(steps[at]) === null) at += direction;
    if (at >= steps.length) close();
    else if (at >= 0) show(at);
  }

  function close() {
    if (!open) return;
    open = false;
    cancelAnimationFrame(frame);
    window.removeEventListener('keydown', onKey, true);
    layer.remove();
    if (app) app.inert = false;
    if (closeActive === close) closeActive = null;
    for (const step of steps) {
      const node = resolveTarget(step);
      if (node instanceof HTMLElement) {
        node.style.removeProperty('scroll-margin-top');
        node.style.removeProperty('scroll-margin-bottom');
      }
    }
    if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    onClose?.();
  }

  /** @param {KeyboardEvent} event */
  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    } else if (event.key === 'Tab') {
      const focusable = /** @type {HTMLButtonElement[]} */ ([skip, back, next].filter((button) => !button.disabled));
      const at = focusable.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
      event.preventDefault();
      focusable[(at + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length].focus();
    }
  }

  back.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  skip.addEventListener('click', close);
  window.addEventListener('keydown', onKey, true);
  signal?.addEventListener('abort', close, { once: true });
  document.body.append(layer);
  if (app) app.inert = true;
  closeActive = close;
  show(0);
  frame = requestAnimationFrame(loop);
  return true;
}

/** 第一次進入頁面時自動播放。等頁面畫完、沒有其他對話框開著才開始。
 * @param {Tour | undefined} tour @param {AbortSignal} signal @param {number} [delay] */
export function autoplayTour(tour, signal, delay = 900) {
  if (!tour || !autoplayAllowed() || tourSeen(tour)) return;
  let tries = 0;
  const attempt = () => {
    if (signal.aborted || tourSeen(tour)) return;
    if (document.querySelector('dialog[open], .tour-layer') && tries < 5) {
      tries += 1;
      setTimeout(attempt, 1200);
      return;
    }
    if (!document.querySelector('dialog[open], .tour-layer')) runTour(tour, { signal });
  };
  setTimeout(attempt, delay);
}
