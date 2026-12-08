import { fromGregorian, fromKin, maxKin } from './engine.js';
import { dailyFor } from './dreamspell/engine.js';

/** @param {number} value @param {number} [length] */
const padded = (value, length = 2) => String(value).padStart(length, '0');

/** 本地今天的公曆日期字串。 */
export function localToday() {
  const now = new Date();
  return `${padded(now.getFullYear(), 4)}-${padded(now.getMonth() + 1)}-${padded(now.getDate())}`;
}

/** 下一次回到出生當日的週期位置（含今天）。round 是出生後第幾輪：出生當天為第 0 輪。
 * @param {number} birthKin @param {number} fromKinValue @param {number} length 260、18,980 等固定週期 */
export function nextReturn(birthKin, fromKinValue, length) {
  const round = Math.max(0, Math.ceil((fromKinValue - birthKin) / length));
  const kin = birthKin + round * length;
  return { round, days: kin - fromKinValue, day: kin <= maxKin ? fromKin(kin) : null };
}

/** 今日一覽：史實曆與 Dreamspell 並排，只列日期換算，不作判讀。 @param {string} [date] */
export function todayGlance(date = localToday()) {
  const historical = fromGregorian(date);
  const modern = dailyFor(date);
  return { date, historical, modern };
}

/** 跨過本地午夜時呼叫 callback（每分鐘比對一次日期，頁面被暫停後回來也能補上）。
 * @param {AbortSignal} signal @param {(today: string) => void} callback */
export function onNewDay(signal, callback) {
  let current = localToday();
  const check = () => {
    const next = localToday();
    if (next === current) return;
    current = next;
    callback(next);
  };
  const timer = setInterval(check, 60_000);
  document.addEventListener('visibilitychange', check, { signal });
  signal.addEventListener('abort', () => clearInterval(timer), { once: true });
}
