/** @typedef {import('./contracts.js').BirthDate} BirthDate */
/** @typedef {import('./contracts.js').BirthInput} BirthInput */
/** @typedef {import('./contracts.js').BirthTime} BirthTime */
/** @typedef {import('./contracts.js').Profile} Profile */
/** @typedef {import('./contracts.js').ProfileState} ProfileState */
/** @typedef {import('./contracts.js').ProfileBackup} ProfileBackup */

import { validateTags } from './profile-tags.js';

export const SCHEMA_VERSION = 1;
export const BACKUP_FORMAT = 'oracle-lab.profiles';

/** @returns {ProfileState} */
export function emptyProfiles() {
  return { schemaVersion: SCHEMA_VERSION, profiles: [], activeId: null, defaultId: null };
}

/** @param {unknown} value @returns {Record<string, unknown>} */
function record(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('讀不到這份資料喔。');
  return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} value @param {string} name @param {number} max @param {boolean} [required] */
function line(value, name, max, required = false) {
  if (typeof value !== 'string' || value.length > max || /[\r\n]/.test(value) || (required && !value.trim())) {
    throw new Error(`${name}需要再看一眼喔。`);
  }
  return value;
}

/** @param {unknown} value @param {number} min @param {number} max @param {string} label */
function integer(value, min, max, label) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new Error(`${label}需要再看一眼喔。`);
  }
  return value;
}

/** @param {string} date */
export function isGregorianDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000')) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
}

/** @param {unknown} value @returns {BirthDate} */
function birthDate(value) {
  const data = record(value);
  if (data.calendar === 'gregorian' && typeof data.date === 'string' && isGregorianDate(data.date)) {
    return { calendar: 'gregorian', date: data.date };
  }
  if (data.calendar === 'lunar' && typeof data.leap === 'boolean') {
    return {
      calendar: 'lunar',
      year: integer(data.year, 1, 9999, '農曆年份'),
      month: integer(data.month, 1, 12, '農曆月份'),
      day: integer(data.day, 1, 30, '農曆日期'),
      leap: data.leap,
    };
  }
  throw new Error('出生日期需要再看一眼喔。');
}

/** @param {unknown} value @returns {BirthTime} */
function birthTime(value) {
  const data = record(value);
  if (data.precision === 'unknown') return { precision: 'unknown' };
  if ((data.precision === 'exact' || data.precision === 'approximate')
    && typeof data.value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(data.value)) {
    // 夏令時間口徑：預設扣回標準時間，只有選「依鐘錶時間」時才存 dst: 'clock'。
    return data.dst === 'clock' ? { precision: data.precision, value: data.value, dst: 'clock' } : { precision: data.precision, value: data.value };
  }
  throw new Error('出生時間需要再看一眼喔。');
}

/** @param {unknown} value @param {number} bound @param {string} label */
function coordinate(value, bound, label) {
  if (value === null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || Math.abs(value) > bound) {
    throw new Error(`${label}需要在 −${bound} 到 ${bound} 之間喔。`);
  }
  return value;
}

/** @param {string} value */
function validateZone(value) {
  if (!value) return;
  try {
    if (/^[+-]|^\s|\s$/.test(value)) throw new RangeError();
    new Intl.DateTimeFormat('zh-TW', { timeZone: value });
  } catch {
    throw new Error('時區請用 IANA 名稱，像 Asia/Taipei。');
  }
}

/** @param {unknown} value @returns {BirthInput} */
export function validateBirth(value) {
  const data = record(value);
  const place = record(data.place);
  const timeZone = line(place.timeZone, '時區', 100);
  const traditionalParameter = data.traditionalParameter;
  if (traditionalParameter !== null && traditionalParameter !== 'male' && traditionalParameter !== 'female') {
    throw new Error('傳統排盤參數需要再看一眼喔。');
  }
  validateZone(timeZone);
  return {
    date: birthDate(data.date),
    time: birthTime(data.time),
    place: {
      country: line(place.country, '國家', 80),
      city: line(place.city, '城市', 80),
      timeZone,
      latitude: coordinate(place.latitude, 90, '緯度'),
      longitude: coordinate(place.longitude, 180, '經度'),
    },
    traditionalParameter,
  };
}

/** @param {unknown} value @returns {string} */
function validInstant(value) {
  if (typeof value !== 'string' || value.length !== 24) throw new Error('時間戳記格式不符。');
  const date = new Date(value);
  if (!Number.isFinite(date.valueOf()) || date.toISOString() !== value) throw new Error('時間戳記格式不符。');
  return value;
}

/** @param {unknown} input @returns {Profile} */
export function validateProfile(input) {
  const data = record(input);
  if (data.schemaVersion !== SCHEMA_VERSION) throw new Error('這個人物資料版本目前讀不了喔。');
  const createdAt = validInstant(data.createdAt);
  const updatedAt = validInstant(data.updatedAt);
  if (updatedAt < createdAt) throw new Error('時間戳記順序不符。');
  return {
    schemaVersion: SCHEMA_VERSION,
    id: line(data.id, '人物識別碼', 100, true),
    tags: validateTags(data.tags),
    nickname: line(data.nickname, '暱稱', 36, true).trim(),
    birth: validateBirth(data.birth),
    createdAt,
    updatedAt,
  };
}

/** @param {string} nickname @param {BirthInput} birth @param {Profile} [previous] @param {string[]} [tags] */
export function makeProfile(nickname, birth, previous, tags = previous?.tags ?? []) {
  const lastEdit = previous ? Date.parse(previous.updatedAt) : 0;
  const now = new Date(Math.max(Date.now(), lastEdit + 1)).toISOString();
  return validateProfile({
    schemaVersion: SCHEMA_VERSION,
    id: previous?.id ?? crypto.randomUUID(),
    nickname,
    tags,
    birth,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
  });
}

/** @param {unknown} input @returns {ProfileState} */
export function readProfileState(input) {
  const data = record(input);
  // 未來的升版先遷移再驗證。未知版本不覆寫，保留原始資料供復原。
  if (data.schemaVersion !== SCHEMA_VERSION) throw new Error('這份生辰卡的版本目前讀不了喔。');
  if (!Array.isArray(data.profiles)) throw new Error('找不到生辰卡清單喔。');
  const profiles = data.profiles.map(validateProfile);
  const ids = new Set(profiles.map(({ id }) => id));
  if (profiles.length !== ids.size) throw new Error('這份檔案有重複的人物識別碼。');
  return {
    schemaVersion: SCHEMA_VERSION,
    profiles,
    activeId: stateId(data.activeId, ids),
    defaultId: stateId(data.defaultId, ids),
  };
}

/** @param {unknown} value @param {Set<string>} ids */
function stateId(value, ids) {
  if (value === null) return null;
  if (typeof value !== 'string' || !ids.has(value)) throw new Error('這份檔案找不到所選的人物。');
  return value;
}

/** @param {string} contents @returns {ProfileState} */
export function parseBackup(contents) {
  let data;
  try {
    data = record(JSON.parse(contents));
  } catch {
    throw new Error('這份 JSON 打不開，換一份看看？');
  }
  if (data.format !== BACKUP_FORMAT) throw new Error('這份檔案不是生辰卡備份格式喔。');
  validInstant(data.exportedAt);
  return readProfileState(data);
}

/** @param {ProfileState} state @param {string} [personId] @returns {ProfileBackup} */
export function makeBackup(state, personId) {
  const selected = personId ? state.profiles.filter(({ id }) => id === personId) : state.profiles;
  if (personId && !selected.length) throw new Error('這張生辰卡已經不在抽屜裡了。');
  return {
    format: BACKUP_FORMAT,
    exportedAt: new Date().toISOString(),
    schemaVersion: SCHEMA_VERSION,
    profiles: selected,
    activeId: selected.some(({ id }) => id === state.activeId) ? state.activeId : null,
    defaultId: selected.some(({ id }) => id === state.defaultId) ? state.defaultId : null,
  };
}

/** @param {ProfileState} prior @param {ProfileState} incoming @returns {ProfileState} */
export function mergeProfiles(prior, incoming) {
  const profiles = [...prior.profiles];
  const known = new Map(profiles.map((profile) => [profile.id, profile]));
  const ids = new Map();
  for (const profile of incoming.profiles) {
    const existing = known.get(profile.id);
    if (existing && JSON.stringify(existing) === JSON.stringify(profile)) {
      ids.set(profile.id, profile.id);
      continue;
    }
    const imported = existing ? { ...profile, id: crypto.randomUUID() } : profile;
    ids.set(profile.id, imported.id);
    known.set(imported.id, imported);
    profiles.push(imported);
  }
  if (prior.profiles.length) return { ...prior, profiles };
  return {
    ...prior,
    profiles,
    activeId: ids.get(incoming.activeId) ?? null,
    defaultId: ids.get(incoming.defaultId) ?? null,
  };
}

/** @param {BirthDate} date */
export function displayDate(date) {
  if (date.calendar === 'gregorian') return date.date.replaceAll('-', '.');
  return `農曆 ${date.year}.${date.leap ? '閏' : ''}${date.month}.${date.day}`;
}
