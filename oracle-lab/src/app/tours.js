import { birthStorageNotice, staticSite } from './site.js';
// 各頁的導覽腳本。店員講主要內容，小鳥在 aside 補一句旁白。
// 改了某頁的腳本、想讓看過的人再看一次時，把那一頁的 version 加 1。
import { bondApp, bondApps } from './bond-apps.js';
import { routes } from './config.js';

/** @typedef {import('../ui/tour.js').Tour} Tour */
/** @typedef {import('../ui/tour.js').TourStep} TourStep */

/** 依按鈕或連結的文字找元素。 @param {string} selector @param {RegExp} pattern */
const byText = (selector, pattern) => (/** @type {ParentNode} */ scope) =>
  [...scope.querySelectorAll(selector)].find((node) => pattern.test((node.getAttribute('aria-label') ?? node.textContent ?? '').trim())) ?? null;

/** @type {TourStep} */
const replay = {
  target: '.tour-trigger',
  title: '想再看一次？',
  text: '導覽只會在第一次打開這一頁時自動出現。之後想重看，按右上角這個問號就好。',
  aside: '啾！（小鳥說：選了生辰卡之後再按一次，會多介紹結果的部分。）',
};

/** @type {TourStep} */
const exportStep = {
  target: ['main [aria-label^="匯出"]', 'main [title^="匯出"]'],
  title: '匯出結果',
  text: '可以下載圖片、Markdown、JSON，或複製一份給 AI 解盤用的資料。匯出前可以自己決定要不要放暱稱和出生資料。',
};

/** @type {TourStep} */
const headlineStep = {
  target: 'main .headline-card',
  title: '命盤骨架',
  text: '先看這張摘要卡就能抓到重點。每一項旁邊會標出依據：傳統定義、計數，或計算結果。',
};

/** @type {TourStep} */
const highlightStep = {
  target: 'main .highlight-section:not([aria-hidden])',
  title: '亮點',
  text: '這裡挑出你這張盤比較少見的組合，旁邊的比例是用隨機日期抽樣估出來的，只代表少見，不代表好壞。',
  aside: '啾啾～（小鳥說：有「查看依據」按鈕的亮點，按下去會帶你看到盤上的出處。）',
};

/** @type {TourStep} */
const timelineStep = {
  target: 'main .life-timeline',
  title: '時間軸',
  text: '一生的運程排成一條線，點任一段可以看那一段的細節，也會標出現在的位置。',
};

/**
 * 十五個占卜頁共用的流程，再插入各頁自己的特色步驟。
 * @param {{ setup: string[]; guide?: string[]; features?: TourStep[]; aside?: string }} page
 * @param {import('./config.js').Route} route
 * @returns {TourStep[]}
 */
function systemSteps(page, route) {
  return [
    {
      target: ['main [class*="-guest"]', ...page.setup, 'main [class*="-setup"]', 'main .page-heading h1'],
      title: route.name,
      text: `${route.summary ?? ''}這一頁用你目前選的生辰卡來算；還沒有卡就先建一張，想換人就按畫面最上面中間的人物名字。`,
      aside: page.aside,
    },
    ...(page.features ?? []),
    headlineStep,
    highlightStep,
    timelineStep,
    exportStep,
    {
      target: [...(page.guide ?? []), 'main details.term', 'main details'],
      title: '口徑與出處',
      text: '每一篇都附上計算口徑、流派差異和參考資料，展開就能看到結果是依什麼規則算的。想重看導覽，按右上角的問號。',
      aside: '啾！（小鳥說：選了生辰卡之後再看一次導覽，會多介紹結果的部分。）',
    },
  ];
}

/** @type {Record<string, Parameters<typeof systemSteps>[0]>} */
const systems = {
  bazi: {
    setup: ['main .bazi-setup'],
    aside: '啾！（小鳥說：出生在晚上 11 點後的人，記得看看「晚子時換日」那個選項。）',
    features: [
      { target: 'main .bazi-pillars', title: '四柱', text: '年、月、日、時四柱，日柱的天干就是日主。點任一柱可以看那一柱的細節。' },
    ],
  },
  ziwei: {
    setup: ['main .zi-birth-details', 'main .zi-setup'],
    features: [
      { target: 'main .zi-map-output', title: '十二宮命盤', text: '點任一宮，可以看那一宮的星曜與相關的宮位。' },
      { target: 'main .zi-scope', title: '切換運限', text: '從本命切到大限、流年、小限，甚至流月、流日、流時，盤面會跟著疊上當時的四化。' },
    ],
  },
  directions: {
    setup: ['main .directions-setup'],
    features: [
      { target: 'main .directions-house', title: '住宅坐向', text: '在羅盤上選房子的坐方，或填實測的坐山度數，就能看宅卦和八個方位，並和你的命卦一起比對。' },
      { target: 'main .directions-flying', title: '玄空飛星', text: '依三元九運和坐向排出的玄空飛星盤，是另一派的看法，並列參考。' },
    ],
    guide: ['main .directions-encyclopedia'],
  },
  astrology: {
    setup: ['main .astro-setup'],
    aside: '啾？（小鳥說：上升和宮位需要確切的出生時間和出生地喔。）',
    features: [{ target: 'main .astro-wheel-panel', title: '本命盤', text: '星體、宮位和相位畫在同一張盤上，上方的工具可以調整顯示。' }],
    guide: ['main .astro-glossary'],
  },
  'human-design': {
    setup: ['main .hd-setup'],
    features: [{ target: 'main .hd-graph-panel', title: '人體圖', text: '九個中心、通道和閘門畫在同一張圖上，上方可以切換只看人格、只看設計，或兩者整合。' }],
    guide: ['main .hd-basics'],
  },
  sukuyodo: {
    setup: ['main .suyao-setup', 'main .suyao-form'],
    features: [{ target: 'main .suyao-result', title: '本命宿', text: '依出生那天月亮所在的宿決定本命宿，下面還有每日宿可以查。' }],
    guide: ['main .suyao-method'],
  },
  numerology: {
    setup: ['main .num-setup', 'main .num-form'],
    features: [
      { target: 'main .num-life', title: '生命數', text: '把出生年月日的數字加總化簡得到生命數，旁邊附上性格與優勢的說明。' },
      { target: 'main .num-cycle', title: '個人年與個人月', text: '每年和每個月都有自己的週期數，點月份可以切換。' },
    ],
    guide: ['main .num-rules'],
  },
  vedic: {
    setup: ['main .vedic-card'],
    aside: '啾！（小鳥說：印度占星用恆星黃道，所以星座常常跟西洋占星差一格。）',
    features: [{ target: 'main .vedic-results', title: '印度占星結果', text: '包含月宿、本命盤和大運。' }],
    guide: ['main .vedic-method'],
  },
  'seven-luminaries': {
    setup: ['main .seven-card'],
    features: [{ target: 'main .seven-results', title: '七政四餘結果', text: '日月五星和四餘所在的宿度，以及命度與行限。' }],
    guide: ['main .seven-method'],
  },
  'nine-star-ki': {
    setup: ['main .ki-setup'],
    features: [
      { target: 'main .ki-result', title: '本命星與月命星', text: '本命星依出生年、月命星依出生月，都以節氣為界。' },
      { target: 'main .ki-board-layout', title: '九宮盤', text: '本命或查詢日期的年、月、日九宮盤，看每顆星落在哪個方位。' },
    ],
    guide: ['main .ki-guide'],
  },
  'he-luo': {
    setup: ['main .heluo-setup'],
    features: [{ target: 'main .heluo-result', title: '河洛命盤', text: '先天卦、後天卦與一生的大運卦都在這裡。' }],
    guide: ['main .heluo-guide'],
  },
  maya: {
    setup: ['main .maya-profile-card', 'main .maya-input'],
    aside: '啾啾。（小鳥說：史實瑪雅曆和 Dreamspell 是兩套不同的系統，本站分開列。）',
    features: [
      { target: 'main .maya-glance', title: '今天的瑪雅曆', text: '先看今天在長紀曆和曆輪上的位置。' },
      { target: 'main .maya-result', title: '你的生日', text: '出生日期換算成長紀曆、卓爾金曆和哈布曆。' },
    ],
    guide: ['main .maya-guide'],
  },
  'qimen-lifetime': {
    setup: ['main .qimen-setup'],
    features: [{ target: 'main .qimen-result', title: '終身局', text: '依出生時刻起出的奇門九宮，下面還有年命宮、大運與流年的位置。' }],
    guide: ['main .qimen-guide'],
  },
};

/** @type {Record<string, Tour>} */
const pageTours = {
  home: {
    id: 'home', version: 2, steps: [
      { target: '.desk', title: '歡迎來到生辰篇', text: '我是這裡的櫃台員。這個網站用公開的曆法與天文資料，把各種命理體系的排盤攤開給你看。',
        aside: '啾！（小鳥說：點書堆可以聽小知識，點我會跟你打招呼。）' },
      { target: ['.desk-action', '.home-mine'], title: '先留一張生辰卡', text: birthStorageNotice },
      { target: '.chapter-index', title: '生辰篇目', text: '每一篇是一種體系。上方是今天的曆法小卡，下面依序列出各篇，看過的會記下來。' },
      { target: '.chapter-bond', title: '緣分篇', text: '想看兩個人或一群人的關係，從這裡進去。' },
      { target: '.profile-trigger', title: '切換人物', text: '不管在哪一頁，按這裡都能換成另一張生辰卡，頁面會用新的人重算。' },
      { target: '[aria-label="展示所有篇目"]', title: '篇目選單', text: '在任何一頁都能從這裡跳到其他篇。' },
      { target: '.nav-login', title: staticSite ? '進度備份' : 'LINE 登入與同步', text: staticSite
        ? '可在這裡匯出或匯入探索進度。生辰卡另在「我的生辰卡」備份。'
        : '免費排盤可用訪客模式。用 LINE 登入後可同步探索進度、導覽紀錄和音效；生辰卡可在卡冊手動備份。' },
      replay,
    ],
  },
  profiles: {
    id: 'profiles', version: 2, steps: [
      { target: 'main .page-heading h1', title: '我的生辰卡', text: birthStorageNotice },
      { target: byText('main button, main a', /^新增生辰卡$/), title: '新增生辰卡', text: '填暱稱和出生日期就能開始；補上出生時間、傳統排盤參數和出生地，可以算的篇會更多。' },
      { target: 'main .profile-book', title: '卡片本', text: '左右翻頁瀏覽卡片。每張卡可以編輯、複製、設成預設，或單獨匯出。' },
      { target: 'main .profile-complete', title: '資料完整度', text: '看看還缺哪些資料，以及補上之後能多算哪幾篇。' },
      { target: 'main .profile-coincidence', title: '卡片之間的巧合', text: '有兩張以上的卡時，這裡會列出彼此生日的巧合。' },
      { target: ['main [aria-label="匯出所有生辰卡"]', 'main [aria-label="匯入生辰卡"]'], title: '備份與匯入', text: '換裝置或清瀏覽器前，記得先匯出備份；之後可以再匯入回來。',
        aside: '啾！（小鳥說：清除瀏覽器資料會連生辰卡一起清掉喔。）' },
      { target: byText('main button', /^雲端備份$/), title: '手動備份生辰卡',
        text: '可勾選或全選生辰卡，確認後上傳到目前的 LINE 帳號，最多 10 張。換裝置後，用同一帳號在這裡還原。刪除雲端副本會保留本機卡片。' },
      replay,
    ],
  },
  gallery: {
    id: 'gallery', version: 1, steps: [
      { target: 'main .page-heading h1, main h1', title: '符號圖鑑', text: '各體系用到的符號都收在這裡，可以慢慢翻。' },
      { target: 'main .symbol-shelf', title: '書架', text: '每一層是一個體系。你的生辰卡裡出現的九星、圖騰、調性、生命數、命卦與 Haab’ 月，會自動蓋上章。' },
      replay,
    ],
  },
  'gallery-dev': {
    id: 'gallery-dev', version: 1, steps: [
      { target: 'main h1', title: '元件展示', text: '這是網站元件的展示頁，給開發時檢查樣式用。' },
      replay,
    ],
  },
  bond: {
    id: 'bond', version: 1, steps: [
      { target: 'main h1', title: '緣分篇', text: '這裡用各種體系看兩個人或一群人的關係。' },
      { target: 'main .pair-selector', title: '選兩個人', text: '先選人物 A 和 B。中間的按鈕可以交換兩人觀察的方向。', aside: '啾～（小鳥說：沒有朋友的生辰卡？可以加研究用的虛構人物練習。）' },
      { target: 'main .bond-topic', title: '關係主題', text: '選想探索的主題，例如溝通、家庭或合作。主題會寫進匯出資料和 AI 解盤提示，不改變各應用的計算與排序。' },
      { target: 'main .bond-tool-buttons', title: '工具', text: '匯出這組人的資料，或加入研究用的虛構人物。' },
      { target: 'main .bond-app-list', title: '緣分應用', text: '每一格是一種體系的合盤應用，點進去就能看這兩個人的結果。' },
      { target: 'main .bond-groups', title: '多人群組', text: '把幾張生辰卡編成群組，給多人關係的應用使用。' },
      replay,
    ],
  },
  'personal-oracle': {
    id: 'personal-oracle', version: 1, steps: [
      { target: 'main .page-heading h1, main h1', title: '個人命理總覽', text: '把各體系的本命結構並排在一起看，資料越完整，並列的篇越多。' },
      { target: 'main .oracle-setup', title: '使用的生辰卡', text: '用目前選的生辰卡計算。缺出生時間或地點的篇，會標出候選或需要補的資料。' },
      headlineStep,
      highlightStep,
      exportStep,
      replay,
    ],
  },
  account: {
    id: 'account', version: 1, steps: [
      { target: 'main h1', title: '會員中心', text: '登入與購買報告的功能還在準備中。免費排盤不需要登入，也不會用到這一頁。' },
      replay,
    ],
  },
};

for (const route of routes) {
  const page = systems[route.id];
  if (page) pageTours[route.id] = { id: route.id, version: 1, steps: systemSteps(page, route) };
}

/** @param {import('./bond-apps.js').BondApp} app @returns {Tour} */
function bondAppTour(app) {
  return {
    id: `bond/${app.id}`, version: 1, steps: [
      { target: 'main h1', title: app.name, text: `用${app.system}看${app.scope === 'group' ? '一群人' : '兩個人'}之間的關係。` },
      { target: 'main .bond-switcher', title: '換一種體系', text: '這排可以直接切到其他緣分應用，選好的人物會保留。' },
      { target: ['main .pair-selector', 'main [class*="group-select"]', 'main [class*="group-picker"]'], title: app.scope === 'group' ? '選擇群組' : '選兩個人',
        text: app.scope === 'group' ? '先選一個群組，結果會依群組成員計算。' : '選人物 A 和 B；交換按鈕可以換觀察方向。' },
      { target: ['main .bond-app-main [class$="-stage"]', 'main .bond-app-main [class*="-stage "]', 'main .bond-app-main section.paper', 'main .bond-app-main [class*="-summary"]'],
        title: '關係結果', text: `結果依${app.scope === 'group' ? '成員' : '兩人'}的生辰資料計算。${app.note ?? ''}` },
      { target: byText('main .bond-app-main button', /^匯出/), title: '匯出', text: '可以把這次的關係結果匯出保存。' },
      { target: ['main .bond-app-main details', 'main details'], title: '口徑與出處', text: '展開可以看計算規則和參考資料。想重看導覽，按右上角的問號。', aside: '啾。（小鳥說：合盤只是觀察角度，不替任何關係下定論。）' },
    ],
  };
}

for (const app of bondApps) pageTours[`bond/${app.id}`] = bondAppTour(app);

/** @param {string | undefined} route @param {string | undefined} detail @returns {Tour | undefined} */
export function tourFor(route, detail) {
  if (!route) return undefined;
  if (route === 'bond' && detail) return bondApp(detail) ? pageTours[`bond/${detail}`] : undefined;
  return pageTours[route];
}

export const allTours = () => Object.values(pageTours);
