// Mock 後端：在瀏覽器裡模擬 C02–C07 的伺服器行為，讓沒有任何第三方憑證的環境也能走完流程。
// 規則照正式版設計：價格與商品狀態以「後端」這份為準、不信任前端傳來的價格；命盤由後端重算後寫進
// 不可修改的訂單快照；付款以伺服器對伺服器的通知為準；同一筆交易不論通知幾次都只建立一個報告任務。
// 正式版不會有這個模組，也不會有任何模擬付款的端點。
import { calculateBazi } from '../modules/bazi/engine.js';
import { safeStorage } from './mode.js';
import { productById } from './products.js';

const key = 'oracle-lab.commerce.mock-db';

/** 後端商品表：售價、是否開放、版本。前端 products.js 只負責顯示。 */
const catalog = /** @type {Record<string, { priceTwd: number; enabled: boolean; promptVersion: string; templateVersion: string }>} */ ({
  'bazi-natal': { priceTwd: 1, enabled: true, promptVersion: 'draft', templateVersion: 'draft' },
});

/** @typedef {'pending_payment' | 'paid' | 'payment_failed' | 'amount_mismatch'} OrderStatus */
/** 報告任務的階段。正式版（C06）由 Worker 逐段寫回；Mock 依付款後經過的時間推算。 */
export const jobStages = /** @type {const} */ (['queued', 'generating', 'rendering', 'sending', 'completed']);
/** @typedef {typeof jobStages[number] | 'failed'} JobState */
const stageAt = { queued: 0, generating: 2000, rendering: 5000, sending: 8000, completed: 10000 };
/** @typedef {{ id: string; merchantTradeNo: string; userId: string; productId: string; amount: number; email: string;
 *   status: OrderStatus; createdAt: string; paidAt?: string; mode: 'mock'; mockFailAt?: JobState; snapshot: Readonly<Record<string, unknown>> }} Order */
/** @typedef {{ id: string; orderId: string; createdAt: string; failAt?: JobState }} Job */
/** @typedef {{ merchantTradeNo: string; rtnCode: number; amount: number; at: string; reply: string }} NotifyLog */
/** @typedef {{ orders: Order[]; jobs: Job[]; notifies: NotifyLog[]; seq: number }} Db */

export class CheckoutError extends Error {}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** @param {string} email */
export const validEmail = (email) => email.length <= 254 && emailPattern.test(email);

/** @param {string} email 只露出第一個字和網域，例如 a***@example.com。 */
export function maskEmail(email) {
  const [name, domain] = email.split('@');
  return domain ? `${name.slice(0, 1)}***@${domain}` : '***';
}

/** @param {import('./mode.js').KeyStore | null} [storage] @param {() => Date} [clock] */
export function createMockBackend(storage = safeStorage('localStorage'), clock = () => new Date()) {
  /** @returns {Db} */
  const load = () => {
    try {
      const db = JSON.parse(storage?.getItem(key) ?? 'null');
      if (db && Array.isArray(db.orders)) return db;
    } catch { /* 壞掉的 Mock 資料直接重來 */ }
    return { orders: [], jobs: [], notifies: [], seq: 0 };
  };
  /** @param {Db} db */
  const save = (db) => storage?.setItem(key, JSON.stringify(db));

  return {
    /** 後端報價。 @param {string} productId */
    quote(productId) {
      const entry = catalog[productId];
      if (!entry || !entry.enabled) throw new CheckoutError('這份報告目前沒有開放購買。');
      return { productId, priceTwd: entry.priceTwd };
    },

    /** 建立訂單。request 裡就算帶了價格也不採用。
     * @param {{ user: { userId: string } | null; productId: string; profile: { id: string; birth: import('../core/contracts.js').BirthInput };
     *   zi: 'same' | 'next'; email: string; emailConfirm: string; consents: { terms: boolean; digitalContent: boolean }; priceTwd?: unknown }} request
     * @returns {Order} */
    createOrder(request) {
      if (!request.user) throw new CheckoutError('請先登入再購買。');
      const entry = catalog[request.productId];
      const product = productById(request.productId);
      if (!entry || !entry.enabled || !product) throw new CheckoutError('這份報告目前沒有開放購買。');
      const email = request.email.trim();
      if (!validEmail(email)) throw new CheckoutError('請填寫有效的收件 Email。');
      if (email !== request.emailConfirm.trim()) throw new CheckoutError('兩次填寫的 Email 不一致。');
      if (!request.consents.terms) throw new CheckoutError('請先閱讀並同意購買條款與資料處理說明。');
      if (!request.consents.digitalContent) throw new CheckoutError('請先確認數位內容不適用七日解除權的說明。');
      const result = calculateBazi(request.profile.birth, request.zi);
      const eligibility = product.check(result);
      if (!eligibility.ok) throw new CheckoutError(eligibility.reason);
      const db = load();
      db.seq += 1;
      const now = clock();
      const stamp = now.toISOString().replace(/\D/g, '').slice(2, 14);
      const merchantTradeNo = `MOCK${stamp}${String(db.seq).padStart(4, '0')}`.slice(0, 20);
      const order = /** @type {Order} */ ({
        id: `OL-${stamp}-${String(db.seq).padStart(4, '0')}`, merchantTradeNo, userId: request.user.userId, productId: product.id,
        amount: entry.priceTwd, email, status: 'pending_payment', createdAt: now.toISOString(), mode: 'mock',
        snapshot: deepFreeze({
          productId: product.id, topics: [...product.topics], priceTwd: entry.priceTwd,
          birth: structuredClone(request.profile.birth), zi: request.zi, chart: result.data,
          engine: result.engine, schemaVersion: result.schemaVersion, shareSchema: product.schema,
          promptVersion: entry.promptVersion, templateVersion: entry.templateVersion,
        }),
      });
      db.orders.push(order);
      save(db);
      return order;
    },

    /** 模擬綠界的伺服器對伺服器付款通知。回傳值就是要回給綠界的字串。
     * @param {{ merchantTradeNo: string; rtnCode: number; amount: number }} notice */
    notify(notice) {
      const db = load();
      const order = db.orders.find((item) => item.merchantTradeNo === notice.merchantTradeNo);
      const at = clock().toISOString();
      let reply = '1|OK';
      if (!order || order.mode !== 'mock') reply = '0|OrderNotFound';
      else if (order.status === 'pending_payment') {
        if (notice.amount !== order.amount) order.status = 'amount_mismatch';
        else if (notice.rtnCode === 1) {
          order.status = 'paid';
          order.paidAt = at;
          if (!db.jobs.some((job) => job.orderId === order.id)) {
            db.jobs.push({ id: `JOB-${order.id}`, orderId: order.id, createdAt: at, ...(order.mockFailAt ? { failAt: order.mockFailAt } : {}) });
          }
        } else order.status = 'payment_failed';
      }
      db.notifies.push({ ...notice, at, reply });
      save(db);
      return reply;
    },

    /** 只有 Mock 有：讓這筆訂單付款後的報告製作在某個階段失敗，用來檢查失敗畫面。
     * @param {string} orderId @param {JobState} stage */
    simulateFailure(orderId, stage) {
      const db = load();
      const order = db.orders.find((item) => item.id === orderId);
      if (!order || order.status !== 'pending_payment') return;
      order.mockFailAt = stage;
      save(db);
    },

    /** @param {string} orderId */
    order(orderId) {
      return load().orders.find((item) => item.id === orderId) ?? null;
    },
    /** @param {string} userId */
    ordersOf(userId) {
      return load().orders.filter((item) => item.userId === userId).reverse();
    },
    /** @param {string} orderId */
    jobsOf(orderId) {
      return load().jobs.filter((job) => job.orderId === orderId);
    },
  };
}

/** @template T @param {T} value @returns {T} */
function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

/** 依任務建立時間推算目前階段。 @param {Job} job @param {Date} now @returns {{ state: JobState; stage: number }} */
export function jobState(job, now) {
  const elapsed = now.getTime() - Date.parse(job.createdAt);
  let stage = 0;
  jobStages.forEach((name, index) => { if (elapsed >= stageAt[name]) stage = index; });
  const failIndex = job.failAt ? jobStages.indexOf(/** @type {typeof jobStages[number]} */ (job.failAt)) : -1;
  if (failIndex >= 0 && stage >= failIndex) return { state: 'failed', stage: failIndex };
  return { state: jobStages[stage], stage };
}
