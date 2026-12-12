import { openBirthBackup } from '../../cloud/birth-dialog.js';
import { cloudEvents, cloudStatus } from '../../cloud/client.js';
import { staticSite, birthStorageNotice } from '../../app/site.js';
import { config } from '../../app/config.js';
import { copy } from '../../app/copy.js';
import { profileTagBadges } from '../../ui/profile-tags.js';
import { displayDate, makeBackup, parseBackup } from '../../core/profiles-model.js';
import { download } from '../../core/result-export.js';
import { birthCardArt } from '../../ui/art.js';
import { button, iconButton } from '../../ui/buttons.js';
import { confirmAction } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { announce } from '../../ui/feedback.js';
import { icon } from '../../ui/icons.js';
import { npcTip, speech } from '../../ui/npc.js';
import { resetSound } from '../../ui/sound.js';
import { editProfile } from './profile-form.js';
import { field } from '../../ui/fields.js';
import { chapters } from '../../app/config.js';
import { threeNumbers } from '../home/numbers.js';
import { clearExplored, completeness } from '../home/progress.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */

const pageSize = 4;

/** @type {Map<string, ReturnType<typeof threeNumbers>>} */
const numberCache = new Map();
/** 三個數依卡片 id 與更新時間快取，翻頁時不重算。 @param {Profile} profile */
function numbersOf(profile) {
  const key = `${profile.id}|${profile.updatedAt}`;
  let value = numberCache.get(key);
  if (!value) numberCache.set(key, value = threeNumbers(profile));
  return value;
}

/** 新使用者的逐步說明：每一步補上的欄位會讓哪些篇目可以完整計算。 */
function setupSteps() {
  const live = chapters.filter(({ load }) => load);
  /** @param {string[]} fields */
  const ready = (fields) => live.filter(({ requires = ['date'] }) => requires.every((item) => fields.includes(item)));
  const steps = [
    { text: '填暱稱與出生日期', fields: ['date'] },
    { text: '補上確切出生時間與傳統排盤參數', fields: ['date', 'time', 'parameter'] },
    { text: '確認出生地的經緯度', fields: ['date', 'time', 'parameter', 'place'] },
  ];
  /** @type {Set<string>} */
  let before = new Set();
  return el('ol', { class: 'profile-steps', 'aria-label': '建立生辰卡的步驟' }, ...steps.map(({ text, fields }) => {
    const unlocked = ready(fields);
    const added = unlocked.filter(({ id }) => !before.has(id)).map(({ name }) => name);
    before = new Set(unlocked.map(({ id }) => id));
    return el('li', {}, el('strong', {}, text),
      el('span', {}, `可完整計算 ${unlocked.length}／${live.length} 篇${added.length ? `，新增 ${added.join('、')}` : ''}`));
  }));
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  let page = 0;
  /** @type {{ id: number; x: number } | undefined} */
  let pointerStart;
  const title = el('h1', {}, '我的生辰卡');
  const list = el('ul', { class: 'person-list', 'aria-label': '生辰卡清單' });
  const empty = el('div', { class: 'profile-empty' }, birthCardArt(), speech(copy.empty), setupSteps());
  const search = field('搜尋生辰卡', { type: 'search', placeholder: '輸入暱稱', autocomplete: 'off', enterkeyhint: 'search' });
  search.node.classList.add('profile-search');
  search.input.addEventListener('input', () => { page = 0; render(); });
  const noMatch = el('p', { class: 'profile-no-match', role: 'status', hidden: true }, '沒有符合的暱稱。');
  const insights = el('div', { class: 'profile-insights' });
  const create = button('新增生辰卡', 'primary', () => { editProfile(store, signal, undefined, create); });
  create.prepend(icon('plus'));
  const importInput = el('input', { type: 'file', accept: 'application/json,.json', tabindex: '-1', hidden: true });
  const importButton = iconButton('import', '匯入生辰卡', () => importInput.click());
  const exportButton = iconButton('export', '匯出所有生辰卡', () => exportProfiles());
  const clearButton = iconButton('trash', '清除本機資料', () => confirmAction({
    title: '清除本機資料', message: '會清除目前瀏覽器的生辰卡並重設音效及探索進度。雲端生辰卡副本會保留。', submit: '清除', signal, returnFocus: create,
    run: async () => {
      await store.clear();
      resetSound();
      clearExplored();
      window.dispatchEvent(new Event('oracle:soundchange'));
      announce('抽屜已經清空囉。');
    },
  }));
  const pagerText = el('span', { class: 'page-number', 'aria-live': 'polite' });
  const previous = iconButton('left', '上一頁', () => flip(-1));
  const next = iconButton('right', '下一頁', () => flip(1));
  const pager = el('div', { class: 'book-pager' }, previous, pagerText, next);
  const cloud = button('雲端備份', 'outline', () => openBirthBackup(store, cloud, signal));
  function updateCloud() {
    const state = cloudStatus();
    cloud.hidden = staticSite || !state.account || !state.birthBackups;
  }
  updateCloud();
  if (!staticSite) cloudEvents.addEventListener('change', updateCloud, { signal });
  const book = el('div', { class: 'profile-book paper', 'aria-label': '生辰卡冊' }, list, noMatch, empty, pager);
  const node = el('section', { class: 'content-wrap profile-page' },
    el('div', { class: 'page-heading' }, title,
      el('div', { class: 'page-actions' }, importInput, importButton, exportButton, clearButton, cloud)),
    search.node, book, insights,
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
        profileTagBadges(profile.tags), personBadges(profile)),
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

  /** 卡片小章：生命數、本命星、出生 Kin。 @param {Profile} profile */
  function personBadges(profile) {
    const { labels } = numbersOf(profile);
    return el('span', { class: 'person-badges' }, ...[labels.lifePath, labels.natalStar, labels.kin].map((text) => el('span', {}, text)));
  }

  function filtered() {
    const query = search.input.value.trim().toLowerCase();
    return query ? store.current.profiles.filter(({ nickname }) => nickname.toLowerCase().includes(query)) : store.current.profiles;
  }

  /** 使用中卡片的資料完整度，以及所有卡片之間的三個數巧合（只計數）。 */
  function renderInsights() {
    const state = store.current;
    const person = store.active;
    const parts = [];
    if (person) {
      const { ready, total, gaps } = completeness(person);
      parts.push(el('section', { class: 'paper profile-complete', 'aria-label': `${person.nickname} 的資料完整度` },
        el('h2', {}, '資料完整度'),
        el('p', {}, el('strong', {}, `${ready}／${total}`), ` 篇可用「${person.nickname}」完整計算。`),
        el('span', { class: 'profile-meter', 'aria-hidden': 'true' }, el('span', { style: `inline-size: ${(ready / total * 100).toFixed(1)}%` })),
        gaps.length ? el('ul', {}, ...gaps.map(({ item, chapters: names }) =>
          el('li', {}, el('strong', {}, `缺${item}`), `：影響 ${names.join('、')}`))) : el('p', {}, '所有已開放篇目都能完整計算。'),
        npcTip('profiles-local', birthStorageNotice)));
    }
    if (state.profiles.length > 1) {
      /** @type {Map<string, number>} */
      const groups = new Map();
      for (const profile of state.profiles) {
        const { lifePath, natalStars, kins } = numbersOf(profile);
        const keys = [lifePath ? `生命數 ${lifePath.value}` : '', natalStars.length === 1 ? numbersOf(profile).labels.natalStar : '',
          kins.length === 1 ? `Kin ${kins[0]}` : ''].filter(Boolean);
        for (const key of keys) groups.set(key, (groups.get(key) ?? 0) + 1);
      }
      const shared = [...groups.entries()].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1]);
      parts.push(el('section', { class: 'paper profile-coincidence' }, el('h2', {}, '卡片之間的巧合'),
        shared.length ? el('ul', {}, ...shared.map(([key, count]) => el('li', {}, el('strong', {}, key), ` · ${count} 張卡相同`)))
          : el('p', {}, `${state.profiles.length} 張卡的生命數、本命星與出生 Kin 沒有重複。`),
        el('p', { class: 'profile-note' }, '只比對這台裝置上的卡片，交節或閏日候選未定的項目不列入。',
          el('a', { href: '#/bond/matrix' }, '到多人關係矩陣看兩兩關係'))));
    }
    insights.replaceChildren(...parts);
  }

  function render() {
    const state = store.current;
    const shown = filtered();
    search.node.hidden = state.profiles.length <= pageSize && !search.input.value;
    renderInsights();
    const lastPage = Math.max(0, Math.ceil(shown.length / pageSize) - 1);
    page = Math.max(0, Math.min(page, lastPage));
    const focus = document.activeElement;
    const focusedRow = focus?.closest('[data-person]');
    const focusedAction = focus?.getAttribute('data-action');
    const visible = shown.slice(page * pageSize, (page + 1) * pageSize);
    list.replaceChildren(...visible.map(personCard));
    list.hidden = !shown.length;
    empty.hidden = state.profiles.length > 0;
    noMatch.hidden = !state.profiles.length || shown.length > 0;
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
    if (target < 0 || target >= Math.ceil(filtered().length / pageSize)) return;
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
      const index = filtered().findIndex(({ id }) => id === store.current.activeId);
      if (index >= 0) page = Math.floor(index / pageSize);
    }
    displayedActive = store.current.activeId;
    render();
  };
  update();
  store.addEventListener('change', update, { signal });
  return { node, focus: create };
}
