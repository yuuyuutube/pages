import { el } from './dom.js';
import { iconButton } from './buttons.js';

/** @template {Element} Layer
 * @param {Layer[]} layers @param {AbortSignal} signal @param {{replay: string, skip: string}} labels
 * @param {(layer: Layer, index: number) => Animation} [animate] */
export function diagramMotion(layers, signal, labels, animate = (layer, index) =>
  layer.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 230 * index, duration: 370, fill: 'backwards', easing: 'ease-out' })) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  /** @type {Animation[]} */
  let animations = [];
  const replay = iconButton('play', labels.replay, () => start());
  const skip = iconButton('skip', labels.skip, () => stop());
  const controls = el('div', { class: 'inline-tools diagram-motion' }, replay, skip);
  skip.disabled = true;
  replay.disabled = reduced.matches;

  function stop() {
    animations.forEach((animation) => animation.cancel());
    animations = [];
    if (document.activeElement === skip && !signal.aborted && !replay.disabled) replay.focus();
    skip.disabled = true;
  }

  function start() {
    stop();
    if (signal.aborted || reduced.matches) return;
    skip.disabled = false;
    const run = layers.map(animate);
    animations = run;
    void Promise.allSettled(run.map((animation) => animation.finished)).then(() => { if (animations === run) stop(); });
  }
  signal.addEventListener('abort', stop, { once: true });
  reduced.addEventListener('change', () => {
    stop();
    replay.disabled = reduced.matches;
  }, { signal });
  document.addEventListener('keydown', (event) => {
    if (animations.length && event.key === 'Escape' && !document.querySelector('dialog[open]')) stop();
  }, { signal });
  return { controls, start };
}
