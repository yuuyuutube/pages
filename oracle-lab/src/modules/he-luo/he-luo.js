import { href } from '../../app/config.js';
import { displayDate } from '../../core/profiles-model.js';
import { button, iconButton } from '../../ui/buttons.js';
import { yearPicker } from '../../ui/calendar-fields.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { checkbox, picker, segments } from '../../ui/fields.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { lifeTimeline } from '../../ui/life-timeline.js';
import { pickChartHighlights } from '../../core/rarity.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { calculateHeLuo, parameterLabels, references, ruleset, solarYearAt } from './engine.js';
import { describeHexagram, isYang, lineName, linePositions, positionNotes } from './hexagrams.js';
import { openHeLuoExport } from './exports.js';
import { classics } from './classics.js';
import { lineNotes } from './line-notes.js';
import { dailyHexagrams, monthlyHexagrams, relatedHexagrams, solarMonthDates } from './month-day.js';
import { detectors, highlightVersion, lifeCounts } from './highlights.js';
import { rarityTable } from './rarity.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {ReturnType<typeof calculateHeLuo>} Result */
/** @typedef {Result['data']['candidates'][number]} Chart */
/** @typedef {Chart['periods'][number]['years'][number]} Year */

const stageNames = ['先天卦', '後天卦'];

/** @param {number} bits @param {number} line */
function lineArt(bits, line) {
  return el('span', { class: 'heluo-line-art', 'data-yang': isYang(bits, line) ? '' : null, 'aria-hidden': 'true' },
    el('i'), el('i'));
}

/** @param {string} heading @param {ReturnType<typeof describeHexagram>} chart @param {number} active @param {string} activeLabel */
function hexagramCard(heading, chart, active, activeLabel) {
  const text = el('div', { class: 'heluo-line-note', 'aria-live': 'polite' });
  const [judgment, lines] = classics[chart.number - 1];
  const bits = chart.bits;
  const marks = linePositions.map((_, i) => lineArt(bits, i));
  const buttons = linePositions.map((_, line) => {
    const control = button(lineName(bits, line), 'heluo-line', () => inspect(line));
    control.prepend(marks[line]);
    if (line === active) control.append(el('small', {}, activeLabel));
    return control;
  });

  /** @param {number} line */
  function inspect(line) {
    buttons.forEach((control, index) => control.setAttribute('aria-pressed', String(index === line)));
    const changed = describeHexagram(bits ^ (1 << line));
    text.replaceChildren(el('p', {}, `${lineName(bits, line)} · ${positionNotes[line]}`),
      el('p', {}, el('strong', {}, '爻辭'), ' · ', lines[line]),
      el('p', {}, lineNotes[chart.number - 1][line] + '。'),
      el('p', { class: 'heluo-meta' }, `此爻單變為${changed.fullName}，可對照「${changed.reading}」的卦意。`));
  }
  inspect(active);
  const stack = el('div', { class: 'heluo-lines', role: 'group', 'aria-label': `${chart.fullName}六爻，上爻在上` }, ...[...buttons].reverse());
  return { marks, buttons, inspect, node: el('article', { class: 'heluo-hexagram' },
    el('header', {}, el('p', { class: 'heluo-meta' }, heading), el('h3', {}, chart.fullName),
      el('p', { class: 'heluo-meta' }, `上${chart.upper.trigram} · 下${chart.lower.trigram}`)),
    stack, text, el('p', { class: 'heluo-reading' }, chart.reading + '。'),
    el('details', {}, el('summary', {}, '卦辭與關係卦'), el('p', {}, judgment), chart.number === 1 ? el('p', {}, '用九 · 見群龍無首，吉。')
        : chart.number === 2 ? el('p', {}, '用六 · 利永貞。') : null,
      el('dl', { class: 'heluo-pillars' }, ...relatedHexagrams(bits).map(({ name, bits, note }) => {
        const related = describeHexagram(bits);
        return el('div', {}, el('dt', {}, name), el('dd', {}, el('strong', {}, related.fullName),
          el('p', { class: 'heluo-meta' }, `${note}${related.reading}。`)));
      })))) };
}

/** @param {Chart} chart */
function calculationView(chart) {
  const labels = ['年柱', '月柱', '日柱', '時柱'];
  return el('details', { class: 'paper heluo-card heluo-calculation' }, el('summary', {}, '四柱與起卦算式'),
    el('dl', { class: 'heluo-pillars' }, ...chart.values.map(({ name, stem, branch }, index) =>
      el('div', {}, el('dt', {}, labels[index]), el('dd', {}, el('strong', {}, name),
        el('span', { class: 'heluo-meta' }, `干 ${stem} · 支 ${branch.join('、')}`))))),
    el('p', {}, `天數（奇數） ${chart.odds.join('＋')}＝${chart.heaven.sum}，化簡得 ${chart.heaven.digit} · ${chart.heaven.trigram}。`),
    el('p', {}, `地數（偶數） ${chart.evens.join('＋')}＝${chart.earth.sum}，化簡得 ${chart.earth.digit} · ${chart.earth.trigram}。`),
    el('p', { class: 'heluo-meta' }, `${chart.yangYear ? '陽年' : '陰年'} · ${parameterLabels[chart.parameter]} · ${chart.heavenAbove ? '天數在上，地數在下' : '地數在上，天數在下'}`
      + (chart.heaven.digit === 5 || chart.earth.digit === 5 ? ` · ${chart.era}五數寄宮。` : '。')),
    el('p', { class: 'heluo-meta' }, `${chart.hour}時定先天元堂在${lineName(chart.earlier.bits, chart.earlier.origin)}。`
      + (chart.supremeApplied ? '至尊卦月令另法命中，只反轉該爻，保留上下卦位置及元堂爻位。'
        : `反轉該爻的陰陽，互換上下卦後，元堂移到${lineName(chart.later.bits, chart.later.origin)}。`)));
}

function guide() {
  return el('section', { class: 'paper heluo-card heluo-guide' }, el('h2', {}, '河洛理數怎麼看'),
    el('details', {}, el('summary', {}, '四柱、天地數與元堂'), el('p', {}, ruleset.calendar), el('p', {}, ruleset.numbers),
      el('p', {}, '長線是陽爻，分成兩段的是陰爻。六爻從下向上數，最下面叫初爻。元堂是由出生時支定出的起始爻位，乾坤純卦另按傳統排法與冬夏至判定。')),
    el('details', {}, el('summary', {}, '先天卦、後天卦與歲運'), el('p', {}, ruleset.change), el('p', {}, ruleset.cycles),
      el('p', {}, '陰爻的大運從本爻起，每年向上順變一爻。陽爻的大運第一年看年干陰陽，第二年變相隔三位的應爻，第三年回本爻再變，第四年起依次向上。盤上的卦意採《周易》取象作白話提示。'),
      el('p', {}, '坎、屯、蹇可試用至尊卦月令另法。陰令遇九五、陽令遇上六時，只變元堂爻。')),
    el('details', {}, el('summary', {}, '資料來源'), el('ul', {}, ...references.map(({ title, url }) =>
      el('li', {}, el('a', { href: url, rel: 'noopener noreferrer', target: '_blank' }, title))))));
}

/** @param {Year} annual @param {AbortSignal} signal */
function monthsAndDays(annual, signal) {
  const list = monthlyHexagrams(annual.bits, annual.line);
  const calendar = solarMonthDates(annual.year);
  const result = el('div', {});
  let month = 0;
  let day = 0;
  /** @param {number} index */
  const dayOptions = (index) => calendar[index].dates.map((date, i) => ({ value: String(i), label: `節月第 ${i + 1} 日 · ${date}` }));
  const months = picker('選擇流月', list.map((item, i) => ({ value: String(i),
    label: `${calendar[i].branch}月 · ${calendar[i].term} ${calendar[i].start} · ${describeHexagram(item.bits).fullName}` })),
  '0', (value) => { month = Number(value); day = 0; days.setOptions(dayOptions(month)); days.setValue('0'); render(); }, signal);
  const days = picker('選擇流日', dayOptions(0), '0', (value) => { day = Number(value); render(); }, signal);
  function render() {
    const selected = list[month];
    const date = calendar[month];
    const daily = dailyHexagrams(selected.bits, selected.line)[day];
    result.replaceChildren(el('div', { class: 'heluo-pair' },
      hexagramCard(`流月 · ${date.branch}月`, describeHexagram(selected.bits), selected.line, '變爻').node,
      hexagramCard(`流日 · 第 ${daily.day} 日`, describeHexagram(daily.bits), daily.line, '變爻').node),
    el('p', { class: 'heluo-meta' }, `${date.start} 起，至 ${date.end} 前。 ${selected.basis}。流日按每五日一段，第 ${daily.block} 段從流月卦重新起變。`));
  }
  render();
  return el('details', { class: 'heluo-month-day' }, el('summary', {}, '流月與流日'),
    el('p', { class: 'heluo-meta' }, '跟隨所選節年，以立春所在的公曆日為寅月首日。每節月依 UTC+8 交節日編排，流日照古例最多列 30 日。'),
    el('div', { class: 'inline-tools heluo-month-fields' }, months.node, days.node), result);
}

/** 先天元堂變爻後換成後天卦：在兩卦之間畫一條連線，標出兩個元堂的位置。只是示意，不可點選。
 * @param {HTMLElement} pair @param {HTMLElement} from @param {HTMLElement} to @param {AbortSignal} signal */
function originLink(pair, from, to, signal) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'heluo-link');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  const dots = [document.createElementNS(ns, 'circle'), document.createElementNS(ns, 'circle')];
  dots.forEach((dot) => dot.setAttribute('r', '3.5'));
  svg.append(path, ...dots);
  function draw() {
    const box = pair.getBoundingClientRect();
    if (!box.width) return;
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    const x1 = a.right - box.left - 6;
    const y1 = a.top + a.height / 2 - box.top;
    const x2 = b.left - box.left + 6;
    const y2 = b.top + b.height / 2 - box.top;
    const bend = Math.max(14, (x2 - x1) / 2);
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    path.setAttribute('d', `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`);
    [[x1, y1], [x2, y2]].forEach(([x, y], i) => { dots[i].setAttribute('cx', String(x)); dots[i].setAttribute('cy', String(y)); });
  }
  const observer = new ResizeObserver(draw);
  observer.observe(pair);
  signal.addEventListener('abort', () => observer.disconnect(), { once: true });
  return svg;
}

/** @param {Chart} chart @param {number} initial @param {(year: Year) => void} onYear @param {AbortSignal} signal */
function timelineView(chart, initial, onYear, signal) {
  const periods = chart.periods;
  const firstYear = chart.year;
  const lastYear = periods.at(-1)?.years.at(-1)?.year ?? firstYear;
  const reading = el('div', { class: 'heluo-year-detail' });
  const ageList = el('div', { class: 'heluo-annual-list', role: 'group', 'aria-label': '本段流年' });
  const status = el('p', { class: 'sr-only', role: 'status' });
  let selected = Math.max(firstYear, Math.min(lastYear, initial));
  const goToYear = yearPicker('查詢流年', String(selected), (value) => {
    render(Number(value) || selected);
  }, signal, firstYear, lastYear);
  const periodButtons = periods.map((period) => {
    const form = period.stage === 0 ? chart.earlier : chart.later;
    const control = button(`${period.firstAge}–${period.lastAge} 歲`, 'outline', () => render(period.years[0].year));
    control.append(el('span', { class: 'heluo-meta' }, `${lineName(form.bits, period.line)} · ${period.count} 年`));
    return control;
  });

  // 一生卦帶：每段大運寬度取引擎給的年數（陽爻九年、陰爻六年），不另行推算。
  const nowAge = solarYearAt(Date.now()) - firstYear + 1;
  const band = lifeTimeline({
    label: '一生卦帶', unit: '歲', now: nowAge >= 1 && nowAge <= (periods.at(-1)?.lastAge ?? 0) ? nowAge : null, nowLabel: `今年 · 虛歲 ${nowAge}`,
    segments: periods.map((period, i) => {
      const form = period.stage === 0 ? chart.earlier : chart.later;
      return { key: `period-${i}`, start: period.firstAge, end: period.lastAge + 1, label: lineName(form.bits, period.line),
        sub: `${stageNames[period.stage]} ${form.fullName}`, tone: period.stage * 2 + (period.count === 9 ? 0 : 1),
        detail: `${period.count === 9 ? '陽爻' : '陰爻'}大運 ${period.count} 年，從 ${period.years[0].year} 節年起。` };
    }),
    markers: periods[6] ? [{ at: periods[6].firstAge, label: '換後天卦' }] : [],
    onSelect: (segment) => {
      const period = periods[Number(segment.key.slice(7))];
      if (period && !period.years.some((entry) => entry.year === selected)) render(period.years[0].year);
    },
    signal,
  });

  /** @param {number} year */
  function render(year) {
    const index = periods.findIndex((period) => period.years.some((entry) => entry.year === year));
    if (index < 0) return;
    selected = year;
    band.select(`period-${index}`);
    goToYear.setValue(String(year));
    onYear(periods[index].years.find((entry) => entry.year === year) ?? periods[index].years[0]);
    const { years } = periods[index];
    const item = years.find((entry) => entry.year === year) ?? years[0];
    const annual = hexagramCard(`${item.year} 節年 · ${item.ganzhi} · 虛歲 ${item.age}`,
      describeHexagram(item.bits), item.line, item.changed === null ? '本爻' : '變爻');
    const from = describeHexagram(item.previous);
    const change = item.changed === null ? '陽爻大運首年逢陽年，沿用大運卦。'
      : `由${from.fullName}的${lineName(from.bits, item.line)}變為${lineName(item.bits, item.line)}。`;
    reading.replaceChildren(annual.node, el('p', { class: 'heluo-meta heluo-year-change' }, change), monthsAndDays(item, signal));
    status.textContent = `${item.year} 節年，${describeHexagram(item.bits).fullName}`;
    periodButtons.forEach((control, i) => control.setAttribute('aria-pressed', String(i === index)));
    const focusYear = ageList.contains(document.activeElement);
    const yearButtons = years.map((entry) => {
      const control = button(String(entry.year), 'outline', () => render(entry.year));
      control.setAttribute('aria-pressed', String(entry.year === year));
      return control;
    });
    ageList.replaceChildren(...yearButtons);
    if (focusYear) yearButtons[year - years[0].year].focus();
  }
  render(selected);
  const node = el('section', { class: 'paper heluo-card heluo-timeline' },
    el('div', { class: 'heluo-heading' }, el('h3', {}, '大運與流年'), goToYear.node),
    el('p', { class: 'heluo-meta' }, '虛歲從出生節年算一歲，往後每到立春加一歲。選一段大運可切到該段首年。'),
    band.node,
    el('div', { class: 'heluo-stage-list' }, ...stageNames.map((name, index) =>
      el('section', {}, el('h4', {}, name),
        el('div', { class: 'heluo-periods' }, ...periodButtons.slice(index * 6, index * 6 + 6))))),
    el('div', { class: 'heluo-annual' }, el('div', {}, el('h4', {}, '本段流年'), ageList, status), reading));
  /** @param {number} year */
  const show = (year) => { render(year); node.scrollIntoView({ block: 'start', behavior: smooth() }); };
  return { node, show };
}

const smooth = () => /** @type {ScrollBehavior} */ (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

/** 頭條：五個傳統定義的卦與爻，加上一生歲卦的單純計數。
 * @param {Chart} chart @param {{ early: ReturnType<typeof hexagramCard>; late: ReturnType<typeof hexagramCard>; show: (year: number) => void }} views */
function headline(chart, { early, late, show }) {
  const year = solarYearAt(Date.now());
  const age = year - chart.year + 1;
  const index = chart.periods.findIndex((period) => period.years.some((entry) => entry.year === year));
  const period = chart.periods[index];
  const entry = period?.years.find((item) => item.year === year);
  const form = period ? (period.stage === 0 ? chart.earlier : chart.later) : null;
  const counts = lifeCounts(chart);
  /** @param {ReturnType<typeof hexagramCard>} card @param {number} line */
  const focusLine = (card, line) => () => {
    card.inspect(line);
    card.buttons[line].scrollIntoView({ block: 'center', behavior: smooth() });
    card.buttons[line].focus({ preventScroll: true });
  };
  const outside = age < 1 ? '出生節年之前' : '超出已排的歲運';
  return headlineCard({
    title: '河洛頭條',
    facts: [
      { label: '先天卦', value: chart.earlier.fullName, note: chart.earlier.reading, basis: 'tradition', primary: true,
        action: focusLine(early, chart.earlier.origin) },
      { label: '元堂爻', value: lineName(chart.earlier.bits, chart.earlier.origin), note: `先天卦${linePositions[chart.earlier.origin]} · ${positionNotes[chart.earlier.origin]}`,
        basis: 'tradition', action: focusLine(early, chart.earlier.origin) },
      { label: '後天卦', value: chart.later.fullName, note: `${chart.later.reading} · 元堂${lineName(chart.later.bits, chart.later.origin)}`, basis: 'tradition',
        action: focusLine(late, chart.later.origin) },
      period && form && entry
        ? { label: '目前大運', value: `${form.fullName} ${lineName(form.bits, period.line)}`,
          note: `${stageNames[period.stage]}第 ${index % 6 + 1} 段 · 虛歲 ${period.firstAge}–${period.lastAge} · ${form.reading}`, basis: 'tradition', action: () => show(period.years[0].year) }
        : { label: '目前大運', value: outside, note: `今年 ${year} 節年`, basis: 'tradition' },
      entry
        ? { label: '今年歲卦', value: describeHexagram(entry.bits).fullName,
          note: `${year} 節年 · 虛歲 ${age} · ${describeHexagram(entry.bits).reading}`, basis: 'tradition', action: () => show(year) }
        : { label: '今年歲卦', value: outside, note: `今年 ${year} 節年`, basis: 'tradition' },
      { label: '一生歲卦', value: `${counts.distinct} 個不同的卦`,
        note: `已排 ${counts.years} 個節年；最常出現的是${counts.most.map(({ fullName }) => fullName).join('、')}，各 ${counts.top} 年。`, basis: 'count' },
    ],
  });
}

/** @param {Result} result @param {Profile} person @param {AbortSignal} signal @param {boolean} [animate] 自動排盤時不播成卦動畫 */
function resultView(result, person, signal, animate = true) {
  const heading = el('h2', { tabindex: -1 }, '河洛命盤');
  const area = el('div', { class: 'heluo-results' });
  let active = 0;
  let yearSelection = solarYearAt(Date.now());
  /** @type {Year | undefined} */
  let annual;
  let run = new AbortController();
  signal.addEventListener('abort', () => run.abort(), { once: true });
  const share = iconButton('export', '匯出河洛理數', () => {
    if (annual) openHeLuoExport(result, active, annual, person, signal);
  });
  const options = result.data.candidates.map(({ values, parameter, earlier }, i) => ({
    value: String(i), label: `${values[0].name}年 · ${values[1].name}月 · ${values[2].name}日 · ${values[3].name}時 · ${parameterLabels[parameter]} · ${earlier.name} ${lineName(earlier.bits, earlier.origin)}`,
  }));
  const selector = options.length > 1 ? picker('選擇候選盤', options, '0', (value) => {
    active = Number(value);
    render();
  }, signal) : null;

  function render() {
    run.abort();
    run = new AbortController();
    const chart = result.data.candidates[active];
    const early = hexagramCard('先天卦', chart.earlier, chart.earlier.origin, '元堂');
    const late = hexagramCard('後天卦', chart.later, chart.later.origin, '元堂');
    const motion = diagramMotion([...early.marks, ...late.marks], run.signal, { replay: '重播河洛成卦', skip: '跳過河洛成卦動畫' },
      (mark, i) => mark.animate([{ clipPath: 'inset(0 50%)', opacity: 0 }, { clipPath: 'inset(0 0%)', opacity: 1 }],
        { delay: i * 70, duration: 250, fill: 'backwards', easing: 'ease-out' }));
    const pair = el('div', { class: 'heluo-pair heluo-pair-linked' }, early.node, late.node);
    pair.append(originLink(pair, early.buttons[chart.earlier.origin], late.buttons[chart.later.origin], run.signal));
    const layout = el('section', { class: 'paper heluo-card' },
      el('div', { class: 'heluo-heading' }, el('h3', {}, '先天與後天'), motion.controls),
      pair, el('p', { class: 'heluo-meta heluo-link-note' }, `虛線連起先天元堂${lineName(chart.earlier.bits, chart.earlier.origin)}與換卦後的後天元堂${lineName(chart.later.bits, chart.later.origin)}。`));
    const timeline = timelineView(chart, yearSelection, (entry) => { yearSelection = entry.year; annual = entry; }, run.signal);
    /** @param {string | undefined} target */
    const reveal = (target) => {
      const card = target === 'later' ? late : target === 'earlier' ? early : null;
      const form = target === 'later' ? chart.later : chart.earlier;
      if (card) {
        card.inspect(form.origin);
        card.buttons[form.origin].scrollIntoView({ block: 'center', behavior: smooth() });
        card.buttons[form.origin].focus({ preventScroll: true });
      } else layout.scrollIntoView({ block: 'start', behavior: smooth() });
    };
    const picks = pickChartHighlights(chart, detectors, rarityTable, highlightVersion, 3);
    const highlights = highlightSection({
      title: '河洛亮點',
      items: picks.map(({ detector, found, rarity }) => ({ name: detector.name, title: found.title, rarity, onShow: () => reveal(found.target) })),
      empty: '這張盤沒有抽樣比例低於 35% 的結構。',
      footnote: rarityFootnote(highlightVersion, rarityTable.pairs, `${rarityTable.note}抽樣採午夜換日、不套至尊卦另法。`),
      className: 'heluo-highlights',
    });
    area.replaceChildren(layout, headline(chart, { early, late, show: timeline.show }), highlights, calculationView(chart), timeline.node);
    if (animate) motion.start();
  }
  render();
  animate = true;
  return { heading, node: el('section', { class: 'heluo-result' },
    el('div', { class: 'heluo-heading' }, heading, share),
    ...result.warnings.map(({ message }) => el('p', { class: 'heluo-warning' }, message)),
    selector?.node, area) };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  /** 目前已排盤的生辰卡（id 與更新時間）。 */
  let previous = '';
  /** @type {'same' | 'next'} */
  let zi = 'same';
  let supreme = false;
  let resultRun = new AbortController();
  /** 只在首次掛載時自動排盤；之後的換卡或編輯都等使用者按「排河洛命盤」。 */
  let autoRender = true;
  const setup = el('section', { class: 'paper heluo-card heluo-setup' });
  const output = el('div');
  const node = el('section', { class: 'content-wrap heluo-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '河洛理數')), setup, output, guide());
  signal.addEventListener('abort', () => resultRun.abort(), { once: true });

  function update() {
    const current = store.active;
    // 以 id 與更新時間比對；另一分頁的其他變更會產生新物件，不應重排同一張卡。
    const key = current ? `${current.id}:${current.updatedAt}` : '';
    if (key === previous && setup.childElementCount) return;
    previous = key;
    const auto = autoRender;
    autoRender = false;
    resultRun.abort();
    output.replaceChildren();
    if (!current) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('挑一張生辰卡，我幫你把四柱化成天地數，找出命卦和元堂。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') },
          hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }
    const person = current;
    const edit = button('編輯生辰卡', 'outline', () => editProfile(store, signal, person, () => edit));
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    const clear = () => { resultRun.abort(); output.replaceChildren(); error.hidden = true; };
    setup.replaceChildren(el('div', { class: 'heluo-heading' }, el('div', {}, el('strong', {}, person.nickname),
      el('p', { class: 'heluo-meta' }, displayDate(person.birth.date))), edit),
      segments('晚子時換日', [{ label: '午夜', value: 'same' }, { label: '23:00', value: 'next' }], zi,
        (next) => { zi = next === 'next' ? 'next' : 'same'; clear(); }),
      checkbox('套用坎、屯、蹇至尊卦另法', supreme, (checked) => { supreme = checked; clear(); }),
      button('排河洛命盤', 'primary', () => draw(true)), error);
    /** @param {boolean} manual 手動按鈕才播動畫並移動焦點 */
    function draw(manual) {
      clear();
      resultRun = new AbortController();
      try {
        const view = resultView(calculateHeLuo(person.birth, zi, supreme), person, resultRun.signal, manual);
        output.replaceChildren(view.node);
        if (manual) view.heading.focus();
      } catch (issue) {
        resultRun.abort();
        // 自動排盤失敗時保持安靜，留給使用者按鈕後再看錯誤。
        if (!manual) return;
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡無法排河洛命盤。';
        error.hidden = false;
      }
    }
    if (auto && person.birth.place.timeZone) draw(false);
  }

  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
