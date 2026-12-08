import { dailyFor } from './engine.js';

/** 從 from（含）往後找第一個 Dreamspell Kin 等於 kin 的公曆日期；閏日沿用前一天的 Kin，最多找 262 日。
 * @param {number} kin @param {string} from YYYY-MM-DD */
export function nextDateOfKin(kin, from) {
  const start = Date.parse(`${from}T00:00:00Z`);
  for (let offset = 0; offset < 262; offset++) {
    const date = new Date(start + offset * 86_400_000).toISOString().slice(0, 10);
    if (Number(date.slice(0, 4)) > 9999) return null;
    if (dailyFor(date).signature.kin === kin) return date;
  }
  return null;
}
