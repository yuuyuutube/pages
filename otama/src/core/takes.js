// Saved performances, on this device (IndexedDB). Where that is unavailable
// the takes last for this visit, and `persistent` says so.
const DB = 'otama-virtuoso', STORE = 'takes';
const wrap = req => new Promise((ok, no) => { req.onsuccess = () => ok(req.result); req.onerror = () => no(req.error); });

export class Takes {
  constructor(idb = globalThis.indexedDB) { this.items = []; this.persistent = false; this.ready = this.open(idb); }
  async open(idb) {
    try {
      const req = idb.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
      this.db = await wrap(req);
      this.items = (await wrap(this.db.transaction(STORE).objectStore(STORE).getAll())).sort((a, b) => b.at - a.at);
      this.persistent = true;
    } catch { this.db = null; }
  }
  // Rejects when the device refuses (for example, storage full).
  async add(take) {
    await this.ready;
    const item = { ...take, id: `${take.at}-${Math.random().toString(36).slice(2, 7)}` };
    if (this.db) await this.write(s => s.put(item));
    this.items.unshift(item);
    return item;
  }
  async remove(id) {
    await this.ready;
    if (this.db) await this.write(s => s.delete(id));
    this.items = this.items.filter(t => t.id !== id);
  }
  write(fn) {
    return new Promise((ok, no) => { const tx = this.db.transaction(STORE, 'readwrite'); fn(tx.objectStore(STORE)); tx.oncomplete = () => ok(); tx.onerror = tx.onabort = () => no(tx.error); });
  }
}
