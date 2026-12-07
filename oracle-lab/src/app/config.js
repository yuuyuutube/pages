export const config = {
  motion: {
    toastMs: 2600,
    speechMs: 2200,
    idleMs: 15000,
    stampMs: 480,
  },
  maxBackupBytes: 2_000_000,
};

/** @typedef {'home' | 'profiles' | 'gallery' | 'bond' | 'bazi' | 'ziwei' | 'directions' | 'astrology' | 'human-design' | 'sukuyodo' | 'numerology' | 'vedic' | 'seven-luminaries' | 'nine-star-ki' | 'he-luo' | 'maya' | 'qimen-lifetime' | 'timeline' | 'lab' | 'personal-oracle'} RouteId */

/** @typedef {{ node: HTMLElement; focus?: HTMLElement }} View */

/** @typedef {import('../core/profiles-store.js').ProfileStore} ProfileStore */

/** @typedef {{ store: ProfileStore; signal: AbortSignal; detail?: string }} PageContext */

/** @typedef {{ id: RouteId; name: string; icon: string; load?: () => Promise<{mount: (context: PageContext) => View}> }} Route */

/** @type {Route[]} */
export const routes = [
  { id: 'home', name: '首頁', icon: 'home', load: () => import('../modules/home/home.js') },
  { id: 'profiles', name: '人物資料', icon: 'profile', load: () => import('../modules/profiles/profiles.js') },
  { id: 'gallery', name: '元件展示', icon: 'gallery', load: () => import('../modules/gallery/gallery.js') },
  { id: 'bond', name: '緣分篇', icon: 'handshake', load: () => import('../modules/bond/bond.js') },
  { id: 'bazi', name: '八字探索', icon: 'pillars', load: () => import('../modules/bazi/bazi.js') },
  { id: 'ziwei', name: '紫微斗數', icon: 'stars', load: () => import('../modules/ziwei/ziwei.js') },
  { id: 'directions', name: '八宅命卦', icon: 'compass', load: () => import('../modules/directions/directions.js') },
  { id: 'astrology', name: '西洋占星', icon: 'stars', load: () => import('../modules/astrology/astrology.js') },
  { id: 'human-design', name: '人類圖', icon: 'bodygraph', load: () => import('../modules/human-design/human-design.js') },
  { id: 'sukuyodo', name: '宿曜占星', icon: 'stars', load: () => import('../modules/sukuyodo/sukuyodo.js') },
  { id: 'numerology', name: '生命靈數', icon: 'pillars', load: () => import('../modules/numerology/numerology.js') },
  { id: 'vedic', name: '印度占星', icon: 'stars', load: () => import('../modules/vedic/vedic.js') },
  { id: 'seven-luminaries', name: '七政四餘', icon: 'stars', load: () => import('../modules/seven-luminaries/seven-luminaries.js') },
  { id: 'nine-star-ki', name: '九星氣學', icon: 'compass', load: () => import('../modules/nine-star-ki/nine-star-ki.js') },
  { id: 'he-luo', name: '河洛理數', icon: 'pillars', load: () => import('../modules/he-luo/he-luo.js') },
  { id: 'maya', name: '瑪雅曆', icon: 'globe', load: () => import('../modules/maya/maya.js') },
  { id: 'qimen-lifetime', name: '奇門終身局', icon: 'compass', load: () => import('../modules/qimen-lifetime/qimen-lifetime.js') },
  { id: 'timeline', name: '人生時光機', icon: 'timeline' },
  { id: 'lab', name: '命理實驗室', icon: 'flask' },
  { id: 'personal-oracle', name: '個人命理總覽', icon: 'card' },
];

export const chapters = routes.filter((route) => !['home', 'profiles', 'gallery', 'bond'].includes(route.id));

/** @param {RouteId} id */
export const href = (id) => id === 'home' ? '#/' : `#/${id}`;
