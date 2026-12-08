/** 奇門終身局的亮點化視圖：年命宮骨架卡、亮點、全盤格局清單、人生主題熱度、流年環。
 * 全部只讀既有排盤與 palaceAnalysis／topicPalaces 的結果，數字只有計數與抽樣比例。 */
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { el, idFor } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { branches } from '../bazi/knowledge.js';
import { topicPalaces } from './analysis.js';
import { detectors, highlightVersion, palacePatterns } from './highlights.js';
import { branchPalace, palaceName } from './plate.js';
import { rarityTable } from './rarity.js';
import { southUp } from './view.js';

/** @typedef {import('./engine.js').Candidate} Candidate */
/** @typedef {(palace: number) => void} Show */

/** 年命宮骨架卡。 @param {Candidate} chart @param {Show} show */
export function yearLifeHeadline(chart, show) {
  const { plate, yearLife, dayLife } = chart;
  const palace = yearLife.sky;
  const cell = plate.cells[palace - 1];
  const patterns = [...new Set(palacePatterns(chart, palace).map(({ name }) => name))];
  const stems = cell.sky ? `天${cell.sky}${cell.skyGuest ? `＋${cell.skyGuest}` : ''} ／ 地${cell.earth}${cell.earthGuest ? `＋${cell.earthGuest}` : ''}`
    : `地${cell.earth}`;
  return headlineCard({
    title: '年命宮骨架',
    lead: el('span', {}, '年干', el('strong', {}, yearLife.stem), `${chart.pillars[0][0] === '甲' ? '（甲遁）' : ''}落天盤${palaceName(palace)}，以下列出這一宮的星、門、神與格局。`),
    className: 'qimen-headline',
    facts: [
      { label: '年命宮', value: palaceName(palace), note: `${cell.direction} · 年干${yearLife.stem}`, basis: 'calc', primary: true, action: () => show(palace) },
      { label: '星 · 門 · 神', value: [cell.star, cell.door, cell.god].filter(Boolean).join('、') || '中宮無星門神', basis: 'calc' },
      { label: '天盤／地盤干', value: stems, basis: 'calc' },
      { label: '本宮格局', value: patterns.length ? patterns.join('、') : '未見本站收錄的格局', note: '依十干克應、三奇吉門、擊刑、入墓、伏反吟等傳統條件比對', basis: 'tradition' },
      { label: '年命與日干', value: dayLife.sky === palace ? '同宮' : `日干${dayLife.stem}在${palaceName(dayLife.sky)}`,
        basis: 'calc', action: () => show(dayLife.sky) },
      { label: '值符與值使', value: `${plate.leadingStar.name}在${palaceName(plate.leadingStar.palace)}，${plate.leadingDoor.name}在${palaceName(plate.leadingDoor.palace)}`,
        basis: 'calc', action: () => show(plate.leadingStar.palace) },
      { label: '局數', value: `${plate.dun}${plate.ju}局`, note: `${chart.term}${chart.yuan}定局`, basis: 'tradition' },
    ],
  });
}

/** 亮點：依抽樣比例由少到多。 @param {Candidate} chart @param {Show} show */
export function qimenHighlights(chart, show) {
  const picked = pickChartHighlights(chart, detectors, rarityTable, highlightVersion, 3);
  return highlightSection({
    title: '終身局亮點',
    lead: '從年命宮格局、全盤伏吟反吟與值符值使的位置挑出比例較低的結構。',
    items: picked.map(({ detector, found, rarity }) => ({
      system: '奇門終身局', name: detector.name, title: found.title, rarity,
      onShow: found.target ? () => show(Number(found.target)) : undefined,
    })),
    empty: '這張盤沒有抽樣比例低於 35% 的亮點結構，可以從下方的全盤格局清單逐宮查看。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, `${samplingNote}每張取第一張候選盤，口徑為轉盤、拆補。`),
    className: 'qimen-highlights',
  });
}

/** 方向鍵在一組按鈕之間移動焦點；grid 為每列幾個，0 表示單列清單。
 * @param {HTMLElement} root @param {HTMLButtonElement[]} items @param {number} [columns] */
function arrowNavigation(root, items, columns = 0) {
  root.addEventListener('keydown', (event) => {
    const current = items.findIndex((item) => item === document.activeElement);
    if (current < 0) return;
    const step = columns
      ? { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[event.key]
      : { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = items[current + step];
    next?.focus();
  });
}

/** 全盤格局清單：九宮逐一跑 palaceAnalysis。點宮位聯動盤面。 @param {Candidate} chart @param {Show} show */
export function patternIndex(chart, show) {
  const rows = southUp.map((number) => ({ number, patterns: palacePatterns(chart, number) }));
  const total = rows.reduce((sum, { patterns }) => sum + patterns.length, 0);
  /** @type {HTMLButtonElement[]} */
  const keys = [];
  const list = el('ol', { class: 'qimen-pattern-index' }, ...rows.map(({ number, patterns }) => {
    const key = el('button', { type: 'button', class: 'qimen-pattern-palace', 'aria-label': `格局清單 · ${palaceName(number)} · ${patterns.length} 條` },
      el('strong', {}, palaceName(number)), el('small', {}, `${patterns.length} 條`));
    key.addEventListener('click', () => show(number));
    keys.push(key);
    return el('li', {}, key, patterns.length
      ? el('ul', {}, ...patterns.map(({ name, evidence }) => el('li', {}, el('b', {}, name), el('span', {}, evidence))))
      : el('p', { class: 'qimen-meta' }, '未見本站收錄的格局。'));
  }));
  arrowNavigation(list, keys);
  const counts = new Map();
  for (const { patterns } of rows) for (const { name } of patterns) counts.set(name, (counts.get(name) ?? 0) + 1);
  return el('details', { class: 'paper qimen-card qimen-pattern-card' }, el('summary', {}, `全盤格局清單 · ${total} 條`),
    el('p', { class: 'qimen-meta' }, counts.size
      ? `各格局出現次數：${[...counts].map(([name, count]) => `${name} ${count}`).join('、')}。依傳統條件比對，條數只是計數，不代表強弱。`
      : '九宮都沒有比對到本站收錄的格局。'),
    list);
}

/** 人生主題熱度：每宮被幾組主題點名為主宮或輔宮。純計數。
 * @param {Candidate} chart @param {'male' | 'female' | null} parameter @param {Show} show */
export function topicHeat(chart, parameter, show) {
  const groups = topicPalaces(chart, parameter);
  const caption = el('p', { class: 'qimen-heat-detail', 'aria-live': 'polite' });
  const cells = southUp.map((number) => {
    const primary = groups.filter((group) => group.primary.some((item) => item.number === number)).map(({ name }) => name);
    const secondary = groups.filter((group) => group.secondary.some((item) => item.number === number)).map(({ name }) => name);
    return { number, primary, secondary };
  });
  const most = Math.max(1, ...cells.map(({ primary }) => primary.length));
  /** @type {HTMLButtonElement[]} */
  const keys = cells.map(({ number, primary, secondary }) => {
    const key = el('button', { type: 'button', class: 'qimen-heat-cell', 'aria-pressed': 'false',
      style: `--heat: ${(primary.length / most).toFixed(2)}`,
      'aria-label': `主題熱度 · ${palaceName(number)} · 主看 ${primary.length} 組，輔看 ${secondary.length} 組` },
    el('strong', {}, palaceName(number)), el('span', { class: 'data-text' }, `主 ${primary.length}`), el('small', {}, `輔 ${secondary.length}`));
    key.addEventListener('click', () => {
      keys.forEach((item) => item.setAttribute('aria-pressed', String(item === key)));
      caption.replaceChildren(el('strong', {}, palaceName(number)), ` 主看：${primary.join('、') || '無'}；輔看：${secondary.join('、') || '無'}。`);
      show(number);
    });
    return key;
  });
  const grid = el('div', { class: 'qimen-heat-grid', role: 'group', 'aria-label': '人生主題熱度，南方在上' }, ...keys);
  arrowNavigation(grid, keys, 3);
  caption.textContent = '點一宮可看是哪些主題取到它。';
  return el('details', { class: 'paper qimen-card qimen-heat' }, el('summary', {}, '人生主題熱度'),
    el('p', { class: 'qimen-meta' }, `把 ${groups.length} 組人生主題的取宮疊在九宮上，數字是被列為主宮或輔宮的主題組數。只是計數，顏色深淺只反映組數，不代表吉凶或輕重。`),
    grid, caption);
}

// 流年環：十二地支依後天方位圍著九宮，南方在上。位置為 5×5 外圈的列與欄。
const ringSlots = /** @type {Record<string, [number, number]>} */ ({
  巳: [1, 2], 午: [1, 3], 未: [1, 4], 申: [2, 5], 酉: [3, 5], 戌: [4, 5],
  亥: [5, 4], 子: [5, 3], 丑: [5, 2], 寅: [4, 1], 卯: [3, 1], 辰: [2, 1],
});

/** 流年環：拖曳、點地支或方向鍵換年，與「查詢流年」同步。
 * @param {Candidate} chart @param {number} first @param {number} last @param {(year: number) => void} change @param {AbortSignal} signal */
export function annualRing(chart, first, last, change, signal) {
  let year = first;
  const label = idFor('ring');
  const ring = el('div', { class: 'qimen-ring', role: 'slider', tabindex: 0, 'aria-labelledby': label,
    'aria-valuemin': first, 'aria-valuemax': last, 'aria-valuenow': year });
  const marks = new Map();
  for (const branch of branches) {
    const [row, column] = ringSlots[branch];
    const mark = el('span', { class: 'qimen-ring-branch', style: `grid-area: ${row} / ${column}`, 'data-branch': branch }, branch);
    marks.set(branch, mark);
    ring.append(mark);
  }
  const inner = southUp.map((number, i) => el('span', { class: 'qimen-ring-palace', style: `grid-area: ${2 + Math.floor(i / 3)} / ${2 + i % 3}`,
    'data-palace': number }, palaceName(number)));
  ring.append(...inner);
  const center = /** @type {HTMLElement} */ (inner[4]);

  /** @param {number} value */
  const branchOf = (value) => branches[((value - 4) % 12 + 12) % 12];
  /** @param {number} next @param {boolean} [notify] */
  function set(next, notify = true) {
    year = Math.min(last, Math.max(first, next));
    const branch = branchOf(year);
    const palace = branchPalace(branch);
    ring.setAttribute('aria-valuenow', String(year));
    ring.setAttribute('aria-valuetext', `${year} 年，年支${branch}，落${palaceName(palace)}，虛歲 ${year - chart.year + 1}`);
    marks.forEach((mark, key) => mark.toggleAttribute('data-active', key === branch));
    inner.forEach((cell) => cell.toggleAttribute('data-active', Number(cell.dataset.palace) === palace));
    center.textContent = `${year}`;
    if (notify) change(year);
  }
  /** 選地支：移到離目前年份最近、地支相同的年份。 @param {string} branch */
  function toBranch(branch) {
    const delta = ((branches.indexOf(branch) - branches.indexOf(branchOf(year))) % 12 + 12) % 12;
    set(year + (delta > 6 ? delta - 12 : delta));
  }
  ring.addEventListener('keydown', (event) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 12, PageDown: -12 }[event.key];
    if (step) { event.preventDefault(); set(year + step); return; }
    if (event.key === 'Home') { event.preventDefault(); set(first); }
    if (event.key === 'End') { event.preventDefault(); set(last); }
  }, { signal });
  // 拖曳：依指標相對環心的角度找最近的地支。
  /** @param {PointerEvent} event */
  function nearest(event) {
    let best = '';
    let distance = Infinity;
    for (const [branch, mark] of marks) {
      const box = mark.getBoundingClientRect();
      const d = Math.hypot(box.left + box.width / 2 - event.clientX, box.top + box.height / 2 - event.clientY);
      if (d < distance) { distance = d; best = branch; }
    }
    if (best && best !== branchOf(year)) toBranch(best);
  }
  let dragging = false;
  ring.addEventListener('pointerdown', (event) => {
    dragging = true;
    ring.setPointerCapture(event.pointerId);
    nearest(event);
  }, { signal });
  ring.addEventListener('pointermove', (event) => { if (dragging) nearest(event); }, { signal });
  const end = () => { dragging = false; };
  ring.addEventListener('pointerup', end, { signal });
  ring.addEventListener('pointercancel', end, { signal });
  set(first, false);
  return {
    node: el('div', { class: 'qimen-ring-wrap' }, el('p', { class: 'qimen-meta', id: label }, '流年環：拖曳或點地支換年，聚焦後可用方向鍵逐年、PageUp／PageDown 跳十二年。'), ring),
    /** @param {number} value */
    set: (value) => set(value, false),
  };
}
