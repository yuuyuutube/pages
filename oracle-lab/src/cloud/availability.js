/** @typedef {'ready' | 'quota' | 'offline' | 'unavailable'} CloudAvailability */

/** @param {number} [now] */
export function nextDailyReset(now = Date.now()) {
  return (Math.floor(now / 86400000) + 1) * 86400000;
}

/** @param {CloudAvailability} state */
export function cloudNotice(state) {
  if (state === 'quota') return '今日雲端額度已用完，於台灣時間上午 8 點重置。仍可在本機排盤及匯出資料。';
  if (state === 'offline') return '目前離線。可繼續在本機使用，連線後再試雲端功能。';
  if (state === 'unavailable') return '雲端暫時無法連線。可繼續在本機使用。';
  return '';
}
