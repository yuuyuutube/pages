import upstream from '../../vendor/lunar/lunar.js';

/** @typedef {import('./contracts.js').BirthDate} BirthDate */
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

const minuteMs = 60_000;
const clockPattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

/** @param {string} value */
const minuteOfDay = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));

/** @param {number} minute */
function localClock(minute) {
  return `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
}

/** @param {ReturnType<typeof resolveCivilDate>} civil @param {{ start: string, end: string }} window @param {number} stepMinutes */
export function sampleCivilWindow(civil, { start, end }, stepMinutes) {
  if (!clockPattern.test(start) || !clockPattern.test(end) || start > end) {
    throw new Error('請填同一出生日期的起訖時分，並讓結束時間晚於或等於開始時間。');
  }
  /** @type {Map<number, string>} */
  const minutes = new Map();
  for (let minute = minuteOfDay(start); minute <= minuteOfDay(end); minute++) {
    const clock = localClock(minute);
    for (const instant of civil.at(clock)) minutes.set(instant, clock);
  }
  const ordered = [...minutes.keys()].sort((a, b) => a - b);
  if (!ordered.length) throw new Error('這段民用時間沒有對應時點，請調整範圍。');
  const samples = new Set();
  let next = ordered[0];
  ordered.forEach((instant, index) => {
    if (instant >= next || instant - ordered[index - 1] > minuteMs) {
      samples.add(instant);
      next = instant + stepMinutes * minuteMs;
    }
    if (ordered[index + 1] !== instant + minuteMs) {
      const clock = minutes.get(instant);
      if (clock && civil.at(clock, 59).includes(instant + 59_000)) samples.add(instant + 59_000);
      else samples.add(instant);
    }
  });
  return [...samples].sort((a, b) => a - b);
}

/** @typedef {import('./contracts.js').BirthInput} BirthInputForClock */

/** 時區在某年的標準時間偏移（毫秒）：取 1 月與 7 月中旬的較小值，南北半球皆適用。
 * @param {string} zone @param {number} year */
export function standardOffset(zone, year) {
  const formatter = new Intl.DateTimeFormat('en-US', { ...formatterOptions, timeZone: zone });
  const probe = (/** @type {number} */ month) => { const instant = Date.UTC(year, month, 15, 12); return localWall(formatter, instant) - instant; };
  return Math.min(probe(0), probe(6));
}

/** @param {number} offset */
function fixedZone(offset) {
  if (offset % hourMs === 0) {
    const hours = offset / hourMs;
    return hours === 0 ? 'Etc/GMT' : `Etc/GMT${hours > 0 ? '-' : '+'}${Math.abs(hours)}`;
  }
  const minutes = Math.abs(offset) / 60_000;
  const label = `${offset > 0 ? '+' : '-'}${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: label });
    return label;
  } catch {
    return null;
  }
}

/**
 * 夏令時間口徑。出生時刻落在夏令時間時，預設把生辰卡的鐘錶時間扣回當地標準時間，
 * 並改用同一標準偏移的固定時區，絕對時點不變，只改變取日柱與時辰的鐘錶。
 * 生辰卡的 time.dst 為 'clock' 時保留鐘錶時間，只加上提示。
 * @param {BirthInputForClock} input
 * @returns {{ input: BirthInputForClock; warning: import('./contracts.js').CalculationWarning | null; shiftMinutes: number }}
 */
export function standardTimeBirth(input) {
  const none = { input, warning: null, shiftMinutes: 0 };
  const { time, place } = input;
  if (time.precision === 'unknown' || !place.timeZone) return none;
  let solar;
  try { solar = convertDate(input.date).solar; } catch { return none; }
  const instants = resolveCivilDate(solar, place.timeZone).at(time.value);
  if (instants.length !== 1) return none;
  const [instant] = instants;
  const formatter = new Intl.DateTimeFormat('en-US', { ...formatterOptions, timeZone: place.timeZone });
  const offset = localWall(formatter, instant) - instant;
  const standard = standardOffset(place.timeZone, Number(solar.slice(0, 4)));
  if (offset <= standard) return none;
  const shiftMinutes = Math.round((offset - standard) / 60_000);
  const wall = new Date(instant + standard).toISOString();
  const clock = wall.slice(11, 16);
  if (time.dst === 'clock') {
    return { input, shiftMinutes, warning: { kind: 'calendar', code: 'dst-clock',
      message: `出生時刻在夏令時間內，鐘錶比標準時間快 ${shiftMinutes} 分鐘。依生辰卡設定，按鐘錶時間 ${time.value} 取日柱與時辰；扣回標準時間是 ${clock}。` } };
  }
  const zone = fixedZone(standard);
  if (!zone) {
    return { input, shiftMinutes, warning: { kind: 'calendar', code: 'dst-unsupported',
      message: `出生時刻在夏令時間內，但這個瀏覽器無法表示標準時間偏移，暫按鐘錶時間 ${time.value} 排盤；扣回標準時間是 ${clock}。` } };
  }
  return {
    shiftMinutes,
    input: { ...input, date: { calendar: 'gregorian', date: wall.slice(0, 10) },
      time: { precision: time.precision, value: clock }, place: { ...place, timeZone: zone } },
    warning: { kind: 'calendar', code: 'dst-standard',
      message: `出生時刻在夏令時間內，鐘錶比標準時間快 ${shiftMinutes} 分鐘。已扣回標準時間 ${clock} 取日柱與時辰；可在生辰卡改為依鐘錶時間。` },
  };
}
