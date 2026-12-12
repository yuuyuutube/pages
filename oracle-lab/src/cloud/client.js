import { staticSite } from '../app/site.js';
import { accountFormat, validateProgress } from './schema.js';
import { activate, activeAccount, apply, progressEvents, snapshot } from './local.js';

const api = new URL('./api/', document.baseURI);
export const loginUrl = new URL('line/login', api);
/** @param {string} endpoint @param {RequestInit} [options] */
const request = (endpoint, options) => fetch(new URL(endpoint, api), {
  signal: AbortSignal.timeout(10000), cache: 'no-store', ...options,
});

export const cloudEvents = new EventTarget();
let configured = false;
let status = '訪客';
let running = false;
let stopped = false;
let generation = 0;
let queued = false;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let timer;
export const cloudStatus = () => ({ configured, status, account: activeAccount() });

/** @param {string} text */
function report(text) {
  status = text;
  cloudEvents.dispatchEvent(new Event('change'));
}

/** @param {string} account */
const headers = (account) => ({ 'Content-Type': 'application/json', 'X-Oracle-Account': account });

/** @param {() => void} [sessionReady] */
export async function refreshCloud(sessionReady) {
  if (staticSite || stopped) { sessionReady?.(); return; }
  if (running) { queued = true; sessionReady?.(); return; }
  running = true;
  const version = generation;
  try {
    const response = await request('session', { signal: AbortSignal.timeout(2000) });
    if (!response.ok) throw new Error('session');
    const session = await response.json();
    if (typeof session.configured !== 'boolean'
      || !(session.account === null || (typeof session.account === 'string' && accountFormat.test(session.account)))) throw new Error('session');
    configured = session.configured;
    if (stopped || version !== generation) return;
    await activate(session.account);
    const account = activeAccount();
    sessionReady?.();
    if (stopped || version !== generation) return;
    if (!account) { report('訪客'); return; }
    report('同步中');
    const result = await request('progress', {
      method: 'POST', headers: headers(account), body: JSON.stringify(snapshot(account)),
    });
    if (result.status === 401 || result.status === 409) {
      if (!stopped && version === generation && activeAccount() === account) await activate(null);
      queued = true;
      return;
    }
    if (!result.ok) throw new Error('sync');
    const progress = validateProgress(await result.json());
    if (!progress) throw new Error('progress');
    if (!stopped && version === generation && activeAccount() === account) {
      apply(account, progress);
      report('已同步');
    }
  } catch {
    if (!stopped) report(activeAccount() ? '待同步，進度已在此裝置儲存' : '訪客');
  } finally {
    sessionReady?.();
    running = false;
    if (queued && !stopped) {
      queued = false;
      schedule();
    }
  }
}

export async function logoutCloud() {
  const account = activeAccount();
  if (!account) return;
  stopped = true;
  generation += 1;
  try {
    const result = await request('logout', { method: 'POST', headers: headers(account) });
    if (!result.ok && result.status !== 409) throw new Error('暫時無法登出，請連線後重試。');
    if (activeAccount() === account) await activate(null);
    report('訪客');
  } finally { stopped = false; }
}

function schedule() {
  clearTimeout(timer);
  timer = setTimeout(() => { void refreshCloud(); }, 250);
}

export function startCloud() {
  window.addEventListener('online', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) schedule(); });
  progressEvents.addEventListener('edit', () => {
    if (!activeAccount()) return;
    report('待同步');
    schedule();
  });
  progressEvents.addEventListener('change', () => cloudEvents.dispatchEvent(new Event('change')));
}

/** @param {File} file */
export async function importProgress(file) {
  if (file.size > 16384) throw new Error('進度檔超過大小限制。');
  const scope = activeAccount() ?? 'guest';
  const data = JSON.parse(await file.text());
  const progress = data?.format === 'oracle-lab.progress' && data.version === 1 && validateProgress(data.progress);
  if (!progress || (activeAccount() ?? 'guest') !== scope) throw new Error('進度檔格式錯誤或帳號已切換。');
  apply(scope, progress);
  if (activeAccount()) schedule();
}

export function exportProgress() {
  return JSON.stringify({ format: 'oracle-lab.progress', version: 1, progress: snapshot() });
}
