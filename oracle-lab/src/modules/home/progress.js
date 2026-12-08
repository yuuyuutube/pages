import { chapters } from '../../app/config.js';

/** @typedef {import('../../app/config.js').Requirement} Requirement */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

// 探索進度只存篇目 ID，不存任何生辰資料。
const storageKey = 'oracle-lab.explored';
const liveIds = new Set(chapters.filter(({ load }) => load).map(({ id }) => id));

/** @returns {string[]} */
export function exploredIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string' && liveIds.has(/** @type {any} */ (id))) : [];
  } catch {
    return [];
  }
}

/** 由網址記錄造訪過的篇目。 @param {string} hash */
export function recordVisit(hash) {
  const id = hash.replace(/^#\/?/, '').split('/')[0];
  if (!liveIds.has(/** @type {any} */ (id))) return;
  const seen = exploredIds();
  if (seen.includes(id)) return;
  try { localStorage.setItem(storageKey, JSON.stringify([...seen, id])); } catch { /* 儲存功能受限制時不記錄。 */ }
}

export function clearExplored() {
  try { localStorage.removeItem(storageKey); } catch { /* 儲存功能受限制。 */ }
}

const requirementNames = /** @type {const} */ ({ date: '日期', time: '確切時辰', place: '經緯度', parameter: '排盤參數' });

/** 篇目的資料需求小標。 @param {Requirement[] | undefined} requires */
export function requirementLabel(requires = ['date']) {
  const extras = requires.filter((item) => item !== 'date');
  return extras.length ? `需${extras.map((item) => requirementNames[item].replace('確切', '')).join('＋')}` : '只需日期';
}

/** 生辰卡缺少哪些欄位（以完整計算為準）。 @param {Profile} profile @param {Requirement[] | undefined} requires */
export function missingFor(profile, requires = ['date']) {
  const { time, place, traditionalParameter } = profile.birth;
  return requires.filter((item) => item === 'time' ? time.precision !== 'exact'
    : item === 'place' ? place.latitude == null || place.longitude == null
      : item === 'parameter' ? !traditionalParameter : false).map((item) => requirementNames[item]);
}

/** 生辰卡對所有已開放篇目的完整度：可完整計算的篇目數，以及每個缺項影響哪些篇目。 @param {Profile} profile */
export function completeness(profile) {
  const live = chapters.filter(({ load }) => load);
  /** @type {Map<string, string[]>} */
  const gaps = new Map();
  let ready = 0;
  for (const chapter of live) {
    const missing = missingFor(profile, chapter.requires);
    if (!missing.length) ready += 1;
    for (const item of missing) gaps.set(item, [...(gaps.get(item) ?? []), chapter.name]);
  }
  return { ready, total: live.length, gaps: [...gaps.entries()].map(([item, names]) => ({ item, chapters: names })) };
}
