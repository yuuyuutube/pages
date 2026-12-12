import { cloudNotice, nextDailyReset } from './availability.js';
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
let birthBackups = false;
let status = '訪客';
/** @type {import('./availability.js').CloudAvailability} */
let availability = 'ready';
const quotaKey = 'oracle-lab.cloud.quota-reset';
function rememberedQuota() {
  try {
    const saved = Number(sessionStorage.getItem(quotaKey));
    return saved > Date.now() && saved <= nextDailyReset() ? saved : 0;
  } catch { return 0; }
}
let quotaUntil = rememberedQuota();
let retriedSession = false;
const expiryKey = 'oracle-lab.cloud.session-expired';
/** @type {ReturnType<typeof setTimeout> | undefined} */
let recoveryTimer;
function expiredNotice() {
  try { return sessionStorage.getItem(expiryKey) === 'yes'; } catch { return false; }
}
let running = false;
let stopped = false;
let generation = 0;
let queued = false;
/** @type {ReturnType<typeof setTimeout> | undefined} */
let timer;
export const cloudStatus = () => ({ configured, birthBackups, status, account: activeAccount(), availability, expired: expiredNotice() });

/** @param {string} text */
function report(text) {
  status = text;
  cloudEvents.dispatchEvent(new Event('change'));
}

/** @param {import('./availability.js').CloudAvailability} next */
function reportAvailability(next) {
  availability = next;
  clearTimeout(recoveryTimer);
  if (next === 'quota' || next === 'unavailable') {
    const delay = next === 'quota' ? Math.max(1000, quotaUntil - Date.now() + 1000) : 60000;
    recoveryTimer = setTimeout(() => { if (!document.hidden) void refreshCloud(); }, delay);
  }
  if (next !== 'ready' && activeAccount()) status = '待同步';
  cloudEvents.dispatchEvent(new Event('change'));
}

/** @param {Response} response */
export async function checkCloudAvailability(response) {
  // This Worker does not emit HTTP 429. Cloudflare uses it on asset routes that invoke the Worker first.
  const quotaCode = !response.ok && !response.headers.get('content-type')?.includes('json')
    && /\b(?:error(?: code)?[: ]+1027|1027[: ]+worker)\b/i.test(await response.clone().text());
  // Honor the distinction between an explicit throttling response and the daily cap.
  if (quotaCode || (response.status === 429 && !response.headers.has('retry-after'))) {
    quotaUntil = nextDailyReset();
    try { sessionStorage.setItem(quotaKey, String(quotaUntil)); } catch { /* This tab still has the deadline. */ }
    reportAvailability('quota');
    throw new Error(cloudNotice('quota'));
  }
  if (response.status >= 500 || response.status === 429) {
    reportAvailability('unavailable');
    throw new Error(cloudNotice('unavailable'));
  }
}

export function cloudBlockingMessage() {
  if (!navigator.onLine) return cloudNotice('offline');
  if (Date.now() < quotaUntil) return cloudNotice('quota');
  return '';
}

/** @param {boolean} expired */
function markExpired(expired) {
  try {
    if (expired) sessionStorage.setItem(expiryKey, 'yes');
    else sessionStorage.removeItem(expiryKey);
  } catch { /* The session check still works without browser storage. */ }
}

/** @param {string} account */
const headers = (account) => ({ 'Content-Type': 'application/json', 'X-Oracle-Account': account });

/** @param {() => void} [sessionReady] */
export async function refreshCloud(sessionReady) {
  if (staticSite || stopped) { sessionReady?.(); return; }
  if (cloudBlockingMessage()) {
    reportAvailability(navigator.onLine ? 'quota' : 'offline');
    sessionReady?.();
    return;
  }
  if (running) { queued = true; sessionReady?.(); return; }
  running = true;
  const version = generation;
  try {
    const response = await request('session', { signal: AbortSignal.timeout(2000) });
    await checkCloudAvailability(response);
    if (!response.ok) throw new Error('session');
    const session = await response.json();
    if (typeof session.configured !== 'boolean'
      || !(session.account === null || (typeof session.account === 'string' && accountFormat.test(session.account)))) throw new Error('session');
    configured = session.configured;
    birthBackups = session.birthBackups === true;
    if (stopped || version !== generation) return;
    if (!session.account && activeAccount() && session.configured) markExpired(true);
    if (session.account) markExpired(false);
    await activate(session.account);
    reportAvailability('ready');
    const account = activeAccount();
    sessionReady?.();
    if (stopped || version !== generation) return;
    if (!account) { retriedSession = false; report('訪客'); return; }
    report('同步中');
    const result = await request('progress', {
      method: 'POST', headers: headers(account), body: JSON.stringify(snapshot(account)),
    });
    if (result.status === 401 || result.status === 409) {
      // A fresh session check determines the active account. A conflict alone does not erase local context.
      if (!stopped && version === generation) {
        if (retriedSession) reportAvailability('unavailable');
        else { retriedSession = true; queued = true; }
      }
      return;
    }
    await checkCloudAvailability(result);
    if (!result.ok) throw new Error('sync');
    const progress = validateProgress(await result.json());
    if (!progress) throw new Error('progress');
    if (!stopped && version === generation && activeAccount() === account) {
      retriedSession = false;
      apply(account, progress);
      report('已同步');
    }
  } catch {
    if (!stopped && version === generation && !(availability === 'quota' && Date.now() < quotaUntil)) {
      reportAvailability(navigator.onLine ? 'unavailable' : 'offline');
    }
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
  const blocking = cloudBlockingMessage();
  if (blocking) throw new Error(blocking);
  stopped = true;
  generation += 1;
  try {
    const result = await request('logout', { method: 'POST', headers: headers(account) });
    await checkCloudAvailability(result);
    if (result.status === 409) { schedule(); throw new Error('登入帳號已變更，請稍後再試。'); }
    if (!result.ok) throw new Error('暫時無法登出，請連線後重試。');
    markExpired(false);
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
  window.addEventListener('offline', () => reportAvailability('offline'));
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
