import { emptyProfiles, makeProfile, mergeProfiles, readProfileState } from './profiles-model.js';

/** @typedef {import('./contracts.js').BirthInput} BirthInput */
/** @typedef {import('./contracts.js').ProfileState} ProfileState */
/** @typedef {(before: ProfileState) => ProfileState} Change */

export const databaseName = 'oracle-lab';
export const objectStore = 'documents';
const key = 'profiles';

export function openDatabase(name = databaseName) {
  return /** @type {Promise<IDBDatabase>} */ (new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(objectStore);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('人物資料庫正在另一個分頁更新。'));
  }));
}

/** @param {IDBDatabase} db @param {Change} [change] */
function transact(db, change) {
  return /** @type {Promise<ProfileState>} */ (new Promise((resolve, reject) => {
    const transaction = db.transaction(objectStore, change ? 'readwrite' : 'readonly');
    const store = transaction.objectStore(objectStore);
    const request = store.get(key);
    let state = emptyProfiles();
    /** @type {unknown} */
    let error = null;
    request.onsuccess = () => {
      try {
        state = request.result === undefined ? emptyProfiles() : readProfileState(request.result);
        if (change) {
          state = change(state);
          if (state.profiles.length) store.put(state, key);
          else store.delete(key);
        }
      } catch (cause) {
        error = cause;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => resolve(state);
    transaction.onabort = () => reject(error ?? transaction.error ?? new Error('生辰卡沒有存好，請再試一次。'));
  }));
}

export class ProfileStore extends EventTarget {
  /** @type {IDBDatabase | null} */
  #db;
  /** @type {BroadcastChannel | undefined} */
  #updates;
  #state;

  /** @param {IDBDatabase | null} db @param {ProfileState} state */
  constructor(db, state) {
    super();
    this.#db = db;
    this.#state = state;
    if (db) {
      db.onversionchange = () => {
        db.close();
        this.#updates?.close();
        this.dispatchEvent(new Event('storageerror'));
      };
      if (typeof BroadcastChannel === 'function') {
        this.#updates = new BroadcastChannel(db.name);
        this.#updates.onmessage = () => {
          transact(db).then((next) => this.#publish(next)).catch(() => this.dispatchEvent(new Event('storageerror')));
        };
      }
    }
  }

  static async open(account = '') {
    let database;
    try {
      database = await openDatabase(account ? `${databaseName}.account.${account}` : databaseName);
      return new ProfileStore(database, await transact(database));
    } catch {
      database?.close();
      return new ProfileStore(null, emptyProfiles());
    }
  }

  get localDatabaseName() { return this.#db?.name ?? databaseName; }

  get persistent() { return this.#db !== null; }
  get current() { return this.#state; }

  get active() {
    return this.#state.profiles.find(({ id }) => id === this.#state.activeId);
  }

  /** @param {ProfileState} next */
  #publish(next) {
    this.#state = next;
    this.dispatchEvent(new Event('change'));
  }

  /** @param {Change} change */
  async #write(change) {
    // 讀取與修改共用一筆交易，避免兩個分頁互相覆蓋剛更新的卡片。
    const next = this.#db ? await transact(this.#db, change) : change(this.#state);
    this.#publish(next);
    this.#updates?.postMessage('changed');
    return next;
  }

  /** @param {string} nickname @param {BirthInput} birth @param {string} [id] @param {string} [expectedUpdatedAt] @param {string[]} [tags] */
  save(nickname, birth, id, expectedUpdatedAt, tags) {
    return this.#write((state) => {
      const previous = id ? findProfile(state, id) : undefined;
      if (previous && expectedUpdatedAt && previous.updatedAt !== expectedUpdatedAt) {
        throw new Error('這張卡剛被另一個視窗修改。請關閉後再開一次。');
      }
      const profile = makeProfile(nickname, birth, previous, tags);
      return {
        ...state,
        profiles: previous ? state.profiles.map((item) => item.id === id ? profile : item) : [...state.profiles, profile],
        activeId: previous ? state.activeId : profile.id,
        defaultId: state.profiles.length ? state.defaultId : profile.id,
      };
    });
  }

  /** @param {string} id */
  duplicate(id) {
    return this.#write((state) => {
      const { nickname, birth, tags } = findProfile(state, id);
      const profile = makeProfile(`${nickname.slice(0, 31)} 副本`, birth, undefined, tags);
      return { ...state, profiles: [...state.profiles, profile], activeId: profile.id };
    });
  }

  /** @param {string | null} id */
  select(id) {
    return this.#write((state) => ({ ...state, activeId: id === null ? null : findProfile(state, id).id }));
  }

  /** @param {string} id */
  setDefault(id) {
    return this.#write((state) => ({ ...state, defaultId: findProfile(state, id).id }));
  }

  /** @param {string} id */
  remove(id) {
    return this.#write((state) => {
      const removed = findProfile(state, id);
      const defaultId = state.defaultId === removed.id ? null : state.defaultId;
      return {
        ...state,
        profiles: state.profiles.filter((profile) => profile.id !== removed.id),
        activeId: state.activeId === removed.id ? defaultId : state.activeId,
        defaultId,
      };
    });
  }

  /** @param {ProfileState} backup */
  import(backup) {
    return this.#write((state) => mergeProfiles(state, backup));
  }

  /** @param {{ card: import('./contracts.js').Profile; expectedUpdatedAt: string | null }[]} entries */
  restoreCloudCards(entries) {
    return this.#write((state) => {
      const profiles = new Map(state.profiles.map((card) => [card.id, card]));
      for (const { card, expectedUpdatedAt } of entries) {
        const existing = profiles.get(card.id);
        if ((existing?.updatedAt ?? null) !== expectedUpdatedAt) {
          throw new Error('本機的生辰卡已變更。請重新開啟備份視窗後再還原。');
        }
        if (!existing) {
          profiles.set(card.id, card);
          continue;
        }
        const oldPlace = existing.birth.place;
        const place = card.birth.place;
        const samePlace = oldPlace.timeZone === place.timeZone
          && oldPlace.latitude === place.latitude && oldPlace.longitude === place.longitude;
        profiles.set(card.id, makeProfile(card.nickname, { ...card.birth, place: samePlace ? oldPlace : place }, existing, card.tags));
      }
      return { ...state, profiles: [...profiles.values()] };
    });
  }

  clear() { return this.#write(emptyProfiles); }
}

/** @param {ProfileState} state @param {string} id */
function findProfile(state, id) {
  const profile = state.profiles.find((item) => item.id === id);
  if (!profile) throw new Error('這張生辰卡已經不在抽屜裡了。');
  return profile;
}
