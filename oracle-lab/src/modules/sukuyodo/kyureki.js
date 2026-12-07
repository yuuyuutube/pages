import astronomy from '../../../vendor/astronomy/astronomy.js';

// Japanese 旧暦 frame used only for the almanac tags (特殊日、凌犯期、六害).
// Months start on the JST (UTC+9) civil date of the new moon; a month without a
// 中気 (solar longitude multiple of 30°, also dated in JST) is the leap month of
// the preceding month. The main 本命宿 lookup keeps the shared Chinese calendar.
const dayMs = 86_400_000;
const jst = 9 * 3_600_000;

/** @param {number} instant */
const jstDate = (instant) => new Date(instant + jst).toISOString().slice(0, 10);
/** @param {string} date */
const jstMidnight = (date) => Date.parse(date + 'T00:00:00Z') - jst;
/** @param {string} a @param {string} b */
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / dayMs);

/** @type {Map<string, string>} */
const nextCache = new Map();
/** First JST month start after the month that starts on `first`. @param {string} first */
function nextFirst(first) {
  let value = nextCache.get(first);
  if (!value) {
    const found = astronomy.SearchMoonPhase(0, new Date(jstMidnight(first) + dayMs), 32);
    if (!found) throw new Error('找不到下一次朔。');
    value = jstDate(found.date.getTime());
    nextCache.set(first, value);
  }
  return value;
}

/** Month start (JST) on or before `date`. @param {string} date */
function firstOnOrBefore(date) {
  const found = astronomy.SearchMoonPhase(0, new Date(jstMidnight(date) - 31 * dayMs), 32);
  if (!found) throw new Error('找不到朔。');
  let first = jstDate(found.date.getTime());
  for (let next = nextFirst(first); next <= date; next = nextFirst(first)) first = next;
  return first;
}

/** @param {string} first */
function previousFirst(first) {
  return firstOnOrBefore(new Date(Date.parse(first) - dayMs).toISOString().slice(0, 10));
}

/** @param {string} first */
function arc(first) {
  const lon = (/** @type {string} */ date) => astronomy.SunPosition(new Date(jstMidnight(date))).elon;
  const from = lon(first);
  return { from, span: ((lon(nextFirst(first)) - from) % 360 + 360) % 360 };
}

/** 中気 (multiples of 30°) whose JST date falls inside the month. @param {string} first */
function zhongqi(first) {
  const { from, span } = arc(first);
  const list = [];
  for (let target = (Math.floor(from / 30) + 1) * 30; target <= from + span; target += 30) list.push(target % 360);
  return list;
}

/** @type {Map<string, { month: number, leap: boolean }>} */
const monthCache = new Map();
/**
 * Number months between consecutive 冬至 months (冬至 = month 11). With 13 lunations
 * in that span, the first month without 中気 is the leap month; this matches the
 * NAOJ-preferred resolution of the 2033 problem (閏11月).
 * @param {string} first
 */
function monthOf(first) {
  const cached = monthCache.get(first);
  if (cached) return cached;
  let winter = first;
  while (!zhongqi(winter).includes(270)) winter = previousFirst(winter);
  const span = [winter];
  for (let next = nextFirst(winter); !zhongqi(next).includes(270); next = nextFirst(next)) span.push(next);
  const leapAt = span.length === 12 ? -1 : span.findIndex((item, i) => i > 0 && zhongqi(item).length === 0);
  let month = 11;
  span.forEach((item, i) => {
    const leap = i === leapAt;
    if (i > 0 && !leap) month = month % 12 + 1;
    monthCache.set(item, { month, leap });
  });
  return /** @type {{ month: number, leap: boolean }} */ (monthCache.get(first));
}

/**
 * @param {string} date Civil date (YYYY-MM-DD).
 * @returns {{ first: string, next: string, month: number, day: number, leap: boolean, length: number,
 *   previousFirst: string }}
 */
export function kyurekiDay(date) {
  const first = firstOnOrBefore(date);
  const next = nextFirst(first);
  return { first, next, ...monthOf(first), day: daysBetween(first, date) + 1, length: daysBetween(first, next),
    previousFirst: previousFirst(first) };
}
