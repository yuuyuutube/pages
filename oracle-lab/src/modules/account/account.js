// 會員中心（C01 Mock）：購買紀錄、訂單狀態（付款返回的感謝頁）、登出，以及條款草稿。
// 網址：#/account 會員中心；#/account/<訂單編號> 訂單狀態；#/account/terms、#/account/privacy 條款草稿。
// 只在 Mock 模式開放；正式版（C02 起）改讀後端，並受登入與資料列權限保護。
import { href } from '../../app/config.js';
import { mockNotice } from '../../commerce/disclaimers.js';
import { contactPlaceholder, privacyDraft, termsDraft } from '../../commerce/legal.js';
import { commerceMode } from '../../commerce/mode.js';
import { createMockBackend, jobStages, jobState, maskEmail } from '../../commerce/mock-backend.js';
import { priceLabel, productById } from '../../commerce/products.js';
import { currentUser, logout, mockLogin } from '../../commerce/session.js';
import { button } from '../../ui/buttons.js';
import { el } from '../../ui/dom.js';
import { announce } from '../../ui/feedback.js';
import { speech } from '../../ui/npc.js';

/** @typedef {import('../../commerce/mock-backend.js').Order} Order */
/** @typedef {import('../../commerce/mock-backend.js').JobState} JobState */

const stageLabels = /** @type {Record<JobState, string>} */ ({
  queued: '排隊中', generating: 'AI 撰寫中', rendering: '排版成 PDF', sending: '寄送中', completed: '已寄出', failed: '製作遇到問題',
});

/** @param {Order} order @param {ReturnType<typeof createMockBackend>} backend @param {Date} now */
export function orderProgress(order, backend, now) {
  const job = backend.jobsOf(order.id)[0];
  const state = job ? jobState(job, now) : null;
  const label = order.status === 'pending_payment' ? '正在確認付款結果'
    : order.status === 'payment_failed' ? '付款沒有完成'
    : order.status === 'amount_mismatch' ? '付款需要人工確認'
    : state ? stageLabels[state.state] : '已付款，等待排入製作';
  const settled = order.status === 'payment_failed' || order.status === 'amount_mismatch' || state?.state === 'completed' || state?.state === 'failed';
  return { label, job: state, settled };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ signal, detail }) {
  const node = el('section', { class: 'content-wrap account-page' });
  if (commerceMode() === 'off') {
    node.append(el('div', { class: 'closed-page paper' }, el('h1', {}, '會員中心'), el('p', { class: 'status-chip' }, '尚未開放'),
      speech('會員與購買功能還在準備中。')));
    return { node };
  }
  const backend = createMockBackend();
  if (detail === 'terms' || detail === 'privacy') node.append(legalPage(detail === 'terms' ? termsDraft : privacyDraft));
  else if (detail) node.append(orderPage(detail, backend, signal));
  else node.append(memberCenter(backend));
  return { node };
}

/** @param {ReturnType<typeof createMockBackend>} backend */
function memberCenter(backend) {
  const body = el('div', { class: 'account-body' });
  const render = () => {
    const user = currentUser();
    if (!user) {
      body.replaceChildren(el('section', { class: 'paper account-panel' },
        el('p', {}, '登入後可以查看購買紀錄。免費排盤不需要登入。'),
        button('以 LINE 登入（模擬）', 'primary', () => { mockLogin(); render(); announce('已登入（模擬）'); })));
      return;
    }
    const orders = backend.ordersOf(user.userId);
    const now = new Date();
    body.replaceChildren(
      el('section', { class: 'paper account-panel account-user' },
        el('p', {}, `${user.displayName}（LINE・模擬）`),
        button('登出', 'outline', () => { logout(); render(); announce('已登出'); })),
      el('section', { class: 'paper account-panel', 'aria-labelledby': 'account-orders' },
        el('h2', { id: 'account-orders' }, '購買紀錄'),
        orders.length ? el('ul', { class: 'account-orders' }, ...orders.map((order) => el('li', {},
          el('a', { href: `${href('account')}/${encodeURIComponent(order.id)}` }, productById(order.productId)?.name ?? order.productId),
          el('span', { class: 'account-order-id' }, `${order.createdAt.slice(0, 10)}・${order.id}`), el('span', {}, priceLabel(order.amount)),
          el('span', { class: 'status-chip' }, orderProgress(order, backend, now).label))))
          : el('p', {}, '還沒有購買紀錄。')));
  };
  render();
  return el('div', {},
    el('div', { class: 'page-heading' }, el('h1', {}, '會員中心')),
    el('p', { class: 'report-mock' }, mockNotice),
    body,
    legalLinks());
}

/** 付款返回後的訂單狀態頁，也是購買紀錄的明細頁。狀態只讀後端，不看網址或前端旗標。
 * @param {string} orderId @param {ReturnType<typeof createMockBackend>} backend @param {AbortSignal} signal */
function orderPage(orderId, backend, signal) {
  const box = el('div', { class: 'account-order', 'aria-live': 'polite' });
  let lastLabel = '';
  const render = () => {
    const user = currentUser();
    const order = backend.order(orderId);
    if (!user || !order || order.userId !== user.userId) {
      box.replaceChildren(el('section', { class: 'paper account-panel' }, el('h1', {}, '找不到這筆訂單'),
        el('p', {}, '請確認已用購買時的帳號登入。'), el('a', { class: 'button outline', href: href('account') }, '前往會員中心')));
      return true;
    }
    const product = productById(order.productId);
    const progress = orderProgress(order, backend, new Date());
    const paid = order.status === 'paid';
    const failed = progress.job?.state === 'failed';
    box.replaceChildren(el('section', { class: `paper account-panel account-thanks${paid ? ' is-paid' : ''}` },
      el('h1', {}, paid ? (failed ? '報告製作遇到問題' : '感謝您的購買') : progress.label),
      ...orderMessage(order.status, failed).map((text) => el('p', {}, text)),
      el('dl', { class: 'report-spec' },
        ...[['訂單編號', order.id], ['報告', product?.name ?? order.productId], ['收件 Email', maskEmail(order.email)], ['處理狀態', progress.label]]
          .map(([label, value]) => el('div', {}, el('dt', {}, label), el('dd', {}, value)))),
      paid ? stageList(progress.job) : null,
      el('div', { class: 'inline-tools account-actions' },
        el('a', { class: 'button outline', href: product ? href(/** @type {import('../../app/config.js').RouteId} */ (product.unit)) : href('home') }, '返回網站'),
        el('a', { class: 'button primary', href: href('account') }, '查看購買紀錄'))));
    if (progress.label !== lastLabel) {
      if (lastLabel) announce(progress.label);
      lastLabel = progress.label;
    }
    return progress.settled;
  };
  if (!render()) {
    const timer = setInterval(() => { if (render()) clearInterval(timer); }, 1000);
    signal.addEventListener('abort', () => clearInterval(timer), { once: true });
  }
  return el('div', {}, el('p', { class: 'report-mock' }, mockNotice), box);
}

/** @param {Order['status']} status @param {boolean} failed */
function orderMessage(status, failed) {
  if (status === 'pending_payment') return ['我們正在等待付款結果，確認後這裡會自動更新。請不要重複付款。'];
  if (status === 'payment_failed') return ['這筆訂單沒有付款成功，也沒有開始製作報告。你可以回到命盤頁重新購買。'];
  if (status === 'amount_mismatch') return [`付款金額和訂單不一致，這筆訂單暫停處理，需要人工確認。請透過${contactPlaceholder}聯絡我們。`];
  if (failed) return ['付款已經確認，但報告製作沒有完成。我們會重新處理；若需要協助，請透過' + contactPlaceholder + '聯絡我們。'];
  return ['您的專屬解盤報告已進入製作流程。', '報告完成後，我們將透過 Email 寄送 PDF 文件給您。', '您不需要停留在此頁面，可以放心關閉網站。'];
}

/** @param {{ state: JobState; stage: number } | null} job */
function stageList(job) {
  return el('ol', { class: 'account-stages', 'aria-label': '製作進度' }, ...jobStages.map((name, index) => {
    const state = !job ? 'todo' : job.state === 'failed' && index === job.stage ? 'failed'
      : index < job.stage || job.state === 'completed' ? 'done' : index === job.stage ? 'current' : 'todo';
    return el('li', { class: `is-${state}`, ...(state === 'current' ? { 'aria-current': 'step' } : {}) },
      state === 'failed' ? stageLabels.failed : stageLabels[name]);
  }));
}

/** @param {import('../../commerce/legal.js').LegalDoc} doc */
function legalPage(doc) {
  return el('article', { class: 'paper account-panel account-legal' },
    el('p', { class: 'report-mock' }, '草稿：尚未經法律審閱，正式上線前會修訂，目前不具效力。'),
    el('h1', {}, doc.title), el('p', { class: 'report-notices' }, `最後更新：${doc.updated}`),
    ...doc.sections.flatMap(({ heading, body }) => [el('h2', {}, heading), ...body.map((text) => el('p', {}, text))]),
    legalLinks());
}

function legalLinks() {
  return el('p', { class: 'account-links' },
    el('a', { href: `${href('account')}/terms` }, '購買條款（草稿）'), el('a', { href: `${href('account')}/privacy` }, '隱私權政策（草稿）'));
}
