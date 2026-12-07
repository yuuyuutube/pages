import { emptyBond, pruneBond, readBondState } from './bond-model.js';
import { pairCache } from './bond-engines.js';
import { databaseName, objectStore, openDatabase } from './profiles-store.js';

/** @typedef {import('./contracts.js').BondState} BondState */
/** @typedef {import('./profiles-store.js').ProfileStore} ProfileStore */
/** @typedef {(before: BondState) => BondState} Change */

// 與生辰卡共用同一個資料庫與 object store，只多一把鑰匙；不升級資料庫版本，也不複製出生資料。
const key = 'bond';
const channelName = `${databaseName}-bond`;

/** @param {IDBDatabase} db @param {Change} [change] */
function transact(db, change) {
  return /** @type {Promise<BondState>} */ (new Promise((resolve, reject) => {
    const transaction = db.transaction(objectStore, change ? 'readwrite' : 'readonly');
    const store = transaction.objectStore(objectStore);
    const request = store.get(key);
    let state = emptyBond();
    /** @type {unknown} */
    let error = null;
    request.onsuccess = () => {
      try {
        state = request.result === undefined ? emptyBond() : readBondState(request.result);
        if (change) {
          state = change(state);
          store.put(state, key);
        }
      } catch (cause) {
        error = cause;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => resolve(state);
    transaction.onabort = () => reject(error ?? transaction.error ?? new Error('緣分篇資料沒有存好，請再試一次。'));
  }));
}

/** @type {WeakMap<ProfileStore, Promise<BondStore>>} */
const shared = new WeakMap();

export class BondStore extends EventTarget {
  /** @type {IDBDatabase | null} */
  #db;
  /** @type {BroadcastChannel | undefined} */
  #updates;
  #state;
  #profiles;
  /** @type {Map<string, string>} */
  #versions;

  /** @param {IDBDatabase | null} db @param {BondState} state @param {ProfileStore} profiles */
  constructor(db, state, profiles) {
    super();
    this.#db = db;
    this.#state = state;
    this.#profiles = profiles;
    this.#versions = new Map(profiles.current.profiles.map(({ id, updatedAt }) => [id, updatedAt]));
    if (db && typeof BroadcastChannel === 'function') {
      this.#updates = new BroadcastChannel(channelName);
      this.#updates.onmessage = () => { transact(db).then((next) => this.#publish(next)).catch(() => {}); };
    }
    profiles.addEventListener('change', () => this.#syncProfiles());
  }

  /** 每個人物資料庫只開一份緣分篇狀態，讓各個緣分篇應用共用目前組合。 @param {ProfileStore} profiles */
  static open(profiles) {
    let opening = shared.get(profiles);
    if (!opening) {
      opening = BondStore.#create(profiles);
      shared.set(profiles, opening);
    }
    return opening;
  }

  /** @param {ProfileStore} profiles */
  static async #create(profiles) {
    let database = null;
    let state = emptyBond();
    if (profiles.persistent) {
      try {
        database = await openDatabase();
        state = await transact(database);
      } catch {
        database?.close();
        database = null;
      }
    }
    const store = new BondStore(database, state, profiles);
    await store.#syncProfiles();
    return store;
  }

  get persistent() { return this.#db !== null; }
  get current() { return this.#state; }

  /** 生辰卡刪除或改動時：清除失效參照，並讓相關合盤快取失效。 */
  async #syncProfiles() {
    const profiles = this.#profiles.current.profiles;
    const next = new Map(profiles.map(({ id, updatedAt }) => [id, updatedAt]));
    for (const [id, version] of this.#versions) if (next.get(id) !== version) pairCache.invalidate(id);
    this.#versions = next;
    // 清除本機生辰卡時，群組名稱與備註一併清掉，不留下他人的關係紀錄。
    if (!next.size) {
      if (this.#state.groups.length || this.#state.saved.length || this.#state.recent.length || this.#state.pair) {
        await this.update(() => emptyBond()).catch(() => {});
      }
      return;
    }
    const pruned = pruneBond(this.#state, next.keys());
    if (pruned !== this.#state) await this.update((state) => pruneBond(state, next.keys())).catch(() => {});
  }

  /** @param {BondState} next */
  #publish(next) {
    this.#state = next;
    this.dispatchEvent(new Event('change'));
  }

  /** @param {Change} change */
  async update(change) {
    const next = this.#db ? await transact(this.#db, change) : change(this.#state);
    this.#publish(next);
    this.#updates?.postMessage('changed');
    return next;
  }

  /** 目前組合對應的人物；任一方不存在時回傳 null。 */
  get pairProfiles() {
    const pair = this.#state.pair;
    if (!pair) return null;
    const find = (/** @type {string} */ id) => this.#profiles.current.profiles.find((profile) => profile.id === id);
    const a = find(pair.aId);
    const b = find(pair.bId);
    return a && b ? { a, b } : null;
  }
}
