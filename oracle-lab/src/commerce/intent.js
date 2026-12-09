// 登入前的購買意圖。正式版的 LINE Login 會整頁跳轉，所以要把「哪個頁面、哪張生辰卡、哪份報告、
// 晚子時設定」存在這個分頁，登入回來後自動回到購買確認。只存代號，不存生辰內容。
import { safeStorage } from './mode.js';

const key = 'oracle-lab.commerce.intent';
const lifetime = 30 * 60 * 1000;

/** @typedef {{ route: string; productId: string; profileId: string; zi: 'same' | 'next'; savedAt: number }} PurchaseIntent */

/** @param {Omit<PurchaseIntent, 'savedAt'>} intent @param {import('./mode.js').KeyStore | null} [storage] */
export function saveIntent(intent, storage = safeStorage('sessionStorage'), now = Date.now()) {
  storage?.setItem(key, JSON.stringify({ ...intent, savedAt: now }));
}

/** 看一下有沒有這個頁面、這張卡的待續購買，不取走。
 * @param {string} route @param {string | undefined} profileId @param {import('./mode.js').KeyStore | null} [storage] @returns {PurchaseIntent | null} */
export function pendingIntent(route, profileId, storage = safeStorage('sessionStorage'), now = Date.now()) {
  try {
    const intent = /** @type {PurchaseIntent | null} */ (JSON.parse(storage?.getItem(key) ?? 'null'));
    if (!intent || intent.route !== route || intent.profileId !== profileId) return null;
    if (!(now - intent.savedAt < lifetime)) {
      storage?.removeItem(key);
      return null;
    }
    return intent;
  } catch {
    return null;
  }
}

/** 取走待續購買（只會觸發一次）。
 * @param {string} route @param {string} productId @param {string} profileId @param {import('./mode.js').KeyStore | null} [storage] */
export function takeIntent(route, productId, profileId, storage = safeStorage('sessionStorage'), now = Date.now()) {
  const intent = pendingIntent(route, profileId, storage, now);
  if (!intent || intent.productId !== productId) return null;
  storage?.removeItem(key);
  return intent;
}
