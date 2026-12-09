/** 十干四化表、流派異表與宮干飛化。 */

export const transformSlots = /** @type {const} */ (['化祿', '化權', '化科', '化忌']);

/** iztro 2.6.2 內建表，與維基百科「安四化星」表的「紫微斗數全集」欄相同。 */
export const defaultTable = /** @type {Record<string, [string, string, string, string]>} */ ({
  甲: ['廉貞', '破軍', '武曲', '太陽'],
  乙: ['天機', '天梁', '紫微', '太陰'],
  丙: ['天同', '天機', '文昌', '廉貞'],
  丁: ['太陰', '天同', '天機', '巨門'],
  戊: ['貪狼', '太陰', '右弼', '天機'],
  己: ['武曲', '貪狼', '天梁', '文曲'],
  庚: ['太陽', '武曲', '太陰', '天同'],
  辛: ['巨門', '太陽', '文曲', '文昌'],
  壬: ['天梁', '紫微', '左輔', '武曲'],
  癸: ['破軍', '巨門', '太陰', '貪狼'],
});

/**
 * @typedef {{ id: string; label: string; overrides: Record<string, [string, string, string, string]>; note: string; source: string }} SihuaSchool
 */

/** @type {SihuaSchool[]} */
export const sihuaSchools = [
  {
    id: 'iztro-default', label: '預設表：庚陽武陰同・壬梁紫左武', overrides: {},
    note: 'iztro 內建四化表，iztro 的四化說明標示採《紫微斗數全書》排法；維基百科對照表的「全集」欄與它相同。',
    source: 'https://iztro.com/learn/mutagen',
  },
  {
    id: 'geng-tong-yin-ren-fu', label: '異表：庚陽武同陰・壬梁紫府武',
    overrides: { 庚: ['太陽', '武曲', '天同', '太陰'], 壬: ['天梁', '紫微', '天府', '武曲'] },
    note: '維基百科「紫微斗數」安四化星表所列的一種異表：庚干的科、忌互換，壬干化科改天府，其他八干與預設相同。各家對這張表屬於哪個版本說法不一，本站不標示書名，並列不判定優劣。',
    source: 'https://zh.wikipedia.org/zh-tw/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8#%E5%AE%89%E5%9B%9B%E5%8C%96%E6%98%9F',
  },
  {
    id: 'geng-tong-xiang', label: '異表：庚陽武同相',
    overrides: { 庚: ['太陽', '武曲', '天同', '天相'] },
    note: 'iztro 設定文件示範的自訂四化：庚干化科改天同、化忌改天相，其餘九干沿用預設。',
    source: 'https://iztro.com/posts/config-n-plugin',
  },
];

/** @param {string} id */
export function sihuaSchool(id = sihuaSchools[0].id) {
  const school = sihuaSchools.find((item) => item.id === id);
  if (!school) throw new RangeError('沒有這個四化表。');
  return school;
}

/** @param {string} id */
export function sihuaTable(id) {
  return { ...defaultTable, ...sihuaSchool(id).overrides };
}

/** @param {number} index */
function opposite(index) { return (index + 6) % 12; }

/**
 * 宮干飛化：每宮宮干依所選四化表，化出的星曜落在哪一宮。
 * 離心自化＝本宮宮干化出本宮星；向心自化＝對宮宮干化入本宮星。
 * @param {{branch: string; stem: string; stars: {name: string}[]}[]} palaces 依地支子至亥排序
 * @param {Record<string, string[]>} table
 */
export function flyingTransformations(palaces, table) {
  const order = [...'子丑寅卯辰巳午未申酉戌亥'];
  const sorted = order.map((branch) => {
    const palace = palaces.find((item) => item.branch === branch);
    if (!palace) throw new Error('命盤缺少地支資料。');
    return palace;
  });
  const flights = sorted.map((palace) => ({
    branch: palace.branch, stem: palace.stem,
    flows: (table[palace.stem] ?? []).map((star, slot) => ({
      type: transformSlots[slot], star,
      target: sorted.find((item) => item.stars.some(({ name }) => name === star))?.branch ?? null,
    })),
  }));
  return flights.map((flight, index) => ({
    ...flight,
    outward: flight.flows.filter(({ target }) => target === flight.branch).map(({ type, star }) => ({ type, star })),
    inward: flights[opposite(index)].flows.filter(({ target }) => target === flight.branch)
      .map(({ type, star }) => ({ type, star, from: flights[opposite(index)].branch })),
  }));
}
