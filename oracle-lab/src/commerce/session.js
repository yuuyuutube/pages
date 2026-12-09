// Mock 會員登入。正式版（C02）改成 LINE Login：只取得 LINE 使用者識別碼與顯示名稱，不申請 Email 權限。
import { safeStorage } from './mode.js';

const key = 'oracle-lab.commerce.mock-session';

/** @typedef {{ userId: string; displayName: string; provider: 'line-mock'; signedInAt: string }} MockUser */

/** @param {import('./mode.js').KeyStore | null} [storage] @returns {MockUser | null} */
export function currentUser(storage = safeStorage('localStorage')) {
  try {
    const user = JSON.parse(storage?.getItem(key) ?? 'null');
    return user && typeof user.userId === 'string' ? user : null;
  } catch {
    return null;
  }
}

/** @param {import('./mode.js').KeyStore | null} [storage] @returns {MockUser} */
export function mockLogin(storage = safeStorage('localStorage')) {
  const user = /** @type {MockUser} */ ({ userId: 'mock-line-0001', displayName: 'Mock 使用者', provider: 'line-mock', signedInAt: new Date().toISOString() });
  storage?.setItem(key, JSON.stringify(user));
  return user;
}

/** @param {import('./mode.js').KeyStore | null} [storage] */
export function logout(storage = safeStorage('localStorage')) {
  storage?.removeItem(key);
}
