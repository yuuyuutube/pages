import { config } from '../../app/config.js';
import { copy } from '../../app/copy.js';
import { profileTags } from '../../core/profile-tags.js';
import { displayDate, makeBackup, parseBackup } from '../../core/profiles-model.js';
import { download } from '../../core/result-export.js';
import { birthCardArt } from '../../ui/art.js';
import { button, iconButton } from '../../ui/buttons.js';
import { confirmAction } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { announce } from '../../ui/feedback.js';
import { icon } from '../../ui/icons.js';
import { speech } from '../../ui/npc.js';
import { resetSound } from '../../ui/sound.js';
import { editProfile } from './profile-form.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */

const pageSize = 4;

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  let page = 0;
  /** @type {{ id: number; x: number } | undefined} */
  let pointerStart;
  const title = el('h1', {}, '人物資料');
  const list = el('ul', { class: 'person-list', 'aria-label': '生辰卡清單' });
  const empty = el('div', { class: 'profile-empty' }, birthCardArt(), speech(copy.empty));
  const create = button('新增生辰卡', 'primary', () => { editProfile(store, signal, undefined, create); });
  create.prepend(icon('plus'));
  const importInput = el('input', { type: 'file', accept: 'application/json,.json', tabindex: '-1', hidden: true });
  const importButton = iconButton('import', '匯入生辰卡', () => importInput.click());
  const exportButton = iconButton('export', '匯出所有生辰卡', () => exportProfiles());
  const clearButton = iconButton('trash', '清除本機資料', () => confirmAction({
    title: '清除本機資料', message: '這台裝置上的生辰卡與音效偏好會一起清除喔。', submit: '清除', signal, returnFocus: create,
    run: async () => {
      await store.clear();
      resetSound();
      window.dispatchEvent(new Event('oracle:soundchange'));
      announce('抽屜已經清空囉。');
    },
  }));
  const pagerText = el('span', { class: 'page-number', 'aria-live': 'polite' });
  const previous = iconButton('left', '上一頁', () => flip(-1));
  const next = iconButton('right', '下一頁', () => flip(1));
  const pager = el('div', { class: 'book-pager' }, previous, pagerText, next);
  const book = el('div', { class: 'profile-book paper', 'aria-label': '生辰卡冊' }, list, empty, pager);
  const node = el('section', { class: 'content-wrap profile-page' },
    el('div', { class: 'page-heading' }, title,
      el('div', { class: 'page-actions' }, importInput, importButton, exportButton, clearButton)),
    book,
    el('div', { class: 'page-footer' }, create));
  node.addEventListener('create-profile', () => { editProfile(store, signal, undefined, create); });

  async function importFile() {
    const file = importInput.files?.[0];
    importInput.value = '';
    if (!file) return;
    if (file.size > config.maxBackupBytes) {
      announce('這份備份超過 2 MB，放不進抽屜喔。');
      return;
    }
    try {
      const backup = parseBackup(await file.text());
      if (signal.aborted) return;
      const before = store.current.profiles.length;
      const after = await store.import(backup);
      const added = after.profiles.length - before;
      announce(added > 0 ? `收進 ${added} 張生辰卡囉！` : '這份檔案沒有新增卡片。');
    } catch (error) {
      announce(error instanceof Error ? error.message : '檔案沒有打開，再試一次？');
    }
  }
  importInput.addEventListener('change', () => { void importFile(); });

  /** @param {string} [id] */
  function exportProfiles(id) {
    confirmAction({
      title: id ? '匯出生辰卡' : '匯出所有生辰卡',
      message: copy.privacy,
      submit: '匯出 JSON',
      signal,
      run: () => {
        const backup = makeBackup(store.current, id);
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        download(blob, `oracle-lab-profiles-${backup.exportedAt.slice(0, 10)}.json`);
        announce('生辰卡打包好囉。');
      },
    });
  }

  /** @param {() => Promise<unknown>} change @param {string} message @param {HTMLButtonElement} [origin] */
  async function perform(change, message, origin) {
    if (origin?.disabled) return;
    if (origin) origin.disabled = true;
    try {
      await change();
      announce(message);
    } catch (error) {
      announce(error instanceof Error ? error.message : '這次沒有完成，再試一次？');
    } finally {
      if (origin) origin.disabled = false;
    }
  }

  /** @param {Profile} profile */
  function personCard(profile) {
    const { id, nickname, birth } = profile;
    const isActive = store.current.activeId === id;
    const isDefault = store.current.defaultId === id;
    const control = el('button', { class: 'person-select', type: 'button', 'aria-pressed': String(isActive) },
      el('span', { class: 'person-icon' }, icon('profile')),
      el('span', { class: 'person-identity' },
        el('strong', {}, nickname), el('span', { class: 'data-text' }, displayDate(birth.date)),
        profile.tags.length ? el('span', { class: 'profile-tag-badges' }, ...profileTags.filter(({ value }) => profile.tags.includes(value))
          .map(({ value, label }) => el('span', { title: label, 'aria-label': label, role: 'img' }, icon(value)))) : null),
      isActive ? el('span', { class: 'person-current' }, icon('check'), el('span', { class: 'sr-only' }, '使用中')) : null);
    control.addEventListener('click', () => { void perform(() => store.select(id), `現在使用 ${nickname}。`, control); });
    const edit = iconButton('pencil', `編輯 ${nickname}`, () => editProfile(store, signal, profile, () => {
      const row = [...list.children].find((item) => item.getAttribute('data-person') === id);
      return row?.querySelector('button[data-action="edit"]') ?? create;
    }));
    const duplicate = iconButton('copy', `複製 ${nickname}`, () => perform(() => store.duplicate(id), '多一張生辰卡囉。', duplicate));
    const pin = iconButton('pin', `設定 ${nickname} 為預設人物`, () => perform(() => store.setDefault(id), '預設卡片換好囉。', pin));
    pin.setAttribute('aria-pressed', String(isDefault));
    if (isDefault) pin.title = `${nickname} 是預設人物`;
    const save = iconButton('export', `匯出 ${nickname}`, () => exportProfiles(id));
    const remove = iconButton('trash', `刪除 ${nickname}`, () => confirmAction({
      title: '刪除生辰卡', message: `要把「${nickname}」的卡片從抽屜移走嗎？`, submit: '刪除', signal, returnFocus: create,
      run: async () => {
        await store.remove(id);
        announce('卡片已移走囉。');
      },
    }));
    for (const [key, trigger] of Object.entries({ select: control, edit, duplicate, pin, save, remove })) {
      trigger.dataset.action = key;
    }
    return el('li', { class: 'person-card', 'data-person': id, 'data-active': isActive ? 'true' : undefined },
      control, el('div', { class: 'person-tools' }, edit, duplicate, pin, save, remove));
  }

  function render() {
    const state = store.current;
    const lastPage = Math.ceil(state.profiles.length / pageSize) - 1;
    page = Math.max(0, Math.min(page, lastPage));
    const focus = document.activeElement;
    const focusedRow = focus?.closest('[data-person]');
    const focusedAction = focus?.getAttribute('data-action');
    const visible = state.profiles.slice(page * pageSize, (page + 1) * pageSize);
    list.replaceChildren(...visible.map(personCard));
    list.hidden = !state.profiles.length;
    empty.hidden = !list.hidden;
    exportButton.disabled = !state.profiles.length;
    pager.hidden = lastPage < 1;
    previous.disabled = page === 0;
    next.disabled = page >= lastPage;
    pagerText.textContent = `${page + 1} / ${lastPage + 1}`;
    if (focusedRow && focusedAction) {
      const row = [...list.children].find((item) => item.getAttribute('data-person') === focusedRow.getAttribute('data-person'));
      const target = row?.querySelector(`[data-action="${focusedAction}"]`);
      (target instanceof HTMLElement ? target : create).focus();
    } else if (focus === previous && previous.disabled) {
      (next.disabled ? create : next).focus();
    } else if (focus === next && next.disabled) {
      (previous.disabled ? create : previous).focus();
    }
  }

  /** @param {number} delta */
  function flip(delta) {
    const target = page + delta;
    if (target < 0 || target >= Math.ceil(store.current.profiles.length / pageSize)) return;
    page = target;
    render();
  }

  book.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    flip(event.key === 'ArrowLeft' ? -1 : 1);
  });
  book.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !event.isPrimary || !(event.target instanceof Element) || event.target.closest('button')) return;
    pointerStart = { id: event.pointerId, x: event.clientX };
    book.setPointerCapture(event.pointerId);
  });
  book.addEventListener('pointerup', (event) => {
    if (pointerStart?.id !== event.pointerId) return;
    const distance = event.clientX - pointerStart.x;
    pointerStart = undefined;
    if (Math.abs(distance) > 44) flip(distance > 0 ? -1 : 1);
  });
  book.addEventListener('lostpointercapture', () => { pointerStart = undefined; });

  let displayedActive = store.current.activeId;
  const update = () => {
    if (store.current.activeId && store.current.activeId !== displayedActive) {
      const index = store.current.profiles.findIndex(({ id }) => id === store.current.activeId);
      if (index >= 0) page = Math.floor(index / pageSize);
    }
    displayedActive = store.current.activeId;
    render();
  };
  update();
  store.addEventListener('change', update, { signal });
  return { node, focus: create };
}
