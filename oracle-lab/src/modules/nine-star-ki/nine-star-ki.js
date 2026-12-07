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

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {ReturnType<typeof calculateNineStarKi>} Result */
/** @typedef {ReturnType<typeof calculateQuery>} Query */
/** @typedef {keyof typeof boardTitle} Layer */

const layers = /** @type {const} */ (['birthYear', 'birthMonth', 'birthDay', 'queryYear', 'queryMonth', 'queryDay']);
const [birthYear, birthMonth, birthDay, queryYear, queryMonth, queryDay] = layers;

/** @param {ReturnType<typeof starBoard>[number]} palace */
const palaceLabel = ({ id, label, trigram }) => id === 'C' ? '中宮' : `${label} · ${trigram}宮`;

/** @param {number} center @param {AbortSignal} signal */
function boardView(center, signal) {
  const cells = starBoard(center);
  const description = el('div', { class: 'ki-palace-reading', 'aria-live': 'polite' });
  const buttons = cells.map((cell, index) => {
    const entry = star(cell.star);
    const node = el('button', { type: 'button', class: 'ki-cell', 'data-element': entry.element },
      el('span', {}, palaceLabel(cell)), el('strong', {}, cell.star), el('span', {}, entry.name));
    node.addEventListener('click', () => select(index));
    return node;
  });
  /** @param {number} index */
  function select(index) {
    buttons.forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
    const cell = cells[index];
    const entry = star(cell.star);
    const home = homeOf(cell.star);
    description.replaceChildren(el('h4', {}, `${palaceLabel(cell)} · ${entry.name}`),
      el('p', { class: 'ki-meta' }, `此宮五行 ${cell.element} · 來星五行 ${entry.element} · 原定位 ${home ? palaceLabel(home) : ''}`),
      el('p', {}, entry.text));
  }

  const order = cells.map(({ order }, index) => ({ order, node: buttons[index] })).sort((a, b) => a.order - b.order);
  const motion = diagramMotion(order.map(({ node }) => node), signal, { replay: '重播九星入宮', skip: '跳過九星入宮動畫' },
    (node, i) => node.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'scale(1)' }],
      { delay: i * 85, duration: 250, fill: 'backwards', easing: 'ease-out' }));
  select(4);
  return { board: el('div', { class: 'ki-board', role: 'group', 'aria-label': '九宮方位盤，北方在上' }, ...buttons),
    description, motion };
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

/** @param {Result} result @param {Profile} person @param {AbortSignal} signal */
function resultView(result, person, signal) {
  const now = japanClock(Date.now());
  const pickDate = datePicker('查詢日期', { value: now.slice(0, 10), minYear: firstYear, maxYear: lastYear, signal });
  const pickTime = timePicker('查詢時間（JST）', { value: now.slice(11, 16), signal });
  let query = calculateQuery(pickDate.value, pickTime.value);
  let candidate = 0;
  /** @type {Layer} */
  let layer = birthYear;
  let diagramRun = new AbortController();
  signal.addEventListener('abort', () => diagramRun.abort(), { once: true });
  const natal = el('dl', { class: 'paper ki-summary' });
  const comparison = el('p', { class: 'ki-meta', 'aria-live': 'polite' });
  const boardSlot = el('div', { class: 'ki-board-slot' });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const schedule = el('div', {});
  const travel = travelPanel(() => query, () => result.data.candidates[candidate]);
  const hasChoices = result.data.candidates.length > 1;
  const heading = el('h2', { tabindex: -1 }, hasChoices ? '本命星與月命星候選' : '本命星與月命星');
  const download = iconButton('export', '匯出九星氣學', () => openNineStarExport(result, candidate, query, layer, person, signal));
  const selectCandidate = hasChoices ? segments('選擇候選盤', result.data.candidates.map((period, i) => ({
    value: String(i), label: `${period.term}起 · ${star(period.annual).name}／${star(period.monthly).name}`,
  })), '0', (value) => { candidate = Number(value); renderNatal(); renderBoard(); travel.render(); }) : null;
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
    const { board, description, motion } = boardView(center, diagramRun.signal);
    boardSlot.replaceChildren(el('div', { class: 'ki-heading' },
      el('div', {}, el('h3', {}, boardTitle[layer]),
        el('p', { class: 'ki-meta' }, `${day ? (day.ascending ? '陽遁' : '陰遁') : period.year + ' 節年' + (yearly ? '' : ' · ' + period.branch + '月')} · ${star(center).name}入中宮`)),
      motion.controls), el('div', { class: 'ki-board-layout' }, board, description));
    motion.start();
  }

  function renderQuery() {
    const { year, annual, monthly, branch } = query.period;
    comparison.textContent = `${query.date} ${query.clock} JST · ${year} 節年 · 年星 ${star(annual).name} · ${branch}月 ${star(monthly).name} · 日星 ${star(query.day.star).name}`;
    travel.render();
    schedule.replaceChildren(scheduleView(query));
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
    selectCandidate, natal,
    el('section', { class: 'paper ki-card ki-query' }, el('h3', {}, '年、月、日盤查詢'),
      el('div', { class: 'ki-query-fields' }, pickDate.node, pickTime.node, button('更新查詢', 'outline', setQuery)),
      error, comparison),
    el('section', { class: 'paper ki-card ki-board-card' }, selectLayer, boardSlot), travel.section, schedule) };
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
      return;
    }
    const edit = button('編輯生辰卡', 'outline', () => editProfile(store, signal, person, () => edit));
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    setup.replaceChildren(el('div', {}, el('strong', {}, person.nickname), el('p', { class: 'ki-meta' }, displayDate(person.birth.date))),
      el('div', { class: 'inline-tools' }, edit, button('排九星盤', 'primary', () => {
        resultRun.abort();
        resultRun = new AbortController();
        error.hidden = true;
        try {
          const view = resultView(calculateNineStarKi(person.birth), person, resultRun.signal);
          output.replaceChildren(view.node);
          view.heading.focus();
        } catch (issue) {
          output.replaceChildren();
          error.textContent = issue instanceof Error ? issue.message : '這張生辰卡無法排九星盤。';
          error.hidden = false;
        }
      })), error);
  }

  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
