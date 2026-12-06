import { config } from '../../app/config.js';
import { iconButton } from '../../ui/buttons.js';
import { el } from '../../ui/dom.js';
import { tapSound } from '../../ui/sound.js';
import { pillar } from './chart-parts.js';

/** @param {import('../../app/config.js').PageContext} context */
export function stampPreview({ store, signal }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = ['年柱', '月柱', '日柱', '時柱'];
  const positions = labels.map((name) => pillar(name, ['天干', '地支']));
  const diagram = el('ol', { class: 'pillars', 'aria-label': '四柱欄位樣本' }, ...positions);
  const reveal = el('div', { class: 'preview-link', 'aria-label': '月柱與日柱之間的關係線樣本', role: 'img' },
    el('span', { 'aria-hidden': 'true' }, '關係線'));
  const board = el('div', { class: 'stamp-board', 'data-step': '5' }, diagram, reveal);
  const canvas = el('button', { class: 'stamp-hit', 'aria-label': '跳過動畫', type: 'button', hidden: true });
  const state = el('span', { class: 'sr-only', role: 'status' });
  const play = iconButton('play', '播放蓋章動畫', start);
  const skip = iconButton('skip', '跳過動畫', finish);
  skip.disabled = true;
  const node = el('section', { class: 'gallery-card paper stamp-card', 'aria-label': '四柱與動效' },
    el('div', { class: 'gallery-card-top' }, el('h2', {}, '四柱欄位'),
      el('div', { class: 'inline-tools' }, play, skip)),
    el('div', { class: 'stamp-scene' }, board, canvas), state);
  let playing = false;
  let step = 0;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;

  function finish() {
    clearTimeout(timer);
    if (!playing) return;
    playing = false;
    board.dataset.step = '5';
    board.classList.remove('is-playing');
    const returnFocus = document.activeElement === skip || document.activeElement === canvas;
    skip.disabled = true;
    canvas.hidden = true;
    diagram.setAttribute('aria-hidden', 'false');
    state.textContent = '欄位與關係線已揭示。';
    if (returnFocus) play.focus();
  }

  function stamp() {
    step += 1;
    board.dataset.step = String(step);
    if (step === 5) {
      finish();
      return;
    }
    tapSound();
    timer = setTimeout(stamp, config.motion.stampMs);
  }

  function start() {
    clearTimeout(timer);
    if (reduced.matches) {
      state.textContent = '欄位與關係線已揭示。';
      return;
    }
    playing = true;
    step = 0;
    board.dataset.step = '0';
    board.classList.add('is-playing');
    diagram.setAttribute('aria-hidden', 'true');
    canvas.hidden = false;
    skip.disabled = false;
    state.textContent = '正在蓋章。';
    timer = setTimeout(stamp, config.motion.stampMs);
  }

  canvas.addEventListener('click', finish);
  node.addEventListener('keydown', (event) => {
    if (!playing || event.key !== 'Enter') return;
    event.preventDefault();
    finish();
  });
  document.addEventListener('keydown', (event) => {
    if (playing && event.key === 'Escape' && !document.querySelector('dialog[open]')) finish();
  }, { signal });
  reduced.addEventListener('change', finish, { signal });
  let active = store.current.activeId;
  store.addEventListener('change', () => {
    if (active === store.current.activeId) return;
    active = store.current.activeId;
    finish();
  }, { signal });
  signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  return node;
}
