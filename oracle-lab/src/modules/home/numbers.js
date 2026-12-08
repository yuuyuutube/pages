import { calculateNumerology } from '../numerology/engine.js';
import { calculateNineStarKi } from '../nine-star-ki/engine.js';
import { star } from '../nine-star-ki/knowledge.js';
import { natalFor } from '../maya/dreamspell/engine.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */

/** 一張生辰卡的三個數：生命數、本命星、出生 Kin。算不出來的項目為 null；交節或閏日候選會全部列出。
 * @param {Profile} profile */
export function threeNumbers(profile) {
  /** @template T @param {() => T} run @returns {T | null} */
  const attempt = (run) => { try { return run(); } catch { return null; } };
  const life = attempt(() => calculateNumerology(profile.birth.date, 2026, 1).lifePath);
  const stars = attempt(() => [...new Set(calculateNineStarKi(profile.birth).data.candidates.map(({ annual }) => annual))]);
  const kins = attempt(() => [...new Set(natalFor(profile.birth).candidates.map(({ signature }) => signature.kin))]);
  return {
    lifePath: life ? { value: life.value, master: life.master } : null,
    natalStars: stars ?? [],
    kins: kins ?? [],
    /** 卡片上的短字。 */
    labels: {
      lifePath: life ? `生命數 ${life.value}` : '生命數 —',
      natalStar: stars?.length ? stars.map((value) => star(value).name).join('／') : '本命星 —',
      kin: kins?.length ? `Kin ${kins.join('／')}` : 'Kin —',
    },
  };
}
