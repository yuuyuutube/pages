import { config } from '../app/config.js';
import { face } from './art.js';
import { el } from './dom.js';

/** @param {string} text */
export function speech(text) {
  return el('div', { class: 'npc-line' }, face(), el('p', { class: 'bubble' }, text));
}

/** @param {string[]} lines @param {SVGSVGElement} art @param {AbortSignal} signal */
export function stageNpc(lines, art, signal) {
  const words = el('span', {}, lines[0]);
  const bubble = el('button', { class: 'bubble npc-speech', type: 'button', title: '下一句' }, words);
  const clerk = el('button', { class: 'stage-clerk', type: 'button', 'aria-label': '和櫃台員說話' });
  let index = 0;
  let intro = true;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let idle;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let talking;
  const advance = () => {
    intro = false;
    index = (index + 1) % lines.length;
    words.textContent = lines[index];
    art.dataset.mood = 'talking';
    clearTimeout(talking);
    talking = setTimeout(() => { art.dataset.mood = 'awake'; }, 520);
    resetIdle();
  };
  function resetIdle() {
    clearTimeout(idle);
    if (art.dataset.mood === 'idle') art.dataset.mood = 'awake';
    idle = setTimeout(() => { art.dataset.mood = 'idle'; }, config.motion.idleMs);
  }
  bubble.addEventListener('click', advance);
  clerk.addEventListener('click', advance);
  const welcome = setTimeout(() => { if (intro && document.activeElement !== bubble) advance(); }, config.motion.speechMs);
  resetIdle();
  signal.addEventListener('abort', () => {
    clearTimeout(idle);
    clearTimeout(talking);
    clearTimeout(welcome);
  }, { once: true });
  return { bubble, clerk };
}
