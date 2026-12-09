// ReportPurchaseEntry：放在命盤結果最下方的 AI 解盤報告入口。
// 不阻擋免費結果；未登入也能看說明與範例，只有按「我要購買」才進結帳（第 B 批）。
import { href } from '../app/config.js';
import { button } from '../ui/buttons.js';
import { openDialog } from '../ui/dialog.js';
import { el, idFor } from '../ui/dom.js';
import { beginPurchase } from './checkout.js';
import { aiNotice, dataNotice, mockNotice } from './disclaimers.js';
import { takeIntent } from './intent.js';
import { commerceMode } from './mode.js';
import { priceLabel, productById } from './products.js';
import { baziSample } from './samples.js';
import { currentUser } from './session.js';

/** @typedef {import('./products.js').Product} Product */
/** @typedef {{ product: Product; result: unknown; profile: import('./checkout.js').Profile; zi: 'same' | 'next'; route: string; signal: AbortSignal }} EntryOptions */

const samples = { 'bazi-natal': baziSample };

/** @param {string} productId @param {Omit<EntryOptions, 'product'>} options @returns {HTMLElement | null} */
export function reportPurchaseEntry(productId, options) {
  const product = productById(productId);
  if (!product || !product.enabled) return null;
  if (commerceMode() === 'off') return comingSoonEntry(product);
  const eligibility = product.check(options.result);
  const heading = el('h2', { id: idFor('report-entry') }, 'AI 專屬解盤報告');
  const open = button('查看說明與範例', 'outline', () => openReportDialog({ ...options, product }, open));
  // 從登入頁回來時，直接回到購買確認。
  if (eligibility.ok && takeIntent(options.route, product.id, options.profile.id)) {
    setTimeout(() => { if (!options.signal.aborted) beginPurchase({ ...options, product, opener: open }); });
  }
  return el('section', { class: 'paper report-entry', 'aria-labelledby': heading.id, 'data-product': product.id },
    el('div', { class: 'report-entry-text' },
      heading,
      el('p', {}, product.summary),
      el('ul', { class: 'report-entry-meta' },
        el('li', {}, product.delivery),
        el('li', {}, product.scale),
        el('li', {}, priceLabel(product.priceTwd), product.testPrice ? el('span', { class: 'report-test-price' }, '測試價格') : null)),
      eligibility.ok ? null : el('p', { class: 'report-entry-note' }, eligibility.reason),
      currentUser() ? el('p', { class: 'report-entry-note' }, el('a', { href: href('account') }, '查看購買紀錄')) : null),
    open);
}

/** 公開網站：只預告，不顯示價格、不開說明視窗，按鈕停用。 @param {Product} product */
function comingSoonEntry(product) {
  const heading = el('h2', { id: idFor('report-entry') }, 'AI 專屬解盤報告');
  const soon = button('即將開放', 'outline');
  soon.disabled = true;
  return el('section', { class: 'paper report-entry report-entry-soon', 'aria-labelledby': heading.id, 'data-product': product.id },
    el('div', { class: 'report-entry-text' }, heading, el('p', {}, product.summary),
      el('p', { class: 'report-entry-note' }, '報告購買功能準備中，目前尚未開放。')),
    soon);
}

/** @param {EntryOptions} options @param {HTMLElement} opener */
export function openReportDialog(options, opener) {
  const { product, result, signal } = options;
  const eligibility = product.check(result);
  const sample = samples[/** @type {keyof typeof samples} */ (product.id)]?.();
  const buy = button('我要購買', 'primary', () => {
    if (!eligibility.ok) return;
    dialog.close();
    beginPurchase({ ...options, opener });
  });
  buy.disabled = !eligibility.ok;
  const dialog = openDialog({ title: product.name, wide: true, signal, returnFocus: opener, content: el('div', { class: 'dialog-body report-dialog' },
    el('p', { class: 'report-mock' }, mockNotice),
    el('p', {}, product.summary),
    el('dl', { class: 'report-spec' },
      ...[['分析內容', product.topics.join('、')], ['內容規模', product.scale], ['適用命盤', '八字本命盤（四柱確定、已選傳統排盤參數）'],
        ['報告語言', product.language], ['交付方式', product.delivery],
        ['售價', `${priceLabel(product.priceTwd)}${product.testPrice ? '（測試價格，尚未定價）' : ''}`]]
        .map(([label, value]) => el('div', {}, el('dt', {}, label), el('dd', {}, value)))),
    sample ? samplePreview(sample) : null,
    el('section', { class: 'report-notices', 'aria-label': '聲明' },
      el('p', {}, aiNotice), el('p', {}, dataNotice),
      el('p', {}, '數位內容一經寄送即完成交付。購買前會再請你確認收件 Email 與相關條款。')),
    eligibility.ok ? null : el('p', { class: 'report-entry-note', role: 'note' }, eligibility.reason),
    el('div', { class: 'inline-tools report-actions' }, buy)) });
  return dialog;
}

/** @param {ReturnType<typeof baziSample>} sample */
function samplePreview(sample) {
  return el('section', { class: 'report-sample', 'aria-label': '報告範例' },
    el('p', { class: 'report-sample-badge' }, '範例・虛構人物'),
    el('h3', {}, sample.title),
    el('p', { class: 'report-sample-person' }, sample.person),
    el('dl', { class: 'report-sample-facts' }, ...sample.facts.map(({ label, value }) => el('div', {}, el('dt', {}, label), el('dd', {}, value)))),
    ...sample.sections.map(({ heading, body }) => el('article', {}, el('h4', {}, heading), ...body.map((text) => el('p', {}, text)))),
    el('p', { class: 'report-sample-foot' }, '以上為版面與寫法示意。命盤事實由本站引擎計算；正式報告的文字由 AI 依你的命盤撰寫，內容與長度會不同。'));
}
