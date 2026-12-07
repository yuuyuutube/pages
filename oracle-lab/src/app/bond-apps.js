/** 緣分篇應用登錄。stage 對應開發階段；load 只有在該階段驗收後才會加上（目前已開放 B01 生肖、B02 八字、B03 紫微、B04 宿曜）。
 * 篇目選單、首頁進度與緣分篇應用列都由 load 判斷是否開放，不另外維護清單。
 * requires 描述該體系所需的出生資料精確度，用於可用性提示，不代表已有合盤計算。 */

/** @typedef {import('../core/bond-engines.js').Requirements} Requirements */
/** @typedef {{ id: string; stage: string; name: string; system: string; icon: string; scope: 'pair' | 'group';
 * requires: Requirements; note: string; load?: () => Promise<{ mountBondApp: (context: BondAppContext) => HTMLElement }> }} BondApp */
/** @typedef {{ store: import('../core/profiles-store.js').ProfileStore; bond: import('../core/bond-store.js').BondStore; signal: AbortSignal; app: BondApp }} BondAppContext */

/** @type {readonly BondApp[]} */
export const bondApps = [
  { id: 'zodiac', stage: 'B01', name: '生肖關係儀', system: '生肖', icon: 'compass', scope: 'pair',
    requires: { time: 'none', place: 'none' },
    note: '生肖年以立春交節為界；立春當天出生而時間未知時，年支保留候選。',
    load: () => import('../modules/bond/zodiac/view.js') },
  { id: 'bazi', stage: 'B02', name: '八字合盤', system: '八字', icon: 'pillars', scope: 'pair',
    requires: { time: 'preferred', place: 'none', effects: { time: '時柱不可用；節氣交接日的年、月柱保留候選' } },
    note: '年、月、日柱只需日期；時柱需要出生時間；未確定的柱位不參與跨盤比對。',
    load: () => import('../modules/bond/bazi/view.js') },
  { id: 'ziwei', stage: 'B03', name: '紫微關係', system: '紫微斗數', icon: 'stars', scope: 'pair',
    requires: { time: 'required', place: 'none', sex: 'required',
      effects: { time: '命宮與十二宮需要時辰，需先選定候選時辰', sex: '大限順逆需要傳統排盤參數' } },
    note: '十二宮由出生時辰決定；時間未知時須先選候選時辰，結果只代表該時辰的命盤。',
    load: () => import('../modules/bond/ziwei/view.js') },
  { id: 'sukuyodo', stage: 'B04', name: '宿曜相性', system: '宿曜', icon: 'moon', scope: 'pair',
    requires: { time: 'none', place: 'none' },
    note: '本命宿只需日期；晚子時邊界與恆星月亮口徑可能產生候選；農曆查表與恆星月亮分開計算。',
    load: () => import('../modules/bond/sukuyodo/view.js') },
  { id: 'astrology', stage: 'B05', name: '西洋占星合盤', system: '西洋占星', icon: 'stars', scope: 'pair',
    requires: { time: 'preferred', place: 'preferred',
      effects: { time: '上升、宮位與宮位疊加不可用；月亮位置可能有候選', coordinates: '宮位需要出生地經緯度' } },
    note: '行星相位只需日期與時區；宮位疊加需要時間與地點。' },
  { id: 'human-design', stage: 'B06', name: '人類圖合圖', system: '人類圖', icon: 'bodygraph', scope: 'pair',
    requires: { time: 'preferred', place: 'none', effects: { time: '閘門可能隨時間改變，只能列出候選合圖' } },
    note: '時間未知時以候選圖呈現，不挑一張冒充確定結果。' },
  { id: 'vedic', stage: 'B07', name: '印度占星配對', system: '印度占星', icon: 'stars', scope: 'pair',
    requires: { time: 'preferred', place: 'preferred',
      effects: { time: '月宿可能有候選；上升與宮位不可用', coordinates: '上升與宮位需要出生地經緯度' } },
    note: 'Ashta Koota 以雙方月亮月宿為準。' },
  { id: 'numerology', stage: 'B08', name: '生命靈數關係', system: '生命靈數', icon: 'pillars', scope: 'pair',
    requires: { time: 'none', place: 'none' }, note: '只需國曆生日。' },
  { id: 'galactic', stage: 'B09', name: '銀河印記合盤', system: 'Dreamspell', icon: 'globe', scope: 'pair',
    requires: { time: 'none', place: 'none' }, note: '只需日期；2 月 29 日出生保留兩個候選。' },
  { id: 'red-thread', stage: 'B10', name: '紅線研究所', system: '跨體系', icon: 'thread', scope: 'pair',
    requires: { time: 'none', place: 'none' }, note: '彙整已完成的雙人體系，各體系各自標示可用性。' },
  { id: 'timeline', stage: 'B11', name: '關係時光機', system: '跨體系', icon: 'timeline', scope: 'pair',
    requires: { time: 'none', place: 'none' }, note: '在共同時間軸上並列各體系的時間週期。' },
  { id: 'matrix', stage: 'B12', name: '多人關係矩陣', system: '多人', icon: 'gallery', scope: 'group',
    requires: { time: 'none', place: 'none' }, note: '由既有雙人引擎產生群組內兩兩關係。' },
  { id: 'universe', stage: 'B13', name: '多人關係宇宙', system: '多人', icon: 'stars', scope: 'group',
    requires: { time: 'none', place: 'none' }, note: '把群組關係畫成可探索的網路。' },
  { id: 'collective', stage: 'B14', name: '群體命盤實驗室', system: '多人', icon: 'group', scope: 'group',
    requires: { time: 'none', place: 'none' }, note: '研究整個群組的命理結構分布。' },
];

/** @param {string | undefined} id */
export const bondApp = (id) => bondApps.find((app) => app.id === id);
