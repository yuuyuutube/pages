import { cloudNotice } from '../cloud/availability.js';
import { staticSite } from './site.js';
import { bondApp } from './bond-apps.js';
import { href, routes } from './config.js';
import { openChapterMenu } from './chapter-menu.js';
import { copy } from './copy.js';
import { cloudEvents, cloudStatus, refreshCloud, startCloud } from '../cloud/client.js';
import { openCloudDialog } from '../cloud/dialog.js';
import { recordVisit } from '../modules/home/progress.js';
import { commerceMode } from '../commerce/mode.js';
import { ProfileStore } from '../core/profiles-store.js';
import { iconButton, iconLink } from '../ui/buttons.js';
import { openDialog } from '../ui/dialog.js';
import { el, idFor } from '../ui/dom.js';
import { announce } from '../ui/feedback.js';
import { icon } from '../ui/icons.js';
import { speech } from '../ui/npc.js';
import { profileTagBadges } from '../ui/profile-tags.js';
import { soundEnabled, toggleSound } from '../ui/sound.js';
import { autoplayTour, closeTour, runTour } from '../ui/tour.js';
import { tourFor } from './tours.js';


const app = document.getElementById('app');
if (!app) throw new Error('找不到網站容器。');
const root = /** @type {HTMLElement} */ (app);
const main = el('main', { id: 'main', tabindex: '-1', class: 'main-content' });
const homeLink = iconLink('home', '首頁', href('home'));
const backLink = iconLink('back', '返回首頁', href('home'));
backLink.hidden = true;
/** @type {import('./config.js').RouteId | undefined} */
let activeRoute;
/** @type {string | undefined} */
let activeDetail;
const chapterButton = iconButton('gallery', '展示所有篇目', () => {
  const dialog = openChapterMenu(activeRoute, page?.signal, chapterButton);
  chapterButton.setAttribute('aria-expanded', 'true');
  dialog.addEventListener('close', () => chapterButton.setAttribute('aria-expanded', 'false'), { once: true });
}, 'tool-button');
chapterButton.setAttribute('aria-haspopup', 'dialog');
chapterButton.setAttribute('aria-expanded', 'false');
const userName = el('span', { class: 'active-person-name' }, '訪客');
const userButton = el('button', { class: 'profile-trigger', type: 'button', 'aria-haspopup': 'dialog', 'aria-label': '切換人物：訪客' },
  icon('profile'), userName, icon('chevron'));
const tourButton = iconButton('question', '導覽', () => {
  const tour = tourFor(activeRoute, activeDetail);
  if (!tour || !runTour(tour, { signal: page?.signal, returnFocus: tourButton })) announce('這一頁目前沒有導覽。');
}, 'tool-button tour-trigger');
const soundButton = iconButton('mute', '音效', () => {
  toggleSound();
  renderSound();
}, 'tool-button');

function renderSound() {
  const enabled = soundEnabled();
  soundButton.setAttribute('aria-pressed', String(enabled));
  soundButton.title = enabled ? '關閉音效' : '開啟音效';
  soundButton.replaceChildren(icon(enabled ? 'sound' : 'mute'));
}

renderSound();
window.addEventListener('oracle:soundchange', renderSound);
const login = commerceMode() === 'off'
  ? el('button', { class: 'nav-login', type: 'button', 'aria-haspopup': 'dialog' }, staticSite ? '進度備份' : '進度同步')
  : null;
if (login) {
  login.addEventListener('click', () => openCloudDialog(login, page?.signal));
  cloudEvents.addEventListener('change', () => {
    const state = cloudStatus();
    const paused = state.availability !== 'ready';
    login.textContent = paused ? '雲端暫停' : state.account ? '已登入' : state.configured ? 'LINE 登入' : '進度同步';
    login.dataset.state = paused ? 'pending' : state.account ? state.status === '已同步' ? 'synced' : 'pending' : state.configured ? 'ready' : 'local';
    login.title = paused ? cloudNotice(state.availability) : state.account ? state.status === '訪客' ? '準備同步' : state.status : '登入與進度同步';
  });
}
const nav = el('nav', { class: 'site-nav', 'aria-label': '全站導覽' },
  el('div', { class: 'nav-side' }, homeLink, backLink, login),
  el('div', { class: 'nav-center' }, userButton),
  el('div', { class: 'nav-side nav-tools' }, tourButton, soundButton, chapterButton));

root.replaceChildren(nav, main);
document.querySelector('.skip-link')?.addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

if (login && !staticSite) {
  startCloud();
  await new Promise((resolve) => { void refreshCloud(() => resolve(undefined)); });
  if (new URL(location.href).searchParams.get('line') === 'failed') {
    const clean = new URL(location.href);
    clean.searchParams.delete('line');
    history.replaceState(null, '', clean);
    announce('LINE 登入未完成，請再試一次。');
  }
}
const localAccount = login && !staticSite ? cloudStatus().account : null;
if (login && !staticSite) cloudEvents.addEventListener('change', () => {
  if (cloudStatus().account !== localAccount) location.reload();
});
const store = await ProfileStore.open(localAccount ?? '');
if (!store.persistent) announce(copy.storageUnavailable);
store.addEventListener('storageerror', () => announce('生辰卡資料庫正在更新。請重新載入。'));
const updateUser = () => {
  const name = store.active?.nickname ?? '訪客';
  userName.textContent = name;
  userButton.setAttribute('aria-label', `切換人物：${name}`);
  renderSound();
};
updateUser();
store.addEventListener('change', updateUser);

/** @type {AbortController} */
let page;

/** @param {string} name @param {string | null} id @param {boolean} marked @param {boolean} pinned @param {string[]} [tags] */
function profileOption(name, id, marked, pinned, tags = []) {
  const nickname = el('span', { id: idFor('quick-name') }, name);
  const defaultLabel = pinned ? el('small', { id: idFor('quick-default') }, '預設') : null;
  const badges = profileTagBadges(tags);
  if (badges) badges.id = idFor('quick-tags');
  const option = el('button', {
    type: 'button', class: 'quick-option', 'aria-pressed': String(marked),
    'aria-labelledby': defaultLabel ? `${nickname.id} ${defaultLabel.id}` : nickname.id,
    'aria-describedby': badges?.id,
  }, icon(id ? 'profile' : 'globe'), el('span', { class: 'quick-person' }, nickname, badges), defaultLabel,
    marked ? icon('check') : null);
  option.addEventListener('click', async () => {
    option.disabled = true;
    try {
      await store.select(id);
      announce(id ? `現在使用 ${name}。` : copy.guest);
      option.closest('dialog')?.close();
    } catch (error) {
      announce(error instanceof Error ? error.message : '切換沒有完成，再試一次？');
    } finally {
      option.disabled = false;
    }
  });
  return option;
}

userButton.addEventListener('click', () => {
  const list = el('div', { class: 'quick-options', 'aria-label': '可用人物' },
    profileOption('訪客', null, store.current.activeId === null, false),
    ...store.current.profiles.map(({ nickname, id, tags }) =>
      profileOption(nickname, id, id === store.current.activeId, id === store.current.defaultId, tags)));
  const manage = el('a', { href: href('profiles'), class: 'button outline' }, '管理人物');
  const panel = el('div', { class: 'dialog-body quick-body' }, list, manage);
  const dialog = openDialog({ title: '切換人物', content: panel, sheet: true, signal: page?.signal });
  userButton.setAttribute('aria-expanded', 'true');
  dialog.addEventListener('close', () => userButton.setAttribute('aria-expanded', 'false'), { once: true });
  manage.addEventListener('click', () => dialog.close());
  const selected = list.querySelector('button[aria-pressed="true"]');
  if (selected instanceof HTMLElement) selected.focus();
});

/** @param {string} name @param {boolean} [found] */
function unavailable(name, found = true) {
  const node = el('section', { class: 'closed-page paper' },
    el('div', { class: 'closed-art' }, icon('lock')),
    el('h1', {}, name),
    found ? el('p', { class: 'status-chip' }, '尚未開放') : null,
    speech(found ? copy.closed : copy.missingRoute));
  return { node };
}

/** @param {boolean} [initial] */
async function navigate(initial = false) {
  recordVisit(location.hash);
  page?.abort();
  closeTour();
  const currentPage = new AbortController();
  page = currentPage;
  const [id = 'home', detail, extra] = location.hash.replace(/^#\/?/, '').split('/');
  const route = routes.find((item) => item.id === (id || 'home') && extra === undefined
    && (detail === undefined || (item.id === 'profiles' && detail === 'new') || (item.id === 'bond' && Boolean(bondApp(detail))) || (item.id === 'account' && /^[\w-]{1,40}$/.test(detail))));
  const isHome = route?.id === 'home';
  root.classList.toggle('is-home', isHome);
  homeLink.hidden = !isHome;
  backLink.hidden = isHome;
  activeRoute = route?.id;
  activeDetail = detail;
  const routeName = route?.id === 'bond' && detail ? `${bondApp(detail)?.name}｜${route.name}` : route?.name;
  document.title = `${isHome ? '生辰篇' : (routeName ?? '找不到頁面')}｜ORACLE LAB`;
  main.setAttribute('aria-busy', 'true');
  main.replaceChildren(el('div', { class: 'skeleton', 'aria-hidden': 'true' }, el('i'), el('i'), el('i')));
  /** @type {import('./config.js').View} */
  let view;
  try {
    view = route?.load
      ? (await route.load()).mount({ store, signal: currentPage.signal, detail })
      : unavailable(route?.name ?? '找不到頁面', Boolean(route));
  } catch {
    if (currentPage.signal.aborted) return;
    view = { node: el('section', { class: 'closed-page paper' }, speech('這扇門暫時卡住了。重新載入再試試？')) };
  }
  if (currentPage.signal.aborted) return;
  main.replaceChildren(view.node);
  main.removeAttribute('aria-busy');
  main.scrollTop = 0;
  window.scrollTo(0, 0);
  if (!initial) (view.focus ?? main).focus({ preventScroll: true });
  if (route?.id === 'profiles' && detail === 'new') {
    window.history.replaceState(null, '', href('profiles'));
    view.node.dispatchEvent(new Event('create-profile'));
  }
  // 第一次打開這一頁時自動播放導覽（每頁各自記錄是否看過）。
  if (route?.load) autoplayTour(tourFor(route.id, detail), currentPage.signal);
}

// 載入時就套用 ?commerce=mock／off，不必等到某個頁面用到才生效。
commerceMode();
window.addEventListener('hashchange', () => { void navigate(); });
await navigate(true);
