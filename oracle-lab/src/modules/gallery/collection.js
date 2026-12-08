import { calculateDirections } from '../directions/engine.js';
import { fromBirthDate } from '../maya/engine.js';
import { natalFor } from '../maya/dreamspell/engine.js';
import { calculateNineStarKi } from '../nine-star-ki/engine.js';
import { calculateNumerology } from '../numerology/engine.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {'star' | 'seal' | 'tone' | 'number' | 'trigram' | 'haab'} Shelf */

/** 收集機制：從這台裝置上的生辰卡算出出現過的符號，每次即時計算，不另外儲存。
 * 回傳「分類:代號」→ 出現在幾張卡。 @param {Profile[]} profiles */
export function collectSymbols(profiles) {
  /** @type {Map<string, number>} */
  const counts = new Map();
  for (const profile of profiles) {
    /** @type {Set<string>} */
    const keys = new Set();
    /** @param {() => void} run */
    const attempt = (run) => { try { run(); } catch { /* 資料不足的體系略過。 */ } };
    attempt(() => keys.add(`number:${calculateNumerology(profile.birth.date, 2026, 1).lifePath.value}`));
    attempt(() => {
      const result = calculateNineStarKi(profile.birth);
      for (const { annual, monthly } of result.data.candidates) keys.add(`star:${annual}`).add(`star:${monthly}`);
      keys.add(`star:${result.data.day.star}`);
    });
    attempt(() => {
      for (const { signature } of natalFor(profile.birth).candidates) keys.add(`seal:${signature.seal}`).add(`tone:${signature.tone}`);
    });
    attempt(() => keys.add(`haab:${fromBirthDate(profile.birth.date).haab.monthIndex}`));
    // 命卦需要傳統排盤參數，未指定時不猜。
    if (profile.birth.traditionalParameter) {
      attempt(() => {
        for (const { home } of calculateDirections(profile.birth).data.charts) keys.add(`trigram:${home.trigram}`);
      });
    }
    for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}
