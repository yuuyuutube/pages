export const config = {
  motion: {
    toastMs: 2600,
    speechMs: 2200,
    idleMs: 15000,
    stampMs: 480,
  },
  maxBackupBytes: 2_000_000,
};

/** @typedef {'home' | 'profiles' | 'gallery' | 'bazi' | 'ziwei' | 'directions' | 'timeline' | 'lab'} RouteId */

/** @typedef {{ node: HTMLElement; focus?: HTMLElement }} View */

/** @typedef {import('../core/profiles-store.js').ProfileStore} ProfileStore */

/** @typedef {{ store: ProfileStore; signal: AbortSignal }} PageContext */

/** @typedef {{ id: RouteId; name: string; icon: string; load?: () => Promise<{mount: (context: PageContext) => View}> }} Route */

/** @type {Route[]} */
export const routes = [
  { id: 'home', name: '首頁', icon: 'home', load: () => import('../modules/home/home.js') },
  { id: 'profiles', name: '人物資料', icon: 'profile', load: () => import('../modules/profiles/profiles.js') },
  { id: 'gallery', name: '元件展示', icon: 'gallery', load: () => import('../modules/gallery/gallery.js') },
  { id: 'bazi', name: '八字探索', icon: 'pillars', load: () => import('../modules/bazi/bazi.js') },
  { id: 'ziwei', name: '紫微斗數', icon: 'stars', load: () => import('../modules/ziwei/ziwei.js') },
  { id: 'directions', name: '八宅命卦', icon: 'compass' },
  { id: 'timeline', name: '人生時光機', icon: 'timeline' },
  { id: 'lab', name: '命理實驗室', icon: 'flask' },
];

export const chapters = routes.filter((route) => !['home', 'profiles', 'gallery'].includes(route.id));

/** @param {RouteId} id */
export const href = (id) => id === 'home' ? '#/' : `#/${id}`;
