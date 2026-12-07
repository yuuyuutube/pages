export const profileTags = [
  { value: 'profile', label: '自己' },
  { value: 'heart', label: '感情對象' },
  { value: 'handshake', label: '友誼對象' },
  { value: 'home', label: '家人親戚' },
  { value: 'question', label: '保密' },
  { value: 'star', label: '常用' },
  { value: 'fiction', label: '虛構人物' },
];

/** @param {unknown} tags */
export function validateTags(tags) {
  if (tags === undefined) return [];
  const valid = new Set(profileTags.map(({ value }) => value));
  if (!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string' || !valid.has(tag))) {
    throw new Error('這份生辰卡的標籤格式不符。');
  }
  return [...new Set(/** @type {string[]} */ (tags))];
}
