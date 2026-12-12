import { el } from '../ui/dom.js';
import { button } from '../ui/buttons.js';
import { openDialog } from '../ui/dialog.js';
import { saveExport } from '../core/result-export.js';
import { cloudEvents, cloudStatus, exportProgress, importProgress, loginUrl, logoutCloud, refreshCloud } from './client.js';

/** @param {HTMLElement} trigger @param {AbortSignal} [signal] */
export function openCloudDialog(trigger, signal) {
  const scope = new AbortController();
  const status = el('p', { role: 'status' });
  const feedback = el('p', { role: 'status' });
  const login = el('a', { class: 'button primary', href: loginUrl.href }, '使用 LINE 登入');
  const logout = button('登出', 'outline', () => perform(logoutCloud, '已登出。'));
  const retry = button('重新同步', 'outline', () => { void refreshCloud(); });
  const file = el('input', { type: 'file', accept: '.json,application/json', 'aria-label': '匯入進度檔' });
  const download = button('匯出進度', 'outline', () => perform(
    () => saveExport(new Blob([exportProgress()], { type: 'application/json' }), 'oracle-lab-progress.json'), '已匯出進度。'));
  const dialog = openDialog({ title: 'LINE 登入與進度同步', signal, returnFocus: trigger,
    content: el('div', { class: 'dialog-body' }, status,
      el('p', {}, '同步已探索的單元、導覽紀錄與音效。生辰卡、命盤與筆記留在此裝置。'),
      el('div', { class: 'inline-tools' }, login, logout, retry),
      el('div', { class: 'inline-tools' }, download, el('label', {}, '匯入進度檔', file)), feedback) });

  /** @param {() => Promise<unknown>} action @param {string} done */
  async function perform(action, done) {
    logout.disabled = file.disabled = download.disabled = true;
    feedback.textContent = '';
    try { await action(); feedback.textContent = done; }
    catch { feedback.textContent = '操作未完成，請檢查網路或進度檔後重試。'; }
    finally { logout.disabled = file.disabled = download.disabled = false; }
  }

  function render() {
    const state = cloudStatus();
    status.textContent = state.configured || state.account ? state.status : '此網址目前提供本機紀錄及進度搬移。';
    login.hidden = !state.configured || Boolean(state.account);
    logout.hidden = retry.hidden = !state.account;
  }
  cloudEvents.addEventListener('change', render, { signal: scope.signal });
  dialog.addEventListener('close', () => scope.abort(), { once: true });
  file.addEventListener('change', () => {
    const picked = file.files?.[0];
    if (picked) void perform(() => importProgress(picked), '已匯入進度。');
    file.value = '';
  });
  render();
  void refreshCloud();
}
