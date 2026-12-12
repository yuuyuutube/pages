import { checkCloudAvailability, cloudBlockingMessage, cloudEvents, refreshCloud } from './client.js';
import { activeAccount } from './local.js';
import { birthBackupLimit, birthBackupPolicy, cloudCard, validateCloudCards } from './birth-schema.js';
import { displayDate } from '../core/profiles-model.js';
import { el } from '../ui/dom.js';
import { button } from '../ui/buttons.js';
import { confirmAction, openDialog } from '../ui/dialog.js';
import { profileTagBadges } from '../ui/profile-tags.js';

/** @typedef {import('../core/contracts.js').Profile} Profile */
/** @typedef {{ revision: number; savedAt: string | null; cards: Profile[] }} Backup */

const disclosure = '備份會上傳所選生辰卡的暱稱、人物標籤、出生日期與時間、排盤用時區與經緯度及傳統排盤參數。請使用暱稱。備份他人資料前，請先告知對方並取得同意。資料保留到你刪除雲端副本或服務終止。';

/** @param {import('../core/profiles-store.js').ProfileStore} store @param {HTMLElement} opener @param {AbortSignal} signal */
export function openBirthBackup(store, opener, signal) {
  const account = activeAccount();
  if (!account) return;
  const lifetime = new AbortController();
  const scoped = AbortSignal.any([signal, lifetime.signal]);
  const status = el('p', { role: 'status' }, '正在讀取雲端備份…');
  const content = el('fieldset', { class: 'birth-backup-sections', 'aria-label': '雲端備份操作' });
  const problem = el('p', { class: 'cloud-storage-hint', role: 'status', hidden: true });
  function renderAvailability() {
    const message = cloudBlockingMessage();
    content.disabled = Boolean(message);
    problem.hidden = !message;
    problem.textContent = message;
  }
  cloudEvents.addEventListener('change', renderAvailability, { signal: scoped });
  renderAvailability();
  const dialog = openDialog({ title: '生辰卡雲端備份', wide: true, returnFocus: opener, signal,
    content: el('div', { class: 'dialog-body cloud-dialog' }, status, problem, content,
      el('a', { href: './privacy.html', target: '_blank', rel: 'noopener' }, '隱私權政策')) });
  dialog.addEventListener('close', () => lifetime.abort(), { once: true });
  /** @type {Backup | null} */
  let remote = null;

  function checkAccount() {
    scoped.throwIfAborted();
    if (activeAccount() !== account) throw new Error('登入帳號已切換，請重新開啟備份視窗。');
  }

  /** @param {object} payload @returns {Promise<Backup>} */
  async function request(payload) {
    checkAccount();
    const blocking = cloudBlockingMessage();
    if (blocking) throw new Error(blocking);
    const result = await fetch('./api/birth-backups', {
      method: 'POST', cache: 'no-store', signal: AbortSignal.any([scoped, AbortSignal.timeout(10000)]),
      headers: { 'Content-Type': 'application/json', 'X-Oracle-Account': account ?? '' },
      body: JSON.stringify(payload),
    });
    checkAccount();
    await checkCloudAvailability(result);
    if (result.status === 401) {
      void refreshCloud();
      throw new Error('登入已過期。請重新登入同一個 LINE 帳號後再試。');
    }
    const data = await result.json();
    checkAccount();
    if (result.status === 409) throw new Error('雲端備份已變更。請關閉視窗再開啟，確認最新版本。');
    if (result.status === 422) throw new Error(`雲端最多可備份 ${birthBackupLimit} 張。請減少選取或先刪除雲端副本。`);
    if (!result.ok || !Number.isSafeInteger(data.revision)) throw new Error('目前無法存取雲端備份，請檢查連線或重新登入。');
    return { revision: data.revision, savedAt: data.savedAt, cards: validateCloudCards(data.cards) };
  }

  /** @param {Profile} card */
  const description = (card) => el('span', {},
    el('strong', {}, card.nickname), ' · ', displayDate(card.birth.date), profileTagBadges(card.tags));

  /** @param {object} payload @param {string} message */
  async function mutate(payload, message) {
    remote = await request(payload);
    render(message);
  }

  /** @param {string} [message] */
  function render(message = '') {
    if (!remote || !dialog.open) return;
    const { cards, savedAt, revision } = remote;
    const local = store.current.profiles;
    const known = new Map(cards.map((card) => [card.id, card]));
    const localById = new Map(local.map((card) => [card.id, card]));
    const choices = local.map((card) => {
      const input = el('input', { type: 'checkbox' });
      return { card, input, node: el('label', { class: 'birth-backup-card' }, input, description(card)) };
    });
    const selectionCount = el('p', { class: 'cloud-storage-hint', role: 'status' });
    const backup = button('備份所選', 'primary', () => {
      const picked = choices.filter(({ input }) => input.checked).map(({ card }) => cloudCard(card));
      const overwritten = picked.filter(({ id }) => known.has(id)).length;
      confirmAction({ title: '確認上傳生辰卡', submit: `備份 ${picked.length} 張`, signal: scoped, returnFocus: backup,
        message: `${disclosure}${overwritten ? ` 這次會更新 ${overwritten} 張既有的雲端副本。` : ''}`,
        run: () => mutate({ action: 'save', cards: picked, revision, policy: birthBackupPolicy }, '已完成雲端備份。') });
    });
    function updateCount() {
      const selected = choices.filter(({ input }) => input.checked);
      const count = cards.length + selected.filter(({ card }) => !known.has(card.id)).length;
      selectionCount.textContent = `選取 ${selected.length} 張，備份後 ${count}／${birthBackupLimit} 張。`;
      backup.disabled = selected.length === 0 || count > birthBackupLimit;
    }
    for (const { input } of choices) input.addEventListener('change', updateCount);
    updateCount();
    const backupActions = el('div', { class: 'inline-tools' },
      button('選取全部', 'outline', () => { choices.forEach(({ input }) => { input.checked = true; }); updateCount(); }),
      button('清除選取', 'outline', () => { choices.forEach(({ input }) => { input.checked = false; }); updateCount(); }), backup);

    const restoreChoices = cards.map((card) => {
      const existing = localById.get(card.id);
      const input = el('input', { type: 'checkbox' });
      const identical = existing && JSON.stringify(cloudCard(existing)) === JSON.stringify(card);
      input.disabled = Boolean(identical);
      const formatTime = (/** @type {string} */ stamp) => new Date(stamp).toLocaleString('zh-TW');
      const note = identical ? '本機已有相同版本'
        : existing ? `版本不同。此裝置「${existing.nickname}」修改於 ${formatTime(existing.updatedAt)}，雲端卡片修改於 ${formatTime(card.updatedAt)}。`
        : '本機尚無此卡';
      const deleteButton = button('刪除雲端副本', 'outline', () => {
        confirmAction({ title: '刪除雲端副本', message: `刪除「${card.nickname}」的雲端副本？本機卡片會保留。`,
          submit: '刪除', signal: scoped, returnFocus: deleteButton,
          run: () => mutate({ action: 'delete', id: card.id, revision }, '已刪除雲端副本。') });
      });
      return { card, existing, input, node: el('div', { class: 'birth-backup-card' },
        el('label', { class: 'birth-backup-label' }, input, description(card), el('small', {}, note)), deleteButton) };
    });
    const restore = button('還原所選', 'primary', () => {
      const selected = restoreChoices.filter(({ input }) => input.checked);
      const collisions = selected.filter(({ existing }) => existing);
      const names = collisions.map(({ card }) => card.nickname).join('、');
      confirmAction({ title: '還原生辰卡', submit: collisions.length ? '以雲端版本還原' : '還原',
        message: collisions.length ? `將以雲端版本取代本機的「${names}」。想保留本機版本時，可取消並取消勾選這些卡片。`
          : `將 ${selected.length} 張生辰卡還原到這個瀏覽器。`,
        signal: scoped, returnFocus: restore, run: async () => {
          checkAccount();
          const latest = await request({ action: 'read' });
          if (latest.revision !== revision) throw new Error('雲端備份已變更。請重新開啟備份視窗後再還原。');
          await store.restoreCloudCards(selected.map(({ card, existing }) => ({ card, expectedUpdatedAt: existing?.updatedAt ?? null })));
          render('已還原到此瀏覽器。');
        } });
    });
    const updateRestore = () => { restore.disabled = !restoreChoices.some(({ input }) => input.checked); };
    for (const { input } of restoreChoices) input.addEventListener('change', updateRestore);
    updateRestore();
    const deleteAll = button('刪除全部雲端副本', 'outline', () => {
      confirmAction({ title: '刪除全部雲端副本', message: '所有雲端生辰卡都會移除。本機卡片會保留。',
        submit: '全部刪除', signal: scoped, returnFocus: deleteAll,
        run: () => mutate({ action: 'delete', id: null, revision }, '已刪除全部雲端副本。') });
    });
    const saved = savedAt ? ` · 最近更新 ${new Date(savedAt).toLocaleString('zh-TW')}` : '';
    status.textContent = `${message ? message + ' ' : ''}已備份 ${cards.length}／${birthBackupLimit} 張${saved}`;
    content.replaceChildren(
      el('section', {}, el('h3', {}, '備份到 LINE 帳號'), el('p', {}, disclosure),
        choices.length ? el('div', { class: 'birth-backup-list' }, ...choices.map(({ node }) => node)) : el('p', {}, '這個瀏覽器沒有可備份的生辰卡。'),
        choices.length ? backupActions : null, choices.length ? selectionCount : null),
      el('section', {}, el('h3', {}, '雲端副本'),
        cards.length ? el('div', { class: 'birth-backup-list' }, ...restoreChoices.map(({ node }) => node)) : el('p', {}, '尚無雲端副本。'),
        cards.length ? el('div', { class: 'inline-tools' },
          button('選取可還原卡片', 'outline', () => { restoreChoices.forEach(({ input }) => { input.checked = !input.disabled; }); updateRestore(); }),
          restore, deleteAll) : null));
  }

  void request({ action: 'read' }).then((result) => {
    remote = result;
    render();
  }).catch((error) => { if (dialog.open) status.textContent = error instanceof Error ? error.message : '無法讀取雲端備份。'; });
}
