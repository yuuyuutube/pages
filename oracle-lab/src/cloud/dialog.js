import { cloudNotice } from './availability.js';
import { staticSite, formalSiteUrl, birthStorageNotice } from '../app/site.js';
import { el } from '../ui/dom.js';
import { button } from '../ui/buttons.js';
import { icon } from '../ui/icons.js';
import { openDialog } from '../ui/dialog.js';
import { saveExport } from '../core/result-export.js';
import { cloudEvents, cloudStatus, exportProgress, importProgress, loginUrl, logoutCloud, refreshCloud } from './client.js';

/** @param {HTMLElement} trigger @param {AbortSignal} [signal] */
export function openCloudDialog(trigger, signal) {
  const scope = new AbortController();
  const identity = el('strong');
  const syncValue = el('strong');
  const sync = el('div', { class: 'cloud-status-item', role: 'status' }, el('span', {}, '進度同步'), syncValue);
  const status = el('div', { class: 'cloud-status-grid' },
    el('div', { class: 'cloud-status-item' }, el('span', {}, '登入狀態'), identity), sync);
  const storageHint = el('p', { class: 'cloud-storage-hint' });
  const feedback = el('p', { role: 'status' });
  const login = el('a', { class: 'button primary', href: loginUrl.href }, '使用 LINE 登入');
  const blockedLogin = el('button', { class: 'button primary', type: 'button', disabled: true, hidden: true }, 'LINE 登入暫停');
  const logout = button('登出', 'outline', () => perform(logoutCloud, '已登出。'));
  const retry = button('重新同步', 'outline', () => { void refreshCloud(); });
  const check = button('重試連線', 'outline', () => { void refreshCloud(); });
  const file = el('input', { type: 'file', accept: '.json,application/json', 'aria-label': '匯入進度檔' });
  file.hidden = true;
  const chooseFile = button('匯入進度檔', 'outline', () => file.click());
  chooseFile.prepend(icon('import'));
  const fileName = el('span', { class: 'cloud-file-name', hidden: true });
  const policies = el('nav', { class: 'cloud-policy-links', 'aria-label': '網站政策' },
    el('a', { href: './privacy.html', target: '_blank', rel: 'noopener' }, '隱私權政策'),
    el('a', { href: './terms.html', target: '_blank', rel: 'noopener' }, '使用條款'));
  const download = button('匯出進度', 'outline', () => perform(
    () => saveExport(new Blob([exportProgress()], { type: 'application/json' }), 'oracle-lab-progress.json'), '已匯出進度。'));
  const dialog = openDialog({ title: staticSite ? '本機進度備份' : 'LINE 登入與進度同步', signal, returnFocus: trigger,
    content: el('div', { class: 'dialog-body cloud-dialog' }, staticSite ? null : status, storageHint,
      el('p', {}, staticSite ? '匯出這個瀏覽器的探索進度、導覽紀錄和音效偏好。生辰卡請在「我的生辰卡」另外備份。' : birthStorageNotice),
      el('div', { class: 'inline-tools' }, login, blockedLogin, retry, logout, check, staticSite ? el('a', { class: 'button outline', href: formalSiteUrl }, '前往正式站') : null),
      el('div', { class: 'inline-tools' }, download, chooseFile, file), fileName, feedback, policies) });

  let busy = false;

  /** @param {() => Promise<unknown>} action @param {string} done */
  async function perform(action, done) {
    busy = true;
    render();
    feedback.textContent = '';
    try { await action(); feedback.textContent = done; }
    catch (error) { feedback.textContent = error instanceof Error && action === logoutCloud ? error.message : '操作未完成，請檢查網路或進度檔後重試。'; }
    finally { busy = false; render(); }
  }

  function render() {
    const state = cloudStatus();
    const paused = state.availability !== 'ready';
    const blocked = state.availability === 'quota' || state.availability === 'offline';
    identity.textContent = state.account ? paused ? '使用本機帳號資料' : '已使用 LINE 登入'
      : state.expired ? '登入已過期' : '訪客';
    syncValue.textContent = paused ? '雲端暫停' : !state.account ? '僅此裝置' : state.status === '訪客' ? '準備同步' : state.status;
    sync.dataset.state = paused ? 'pending' : !state.account ? 'local' : state.status === '已同步' ? 'synced' : 'pending';
    storageHint.textContent = staticSite ? '' : paused ? cloudNotice(state.availability)
      : state.expired && !state.account ? '請重新登入同一個 LINE 帳號，以開啟既有的帳號資料。' : '';
    login.hidden = staticSite || paused || !state.configured || Boolean(state.account);
    blockedLogin.hidden = staticSite || !paused || Boolean(state.account);
    logout.hidden = retry.hidden = !state.account;
    check.hidden = staticSite || state.availability !== 'unavailable';
    logout.disabled = busy || paused;
    retry.disabled = busy || blocked || state.status === '同步中';
    chooseFile.disabled = file.disabled = download.disabled = busy;
  }
  cloudEvents.addEventListener('change', render, { signal: scope.signal });
  dialog.addEventListener('close', () => scope.abort(), { once: true });
  file.addEventListener('change', () => {
    const picked = file.files?.[0];
    if (picked) {
      fileName.hidden = false;
      fileName.textContent = picked.name;
      void perform(() => importProgress(picked), '已匯入進度。');
    }
    file.value = '';
  });
  render();
  void refreshCloud();
}
