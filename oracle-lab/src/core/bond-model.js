/** @typedef {import('./contracts.js').BondState} BondState */
/** @typedef {import('./contracts.js').GroupProfile} GroupProfile */
/** @typedef {import('./contracts.js').SavedPair} SavedPair */
/** @typedef {import('./contracts.js').PairRef} PairRef */

export const BOND_SCHEMA_VERSION = 1;
export const RECENT_LIMIT = 8;
export const GROUP_LIMIT = 60;
export const GROUP_MEMBER_LIMIT = 200;

export const bondTopics = /** @type {const} */ ([
  { value: 'general', label: '一般人際' },
  { value: 'communication', label: '溝通' },
  { value: 'affection', label: '情感' },
  { value: 'living', label: '相處方式' },
  { value: 'cooperation', label: '合作' },
  { value: 'creation', label: '創作' },
  { value: 'family', label: '家庭' },
  { value: 'difference', label: '差異與互補' },
  { value: 'friction', label: '衝突與磨合' },
]);

export const relationKinds = /** @type {const} */ ([
  { value: '', label: '不指定' },
  { value: 'partner', label: '伴侶' },
  { value: 'friend', label: '朋友' },
  { value: 'family', label: '家人' },
  { value: 'colleague', label: '同事' },
  { value: 'collaborator', label: '合作夥伴' },
  { value: 'creative', label: '創作夥伴' },
  { value: 'fiction', label: '虛構角色' },
  { value: 'other', label: '其他' },
]);

export const groupKinds = /** @type {const} */ ([
  { value: 'friends', label: '朋友圈' },
  { value: 'family', label: '家族' },
  { value: 'colleagues', label: '同事' },
  { value: 'band', label: '樂團' },
  { value: 'creative', label: '創作團隊' },
  { value: 'fiction', label: '虛構角色世界' },
  { value: 'other', label: '其他' },
]);

const topicValues = new Set(bondTopics.map(({ value }) => value));
const relationValues = new Set(relationKinds.map(({ value }) => value));
const groupValues = new Set(groupKinds.map(({ value }) => value));

/** @returns {BondState} */
export function emptyBond() {
  return { schemaVersion: BOND_SCHEMA_VERSION, pair: null, topic: 'general', recent: [], saved: [], groups: [] };
}

/** @param {unknown} value @returns {Record<string, unknown>} */
function record(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('緣分篇資料格式不符。');
  return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} value @param {string} name @param {number} max @param {boolean} [required] */
function text(value, name, max, required = false) {
  if (typeof value !== 'string' || value.length > max || (required && !value.trim())) throw new Error(`${name}需要再看一眼喔。`);
  return value;
}

/** @param {unknown} value */
function id(value) {
  if (typeof value !== 'string' || !value || value.length > 100) throw new Error('識別碼格式不符。');
  return value;
}

/** @param {unknown} value */
function instant(value) {
  if (typeof value !== 'string' || !Number.isFinite(Date.parse(value))) throw new Error('時間戳記格式不符。');
  return value;
}

/** @param {unknown} value @returns {PairRef} */
function pairRef(value) {
  const data = record(value);
  const aId = id(data.aId);
  const bId = id(data.bId);
  if (aId === bId) throw new Error('人物組合需要兩位不同的人物。');
  return { aId, bId };
}

/** 讀取時以人物集合過濾失效參照；未知欄位一律丟棄，避免把別處資料寫回。
 * @param {unknown} input @returns {BondState} */
export function readBondState(input) {
  const data = record(input);
  if (data.schemaVersion !== BOND_SCHEMA_VERSION) throw new Error('這份緣分篇資料的版本目前讀不了喔。');
  const topic = typeof data.topic === 'string' && topicValues.has(/** @type {never} */ (data.topic)) ? data.topic : 'general';
  if (!Array.isArray(data.recent) || !Array.isArray(data.saved) || !Array.isArray(data.groups)) throw new Error('緣分篇資料格式不符。');
  return {
    schemaVersion: BOND_SCHEMA_VERSION,
    pair: data.pair === null ? null : pairRef(data.pair),
    topic,
    recent: data.recent.slice(0, RECENT_LIMIT).map((item) => ({ ...pairRef(item), at: instant(record(item).at) })),
    saved: data.saved.map(readSaved),
    groups: data.groups.slice(0, GROUP_LIMIT).map(readGroup),
  };
}

/** @param {unknown} value @returns {SavedPair} */
function readSaved(value) {
  const data = record(value);
  const relation = typeof data.relation === 'string' && relationValues.has(/** @type {never} */ (data.relation)) ? data.relation : '';
  return {
    id: id(data.id), ...pairRef(data), label: text(data.label, '組合名稱', 40), relation,
    note: text(data.note, '備註', 400), createdAt: instant(data.createdAt), updatedAt: instant(data.updatedAt),
  };
}

/** @param {unknown} value @returns {GroupProfile} */
function readGroup(value) {
  const data = record(value);
  if (!Array.isArray(data.memberIds)) throw new Error('群組成員格式不符。');
  const kind = typeof data.kind === 'string' && groupValues.has(/** @type {never} */ (data.kind)) ? data.kind : 'other';
  return {
    id: id(data.id), name: text(data.name, '群組名稱', 40, true).trim(), kind,
    memberIds: [...new Set(data.memberIds.map(id))].slice(0, GROUP_MEMBER_LIMIT),
    note: text(data.note, '群組備註', 400), createdAt: instant(data.createdAt), updatedAt: instant(data.updatedAt),
  };
}

/** 同一組合不分順序；A/B 視角另由 pair 記錄。 @param {PairRef} a @param {PairRef} b */
export function samePeople(a, b) {
  return (a.aId === b.aId && a.bId === b.bId) || (a.aId === b.bId && a.bId === b.aId);
}

/** @param {BondState} state @param {string | null} aId @param {string | null} bId @param {string} [now] @returns {BondState} */
export function choosePair(state, aId, bId, now = new Date().toISOString()) {
  if (!aId || !bId || aId === bId) return { ...state, pair: aId || bId ? state.pair : null };
  const pair = { aId, bId };
  const recent = [{ ...pair, at: now }, ...state.recent.filter((item) => !samePeople(item, pair))].slice(0, RECENT_LIMIT);
  return { ...state, pair, recent };
}

/** 只交換觀察視角，不改寫最近紀錄的順序。 @param {BondState} state @returns {BondState} */
export function swapPair(state) {
  if (!state.pair) return state;
  return { ...state, pair: { aId: state.pair.bId, bId: state.pair.aId } };
}

/** @param {BondState} state @param {string} topic @returns {BondState} */
export function chooseTopic(state, topic) {
  if (!topicValues.has(/** @type {never} */ (topic))) throw new Error('沒有這個探索主題。');
  return { ...state, topic };
}

/** @param {BondState} state @param {Omit<SavedPair, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }} input
 * @param {string} [now] @returns {BondState} */
export function savePair(state, input, now = new Date().toISOString()) {
  const previous = input.id ? state.saved.find((item) => item.id === input.id) : undefined;
  const saved = readSaved({
    ...input, id: previous?.id ?? crypto.randomUUID(), label: input.label.trim(),
    createdAt: previous?.createdAt ?? now, updatedAt: now,
  });
  return { ...state, saved: previous ? state.saved.map((item) => item.id === saved.id ? saved : item) : [...state.saved, saved] };
}

/** @param {BondState} state @param {string} savedId @returns {BondState} */
export function removeSavedPair(state, savedId) {
  return { ...state, saved: state.saved.filter((item) => item.id !== savedId) };
}

/** @param {BondState} state @param {Pick<GroupProfile, 'name' | 'kind' | 'memberIds' | 'note'> & { id?: string }} input
 * @param {string} [now] @returns {BondState} */
export function saveGroup(state, input, now = new Date().toISOString()) {
  const previous = input.id ? state.groups.find((item) => item.id === input.id) : undefined;
  if (!previous && state.groups.length >= GROUP_LIMIT) throw new Error(`群組最多 ${GROUP_LIMIT} 個。`);
  const group = readGroup({
    ...input, id: previous?.id ?? crypto.randomUUID(), createdAt: previous?.createdAt ?? now, updatedAt: now,
  });
  return { ...state, groups: previous ? state.groups.map((item) => item.id === group.id ? group : item) : [...state.groups, group] };
}

/** 刪除群組只移除群組本身，人物保留在生辰卡抽屜。 @param {BondState} state @param {string} groupId @returns {BondState} */
export function removeGroup(state, groupId) {
  return { ...state, groups: state.groups.filter((item) => item.id !== groupId) };
}

/** @param {BondState} state @param {string} groupId @param {-1 | 1} step @returns {BondState} */
export function moveGroup(state, groupId, step) {
  const index = state.groups.findIndex((item) => item.id === groupId);
  const target = index + step;
  if (index < 0 || target < 0 || target >= state.groups.length) return state;
  const groups = [...state.groups];
  [groups[index], groups[target]] = [groups[target], groups[index]];
  return { ...state, groups };
}

/** 人物刪除後清掉所有參照：目前組合、最近、已存組合與群組成員。
 * @param {BondState} state @param {Iterable<string>} profileIds @returns {BondState} */
export function pruneBond(state, profileIds) {
  const live = new Set(profileIds);
  const alive = (/** @type {PairRef} */ pair) => live.has(pair.aId) && live.has(pair.bId);
  const groups = state.groups.map((group) => {
    const memberIds = group.memberIds.filter((member) => live.has(member));
    return memberIds.length === group.memberIds.length ? group : { ...group, memberIds };
  });
  const next = {
    ...state,
    pair: state.pair && alive(state.pair) ? state.pair : null,
    recent: state.recent.filter(alive),
    saved: state.saved.filter(alive),
    groups,
  };
  const changed = next.pair !== state.pair || next.recent.length !== state.recent.length
    || next.saved.length !== state.saved.length || groups.some((group, index) => group !== state.groups[index]);
  return changed ? next : state;
}

/** @param {BondState} state @param {string} profileId */
export function groupsOf(state, profileId) {
  return state.groups.filter((group) => group.memberIds.includes(profileId));
}
