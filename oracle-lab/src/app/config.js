export const config = {
  motion: {
    toastMs: 2600,
    speechMs: 2200,
    idleMs: 15000,
    stampMs: 480,
  },
  maxBackupBytes: 2_000_000,
};

/** @typedef {'home' | 'profiles' | 'gallery' | 'gallery-dev' | 'bond' | 'bazi' | 'ziwei' | 'directions' | 'astrology' | 'human-design' | 'sukuyodo' | 'numerology' | 'vedic' | 'seven-luminaries' | 'nine-star-ki' | 'he-luo' | 'maya' | 'qimen-lifetime' | 'timeline' | 'lab' | 'personal-oracle' | 'account'} RouteId */

/** @typedef {{ node: HTMLElement; focus?: HTMLElement }} View */

/** @typedef {import('../core/profiles-store.js').ProfileStore} ProfileStore */

/** @typedef {{ store: ProfileStore; signal: AbortSignal; detail?: string }} PageContext */

/** 完整計算所需的生辰欄位：date 公曆或農曆日期、time 確切時分、place 經緯度、parameter 傳統排盤參數（男命／女命）。
 * @typedef {'date' | 'time' | 'place' | 'parameter'} Requirement */

/** @typedef {{ id: RouteId; name: string; icon: string; summary?: string; requires?: Requirement[];
 *   load?: () => Promise<{mount: (context: PageContext) => View}> }} Route */

/** @type {Route[]} */
export const routes = [
  { id: 'home', name: '首頁', icon: 'home', load: () => import('../modules/home/home.js') },
  { id: 'profiles', name: '我的生辰卡', icon: 'profile', load: () => import('../modules/profiles/profiles.js') },
  { id: 'gallery', name: '符號圖鑑', icon: 'gallery', load: () => import('../modules/gallery/gallery.js') },
  // 開發用元件展示：不列在篇目選單，從圖鑑頁底的連結進入。
  { id: 'gallery-dev', name: '元件展示', icon: 'gallery', load: () => import('../modules/gallery/dev.js') },
  { id: 'bond', name: '緣分篇', icon: 'handshake', load: () => import('../modules/bond/bond.js') },
  { id: 'bazi', name: '八字探索', icon: 'pillars', summary: '四柱、十神、大運與流年。', requires: ['date', 'time', 'parameter'],
    load: () => import('../modules/bazi/bazi.js') },
  { id: 'ziwei', name: '紫微斗數', icon: 'stars', summary: '十二宮安星、四化與大限。', requires: ['date', 'time', 'parameter'],
    load: () => import('../modules/ziwei/ziwei.js') },
  { id: 'directions', name: '八宅命卦', icon: 'compass', summary: '命卦、八方游年與住宅坐向。', requires: ['date', 'parameter'],
    load: () => import('../modules/directions/directions.js') },
  { id: 'astrology', name: '西洋占星', icon: 'stars', summary: '熱帶黃道本命盤、相位與宮位。', requires: ['date', 'time', 'place'],
    load: () => import('../modules/astrology/astrology.js') },
  { id: 'human-design', name: '人類圖', icon: 'bodygraph', summary: '類型、權威、中心與通道。', requires: ['date', 'time', 'place'],
    load: () => import('../modules/human-design/human-design.js') },
  { id: 'sukuyodo', name: '宿曜占星', icon: 'stars', summary: '二十七宿本命宿與每日宿。', requires: ['date'],
    load: () => import('../modules/sukuyodo/sukuyodo.js') },
  { id: 'numerology', name: '生命靈數', icon: 'pillars', summary: '生命數、九宮格與個人年月日。', requires: ['date'],
    load: () => import('../modules/numerology/numerology.js') },
  { id: 'vedic', name: '印度占星', icon: 'stars', summary: '恆星黃道、月宿與大運。', requires: ['date', 'time', 'place'],
    load: () => import('../modules/vedic/vedic.js') },
  { id: 'seven-luminaries', name: '七政四餘', icon: 'stars', summary: '七政四餘天度、命度與行限。', requires: ['date', 'time', 'place'],
    load: () => import('../modules/seven-luminaries/seven-luminaries.js') },
  { id: 'nine-star-ki', name: '九星氣學', icon: 'compass', summary: '本命星、月命星與年月日九宮盤。', requires: ['date'],
    load: () => import('../modules/nine-star-ki/nine-star-ki.js') },
  { id: 'he-luo', name: '河洛理數', icon: 'pillars', summary: '先天卦、後天卦與一生大運卦。', requires: ['date', 'time', 'parameter'],
    load: () => import('../modules/he-luo/he-luo.js') },
  { id: 'maya', name: '瑪雅曆', icon: 'globe', summary: '史實長紀曆、曆輪與 Dreamspell。', requires: ['date'],
    load: () => import('../modules/maya/maya.js') },
  { id: 'qimen-lifetime', name: '奇門終身局', icon: 'compass', summary: '出生時刻的奇門九宮與年命宮。', requires: ['date', 'time', 'parameter'],
    load: () => import('../modules/qimen-lifetime/qimen-lifetime.js') },
  { id: 'timeline', name: '人生時光機', icon: 'timeline' },
  { id: 'lab', name: '命理實驗室', icon: 'flask' },
  { id: 'personal-oracle', name: '個人命理總覽', icon: 'card', summary: '並列各體系的本命結構，資料越完整並列越多。', requires: ['date'],
    load: () => import('../modules/personal-oracle/personal-oracle.js') },
  // 商業化支線（C01 Mock）：會員中心與訂單狀態，不列在篇目選單；未開 Mock 時顯示尚未開放。
  { id: 'account', name: '會員中心', icon: 'profile', load: () => import('../modules/account/account.js') },
];

export const chapters = routes.filter((route) => !['home', 'profiles', 'gallery', 'gallery-dev', 'bond', 'account'].includes(route.id));

/** @param {RouteId} id */
export const href = (id) => id === 'home' ? '#/' : `#/${id}`;
