import { angularDifference } from '../../core/astronomy.js';
import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { isGregorianDate } from '../../core/profiles-model.js';
import { sevenIds, sevenPosition, sectorFor } from './engine.js';
import { exactAspects } from './relations.js';

const dayMs = 86400000;
// 羅計在七政傳統中恆為逆行，真交點的短暫順逆擺動不列為停逆事件。
const stationIds = new Set(['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']);

/** @typedef {import('./engine.js').SevenChart} SevenChart */
/** @typedef {import('./engine.js').SevenId} SevenId */
/** @typedef {import('./engine.js').NodeNaming} NodeNaming */
/** @typedef {{ at: number; id: SevenId; kind: '相會'|'入宮'|'停逆'; label: string; target?: SevenId; sector?: number }} PeriodEvent */

/** @param {number} start @param {number} end @param {number} initial @param {(time: number) => number} measure */
function root(start, end, initial, measure) {
  if (Math.abs(initial) < 1e-10) return start;
  let lo = start;
  let hi = end;
  while (hi - lo > 30_000) {
    const mid = (lo + hi) / 2;
    const value = measure(mid);
    if (Math.sign(value) === Math.sign(initial)) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** @param {number} first @param {number} second */
const crosses = (first, second) => (first < 0 && second >= 0) || (first > 0 && second <= 0) || first === 0;

/** @param {string} from @param {string} to @param {NodeNaming} naming @param {SevenChart | undefined} natal */
export function scanFlowPeriod(from, to, naming, natal) {
  const start = Date.parse(from);
  const end = Date.parse(to) + dayMs;
  if (!isGregorianDate(from) || !isGregorianDate(to) || Number(from.slice(0, 4)) < firstYear
    || Number(to.slice(0, 4)) > lastYear || start >= end || end - start > 366 * dayMs) {
    throw new Error('請填有效的 UTC 起訖日期，且範圍最長為 366 天。');
  }
  /** @type {PeriodEvent[]} */
  const events = [];
  const targets = (natal?.positions ?? []).flatMap(({ id, longitude }) => exactAspects.map(({ type, angle }) =>
    ({ target: id, label: type, longitude: longitude + angle })));
  const boundaries = Array.from({ length: 12 }, (_, i) => i * 30);
  for (const id of sevenIds) {
    const step = id === 'Rahu' || id === 'Ketu' ? dayMs / 12 : dayMs / 3;
    /** @param {number} time */
    const at = (time) => sevenPosition(id, time, naming);
    /** @param {number} left @param {number} right @param {number} first @param {number} second */
    const segment = (left, right, first, second) => {
      const travel = angularDifference(second, first);
      if (Math.abs(travel) < 1e-10) return;
      /** @param {number} longitude */
      const crossing = (longitude) => {
        const before = angularDifference(first, longitude);
        const after = before + travel;
        if (!crosses(before, after)) return null;
        return root(left, right, before, (time) => angularDifference(at(time).longitude, longitude));
      };
      for (const boundary of boundaries) {
        const exact = crossing(boundary);
        if (exact == null) continue;
        const { branch, sector } = sectorFor(boundary + (travel > 0 ? .01 : -.01));
        events.push({ at: exact, id, kind: '入宮', label: `入${branch}宮`, sector });
      }
      for (const { target, label, longitude } of targets) {
        const exact = crossing(longitude);
        if (exact != null) events.push({ at: exact, id, kind: '相會', label, target });
      }
    };

    let before = at(start);
    for (let left = start; left < end; left += step) {
      const right = Math.min(left + step, end);
      const after = at(right);
      if (stationIds.has(id) && crosses(before.speed, after.speed) && before.speed !== after.speed) {
        const exact = root(left, right, before.speed, (time) => at(time).speed);
        events.push({ at: exact, id, kind: '停逆', label: after.speed < 0 ? '轉逆行' : '轉順行' });
        const middle = at(exact).longitude;
        segment(left, exact, before.longitude, middle);
        segment(exact, right, middle, after.longitude);
      } else {
        segment(left, right, before.longitude, after.longitude);
      }
      before = after;
    }
  }
  const sorted = events.filter(({ at }) => at < end).sort((a, b) => a.at - b.at);
  const seen = new Map();
  return sorted.filter(({ at, id, kind, label, target }) => {
    const key = `${id}/${kind}/${label}/${target ?? ''}`;
    if (at - (seen.get(key) ?? -Infinity) <= 60_000) return false;
    seen.set(key, at);
    return true;
  });
}
