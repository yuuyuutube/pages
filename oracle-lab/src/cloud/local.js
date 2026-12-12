import { staticSite } from '../app/site.js';
import { accountFormat, chapterIds, fields, mergeProgress, tourIds, validateProgress } from './schema.js';

/** @typedef {import('./schema.js').Progress} Progress */
const prefix = 'oracle-lab.cloud.';
const activeKey = prefix + 'active';
const claimKey = prefix + 'claim';
const legacyStamp = '0000000000000:0';
export const progressEvents = new EventTarget();
/** @type {Progress} */
const memory = {};

/** @param {string} key */
function get(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

/** @param {string} key @param {string} value */
function put(key, value) {
  try { localStorage.setItem(key, value); return true; } catch { return false; }
}

/** @param {string} key @returns {unknown} */
function read(key) {
  try { return JSON.parse(get(key) ?? 'null'); } catch { return null; }
}

export function activeAccount() {
  if (staticSite) return null;
  const account = get(activeKey);
  return account && accountFormat.test(account) ? account : null;
}

/** @param {string} scope @param {string} field */
const path = (scope, field) => prefix + scope + '.' + field;

/** @returns {Progress} */
function legacy() {
  const seen = read('oracle-lab.explored');
  const tours = read('oracle-lab.tours');
  /** @type {Progress} */
  const data = {};
  if (Array.isArray(seen)) for (const id of chapterIds) {
    if (seen.includes(id)) data['explored:' + id] = { stamp: legacyStamp, value: true };
  }
  if (tours && typeof tours === 'object') for (const id of tourIds) {
    const version = /** @type {Record<string, number>} */ (tours)[id];
    if (Number.isInteger(version) && version > 0 && version <= 100) data['tour:' + id] = { stamp: legacyStamp, value: version };
  }
  if (get('oracle-lab:sound') === 'on') data.sound = { stamp: legacyStamp, value: true };
  return data;
}

/** @param {string} [scope] @returns {Progress} */
export function snapshot(scope = activeAccount() ?? 'guest') {
  const data = scope === 'guest' ? legacy() : {};
  for (const field of fields) {
    const key = path(scope, field);
    const entry = memory[key] ?? read(key);
    const valid = entry && validateProgress({ [field]: entry });
    if (valid) data[field] = valid[field];
  }
  return data;
}

/** @param {string} field @param {boolean | number} value */
export function saveField(field, value) {
  const scope = activeAccount() ?? 'guest';
  const old = snapshot(scope)[field];
  const time = Math.max(Date.now(), Number(old?.stamp.slice(0, 13) ?? 0) + 1);
  const entry = { stamp: `${String(time).padStart(13, '0')}:${crypto.randomUUID()}`, value };
  if (!validateProgress({ [field]: entry })) return;
  write(scope, field, entry);
  progressEvents.dispatchEvent(new Event('edit'));
}

/** @param {string} scope @param {string} field @param {Progress[string]} entry */
function write(scope, field, entry) {
  const key = path(scope, field);
  if (put(key, JSON.stringify(entry))) delete memory[key];
  else memory[key] = entry;
}

/** @param {string} scope @param {Progress} updates */
export function apply(scope, updates) {
  const previous = snapshot(scope);
  const merged = mergeProgress(previous, updates);
  for (const [field, entry] of Object.entries(merged)) {
    if (previous[field] !== entry) write(scope, field, entry);
  }
  progressEvents.dispatchEvent(new Event('change'));
}

/** @param {string | null} account */
export async function activate(account) {
  const update = () => {
    if (account) {
      let claim = /** @type {{ account: string; progress: Progress } | null} */ (read(claimKey));
      if (!claim) {
        claim = { account, progress: snapshot('guest') };
        if (!put(claimKey, JSON.stringify(claim))) throw new Error('無法儲存訪客移轉狀態');
      }
      // If a tab closed mid-transfer, replay the frozen snapshot only for its owner.
      if (claim.account === account) apply(account, validateProgress(claim.progress) ?? {});
    }
    if (!put(activeKey, account ?? '') && account) throw new Error('無法儲存登入狀態');
    progressEvents.dispatchEvent(new Event('change'));
  };
  if (navigator.locks) await navigator.locks.request(claimKey, update);
  else if (!account || get(claimKey)) update();
  else throw new Error('這個瀏覽器無法安全移轉訪客進度');
}

globalThis.window?.addEventListener('storage', (event) => {
  if (!event.key || event.key.startsWith(prefix)) progressEvents.dispatchEvent(new Event('change'));
});
