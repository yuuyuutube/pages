// 購買流程（Mock）：登入 → 購買確認 → 綠界付款頁（模擬）→ 付款結果。
// 正式版的登入與付款都是整頁跳轉；這裡用重新載入頁面模擬，確保回來時靠的是存下來的購買意圖，不是記憶體狀態。
import { href } from '../app/config.js';
import { button } from '../ui/buttons.js';
import { openDialog } from '../ui/dialog.js';
import { el } from '../ui/dom.js';
import { announce } from '../ui/feedback.js';
import { checkbox, field } from '../ui/fields.js';
import { dataNotice, digitalContentConsent, emailNotice, mockNotice } from './disclaimers.js';
import { saveIntent } from './intent.js';
import { CheckoutError, createMockBackend } from './mock-backend.js';
import { priceLabel } from './products.js';
import { currentUser, mockLogin } from './session.js';

/** @typedef {import('./products.js').Product} Product */
/** @typedef {{ id: string; nickname: string; birth: import('../core/contracts.js').BirthInput }} Profile */
/** @typedef {{ product: Product; profile: Profile; zi: 'same' | 'next'; route: string; signal: AbortSignal; opener: HTMLElement;
 *   reload?: () => void }} PurchaseOptions */

/** @param {PurchaseOptions} options */
export function beginPurchase(options) {
  if (currentUser()) return openConfirm(options);
  return openLogin(options);
}

/** @param {PurchaseOptions} options */
function openLogin({ product, profile, zi, route, signal, opener, reload = () => location.reload() }) {
  const go = button('以 LINE 登入（模擬）', 'primary', () => {
    saveIntent({ route, productId: product.id, profileId: profile.id, zi });
    mockLogin();
    reload();
  });
  return openDialog({ title: '登入後購買', signal, returnFocus: opener, content: el('div', { class: 'dialog-body checkout-login' },
    el('p', { class: 'report-mock' }, mockNotice),
    el('p', {}, '購買報告需要先登入，之後可以在會員中心查看購買紀錄。看說明與範例不需要登入。'),
    el('p', {}, '正式版會轉到 LINE 登入頁，登入後自動回到這裡繼續購買，你正在看的生辰卡與設定不會遺失。我們只取得 LINE 的使用者識別碼與顯示名稱，不取得 Email。'),
    el('div', { class: 'inline-tools report-actions' }, go)) });
}

/** @param {PurchaseOptions} options */
export function openConfirm({ product, profile, zi, signal, opener }) {
  const backend = createMockBackend();
  const user = currentUser();
  let quote;
  try {
    quote = backend.quote(product.id);
  } catch (error) {
    announce(error instanceof Error ? error.message : '這份報告目前沒有開放購買。');
    return null;
  }
  const email = field('收件 Email', { type: 'email', autocomplete: 'email', inputmode: 'email', required: true, maxlength: 254 });
  const confirm = field('再輸入一次 Email', { type: 'email', autocomplete: 'off', inputmode: 'email', required: true, maxlength: 254 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const clear = () => { error.hidden = true; };
  email.input.addEventListener('input', clear);
  confirm.input.addEventListener('input', clear);
  const consents = { terms: false, digitalContent: false };
  const terms = checkbox('我已閱讀並同意購買條款與資料處理說明（草稿）', false, (value) => { consents.terms = value; clear(); });
  const digital = checkbox(digitalContentConsent, false, (value) => { consents.digitalContent = value; clear(); });
  const birth = profile.birth;
  const pay = button('前往付款', 'primary', () => {
    try {
      const order = backend.createOrder({ user, productId: product.id, profile, zi, email: email.input.value, emailConfirm: confirm.input.value, consents });
      dialog.close();
      openPayment(order, product, signal, opener);
    } catch (problem) {
      if (!(problem instanceof CheckoutError)) throw problem;
      error.textContent = problem.message;
      error.hidden = false;
    }
  });
  const dialog = openDialog({ title: '確認購買', wide: true, signal, returnFocus: opener, content: el('div', { class: 'dialog-body checkout-confirm' },
    el('p', { class: 'report-mock' }, mockNotice),
    el('dl', { class: 'report-spec' },
      ...[['報告', product.name], ['生辰卡', `${profile.nickname}（${birthLabel(birth)}）`],
        ['晚子時', zi === 'next' ? '23:00 換日' : '午夜換日'], ['金額', `${priceLabel(quote.priceTwd)}${product.testPrice ? '（測試價格）' : ''}`],
        ['登入身分', user ? `${user.displayName}（LINE・模擬）` : '未登入']]
        .map(([label, value]) => el('div', {}, el('dt', {}, label), el('dd', {}, value)))),
    el('div', { class: 'checkout-fields' }, email.node, confirm.node),
    el('p', { class: 'report-notices' }, emailNotice),
    el('p', { class: 'account-links' },
      el('a', { href: `${href('account')}/terms`, target: '_blank', rel: 'noopener' }, '閱讀購買條款（草稿）'),
      el('a', { href: `${href('account')}/privacy`, target: '_blank', rel: 'noopener' }, '閱讀隱私權政策（草稿）')),
    el('div', { class: 'checkout-consents' }, terms, digital),
    el('p', { class: 'report-notices' }, dataNotice),
    error,
    el('div', { class: 'inline-tools report-actions' }, pay)) });
  return dialog;
}

/** 綠界付款頁（模擬）。正式版付款後，綠界會另外以伺服器對伺服器通知本站，並把使用者導回訂單狀態頁。
 * 這裡用延遲送出的通知模擬兩者的先後，所以訂單頁會先顯示「正在確認付款結果」。
 * @param {import('./mock-backend.js').Order} order @param {Product} product @param {AbortSignal} signal @param {HTMLElement} opener */
function openPayment(order, product, signal, opener) {
  const backend = createMockBackend();
  /** @param {number} rtnCode @param {boolean} [failLater] */
  const send = (rtnCode, failLater = false) => {
    if (failLater) backend.simulateFailure(order.id, 'rendering');
    const notify = () => backend.notify({ merchantTradeNo: order.merchantTradeNo, rtnCode, amount: order.amount });
    if (rtnCode === 1) setTimeout(notify, 1500);
    else notify();
    dialog.close();
    location.hash = `${href('account')}/${encodeURIComponent(order.id)}`;
  };
  const dialog = openDialog({ title: '綠界付款頁（模擬）', signal, returnFocus: opener, content: el('div', { class: 'dialog-body checkout-payment' },
    el('p', { class: 'report-mock' }, '這是模擬頁。正式版會轉到綠界的付款頁，以信用卡或 Apple Pay 付款；本站不經手卡號。'),
    el('dl', { class: 'report-spec' },
      ...[['商品', product.name], ['訂單編號', order.id], ['特店交易編號', order.merchantTradeNo], ['金額', priceLabel(order.amount)]]
        .map(([label, value]) => el('div', {}, el('dt', {}, label), el('dd', {}, value)))),
    el('div', { class: 'inline-tools report-actions checkout-pay-actions' },
      button('模擬付款失敗', 'outline', () => send(10300066)),
      button('付款成功但製作失敗', 'outline', () => send(1, true)),
      button('模擬付款成功', 'primary', () => send(1)))) });
  return dialog;
}

/** 確認頁顯示的生辰摘要，讓使用者核對是哪一張卡。 @param {import('../core/contracts.js').BirthInput} birth */
export function birthLabel(birth) {
  const date = birth.date.calendar === 'gregorian' ? birth.date.date
    : `農曆 ${birth.date.year} 年${birth.date.leap ? '閏' : ''}${birth.date.month} 月 ${birth.date.day} 日`;
  return birth.time.precision === 'exact' ? `${date} ${birth.time.value}` : date;
}
