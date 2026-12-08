import { GROUP_MEMBER_LIMIT, groupKinds, moveGroup, removeGroup, saveGroup } from '../../core/bond-model.js';
import { button, iconButton } from '../../ui/buttons.js';
import { confirmAction, openDialog } from '../../ui/dialog.js';
import { el, idFor } from '../../ui/dom.js';
import { announce } from '../../ui/feedback.js';
import { checkbox, field, picker } from '../../ui/fields.js';
import { icon } from '../../ui/icons.js';
import { birthPrecision } from '../../core/bond-engines.js';
import { isFictional } from './pair-selector.js';

/** 群組小統計：只計數，不做兩兩矩陣。 @param {import('../../core/contracts.js').Profile[]} members */
export function groupStats(members) {
  const precision = members.map(birthPrecision);
  return {
    pairs: members.length * (members.length - 1) / 2,
    exactTime: precision.filter(({ time }) => time === 'exact').length,
    coordinates: precision.filter(({ place }) => place === 'coordinates').length,
    fictional: members.filter(isFictional).length,
  };
}

/** @typedef {import('../../core/contracts.js').GroupProfile} GroupProfile */
/** @typedef {import('../../core/profiles-store.js').ProfileStore} ProfileStore */
/** @typedef {import('../../core/bond-store.js').BondStore} BondStore */

/** @param {{ store: ProfileStore; bond: BondStore; signal: AbortSignal; group?: GroupProfile; returnFocus: HTMLElement }} options */
export function editGroup({ store, bond, signal, group, returnFocus }) {
  const profiles = store.current.profiles;
  let kind = group?.kind ?? 'friends';
  /** 依勾選順序保存成員，既有成員維持原本排列。 */
  const members = [...(group?.memberIds ?? [])];
  const name = field('群組名稱', { type: 'text', maxlength: 40, required: true, value: group?.name ?? '' });
  const note = field('群組備註', { type: 'text', maxlength: 400, value: group?.note ?? '' });
  const kindPicker = picker('群組類型', groupKinds.map(({ value, label }) => ({ value, label })), kind, (value) => { kind = value; }, signal);
  const query = el('input', { type: 'search', class: 'picker-search', 'aria-label': '搜尋成員', placeholder: '搜尋暱稱' });
  const memberHeading = el('span', { class: 'field-label', id: idFor('members') });
  const list = el('div', { class: 'group-member-options', role: 'group', 'aria-labelledby': memberHeading.id });
  const count = () => { memberHeading.textContent = `成員（已選 ${members.length} 位）`; };
  const render = () => {
    const text = query.value.trim().toLowerCase();
    const shown = text ? profiles.filter(({ nickname }) => nickname.toLowerCase().includes(text)) : profiles;
    list.replaceChildren(...shown.map((profile) => {
      const box = checkbox(profile.nickname, members.includes(profile.id), (checked) => {
        const index = members.indexOf(profile.id);
        if (checked && index < 0 && members.length < GROUP_MEMBER_LIMIT) members.push(profile.id);
        if (!checked && index >= 0) members.splice(index, 1);
        count();
      });
      if (isFictional(profile)) box.append(el('span', { class: 'member-fiction', title: '虛構人物', 'aria-label': '虛構人物', role: 'img' }, icon('fiction')));
      return box;
    }));
  };
  count();
  render();
  query.addEventListener('input', render);
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const save = button('儲存群組', 'primary', async () => {
    save.disabled = true;
    try {
      await bond.update((state) => saveGroup(state, { id: group?.id, name: name.input.value, kind, memberIds: members, note: note.input.value }));
      dialog.close();
      announce(group ? '群組已更新。' : '群組已建立。');
    } catch (cause) {
      error.hidden = false;
      error.textContent = cause instanceof Error ? cause.message : '沒有存好，再試一次？';
      save.disabled = false;
    }
  });
  const content = el('div', { class: 'dialog-body group-form' }, name.node, kindPicker.node,
    el('div', { class: 'field' }, memberHeading, query, list), note.node, error,
    el('div', { class: 'dialog-actions' }, save));
  const dialog = openDialog({ title: group ? '編輯群組' : '建立群組', content, signal, returnFocus });
  name.input.focus();
}

/** 群組管理：同一人物可屬於多個群組；刪除群組不刪人物。
 * @param {{ store: ProfileStore; bond: BondStore; signal: AbortSignal }} options */
export function groupManager({ store, bond, signal }) {
  const heading = el('h2', { id: idFor('groups') }, '群組');
  const create = button('建立群組', 'outline', () => editGroup({ store, bond, signal, returnFocus: create }));
  create.prepend(icon('plus'));
  const list = el('ol', { class: 'group-list' });
  const node = el('section', { class: 'bond-groups', 'aria-labelledby': heading.id },
    el('div', { class: 'section-head' }, heading, create), list);

  function render() {
    const groups = bond.current.groups;
    const byId = new Map(store.current.profiles.map((profile) => [profile.id, profile]));
    if (!groups.length) {
      list.replaceChildren(el('li', { class: 'group-empty' }, '還沒有群組。朋友圈、家族、樂團或虛構角色世界都可以建成群組。'));
      return;
    }
    list.replaceChildren(...groups.map((group, index) => {
      const kind = groupKinds.find(({ value }) => value === group.kind)?.label ?? '其他';
      const members = group.memberIds.map((id) => byId.get(id)).filter((profile) => profile !== undefined);
      const edit = iconButton('pencil', `編輯群組${group.name}`, () => editGroup({ store, bond, signal, group, returnFocus: edit }));
      const up = iconButton('chevron', `把${group.name}往前移`, () => { void bond.update((state) => moveGroup(state, group.id, -1)); }, 'move-up');
      const down = iconButton('chevron', `把${group.name}往後移`, () => { void bond.update((state) => moveGroup(state, group.id, 1)); });
      up.disabled = index === 0;
      down.disabled = index === groups.length - 1;
      const remove = iconButton('trash', `刪除群組${group.name}`, () => confirmAction({
        title: '刪除群組', message: `刪除「${group.name}」只會移除群組，${members.length} 位成員的生辰卡都會保留。`, submit: '刪除群組',
        signal, returnFocus: create, run: async () => {
          await bond.update((state) => removeGroup(state, group.id));
          announce('群組已刪除。');
        },
      }));
      const fiction = members.length > 0 && members.every(isFictional);
      return el('li', { class: 'group-row' },
        el('div', { class: 'group-title' }, el('span', { class: 'chapter-glyph' }, icon(fiction ? 'fiction' : 'group')),
          el('div', {}, el('strong', {}, group.name), el('small', {}, `${kind}・${members.length} 位`))),
        members.length ? el('ul', { class: 'group-members' }, ...members.map((profile) =>
          el('li', {}, profile.nickname, isFictional(profile) ? icon('fiction') : null))) : el('p', { class: 'group-members-empty' }, '尚無成員'),
        members.length >= 2 ? (() => {
          const stats = groupStats(members);
          return el('ul', { class: 'group-stats', 'aria-label': `${group.name}的資料統計` },
            el('li', {}, el('strong', {}, String(stats.pairs)), ' 組兩兩'),
            el('li', {}, '時間確定 ', el('strong', {}, `${stats.exactTime}／${members.length}`)),
            el('li', {}, '有出生地座標 ', el('strong', {}, `${stats.coordinates}／${members.length}`)),
            stats.fictional ? el('li', {}, '虛構 ', el('strong', {}, String(stats.fictional))) : null);
        })() : null,
        group.note ? el('p', { class: 'group-note' }, group.note) : null,
        el('div', { class: 'group-tools' }, up, down, edit, remove));
    }));
  }

  render();
  bond.addEventListener('change', render, { signal });
  store.addEventListener('change', render, { signal });
  return { node };
}
