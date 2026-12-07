/** 十二地支與生肖的傳統對照表，以及地支關係規則。
 * 表格與 `bazi/knowledge.js` 的盤內關係一致，這裡補上名稱、組別與計算依據。 */

export const branches = '子丑寅卯辰巳午未申酉戌亥';
export const animals = '鼠牛虎兔龍蛇馬羊猴雞狗豬';
const elementsOf = '水土木木土火火土金金土水';
const months = ['十一月', '十二月', '正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月'];

export const sources = [
  { label: '《三命通會》卷二（地支刑沖合害諸論）', url: 'https://zh.wikisource.org/zh-hant/三命通會/卷二' },
  { label: '《淵海子平》（地支六合、三合、刑、沖、破、害表）', url: 'https://zh.wikisource.org/zh-hant/淵海子平' },
  { label: 'lunar-javascript 1.7.8（立春交節、農曆年）', url: 'https://github.com/6tail/lunar-javascript/tree/v1.7.8' },
];

/** @param {string} branch */
export function branchInfo(branch) {
  const index = branches.indexOf(branch);
  if (index < 0) throw new Error(`沒有這個地支：${branch}`);
  const start = (index * 2 + 23) % 24;
  return {
    branch, index, animal: animals[index], element: elementsOf[index], polarity: index % 2 === 0 ? '陽' : '陰',
    month: `${months[index]}（${branch}月）`, hours: `${String(start).padStart(2, '0')}:00–${String((start + 2) % 24).padStart(2, '0')}:00`,
    bearing: index * 30,
  };
}

/** 六合與傳統合化五行。午未合化一說火、一說土。 */
export const sixHarmonies = /** @type {const} */ ([
  ['子丑', '土'], ['寅亥', '木'], ['卯戌', '火'], ['辰酉', '金'], ['巳申', '水'], ['午未', '火或土（流派不一）'],
]);
export const clashes = ['子午', '丑未', '寅申', '卯酉', '辰戌', '巳亥'];
export const harms = ['子未', '丑午', '寅巳', '卯辰', '申亥', '酉戌'];
export const breaks = ['子酉', '丑辰', '寅亥', '卯午', '巳申', '未戌'];

/** 三合局：生、旺、墓三支。 */
export const triads = /** @type {const} */ ([
  { members: '申子辰', element: '水', name: '申子辰水局' },
  { members: '亥卯未', element: '木', name: '亥卯未木局' },
  { members: '寅午戌', element: '火', name: '寅午戌火局' },
  { members: '巳酉丑', element: '金', name: '巳酉丑金局' },
]);
const triadRoles = ['長生', '帝旺', '墓庫'];

/** 三會方：同一季節方位的三支。 */
export const seasons = /** @type {const} */ ([
  { members: '寅卯辰', element: '木', name: '寅卯辰東方木' },
  { members: '巳午未', element: '火', name: '巳午未南方火' },
  { members: '申酉戌', element: '金', name: '申酉戌西方金' },
  { members: '亥子丑', element: '水', name: '亥子丑北方水' },
]);

/** 刑。名稱依《三命通會》：寅巳申為無恩之刑、丑戌未為恃勢之刑；部分現代書籍兩者名稱互換。 */
export const punishments = /** @type {const} */ ([
  { members: '寅巳申', name: '無恩之刑' },
  { members: '丑戌未', name: '恃勢之刑' },
  { members: '子卯', name: '無禮之刑' },
]);
export const selfPunishing = '辰午酉亥';

/** @typedef {'same' | 'harmony' | 'triad' | 'season' | 'clash' | 'punishment' | 'self-punishment' | 'harm' | 'break'} RelationKind */
/** @typedef {{ kind: RelationKind; name: string; basis: string; group?: string; missing?: string; complete: false | null }} BranchRelation */

/** @type {Record<RelationKind, string>} */
export const kindNames = {
  same: '同支', harmony: '六合', triad: '三合組', season: '三會方', clash: '六沖',
  punishment: '刑', 'self-punishment': '自刑', harm: '六害', break: '六破',
};

/** 關係線語意對應共用 RelationLine。全部是對稱關係。 @type {Record<RelationKind, import('../../../core/contracts.js').RelationLine>} */
export const kindLines = {
  same: 'shared', harmony: 'complementary', triad: 'shared', season: 'shared', clash: 'symmetric',
  punishment: 'symmetric', 'self-punishment': 'symmetric', harm: 'symmetric', break: 'symmetric',
};

/** @param {readonly string[]} list @param {string} x @param {string} y */
const inPairs = (list, x, y) => list.includes(x + y) || list.includes(y + x);

/** 兩個地支之間的傳統關係。兩支同屬三合或三會時，只是部分組合，不成完整的局或方。
 * @param {string} x @param {string} y @param {{ selfPunishment?: boolean; subject?: string }} [options] @returns {BranchRelation[]} */
export function branchRelations(x, y, { selfPunishment = true, subject = '年支' } = {}) {
  branchInfo(x);
  branchInfo(y);
  /** @type {BranchRelation[]} */
  const found = [];
  if (x === y) {
    found.push({ kind: 'same', name: `同支 ${x}${x}`, basis: `雙方${subject}同為${x}（${animals[branches.indexOf(x)]}）。`, complete: null });
    if (selfPunishment && selfPunishing.includes(x)) {
      found.push({ kind: 'self-punishment', name: `${x}${x}自刑`, complete: null,
        basis: `辰、午、酉、亥四支逢同支為自刑（${selfPunishing}）。是否取自刑依流派而定。` });
    }
    return found;
  }
  const harmony = sixHarmonies.find(([pair]) => pair === x + y || pair === y + x);
  if (harmony) found.push({ kind: 'harmony', name: `${harmony[0]}六合`, complete: null,
    basis: `${harmony[0]}為地支六合之一，傳統合化五行為${harmony[1]}。雙人比較只標示相合，不判定是否合化。` });
  for (const group of triads) {
    if (!group.members.includes(x) || !group.members.includes(y)) continue;
    const missing = [...group.members].find((member) => member !== x && member !== y) ?? '';
    const roles = [x, y].map((member) => triadRoles[group.members.indexOf(member)]);
    const hasPeak = roles.includes('帝旺');
    found.push({ kind: 'triad', name: `${group.name}・${hasPeak ? '半合' : '拱合'}`, group: group.members, missing, complete: false,
      basis: `${x}為${roles[0]}、${y}為${roles[1]}，同屬${group.name}。只有兩支${hasPeak ? '（含帝旺）' : '（生、墓相拱，缺帝旺）'}，缺${missing}，不成完整三合局。` });
  }
  for (const group of seasons) {
    if (!group.members.includes(x) || !group.members.includes(y)) continue;
    const missing = [...group.members].find((member) => member !== x && member !== y) ?? '';
    found.push({ kind: 'season', name: `${group.name}・缺${missing}`, group: group.members, missing, complete: false,
      basis: `${x}、${y}同屬${group.name}，缺${missing}，不成完整三會方。` });
  }
  if (inPairs(clashes, x, y)) found.push({ kind: 'clash', name: `${x}${y}相沖`, complete: null,
    basis: `${x}、${y}在十二地支環上正對（相隔六位），為六沖之一。` });
  for (const group of punishments) {
    if (!group.members.includes(x) || !group.members.includes(y)) continue;
    const missing = group.members.length === 3 ? [...group.members].find((member) => member !== x && member !== y) : '';
    found.push({ kind: 'punishment', name: `${x}${y}相刑・${group.name}`, group: group.members, complete: missing ? false : null,
      ...(missing ? { missing } : {}),
      basis: `${group.members}為${group.name}${missing ? `；雙方只占其中兩支，缺${missing}，不是完整三刑` : ''}。名稱依《三命通會》，部分書籍與另一組刑名互換；古籍的施受順序本站不判定。` });
  }
  if (inPairs(harms, x, y)) found.push({ kind: 'harm', name: `${x}${y}相害`, complete: null, basis: `${x}${y}為六害（又稱六穿）之一。` });
  if (inPairs(breaks, x, y)) found.push({ kind: 'break', name: `${x}${y}相破`, complete: null, basis: `${x}${y}為六破之一。部分流派不取破。` });
  return found;
}

/** 單一地支的全部關係，供百科與點擊查詢。 @param {string} branch @param {{ selfPunishment?: boolean }} [options] */
export function relationsOfBranch(branch, options) {
  return [...branches].map((other) => ({ other, relations: branchRelations(branch, other, options) }))
    .filter(({ other, relations }) => other !== branch && relations.length);
}

/** @param {string} branch */
export function groupsOfBranch(branch) {
  return {
    triad: triads.find(({ members }) => members.includes(branch)),
    season: seasons.find(({ members }) => members.includes(branch)),
    harmony: sixHarmonies.find(([pair]) => pair.includes(branch)),
    clash: clashes.find((pair) => pair.includes(branch)),
  };
}
