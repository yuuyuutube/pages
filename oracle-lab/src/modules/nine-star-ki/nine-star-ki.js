import { href } from '../../app/config.js';
import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { directions } from '../../core/directions.js';
import { displayDate } from '../../core/profiles-model.js';
import { button, iconButton } from '../../ui/buttons.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { segments } from '../../ui/fields.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { calculateNineStarKi, calculateQuery, monthSchedule, ruleset, sources, starBoard, yearStar } from './engine.js';
import { boardTitle, openNineStarExport } from './exports.js';
import { travelPanel } from './travel-view.js';
import { tiltPalace } from './travel.js';
import { homeOf, japanClock, star, stars } from './knowledge.js';
import { dayCycle } from './day.js';
import { detectors, highlightVersion } from './highlights.js';
import { markerChip, markerLegend } from './markers.js';
import { rarityTable } from './rarity.js';
import { boardMarkers, natalWalk, threeBoardCounts } from './walk.js';
import { yearBranch } from './travel.js';
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { highlightSection, rarityFootnote } from '../../ui/highlights.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {ReturnType<typeof calculateNineStarKi>} Result */
/** @typedef {ReturnType<typeof calculateQuery>} Query */
/** @typedef {keyof typeof boardTitle} Layer */

const layers = /** @type {const} */ (['birthYear', 'birthMonth', 'birthDay', 'queryYear', 'queryMonth', 'queryDay']);
const [birthYear, birthMonth, birthDay, queryYear, queryMonth, queryDay] = layers;

/** @param {ReturnType<typeof starBoard>[number]} palace */
const palaceLabel = ({ id, label, trigram }) => id === 'C' ? '中宮' : `${label} · ${trigram}宮`;

/** @typedef {ReturnType<typeof boardMarkers>} Markers */

/** @param {number} center @param {AbortSignal} signal @param {Markers} [marks] */
function boardView(center, signal, marks) {
  const cells = starBoard(center);
  const description = el('div', { class: 'ki-palace-reading', 'aria-live': 'polite' });
  const buttons = cells.map((cell, index) => {
    const entry = star(cell.star);
    const tags = marks?.get(cell.id)?.markers ?? [];
    const node = el('button', { type: 'button', class: 'ki-cell', 'data-element': entry.element, 'data-marked': tags.length ? 'true' : undefined },
      el('span', {}, palaceLabel(cell)), el('strong', {}, cell.star), el('span', {}, entry.name),
      tags.length ? el('span', { class: 'ki-cell-marks' }, ...tags.map(markerChip)) : null);
    node.addEventListener('click', () => select(index));
    return node;
  });
  /** @param {number} index */
  function select(index) {
    buttons.forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
    const cell = cells[index];
    const entry = star(cell.star);
    const home = homeOf(cell.star);
    const tags = marks?.get(cell.id)?.markers ?? [];
    description.replaceChildren(el('h4', {}, `${palaceLabel(cell)} · ${entry.name}`),
      el('p', { class: 'ki-meta' }, `此宮五行 ${cell.element} · 來星五行 ${entry.element} · 原定位 ${home ? palaceLabel(home) : ''}`),
      ...(tags.length ? [el('p', { class: 'ki-cell-marks' }, ...tags.map(markerChip))] : []),
      el('p', {}, entry.text));
  }

  const order = cells.map(({ order }, index) => ({ order, node: buttons[index] })).sort((a, b) => a.order - b.order);
  const motion = diagramMotion(order.map(({ node }) => node), signal, { replay: '重播九星入宮', skip: '跳過九星入宮動畫' },
    (node, i) => node.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1)' }],
      { delay: i * 85, duration: 250, fill: 'backwards', easing: 'ease-out' }));
  select(4);
  return { board: el('div', { class: 'ki-board', role: 'group', 'aria-label': '九宮方位盤，北方在上' }, ...buttons),
    description, motion, legend: markerLegend([...(marks?.values() ?? [])].flatMap(({ markers }) => markers)) };
}

/** @param {string} label @param {number} number @param {string} subtitle */
function starSummary(label, number, subtitle) {
  const entry = star(number);
  return el('div', { class: 'ki-star-summary', 'data-element': entry.element },
    el('dt', {}, label), el('dd', {}, el('strong', {}, entry.name), el('span', { class: 'ki-meta' }, subtitle), el('p', {}, entry.text)));
}

/** @param {Query} query */
function scheduleView(query) {
  const { year, start } = query.period;
  const leadingYear = Math.min(year, lastYear - 8);
  return el('div', { class: 'ki-cycles' },
    el('details', { class: 'paper ki-card' }, el('summary', {}, '九年星序'),
      el('p', { class: 'ki-meta' }, '每欄以立春起算。逐年退一星，九年回到同一星。'),
      el('ol', { class: 'ki-cycle-list' }, ...Array.from({ length: 9 }, (_, i) => {
        const value = leadingYear + i;
        return el('li', { 'aria-current': value === year ? 'true' : null }, el('span', {}, value + ' 年'),
          el('strong', {}, star(yearStar(value)).name));
      }))),
    el('details', { class: 'paper ki-card' }, el('summary', {}, `${year} 節年 · 十二節月`),
      el('p', { class: 'ki-meta' }, '以下交節時刻使用日本標準時間。粗體標記目前查詢的節月。'),
      el('ol', { class: 'ki-cycle-list' }, ...monthSchedule(year).map((period) => el('li', {
        'aria-current': start === period.start ? 'true' : null,
      }, el('span', {}, `${period.branch}月 · ${period.term}`),
      el('strong', {}, star(period.monthly).name), el('span', { class: 'ki-meta' }, japanClock(period.start)))))));
}

/** 今日卡：以日本日期取日星；有本命星時一併列出它在今日日盤落在哪一宮。 @param {number | null} natal */
export function todayCard(natal) {
  const today = japanClock(Date.now()).slice(0, 10);
  const day = dayCycle(today);
  const palace = natal ? starBoard(day.star).find(({ star: value }) => value === natal) : null;
  return el('section', { class: 'paper ki-card ki-today', 'aria-label': '今日日盤' },
    el('p', { class: 'ki-today-date' }, `今日 ${today}（日本日期）`),
    el('dl', { class: 'ki-today-facts' },
      el('div', {}, el('dt', {}, '日星'), el('dd', {}, star(day.star).name)),
      el('div', {}, el('dt', {}, '遁'), el('dd', {}, `${day.ascending ? '陽遁' : '陰遁'}${day.leap ? ' · 九星閏' : ''}`)),
      natal && palace ? el('div', {}, el('dt', {}, `本命${star(natal).name}`), el('dd', {}, `今日落${palaceLabel(palace)}`)) : null));
}

/** 本命星九年走宮。 @param {number} natal @param {number} year */
function walkView(natal, year) {
  const thisYear = Number(japanClock(Date.now()).slice(0, 4));
  const start = Math.max(firstYear, Math.min(year - 4, lastYear - 8));
  const walk = natalWalk(natal, start);
  return el('section', { class: 'paper ki-card ki-walk' }, el('h3', {}, `本命${star(natal).name}九年走宮`),
    el('p', { class: 'ki-meta' }, '每年以立春換年，把年星入中宮後看本命星落在哪一宮。本命星回到中宮的年份，傳統稱「八方塞」；此處只標出年份，不作吉凶判讀。'),
    el('ol', { class: 'ki-walk-list' }, ...walk.map(({ year: value, annual, palace, center }) =>
      el('li', { 'aria-current': value === year ? 'true' : undefined, 'data-now': value === thisYear ? 'true' : undefined, 'data-center': center ? 'true' : undefined },
        el('span', {}, `${value}`), el('strong', {}, palace.id === 'C' ? '中宮' : `${palace.label} · ${palace.trigram}`),
        el('small', {}, `年星 ${annual}`), center ? el('em', {}, '八方塞') : null))),
    el('p', { class: 'ki-meta' }, '粗框是目前查詢的節年，虛線框是今年。'));
}

/** 三盤並看計數。 @param {Query} query @param {number} natal @param {number} monthly */
function countsView(query, natal, monthly) {
  const rows = threeBoardCounts(query, natal, monthly);
  const names = ['年', '月', '日'];
  return el('section', { class: 'paper ki-card ki-counts' }, el('h3', {}, '三盤相生方位計數'),
    el('p', { class: 'ki-meta' }, `氣學常把年盤、月盤、日盤並看。下表數出查詢時點的三盤中，各方位有幾盤入星與本命、月命兩星相生或同五行，且沒有方位標記。只是計數，不是分數。`),
    el('ol', { class: 'ki-count-list' }, ...rows.map(({ palace, flags, count }) =>
      el('li', { 'aria-label': `${palace.label}方 ${count}／3，${flags.map((flag, i) => `${names[i]}盤${flag ? '相生或同氣' : '未列'}`).join('、')}` },
        el('strong', {}, palace.label), el('span', { class: 'ki-count-dots', 'aria-hidden': 'true' },
          ...flags.map((flag, i) => el('i', { 'data-on': flag ? 'true' : undefined }, names[i]))),
        el('span', {}, `${count}／3`)))));
}

/** @param {Result} result */
function highlightsView(result) {
  const items = pickChartHighlights(result, detectors, rarityTable, highlightVersion).map(({ detector, found, rarity }) =>
    ({ name: detector.name, title: found.title, rarity }));
  return highlightSection({ title: '九星亮點', items, className: 'ki-highlights',
    empty: '這張盤沒有抽樣比例低於 35% 的重合結構。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, samplingNote) });
}

function readingGuide() {
  return el('section', { class: 'paper ki-card ki-guide' }, el('h2', {}, '九星氣學怎麼看'),
    el('details', {}, el('summary', {}, '本命星、月命星與節氣'),
      el('p', {}, '本命星取出生節年的中宮星，月命星取出生節月的中宮星。傳統上可把本命當作較長期的生活取向，月命則觀察較細的反應與生活習慣。解說使用九星與原定位的五行、卦象來取象。'),
      el('p', {}, ruleset.yearBoundary, ' ', ruleset.monthBoundary),
      el('p', {}, '生辰卡的公曆或農曆先換算為出生地民用日期。時間約略或不詳時按當地整日比對，落在交節日會列出可能的兩盤。')),
    el('details', {}, el('summary', {}, '日命星與傾斜宮'),
      el('p', {}, ruleset.dayBoundary),
      el('p', {}, '日命星取出生地民用日期的日星，查詢日星使用日本日期。傾斜宮看本命星在出生月盤落到哪一宮，傳統上用該宮卦象補看習慣與傾向。落在中宮時，本站列為中宮，沒有外方卦。')),
    el('details', {}, el('summary', {}, '九宮與方位'),
      el('p', {}, ruleset.board),
      el('p', {}, '盤面北方置上。每宮的卦與五行固定，所入的星隨年、月或日改變。五黃入中宮時可看到九星的原定位。旅行與搬遷方位同時呈現三盤的標記。')),
    el('details', {}, el('summary', {}, '九星解說'),
      el('dl', { class: 'ki-cycle-list' }, ...stars.map(({ name, element, image, text }) =>
        el('div', {}, el('dt', {}, name), el('dd', { class: 'ki-meta' }, `五行 ${element} · ${image}`), el('dd', {}, text))))),
    el('details', {}, el('summary', {}, '參考資料'),
      el('ul', {}, ...sources.map(({ title, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, title))))));
}

/** @param {Result} result @param {Profile} person @param {AbortSignal} signal @param {boolean} [play] */
function resultView(result, person, signal, play = true) {
  const now = japanClock(Date.now());
  // 日期或時間一改就重算；「更新查詢」按鈕保留給鍵盤與習慣按鈕的使用者。
  const pickDate = datePicker('查詢日期', { value: now.slice(0, 10), minYear: firstYear, maxYear: lastYear, signal, onChange: () => setQuery() });
  const pickTime = timePicker('查詢時間（JST）', { value: now.slice(11, 16), signal, onChange: () => setQuery() });
  let query = calculateQuery(pickDate.value, pickTime.value);
  let candidate = 0;
  /** @type {Layer} */
  let layer = birthYear;
  let diagramRun = new AbortController();
  let animateBoard = play;
  signal.addEventListener('abort', () => diagramRun.abort(), { once: true });
  const natal = el('dl', { class: 'paper ki-summary' });
  const comparison = el('p', { class: 'ki-meta', 'aria-live': 'polite' });
  const boardSlot = el('div', { class: 'ki-board-slot' });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const schedule = el('div', {});
  const walkSlot = el('div', {});
  const countSlot = el('div', {});
  const todaySlot = el('div', {});
  const travel = travelPanel(() => query, () => result.data.candidates[candidate], signal);
  const hasChoices = result.data.candidates.length > 1;
  const heading = el('h2', { tabindex: -1 }, hasChoices ? '本命星與月命星候選' : '本命星與月命星');
  const download = iconButton('export', '匯出九星氣學', () => openNineStarExport(result, candidate, query, layer, person, signal));
  const selectCandidate = hasChoices ? segments('選擇候選盤', result.data.candidates.map((period, i) => ({
    value: String(i), label: `${period.term}起 · ${star(period.annual).name}／${star(period.monthly).name}`,
  })), '0', (value) => { candidate = Number(value); renderNatal(); renderBoard(); renderQuery(); }) : null;
  const selectLayer = segments('九宮盤', layers.map((key) => ({ value: key, label: boardTitle[key] })),
    layer, (value) => { layer = /** @type {Layer} */ (value); renderBoard(); });

  function renderNatal() {
    const { year, annual, monthly, term, branch, start, end } = result.data.candidates[candidate];
    const tilt = tiltPalace(annual, monthly);
    const day = result.data.day;
    natal.replaceChildren(starSummary('本命星', annual, `${year} 節年 · 立春換年`),
      starSummary('月命星', monthly, `${branch}月 · ${term}起`),
      starSummary('日命星', day.star, `${day.ascending ? '陽遁' : '陰遁'}${day.leap ? ' · 九星閏' : ''}`),
      el('div', { class: 'ki-star-summary', 'data-element': tilt?.element ?? null }, el('dt', {}, '傾斜宮'),
        el('dd', {}, el('strong', {}, tilt ? palaceLabel(tilt) : '待定'),
          el('p', {}, tilt?.id === 'C' ? '本命星在出生月盤居中宮。' : tilt ? star(directions.find(({ id }) => id === tilt.id)?.number ?? 5).text : ''))),
      el('div', { class: 'ki-bounds' }, el('dt', {}, '出生節月範圍（JST）'),
        el('dd', {}, `${japanClock(start)} 至 ${japanClock(end)} 之前`)));
  }

  function renderBoard() {
    diagramRun.abort();
    diagramRun = new AbortController();
    const period = layer === birthYear || layer === birthMonth ? result.data.candidates[candidate] : query.period;
    const yearly = layer === birthYear || layer === queryYear;
    const day = layer === birthDay ? result.data.day : layer === queryDay ? query.day : null;
    const center = day?.star ?? (yearly ? period.annual : period.monthly);
    const { annual, monthly } = result.data.candidates[candidate];
    const branch = day ? day.branch : yearly ? yearBranch(period.year) : period.branch;
    const marks = boardMarkers(center, branch, day ? '日破' : yearly ? '歲破' : '月破', annual, monthly);
    const { board, description, motion, legend } = boardView(center, diagramRun.signal, marks);
    boardSlot.replaceChildren(el('div', { class: 'ki-heading' },
      el('div', {}, el('h3', {}, boardTitle[layer]),
        el('p', { class: 'ki-meta' }, `${day ? (day.ascending ? '陽遁' : '陰遁') : period.year + ' 節年' + (yearly ? '' : ' · ' + period.branch + '月')} · ${star(center).name}入中宮`)),
      motion.controls), el('div', { class: 'ki-board-layout' }, board, description), legend);
    if (animateBoard) motion.start();
    animateBoard = true;
  }

  function renderQuery() {
    const { year, annual, monthly, branch } = query.period;
    comparison.textContent = `${query.date} ${query.clock} JST · ${year} 節年 · 年星 ${star(annual).name} · ${branch}月 ${star(monthly).name} · 日星 ${star(query.day.star).name}`;
    travel.render();
    schedule.replaceChildren(scheduleView(query));
    const { annual: natalStar, monthly: monthStar } = result.data.candidates[candidate];
    walkSlot.replaceChildren(walkView(natalStar, year));
    countSlot.replaceChildren(countsView(query, natalStar, monthStar));
    todaySlot.replaceChildren(todayCard(natalStar));
  }

  function setQuery() {
    try {
      query = calculateQuery(pickDate.value, pickTime.value);
      error.hidden = true;
      renderQuery();
      if (layer === queryYear || layer === queryMonth || layer === queryDay) renderBoard();
    } catch (issue) {
      error.textContent = issue instanceof Error ? issue.message : '無法計算這個查詢時間。';
      error.hidden = false;
    }
  }

  renderNatal();
  renderQuery();
  renderBoard();
  return { heading, node: el('section', { class: 'ki-result' },
    el('div', { class: 'ki-heading' }, heading, download),
    ...result.warnings.map(({ message }) => el('p', { class: 'ki-warning', role: 'status' }, message)),
    selectCandidate, natal, todaySlot, highlightsView(result),
    el('section', { class: 'paper ki-card ki-query' }, el('h3', {}, '年、月、日盤查詢'),
      el('div', { class: 'ki-query-fields' }, pickDate.node, pickTime.node, button('更新查詢', 'outline', setQuery)),
      error, comparison),
    el('section', { class: 'paper ki-card ki-board-card' }, selectLayer, boardSlot), countSlot, walkSlot, travel.section, schedule) };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  /** @type {Profile | undefined} */
  let previous;
  let resultRun = new AbortController();
  const setup = el('section', { class: 'paper ki-card ki-setup' });
  const output = el('div', {});
  const node = el('section', { class: 'content-wrap ki-page' }, el('div', { class: 'page-heading' }, el('h1', {}, '九星氣學')),
    setup, output, readingGuide());
  signal.addEventListener('abort', () => resultRun.abort(), { once: true });

  function update() {
    const person = store.active;
    if (person === previous && setup.childElementCount) return;
    previous = person;
    resultRun.abort();
    output.replaceChildren();
    if (!person) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('挑一張生辰卡，我幫你找出生於哪個節月，再看看九星怎麼入宮。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') },
          hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      output.replaceChildren(todayCard(null));
      return;
    }
    const edit = button('編輯生辰卡', 'outline', () => editProfile(store, signal, person, () => edit));
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    /** @param {boolean} play 按鈕觸發時聚焦標題並播放入宮動畫；進頁自動排盤時保持靜止。 */
    const draw = (play) => {
      resultRun.abort();
      resultRun = new AbortController();
      error.hidden = true;
      try {
        const view = resultView(calculateNineStarKi(person.birth), person, resultRun.signal, play);
        output.replaceChildren(view.node);
        if (play) view.heading.focus();
      } catch (issue) {
        output.replaceChildren(todayCard(null));
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡無法排九星盤。';
        error.hidden = false;
      }
    };
    setup.replaceChildren(el('div', {}, el('strong', {}, person.nickname), el('p', { class: 'ki-meta' }, displayDate(person.birth.date))),
      el('div', { class: 'inline-tools' }, edit, button('排九星盤', 'primary', () => draw(true))), error);
    draw(false);
  }

  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
