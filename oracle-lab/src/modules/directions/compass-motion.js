import { iconButton } from '../../ui/buttons.js';
import { el } from '../../ui/dom.js';

/** @param {ReturnType<typeof import('../../ui/compass.js').directionCompass>} compass @param {AbortSignal} signal */
export function compassMotion({ face, hub, needle, points }, signal) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  /** @type {Animation[]} */
  let animations = [];
  const replay = iconButton('play', '重播羅盤', () => start());
  const skip = iconButton('skip', '跳過羅盤動畫', () => stop());
  const controls = el('div', { class: 'inline-tools directions-motion' }, replay, skip);
  replay.disabled = reduced.matches;
  skip.disabled = true;

  /** @param {boolean} [restoreFocus] */
  function stop(restoreFocus = true) {
    animations.forEach((animation) => animation.cancel());
    animations = [];
    if (restoreFocus && document.activeElement === skip && !replay.disabled) replay.focus();
    skip.disabled = true;
  }

  function start() {
    stop();
    if (reduced.matches || signal.aborted) return;
    skip.disabled = false;
    const run = [
      face.animate([{ transform: 'rotate(-28deg) scale(.93)', opacity: .45 }, { transform: 'rotate(0) scale(1)', opacity: 1 }],
        { duration: 560, easing: 'ease-out' }),
      hub.animate([{ transform: 'translate(-50%, -50%) scale(.84)', opacity: .55 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 }],
        { delay: 280, duration: 380, easing: 'ease-out', fill: 'backwards' }),
      needle.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 510, duration: 400, fill: 'backwards' }),
      ...points.map((point, i) => point.animate(
        [{ transform: 'translate(-50%, -50%) scale(.88)', opacity: .54 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 }],
        { delay: 480 + 50 * i, duration: 370, easing: 'ease-out', fill: 'backwards' })),
    ];
    animations = run;
    Promise.allSettled(run.map((animation) => animation.finished)).then(() => {
      if (animations === run) stop();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (animations.length && event.key === 'Escape' && !document.querySelector('dialog[open]')) stop();
  }, { signal });
  reduced.addEventListener('change', () => {
    stop();
    replay.disabled = reduced.matches;
  }, { signal });
  signal.addEventListener('abort', () => stop(false), { once: true });

  return { controls, start };
}
