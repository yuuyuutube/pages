// 商業化功能開關。預設關閉；只有網址帶 ?commerce=mock 時，在這個分頁開啟 Mock 模式。
// Mock 只在本機開發網址（localhost、127.0.0.1、*.localhost）生效：即使誤部署到公開網站，
// 帶參數也打不開，避免 Mock 付款變成正式環境的後門。Mock 模式不連任何外部服務、不會真的收款。

const key = 'oracle-lab.commerce';

/** @typedef {'off' | 'mock'} CommerceMode */
/** @typedef {Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>} KeyStore */

/** @param {string} hostname */
export function isDevHost(hostname) {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]' || hostname.endsWith('.localhost');
}

/** @param {{ search: string; hostname: string }} [location] @param {KeyStore | null} [storage] @returns {CommerceMode} */
export function commerceMode(location = globalThis.location, storage = safeStorage('sessionStorage')) {
  if (!location || !isDevHost(location.hostname)) return 'off';
  const asked = new URLSearchParams(location.search).get('commerce');
  if (asked === 'mock') storage?.setItem(key, 'mock');
  if (asked === 'off') storage?.removeItem(key);
  return storage?.getItem(key) === 'mock' ? 'mock' : 'off';
}

/** @param {'sessionStorage' | 'localStorage'} name @returns {KeyStore | null} */
export function safeStorage(name) {
  try {
    return globalThis[name] ?? null;
  } catch {
    return null;
  }
}
