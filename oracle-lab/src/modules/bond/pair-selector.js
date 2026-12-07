import { choosePair, relationKinds, removeSavedPair, savePair, samePeople, swapPair } from '../../core/bond-model.js';
import { birthPrecision } from '../../core/bond-engines.js';
import { displayDate } from '../../core/profiles-model.js';
import { personMark } from '../../ui/bond-visuals.js';
import { button, iconButton } from '../../ui/buttons.js';
import { confirmAction, openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { announce } from '../../ui/feedback.js';
import { field, picker } from '../../ui/fields.js';
import { icon } from '../../ui/icons.js';
import { profileTagBadges } from '../../ui/profile-tags.js';
import { editProfile } from '../profiles/profile-form.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/profiles-store.js').ProfileStore} ProfileStore */
/** @typedef {import('../../core/bond-store.js').BondStore} BondStore */

/** @param {Profile} profile */
export const isFictional = (profile) => profile.tags.includes('fiction');

/** 出生資料精確度標示：只陳述有什麼、缺什麼，不補值。 @param {Profile} profile */
export function precisionChips(profile) {
  const precision = birthPrecision(profile);
  const time = profile.birth.time;
  /** @type {[string, string, boolean][]} */
  const chips = [
    [displayDate(profile.birth.date), precision.calendar === 'lunar' ? 'lunar' : 'date', false],
    time.precision === 'unknown' ? ['時間未知', 'missing', true]
      : [`${time.value}${time.precision === 'approximate' ? ' 約略' : ''}`, time.precision === 'approximate' ? 'approx' : 'time', time.precision === 'approximate'],
    precision.place === 'coordinates' ? [profile.birth.place.city || '有經緯度', 'place', false]
      : [precision.place === 'zone' ? '只有時區' : '地點未填', 'missing', true],
  ];
  return el('ul', { class: 'precision-chips', 'aria-label': '出生資料精確度' },
    ...chips.map(([text, kind, flagged]) => el('li', { class: `precision-${kind}` }, flagged ? icon('info') : null, text)),
    isFictional(profile) ? el('li', { class: 'precision-fiction' }, icon('fiction'), '虛構人物') : null);
}

/** @param {Profile[]} profiles @param {string} query */
function search(profiles, query) {
  const text = query.trim().toLowerCase();
  return text ? profiles.filter(({ nickname }) => nickname.toLowerCase().includes(text)) : profiles;
}

/** 從既有人物資料庫挑一位。 @param {{ title: string; profiles: Profile[]; current: string | null; other: string | null;
 * signal: AbortSignal; returnFocus: HTMLElement; onPick: (id: string) => void; onCreate: () => void }} options */
function choosePerson({ title, profiles, current, other, signal, returnFocus, onPick, onCreate }) {
  const query = el('input', { type: 'search', class: 'picker-search', 'aria-label': '搜尋人物', placeholder: '搜尋暱稱' });
  const list = el('div', { class: 'bond-person-options', role: 'listbox', 'aria-label': title });
  const empty = el('p', { class: 'picker-empty', role: 'status', hidden: true }, '找不到符合的人物。');
  const create = button('新增人物', 'outline', () => { dialog.close(); onCreate(); });
  create.prepend(icon('plus'));
  const render = () => {
    const found = search(profiles, query.value);
    list.replaceChildren(...found.map((profile) => {
      const selected = profile.id === current;
      const option = el('button', { type: 'button', role: 'option', 'aria-selected': String(selected), class: 'bond-person-option' },
        el('span', { class: 'bond-option-name' }, profile.nickname), profileTagBadges(profile.tags),
        profile.id === other ? el('small', {}, '目前在另一側，選了會交換') : null,
        selected ? icon('check') : null);
      option.addEventListener('click', () => { dialog.close(); onPick(profile.id); });
      return option;
    }));
    empty.hidden = found.length > 0;
  };
  render();
  query.addEventListener('input', render);
  const content = el('div', { class: 'dialog-body bond-person-picker' }, query, empty, list, create);
  const dialog = openDialog({ title, content, sheet: true, signal, returnFocus });
  query.focus();
}

/** 全站雙人選擇器：所有緣分篇雙人應用共用。目前組合存在本機緣分篇狀態，切換應用時保留。
 * @param {{ store: ProfileStore; bond: BondStore; signal: AbortSignal; compact?: boolean }} options */
export function pairSelector({ store, bond, signal, compact = false }) {
  const node = el('section', { class: `pair-selector paper${compact ? ' is-compact' : ''}`, 'aria-label': '目前人物組合' });
  const status = el('p', { class: 'sr-only', role: 'status' });
  /** @type {string | null} */
  let pendingSide = null;
  /** @type {Set<string>} */
  let knownIds = new Set(store.current.profiles.map(({ id }) => id));

  /** @param {string | null} aId @param {string | null} bId */
  const setPair = (aId, bId) => bond.update((state) => choosePair(state, aId, bId));

  /** @param {'a' | 'b'} side @param {string} id */
  function pick(side, id) {
    const pair = bond.current.pair;
    const draft = { a: pair?.aId ?? draftIds.a, b: pair?.bId ?? draftIds.b };
    const otherSide = side === 'a' ? 'b' : 'a';
    if (draft[otherSide] === id) draft[otherSide] = draft[side];
    draft[side] = id;
    draftIds = draft;
    if (draft.a && draft.b && draft.a !== draft.b) void setPair(draft.a, draft.b);
    else render();
  }
  /** 只選了一側時暫存在畫面上，選滿兩人才寫入。 @type {{ a: string | null; b: string | null }} */
  let draftIds = { a: null, b: null };

  /** @param {'a' | 'b'} side */
  function createFor(side) {
    pendingSide = side;
    knownIds = new Set(store.current.profiles.map(({ id }) => id));
    editProfile(store, signal, undefined, () => node.querySelector(`[data-slot="${side}"] .slot-choose`));
  }

  store.addEventListener('change', () => {
    if (pendingSide) {
      const created = store.current.profiles.find(({ id }) => !knownIds.has(id));
      if (created) pick(/** @type {'a' | 'b'} */ (pendingSide), created.id);
      pendingSide = null;
    }
    knownIds = new Set(store.current.profiles.map(({ id }) => id));
    render();
  }, { signal });
  bond.addEventListener('change', render, { signal });

  /** @param {'a' | 'b'} side @param {Profile | undefined} profile @param {string | null} otherId */
  function slot(side, profile, otherId) {
    const label = side === 'a' ? '人物 A' : '人物 B';
    const choose = button(profile ? '換人' : `選擇${label}`, profile ? 'outline' : 'primary', () => choosePerson({
      title: `選擇${label}`, profiles: store.current.profiles, current: profile?.id ?? null, other: otherId,
      signal, returnFocus: choose, onPick: (id) => pick(side, id), onCreate: () => createFor(side),
    }));
    choose.classList.add('slot-choose');
    /** @type {HTMLButtonElement | null} */
    const edit = profile ? iconButton('pencil', `編輯${profile.nickname}`, () => editProfile(store, signal, profile, /** @type {HTMLButtonElement} */ (edit))) : null;
    return el('div', { class: `pair-slot slot-${side}`, 'data-slot': side },
      el('div', { class: 'slot-head' }, personMark(side, profile?.nickname ?? label), edit),
      profile ? precisionChips(profile) : el('p', { class: 'slot-empty' }, '尚未選擇'),
      el('div', { class: 'slot-actions' }, choose));
  }

  function savedList() {
    const { saved, recent, pair } = bond.current;
    const byId = new Map(store.current.profiles.map((profile) => [profile.id, profile]));
    /** @param {{ aId: string; bId: string }} item */
    const names = (item) => `${byId.get(item.aId)?.nickname ?? '?'} ・ ${byId.get(item.bId)?.nickname ?? '?'}`;
    /** @param {{ aId: string; bId: string }} item */
    const isCurrent = (item) => Boolean(pair && samePeople(item, pair));
    const recentItems = recent.filter((item) => !saved.some((entry) => samePeople(entry, item))).slice(0, compact ? 3 : 6)
      .map((item) => {
        const load = el('button', { type: 'button', class: 'pair-chip', 'aria-pressed': String(isCurrent(item)) }, icon('timeline'), names(item));
        load.addEventListener('click', () => { void setPair(item.aId, item.bId); });
        return el('li', {}, load);
      });
    const savedItems = saved.map((item) => {
      const relation = relationKinds.find(({ value }) => value === item.relation)?.label;
      const load = el('button', { type: 'button', class: 'pair-chip is-saved', 'aria-pressed': String(isCurrent(item)) },
        icon('pin'), item.label || names(item), relation && item.relation ? el('small', {}, relation) : null);
      load.addEventListener('click', () => { void setPair(item.aId, item.bId); });
      /** @type {HTMLButtonElement} */
      const edit = iconButton('pencil', `編輯組合${item.label || names(item)}`, () => editSaved(item.id, edit));
      return el('li', {}, load, edit);
    });
    if (!recentItems.length && !savedItems.length) return null;
    return el('div', { class: 'pair-memory' },
      savedItems.length ? el('div', {}, el('h3', {}, '已儲存的組合'), el('ul', { class: 'pair-chips' }, ...savedItems)) : null,
      recentItems.length ? el('div', {}, el('h3', {}, '最近的組合'), el('ul', { class: 'pair-chips' }, ...recentItems)) : null);
  }

  /** @param {string | null} savedId @param {HTMLElement} opener */
  function editSaved(savedId, opener) {
    const pair = bond.current.pair;
    const existing = savedId ? bond.current.saved.find((item) => item.id === savedId) : bond.current.saved.find((item) => pair && samePeople(item, pair));
    const people = existing ?? pair;
    if (!people) return;
    let relation = existing?.relation ?? '';
    const label = field('組合名稱', { type: 'text', maxlength: 40, value: existing?.label ?? '' });
    const note = field('備註', { type: 'text', maxlength: 400, value: existing?.note ?? '' });
    const kind = picker('關係類型', relationKinds.map(({ value, label: text }) => ({ value, label: text })), relation,
      (value) => { relation = value; }, signal);
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    const remove = existing ? button('刪除組合', 'outline', () => {
      dialog.close();
      confirmAction({ title: '刪除已儲存的組合', message: '只刪除這筆組合紀錄，兩位人物的生辰卡都會保留。', submit: '刪除', signal,
        returnFocus: opener, run: async () => {
          await bond.update((state) => removeSavedPair(state, existing.id));
          announce('組合已刪除。');
        } });
    }) : null;
    const save = button('儲存', 'primary', async () => {
      save.disabled = true;
      try {
        await bond.update((state) => savePair(state, { id: existing?.id, aId: people.aId, bId: people.bId,
          label: label.input.value, relation, note: note.input.value }));
        dialog.close();
        announce('組合已儲存。');
      } catch (cause) {
        error.hidden = false;
        error.textContent = cause instanceof Error ? cause.message : '沒有存好，再試一次？';
        save.disabled = false;
      }
    });
    const content = el('div', { class: 'dialog-body' }, label.node, kind.node, note.node, error,
      el('div', { class: 'dialog-actions' }, remove ?? '', save));
    const dialog = openDialog({ title: existing ? '編輯組合' : '儲存組合', content, signal, returnFocus: opener });
    label.input.focus();
  }

  function render() {
    const focusedSlot = document.activeElement instanceof HTMLElement && node.contains(document.activeElement)
      ? document.activeElement.closest('[data-slot]')?.getAttribute('data-slot') : null;
    const profiles = store.current.profiles;
    const pair = bond.current.pair;
    if (pair) draftIds = { a: pair.aId, b: pair.bId };
    const find = (/** @type {string | null} */ id) => profiles.find((profile) => profile.id === id);
    const a = find(draftIds.a);
    const b = find(draftIds.b);
    const swap = iconButton('swap', '交換 A 與 B 的觀察視角', async () => {
      if (!pair) return;
      await bond.update(swapPair);
      status.textContent = '已交換觀察視角。';
      /** @type {HTMLElement | null} */ (node.querySelector('button.pair-swap'))?.focus();
    }, 'pair-swap');
    swap.disabled = !pair;
    const savedAlready = pair && bond.current.saved.some((item) => samePeople(item, pair));
    /** @type {HTMLButtonElement | null} */
    const saveButton = pair ? button(savedAlready ? '編輯這個組合' : '儲存組合', 'outline', () => editSaved(null, /** @type {HTMLButtonElement} */ (saveButton))) : null;
    saveButton?.prepend(icon('pin'));
    const perspective = a && b ? el('p', { class: 'pair-perspective' },
      '觀察視角：以 ', personMark('a', a.nickname), ' 為 A，看向 ', personMark('b', b.nickname)) : null;
    const notice = profiles.length < 2 ? el('p', { class: 'pair-notice' }, icon('info'),
      profiles.length ? '至少需要兩張生辰卡才能組成一對。' : '還沒有生辰卡。先新增兩位人物，或加入研究用虛構人物。') : null;
    const shared = a && b && (isFictional(a) || isFictional(b))
      ? el('p', { class: 'pair-notice' }, icon('fiction'), '這個組合含虛構人物，結果僅供研究。') : null;
    const parts = [el('div', { class: 'pair-slots' }, slot('a', a, b?.id ?? null), swap, slot('b', b, a?.id ?? null)),
      perspective, notice, shared, saveButton ? el('div', { class: 'pair-tools' }, saveButton) : null,
      compact ? null : savedList(), status];
    node.replaceChildren(...parts.filter((part) => part !== null));
    if (focusedSlot) /** @type {HTMLElement | null} */ (node.querySelector(`[data-slot="${focusedSlot}"] button.slot-choose`))?.focus();
  }

  render();
  return { node };
}
