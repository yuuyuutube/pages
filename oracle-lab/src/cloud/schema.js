// Wire schema v1. Adding another field requires explicitly reviewing its privacy and migration rules.
export const chapterIds = [
  'bazi', 'ziwei', 'directions', 'astrology', 'human-design', 'sukuyodo', 'numerology',
  'vedic', 'seven-luminaries', 'nine-star-ki', 'he-luo', 'maya', 'qimen-lifetime', 'personal-oracle',
];
export const tourIds = ['home', 'profiles', 'gallery', 'gallery-dev', 'bond', ...chapterIds,
  ...['zodiac', 'bazi', 'ziwei', 'sukuyodo', 'astrology', 'human-design', 'vedic', 'numerology', 'galactic', 'red-thread']
    .map((id) => 'bond/' + id)];

export const fields = ['sound', ...chapterIds.map((id) => 'explored:' + id), ...tourIds.map((id) => 'tour:' + id)];
const allowed = new Set(fields);
export const accountFormat = /^[a-zA-Z0-9_-]{43}$/;
/** @typedef {Record<string, { stamp: string; value: boolean | number }>} Progress */

/** @param {unknown} input @returns {Progress | null} */
export function validateProgress(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  /** @type {Progress} */
  const output = {};
  for (const [key, entry] of Object.entries(input)) {
    if (!allowed.has(key) || !entry || typeof entry !== 'object' || Array.isArray(entry)
      || Object.keys(entry).length !== 2 || typeof entry.stamp !== 'string'
      || !/^\d{13}:[a-f0-9-]{1,36}$/.test(entry.stamp) || Number(entry.stamp.slice(0, 13)) > Date.now() + 300000) return null;
    const value = entry.value;
    if (key.startsWith('tour:') ? !Number.isInteger(value) || value < 0 || value > 100 : typeof value !== 'boolean') return null;
    output[key] = { stamp: entry.stamp, value };
  }
  return output;
}

/** @param {Progress} left @param {Progress} right @returns {Progress} */
export function mergeProgress(left, right) {
  const merged = { ...left };
  for (const [key, entry] of Object.entries(right)) {
    if (!merged[key] || merged[key].stamp < entry.stamp) merged[key] = entry;
  }
  return merged;
}
