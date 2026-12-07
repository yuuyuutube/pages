import { diagramMotion } from './diagram-motion.js';

/** 合盤成形儀式的共用節拍：A 就位 → B 就位 → 兩盤靠近 → 依計算揭示關係 → 開放操作。
 * 只編排已經算好的元素；不產生假進度，也不改動版面（只用 opacity 與 transform）。 */
export const pairBeats = /** @type {const} */ ({ a: 0, b: 1, approach: 2, reveal: 3 });

const played = new Set();

/** 首次進場、組合改變或使用者重播才播放完整動畫；同一組合返回頁面不再強制播放。
 * @param {string} key 例如 `${appId}:${aId}:${bId}` */
export function shouldPlay(key) {
  if (played.has(key)) return false;
  played.add(key);
  return true;
}

/** @param {{ a: Element; b: Element; approach?: Element[]; relations: Element[] }} parts @param {AbortSignal} signal */
export function pairMotion({ a, b, approach = [], relations }, signal) {
  /** @type {Map<Element, number>} */
  const beats = new Map([[a, pairBeats.a], [b, pairBeats.b], ...approach.map((node) => /** @type {[Element, number]} */ ([node, pairBeats.approach])),
    ...relations.map((node) => /** @type {[Element, number]} */ ([node, pairBeats.reveal]))]);
  let revealIndex = 0;
  return diagramMotion([...beats.keys()], signal, { replay: '重播合盤成形', skip: '跳過合盤成形' }, (node) => {
    const beat = beats.get(node) ?? pairBeats.reveal;
    if (beat === pairBeats.a) revealIndex = 0;
    const delay = beat * 320 + (beat === pairBeats.reveal ? 90 * revealIndex++ : 0);
    if (beat === pairBeats.a) return node.animate([{ opacity: 0, transform: 'translateX(-18px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
    if (beat === pairBeats.b) return node.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' });
    if (beat === pairBeats.approach) return node.animate([{ opacity: 0, transform: 'scaleX(.6)' }, { opacity: 1, transform: 'none' }],
      { duration: 360, delay, fill: 'backwards', easing: 'ease-out' });
    return node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay, fill: 'backwards', easing: 'ease-out' });
  });
}
