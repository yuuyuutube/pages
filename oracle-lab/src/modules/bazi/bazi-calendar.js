import upstream from '../../../vendor/lunar/lunar.js';

/** @typedef {import('../../core/contracts.js').BirthDate} BirthDate */
export const library = /** @type {import('./lunar-api.js').LunarLibrary} */ (/** @type {unknown} */ (upstream));

export const firstYear = 1901;
export const lastYear = 2099;
const hourMs = 3_600_000;
const formatterOptions = /** @type {const} */ ({
  calendar: 'gregory', numberingSystem: 'latn', hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
});

/** @param {number} year */
function checkYear(year) {
  if (year < firstYear || year > lastYear) throw new Error(`目前可排 ${firstYear} 至 ${lastYear} 年的生辰。`);
}

/** @param {string} date @param {string} [time] */
export function civilSolar(date, time = '00:00:00') {
  const [y, m, d, h, min, sec = 0] = `${date}-${time}`.split(/[-:]/).map(Number);
  return library.Solar.fromYmdHms(y, m, d, h, min, sec);
}

/** @param {BirthDate} date */
export function convertDate(date) {
  const year = date.calendar === 'gregorian' ? Number(date.date.slice(0, 4)) : date.year;
  checkYear(year);
  let lunar;
  try {
    lunar = date.calendar === 'gregorian'
      ? civilSolar(date.date).getLunar()
      : library.Lunar.fromYmd(date.year, date.leap ? -date.month : date.month, date.day);
  } catch {
    throw new Error('這個日期換算不到有效生辰，請核對農曆月份、閏月或月末日期。');
  }
  const solar = lunar.getSolar().toYmd();
  checkYear(Number(solar.slice(0, 4)));
  return {
    solar, lunar: { year: lunar.getYear(), month: Math.abs(lunar.getMonth()), day: lunar.getDay(), leap: lunar.getMonth() < 0 },
  };
}

/** @param {Intl.DateTimeFormat} formatter @param {number} instant */
function localWall(formatter, instant) {
  const parts = Object.fromEntries(formatter.formatToParts(instant).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
}

/**
 * 往返校驗歷史時區的每個候選偏移，保留 DST 回撥的兩種可能。
 * @param {string} date @param {string} zone
 */
export function resolveCivilDate(date, zone) {
  const formatter = new Intl.DateTimeFormat('en-US', { ...formatterOptions, timeZone: zone });
  const day = Date.parse(`${date}T00:00:00Z`);
  const offsets = new Set();
  for (let h = -36; h <= 48; h += 6) {
    const instant = day + h * hourMs;
    offsets.add(localWall(formatter, instant) - instant);
  }
  /** @param {number} wall */
  const candidates = (wall) => [...offsets].map((offset) => wall - offset)
    .filter((instant) => localWall(formatter, instant) === wall).sort((a, b) => a - b);
  return {
    /** @param {string} time */
    at(time, second = 0) { return candidates(Date.parse(`${date}T${time}:00Z`) + second * 1000); },
    endpoints() {
      if (offsets.size === 1) return [...candidates(day), ...candidates(day + 24 * hourMs - 1000)];
      const instants = [];
      for (let minute = 0; minute < 1440; minute++) {
        const wall = day + minute * 60_000;
        instants.push(...candidates(wall));
        if (!instants.length || minute === 1439) instants.push(...candidates(wall + 59_000));
      }
      const sorted = instants.sort((a, b) => a - b);
      return sorted.length ? [sorted[0], sorted.at(-1) ?? sorted[0]] : [];
    },
  };
}

/** @param {number} instant */
export function beijingSolar(instant) {
  const fixed = new Date(instant + 8 * hourMs).toISOString();
  return civilSolar(fixed.slice(0, 10), fixed.slice(11, 19));
}
