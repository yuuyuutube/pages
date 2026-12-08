// 宿曜首屏：出生那天卡、亮點、27 日三九色帶、三九同心環與我的人際宿圖。
import { polarPoint } from '../../core/directions.js';
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { el } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { highlightUnavailable, spotlight } from '../astrology/view-tools.js';
import { birthWeekday, calculateSukuyodo, compatibilityFor, dayMansion, roleFrom, shiftDate } from './engine.js';
import { detectors, highlightVersion } from './highlights.js';
import { compatibilityKinds, mansions, roles } from './knowledge.js';
import { rarityTable } from './rarity.js';

/** @typedef {import('./highlights.js').SukuyodoChart} SukuyodoChart */
/** @typedef {import('./engine.js').SukuyodoResult} SukuyodoResult */
/** @typedef {SukuyodoResult['days'][number]} MansionDay */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

const ns = 'http://www.w3.org/2000/svg';
/** @param {string} tag @param {Record<string, string | number>} attrs @param {string} [text] */
function svg(tag, attrs, text) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

/** 方向鍵在一組 SVG 按鈕之間移動。 @param {SVGElement[]} items */
function arrowNavigation(items) {
  items.forEach((item, index) => item.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step) {
      event.preventDefault();
      const next = items[(index + step + items.length) % items.length];
      next.focus();
      next.dispatchEvent(new MouseEvent('click'));
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      item.dispatchEvent(new MouseEvent('click'));
    }
  }));
}

/** 出生那天卡：出生日也跑一次曆注。 @param {SukuyodoChart} chart @param {string} civilBirthday */
export function birthdayCard(chart, civilBirthday) {
  const weekday = birthWeekday(civilBirthday);
  const { tags, natal, sky } = chart;
  const offset = sky === null ? null : (sky - natal.index + 27) % 27;
  return headlineCard({ title: '出生那天', className: 'west-headline west-birthday', facts: [
    { label: '本命宿', value: `${natal.name}宿`, note: `古籍分類 ${mansions[natal.index].group}宿`, basis: 'tradition', primary: true },
    { label: '七曜', value: weekday.ruler, note: `${civilBirthday} ${weekday.name}`, basis: 'tradition', primary: true },
    { label: '特殊日', value: tags.special.length ? tags.special.join('、') : '一般日', note: '依星期與日本舊曆查表宿的組合', basis: 'tradition' },
    { label: '凌犯期', value: tags.ryohan?.active ? '出生在凌犯期內' : '出生不在凌犯期', basis: 'tradition',
      note: tags.ryohan ? `該舊曆月凌犯區間 ${tags.ryohan.from} 至 ${tags.ryohan.to}` : '該舊曆月沒有凌犯區間' },
    { label: '恆星月亮宿', value: sky === null ? '需要確切生時' : `${mansions[sky].name}宿`, basis: 'calc',
      note: offset === null ? '天文口徑以出生時刻的 Lahiri 恆星月亮定位' : offset === 0 ? '與農曆查表宿相同' : `與查表宿相差 ${offset > 13 ? 27 - offset : offset} 宿` },
  ] });
}

/** @param {SukuyodoChart | null} chart @param {HTMLElement} root */
export function sukuyodoHighlights(chart, root) {
  if (!chart) return highlightUnavailable('宿曜亮點', '本命宿有兩個候選，亮點只用確定的本命宿計算。');
  const picked = pickChartHighlights(chart, detectors, rarityTable, highlightVersion, 3);
  return highlightSection({ title: '宿曜亮點', unit: '張', empty: '這張生辰卡沒有抽樣比例低於 35% 的結構。',
    lead: '本命宿的比例不一定是 1/27：農曆月長與閏月會讓各宿出現次數略有差異。查表宿與天文宿多半相差一到三宿，這是兩種口徑本身的差異。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, `${samplingNote}抽樣採午夜換日、閏月沿用同名月份。`, '張'),
    items: picked.map(({ detector, found, rarity }) => ({ name: detector.name, title: found.title, rarity,
      onShow: () => spotlight(root.querySelector(found.target === 'summary' ? '.suyao-summary' : '.west-birthday')) })) });
}

const groupNames = ['命', '業', '胎'];

/** 27 日三九色帶：標出今天，並算出下一個命日。
 * @param {MansionDay[]} days @param {MansionDay} natal @param {import('./engine.js').LeapPolicy} leap */
export function dayBand(days, natal, leap) {
  const today = new Date().toLocaleDateString('sv-SE');
  let next = null;
  for (let step = 0; step < 60; step++) {
    const date = shiftDate(today, step);
    try {
      if (dayMansion({ calendar: 'gregorian', date }, leap).index === natal.index) { next = { date, step }; break; }
    } catch { break; }
  }
  const cell = 26;
  const graph = svg('svg', { viewBox: `0 0 ${days.length * cell + 2} 74`, class: 'west-day-band', role: 'group', 'aria-label': '27 日三九色帶' });
  const caption = el('p', { class: 'suyao-meta west-band-detail', 'aria-live': 'polite' });
  /** @type {SVGElement[]} */
  const items = [];
  days.forEach((day, index) => {
    const relation = roleFrom(natal.index, day.index);
    const x = 1 + index * cell;
    const isToday = day.solar === today;
    const group = svg('g', { class: 'west-band-day', role: 'button', tabindex: index ? -1 : 0, 'data-round': relation.round,
      'data-head': String(groupNames.includes(relation.role)), 'aria-pressed': 'false',
      'aria-label': `${day.solar} · ${day.name}宿 · ${relation.role}${isToday ? ' · 今天' : ''}` });
    group.append(svg('rect', { x, y: 14, width: cell - 2, height: 34, rx: 2 }),
      svg('text', { x: x + cell / 2 - 1, y: 36, class: 'west-band-role' }, relation.role),
      svg('text', { x: x + cell / 2 - 1, y: 62, class: 'west-band-date' }, day.solar.slice(8)));
    if (isToday) group.append(svg('path', { d: `M${x + cell / 2 - 6} 2h10l-5 8z`, class: 'west-band-today' }));
    group.addEventListener('click', () => {
      items.forEach((item) => { item.setAttribute('aria-pressed', String(item === group)); item.setAttribute('tabindex', item === group ? '0' : '-1'); });
      caption.replaceChildren(el('strong', {}, `${day.solar} · ${day.name}宿 · ${relation.role}`), ` 第 ${relation.round} 組 · ${roles[/** @type {keyof typeof roles} */ (relation.role)]}`);
    });
    items.push(group);
    graph.append(group);
  });
  arrowNavigation(items);
  const todayIndex = days.findIndex(({ solar }) => solar === today);
  caption.textContent = '點色帶上的一天可看三九位置。色塊深淺分出命、業、胎三組，粗框是各組的組首。';
  return el('section', { class: 'paper west-suyao-band', 'aria-label': '三九色帶' }, el('h3', {}, '三九色帶'),
    el('p', { class: 'west-next-day' }, next ? next.step === 0 ? `今天（${today}）就是命日。` : `下一個命日在 ${next.step} 天後（${next.date}）。`
      : '60 天內沒有查到命日。'),
    el('div', { class: 'west-band-scroll' }, graph),
    el('p', { class: 'suyao-meta' }, todayIndex >= 0 ? `從查詢日起 ${days.length} 天，三角標記為今天。農曆換月後依新月初一重新定位，宿位可能重複或跳過。`
      : `從查詢日起 ${days.length} 天，今天不在這段範圍。農曆換月後依新月初一重新定位。`), caption);
}

/** 三九同心環：命、業、胎三組九宿由內而外。 @param {MansionDay} natal @param {(index: number) => void} inspect */
export function nineRings(natal, inspect) {
  const graph = svg('svg', { viewBox: '-170 -170 340 340', class: 'west-nine-rings', role: 'group', 'aria-label': '三九同心環' });
  /** @type {SVGElement[]} */
  const items = [];
  const radii = [[52, 88], [92, 128], [132, 168]];
  const point = (/** @type {number} */ angle, /** @type {number} */ r) => {
    const { x, y } = polarPoint(angle, r);
    return `${x.toFixed(2)} ${y.toFixed(2)}`;
  };
  radii.forEach(([inner, outer], round) => {
    for (let step = 0; step < 9; step++) {
      const offset = round * 9 + step;
      const index = (natal.index + offset) % 27;
      const { role } = roleFrom(natal.index, index);
      const start = step * 40 - 18.5;
      const end = step * 40 + 18.5;
      const group = svg('g', { class: 'west-ring-cell', role: 'button', tabindex: offset ? -1 : 0, 'data-round': round + 1,
        'data-head': String(step === 0), 'aria-label': `${groupNames[round]}組 · ${role} · ${mansions[index].name}宿` });
      group.append(svg('path', { d: `M${point(start, outer)} A${outer} ${outer} 0 0 1 ${point(end, outer)} L${point(end, inner)} A${inner} ${inner} 0 0 0 ${point(start, inner)} Z` }));
      const { x, y } = polarPoint(step * 40, (inner + outer) / 2);
      group.append(svg('text', { x, y: y - 6, class: 'west-ring-role' }, role), svg('text', { x, y: y + 10, class: 'west-ring-name' }, mansions[index].name));
      group.addEventListener('click', () => {
        items.forEach((item) => item.setAttribute('tabindex', item === group ? '0' : '-1'));
        inspect(index);
      });
      items.push(group);
      graph.append(group);
    }
  });
  graph.append(svg('text', { x: 0, y: 5, class: 'west-ring-center' }, `${natal.name}宿`));
  arrowNavigation(items);
  return el('section', { class: 'paper west-suyao-rings', 'aria-label': '三九同心環' }, el('h3', {}, '三九同心環'),
    el('p', { class: 'suyao-meta' }, '由內而外是命、業、胎三組，每組九宿從組首順時針排列。點一格可在宿位解說查看該宿。'), graph);
}

/** 我的人際宿圖：已存生辰卡的本命宿放上宿環，以連線標出六種相性。只在本機計算。
 * @param {MansionDay} natal @param {Profile} person @param {Profile[]} profiles @param {SukuyodoResult} result */
export function peopleMap(natal, person, profiles, result) {
  const others = profiles.filter(({ id }) => id !== person.id);
  if (!others.length) return null;
  /** @type {{ profile: Profile; index: number }[]} */
  const placed = [];
  /** @type {Profile[]} */
  const unsure = [];
  for (const profile of others) {
    try {
      const { candidates } = calculateSukuyodo(profile.birth, result.days[0].solar, result.boundary, result.leap);
      if (candidates.length === 1) placed.push({ profile, index: candidates[0].index });
      else unsure.push(profile);
    } catch {
      unsure.push(profile);
    }
  }
  const kinds = Object.keys(compatibilityKinds);
  const graph = svg('svg', { viewBox: '-200 -200 400 400', class: 'west-people-map', role: 'img',
    'aria-label': `人際宿圖：${placed.map(({ profile, index }) => `${profile.nickname}${mansions[index].name}宿 ${compatibilityFor(natal.index, index).kind}`).join('、')}` });
  graph.append(svg('circle', { r: 150, class: 'west-people-rim' }));
  mansions.forEach(({ name }, index) => {
    const { x, y } = polarPoint(index * 360 / 27, 168);
    graph.append(svg('text', { x, y: y + 4, class: index === natal.index ? 'west-people-label is-self' : 'west-people-label' }, name));
  });
  const self = polarPoint(natal.index * 360 / 27, 150);
  /** @type {Map<number, number>} */
  const stack = new Map();
  for (const { profile, index } of placed) {
    const { kind } = compatibilityFor(natal.index, index);
    const layer = stack.get(index) ?? 0;
    stack.set(index, layer + 1);
    const at = polarPoint(index * 360 / 27, 150 - layer * 16);
    graph.append(svg('line', { x1: self.x, y1: self.y, x2: at.x, y2: at.y, class: 'west-people-line', 'data-kind': kinds.indexOf(kind) }),
      svg('circle', { cx: at.x, cy: at.y, r: 5, class: 'west-people-dot', 'data-kind': kinds.indexOf(kind) }));
    const label = polarPoint(index * 360 / 27, 128 - layer * 16);
    graph.append(svg('text', { x: label.x, y: label.y + 4, class: 'west-people-name' }, profile.nickname.slice(0, 6)));
  }
  graph.append(svg('circle', { cx: self.x, cy: self.y, r: 7, class: 'west-people-self' }));
  return el('details', { class: 'paper suyao-forecast suyao-extra west-people' }, el('summary', {}, '我的人際宿圖'),
    el('p', { class: 'suyao-meta' }, `以${person.nickname}的${natal.name}宿為起點，把其他生辰卡的本命宿放上宿環，連線顏色代表六種相性分類。只在這台裝置計算，不會上傳。`),
    el('div', { class: 'west-people-layout' }, graph,
      el('ul', { class: 'west-people-legend' }, ...kinds.map((kind, i) => {
        const names = placed.filter(({ index }) => compatibilityFor(natal.index, index).kind === kind).map(({ profile }) => profile.nickname);
        return el('li', { 'data-kind': i }, el('strong', {}, kind), el('span', {}, names.length ? names.join('、') : '—'));
      }))),
    unsure.length ? el('p', { class: 'suyao-meta' }, `本命宿未定（23:00 換日前後兩宿或資料不足）：${unsure.map(({ nickname }) => nickname).join('、')}`) : null);
}
