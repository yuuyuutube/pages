import { href } from '../../app/config.js';
import { iconButton } from '../../ui/buttons.js';
import { el } from '../../ui/dom.js';
import { segments } from '../../ui/fields.js';
import { yearPicker } from '../../ui/calendar-fields.js';
import { speech } from '../../ui/npc.js';
import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { calculateBazi, flowYear } from './engine.js';
import { analysisPanel, flowMonthPanel, minorPanel, reversePanel, solarPanel, starsPanel } from './advanced-view.js';
import { editProfile } from '../profiles/profile-form.js';
import { openExports, positions } from './exports.js';
import { describePillar, glossary, relationships } from './knowledge.js';
import { fortuneSource, fortuneThemeOf, temperamentOf, temperamentSource } from './interpretation.js';
import { elementReadings, elementSource, starReadings, summarizeElements } from './reading.js';
import { explanation, pillarFacts, readingSource } from './result-details.js';
import { readRelation, readStar, relationSource, starsSource } from './result-readings.js';
import { pendingIntent } from '../../commerce/intent.js';
import { commerceMode } from '../../commerce/mode.js';
import { reportPurchaseEntry } from '../../commerce/purchase-entry.js';
import { baziHeadline, baziHighlights, fortuneTimeline, sectionNav, tenGodPanel, ziDifference } from './engage-view.js';

/** @typedef {import('./engine.js').BaziResult} BaziResult */
/** @typedef {import('./engine.js').ZiRule} ZiRule */
/** @typedef {NonNullable<BaziResult['data']['pillars'][number]>} Pillar */

/** @param {string} heading @param {...HTMLElement} content */
function panel(heading, ...content) {
  return el('section', { class: 'paper bazi-panel' }, el('h2', {}, heading), ...content);
}

/** @param {string | null} dayMaster */
function temperamentReading(dayMaster) {
  const reading = temperamentOf(dayMaster);
  if (!reading) return null;
  return el('div', { class: 'bazi-tradition' }, el('h3', {}, `傳統性情取象 · 日主屬${reading.element}`),
    el('p', {}, `以日柱天干 ${reading.dayMaster}${reading.element} 作為索引。${reading.body}`),
    el('p', { class: 'bazi-clock' }, '這是古典命理的象徵聯想。整體性情的傳統解讀還會綜合月令與其他柱位。'),
    readingSource('《三命通會》卷七', temperamentSource));
}

/** @param {string} title @param {Pillar} pillar */
function fortuneReading(title, pillar) {
  const theme = fortuneThemeOf(pillar.tenGod);
  if (!theme) return null;
  return el('div', { class: 'bazi-tradition' }, el('h3', {}, `${title} · ${theme.tenGod}`),
    el('p', {}, `此段天干為${pillar.stem}，對照日主是${theme.tenGod}。${theme.body}`),
    el('p', { class: 'bazi-clock' }, '以上是十神的傳統主題。行運吉凶要合參月令、原局干支與所行的大運。'),
    readingSource('《子平真詮・論行運》', fortuneSource));
}

/** @param {number[]} indices @param {readonly string[]} labels */
const labelPositions = (indices, labels) => indices.map((i) => labels[i]).join('、');

/** @param {BaziResult} result @param {AbortSignal} signal */
function chart(result, signal) {
  const { data } = result;
  let selected = data.pillars[2] ? 2 : data.pillars.findIndex(Boolean);
  const details = el('div', { class: 'bazi-detail', 'aria-live': 'polite' });
  const cards = el('div', { class: 'bazi-pillars' });
  const keys = data.pillars.map((pillar, i) => {
    const info = [
      el('span', { class: 'bazi-pillar-label' }, positions[i], i === 2 && data.dayMaster ? el('small', {}, '日主') : null),
      pillar ? el('strong', {}, pillar.stem, el('br'), pillar.branch)
        : el('span', { class: 'bazi-candidate' }, data.candidates[i].join('／') || '未確定'),
      pillar ? el('span', { class: 'bazi-pillar-label' }, i === 2 ? '日元' : (pillar.tenGod ?? '十神未確定')) : null,
    ];
    if (!pillar) return el('div', { class: 'bazi-pillar bazi-gap', style: `--seal: ${i}` }, ...info);
    const key = el('button', { class: 'bazi-pillar', type: 'button', style: `--seal: ${i}`, 'aria-pressed': String(i === selected) }, ...info);
    key.addEventListener('click', () => select(i));
    return key;
  });
  /** @param {number} i */
  function select(i) {
    if (!data.pillars[i]) return;
    selected = i;
    for (const [j, item] of keys.entries()) {
      if (item instanceof HTMLButtonElement) item.setAttribute('aria-pressed', String(j === selected));
    }
    renderDetail();
    finish();
  }
  cards.append(...keys);

  function renderDetail() {
    const pillar = data.pillars[selected];
    details.replaceChildren(...(pillar ? [pillarFacts(pillar, `${positions[selected]} · ${pillar.ganzhi}`, positions[selected])] : []));
    const reading = selected === 2 ? temperamentReading(data.dayMaster) : null;
    if (reading) details.append(reading);
  }
  renderDetail();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let timer;
  const section = panel('四柱',
    el('div', { class: 'bazi-controls' },
      iconButton('play', '重播成盤', () => play()),
      iconButton('skip', '跳過成盤', () => finish())),
    cards, details, explanation('四柱與日主怎麼看',
      el('p', {}, '年、月、日、時各用一組干支表示，合稱四柱。每柱上方是天干，下方是地支。'),
      el('p', {}, glossary.日主)));
  section.classList.add('bazi-chart');
  const skip = /** @type {HTMLButtonElement} */ (section.querySelector('button[aria-label="跳過成盤"]'));
  function finish() {
    clearTimeout(timer);
    section.classList.remove('bazi-reveal');
    if (document.activeElement === skip && !signal.aborted) section.querySelector('button')?.focus();
    skip.disabled = true;
  }
  function play() {
    finish();
    if (reduce.matches) return;
    void section.offsetWidth;
    section.classList.add('bazi-reveal');
    skip.disabled = false;
    timer = setTimeout(finish, 2420);
  }
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && section.classList.contains('bazi-reveal') && !document.querySelector('dialog[open]')) finish();
  }, { signal });
  reduce.addEventListener('change', finish, { signal });
  signal.addEventListener('abort', finish, { once: true });
  return { section, play, select };
}

/** @param {BaziResult['data']['counts']} counts */
function elementView(counts) {
  const { total, highest, leading } = summarizeElements(counts);
  const readings = el('div', { class: 'bazi-reading', 'aria-live': 'polite' });
  const list = el('ul', { class: 'bazi-counts' });
  const toggles = counts.map(({ element, count }) => {
    const trigger = el('button', { class: 'bazi-element', type: 'button', 'aria-pressed': 'false' },
      el('span', {}, element), el('span', { class: 'bazi-meter', 'aria-hidden': 'true' },
        el('i', { 'data-element': element, style: `--portion: ${count / 8 * 100}%` })), el('span', { class: 'data-text' }, count));
    trigger.addEventListener('click', () => display([element]));
    list.append(el('li', {}, trigger));
    return { element, trigger };
  });
  /** @param {(keyof typeof elementReadings)[]} selected */
  function display(selected) {
    readings.replaceChildren(...selected.map((item) => {
      const { name, body } = elementReadings[item];
      return el('div', {},
        el('h3', {}, `${item} · ${name}`),
        el('p', {}, body));
    }));
    readings.hidden = selected.length === 0;
    for (const { element, trigger } of toggles) trigger.setAttribute('aria-pressed', String(selected.includes(element)));
  }
  display(leading);
  const summary = total === 0 ? '目前沒有可計數的干支。' : leading.length === 1
    ? `${leading[0]}字數最多，共 ${highest} 字（已確定 ${total} 個干支字）。`
    : `${leading.join('、')}並列最多，各 ${highest} 字（已確定 ${total} 個干支字）。`;
  return panel('五行分布', list, el('p', { class: 'bazi-reading-summary' }, summary), readings,
    explanation('五行分布怎麼看',
      el('p', {}, '這張圖只數已確定的天干和地支，每字算一次。要看日主屬哪一行，請點日柱，看上方的天干。旺衰還要另外考量月令、藏干與全盤關係。'),
      el('p', {}, el('a', { href: elementSource, target: '_blank', rel: 'noopener noreferrer' }, '《尚書・洪範》'))));
}

/** @param {BaziResult} result */
function overview(result) {
  const { data } = result;
  const stars = el('div', { class: 'bazi-matches' }, ...data.stars.map(({ kind, branch, positions: indices }) => {
    const reading = readStar(kind, branch, data.pillars[2]?.branch ?? null);
    const hits = indices.map((i) => `${positions[i]} · ${data.pillars[i]?.branch ?? ''}`);
    return el('details', { class: 'bazi-field-reading' },
      el('summary', {}, `${kind} · ${branch}`, el('span', { class: 'bazi-clock' }, `　${labelPositions(indices, positions)}`)),
      el('div', { class: 'bazi-field-copy' }, el('p', {}, reading.rule), el('p', {}, reading.match),
        el('p', {}, `這張盤對到 ${hits.join('、')}。`), el('p', {}, reading.theme),
        readingSource(kind === '桃花（咸池）' ? '《三命通會》卷二' : '《三命通會》卷三',
          kind === '桃花（咸池）' ? relationSource : starsSource)));
  }));
  const starTerms = Object.entries(starReadings).map(([name, body]) => el('p', {}, el('strong', {}, `${name}。`), body));
  return el('div', { class: 'bazi-grid' },
    elementView(data.counts),
    panel('合沖刑害', data.relations.length ? relationView(data.relations) : el('p', {}, '已確定的柱位未查到關係。'),
      explanation('柱位關係怎麼看',
        el('p', {}, '這區依傳統對照表，把符合條件的天干與地支連起來。一組地支可能同時符合兩種關係。'),
        el('p', {}, '例如子與午在地支排列中相對，稱為六沖之一。點選每一條關係可看條件與白話例子。傳統判斷喜忌時，還會連同其他柱位和行運一起看。'))),
    panel('神煞', data.stars.length ? stars : el('p', {}, '已確定的柱位未查到這三項神煞。'),
      explanation('神煞在查什麼',
        el('p', {}, '神煞是用干支查對應位置的傳統標記。這裡展示三種：驛馬、咸池和旬空。'),
        ...starTerms)));
}

/** @param {BaziResult['data']['relations']} relations @param {readonly string[]} [columnNames] */
function relationView(relations, columnNames = positions) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 224 48');
  svg.setAttribute('role', 'img');
  const reading = el('div', { class: 'bazi-reading', 'aria-live': 'polite' });
  const labels = el('div', { class: 'bazi-relation-labels', 'aria-hidden': 'true' }, ...columnNames.map((name) => el('span', {}, name)));
  const entries = relations.map((match) => ({ match, content: readRelation(match.kind, match.chars) }));
  const toggles = entries.map(({ match, content }, index) => {
    const trigger = el('button', { class: 'bazi-relation-button', type: 'button', 'aria-pressed': String(index === 0) },
      el('strong', {}, content.title), el('span', {}, labelPositions(match.positions, columnNames)));
    trigger.addEventListener('click', () => display(index));
    return trigger;
  });
  /** @param {number} position */
  const x = (position) => (position + .5) * 224 / columnNames.length;
  /** @param {number} index */
  function display(index) {
    const { match, content } = entries[index];
    const labelsText = labelPositions(match.positions, columnNames);
    svg.setAttribute('aria-label', `${content.title}：${labelsText}`);
    const arc = document.createElementNS(ns, 'path');
    const points = match.positions.map(x);
    const segments = points.slice(1).map((point, i) => `Q ${(points[i] + point) / 2} 4 ${point} 37`);
    arc.setAttribute('d', `M ${points[0]} 37 ${segments.join(' ')}`);
    svg.replaceChildren(arc, ...columnNames.map((_, i) => {
      const dot = document.createElementNS(ns, 'circle');
      dot.setAttribute('cx', String(x(i)));
      dot.setAttribute('cy', '37');
      dot.setAttribute('r', '4');
      if (match.positions.includes(i)) dot.setAttribute('data-linked', '');
      return dot;
    }));
    reading.replaceChildren(el('h3', {}, content.title), el('p', {}, `這張盤是 ${labelsText} 形成這組關係。${content.match}`),
      el('p', {}, content.base), el('p', {}, content.example));
    if (match.kind !== '六破') reading.append(readingSource('《三命通會》卷二', relationSource));
    toggles.forEach((toggle, i) => toggle.setAttribute('aria-pressed', String(i === index)));
  }
  display(0);
  return el('div', { class: 'bazi-matches' }, el('div', { class: 'bazi-relation-map' }, svg, labels), ...toggles, reading);
}

/** @param {BaziResult} result @param {Pillar} pillar @param {string} period */
function periodRelations(result, pillar, period) {
  const index = positions.length;
  const relations = relationships([...result.data.pillars, pillar]).filter((match) => match.positions.includes(index));
  return explanation(`${period}和本命四柱的關係`,
    el('p', {}, `把${period}的干支放在本命四柱旁，只比對含這組干支的合、沖、刑、害、破。命盤裡未確定的柱位暫不配對。`),
    relations.length ? relationView(relations, [...positions, period]) : el('p', {}, '目前可比對的柱位沒有查到符合的關係。'));
}

/** @param {BaziResult} result */
function cycles(result) {
  const { data } = result;
  const info = explanation('大運與交運怎麼看',
    el('p', {}, '大運將時間依交運時點分成約十年一段。每段有一組干支，交運指進入該段的時間。'),
    el('p', {}, glossary.大運));
  if (!data.cycles.length) return panel('大運', el('p', {}, '交運未確定。請查看排盤警告。'), info);
  const currentBeijing = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 19).replace('T', ' ');
  const current = data.cycles.findIndex(({ startBeijing, endBeijing }) => currentBeijing >= startBeijing && currentBeijing < endBeijing);
  const reading = el('div', { 'aria-live': 'polite' });
  const buttons = data.cycles.map(({ ganzhi, startBeijing }, index) => {
    const item = el('button', { type: 'button', 'aria-pressed': 'false' },
      el('strong', {}, ganzhi), el('small', {}, startBeijing.slice(0, 10)));
    item.addEventListener('click', () => display(index));
    return item;
  });
  /** @param {number} index */
  function display(index) {
    const cycle = data.cycles[index];
    const pillar = describePillar(cycle.ganzhi, data.dayMaster ?? undefined);
    const theme = fortuneReading(`${cycle.ganzhi}大運取象`, pillar);
    reading.replaceChildren(
      el('p', { class: 'bazi-clock' }, `這段大運從 ${cycle.startBeijing} 起，到 ${cycle.endBeijing} 交給下一段（UTC+8）。`),
      ...(theme ? [theme] : []),
      explanation('這段大運的干支與十神', pillarFacts(pillar, `${cycle.ganzhi} · 大運`)),
      periodRelations(result, pillar, '大運'));
    buttons.forEach((node, item) => node.setAttribute('aria-pressed', String(item === index)));
  }
  display(Math.max(current, 0));
  return panel('大運',
    el('p', { class: 'bazi-clock' }, `${data.direction} · 交運 ${data.cycles[0].startBeijing}（UTC+8）`),
    el('ol', { class: 'bazi-cycles' }, ...buttons.map((item) => el('li', {}, item))), reading, info);
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  // 從購買流程的登入頁回來時，沿用登入前的晚子時設定。
  let zi = /** @type {ZiRule} */ (commerceMode() === 'mock' && pendingIntent('bazi', store.active?.id)?.zi === 'next' ? 'next' : 'same');
  let previous = store.active;
  /** @type {AbortController | undefined} */
  let chartRun;
  signal.addEventListener('abort', () => chartRun?.abort(), { once: true });
  const tools = el('div', { class: 'bazi-controls' });
  const output = el('div', { class: 'bazi-output' });
  const profileLink = el('a', { class: 'button primary' });
  const noPerson = el('div', { class: 'bazi-guest paper' }, speech('帶一張生辰卡來，我幫你擺四柱。'), profileLink);
  const rule = segments('晚子時換日', [
    { value: 'same', label: '午夜' }, { value: 'next', label: '23:00' },
  ], zi, (value) => {
    zi = value === 'next' ? 'next' : 'same';
    if (output.childElementCount) calculate(false);
  });
  const go = el('button', { class: 'button primary', type: 'button' }, '排盤');
  const ziNote = el('p', { class: 'bazi-clock bazi-zi-diff', 'aria-live': 'polite' });
  go.addEventListener('click', () => calculate(true));
  const start = el('div', { class: 'paper bazi-setup' }, el('div', {}, rule,
    explanation('晚子時換日是什麼',
      el('p', {}, '晚子時是 23:00 到午夜之前。兩種設定決定這段時間的日柱屬於當天還是次日。午夜後都按新的民用日期算。')), ziNote), go);
  const reverse = reversePanel(signal, () => zi);
  const node = el('section', { class: 'content-wrap bazi-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '八字探索'), tools),
    noPerson, start, output, reverse.node);
  /** @param {boolean} animate */
  function calculate(animate) {
    chartRun?.abort();
    const person = store.active;
    if (!person) return;
    const run = new AbortController();
    chartRun = run;
    tools.replaceChildren();
    try {
      const result = calculateBazi(person.birth, zi);
      const cards = chart(result, run.signal);
      const thisYear = Math.min(lastYear, Math.max(firstYear, new Date().getFullYear()));
      const yearContent = el('div', { class: 'bazi-year-content', 'aria-live': 'polite' });
      let selectedYear = flowYear(thisYear, result);
      const months = flowMonthPanel(result, () => zi, fortuneReading, (pillar, period) => periodRelations(result, pillar, period));
      const yearField = yearPicker('立春年', String(thisYear), (value) => {
        if (!value) return;
        selectedYear = flowYear(Number(value), result);
        renderYear();
        months.setYear(selectedYear.year);
      }, run.signal, firstYear, lastYear);
      const yearForm = el('div', { class: 'bazi-year-form' }, yearField.node);
      const renderYear = () => {
        const year = selectedYear;
        const reading = fortuneReading(`${year.year} 流年取象`, year.pillar);
        yearContent.replaceChildren(pillarFacts(year.pillar, `${year.year} · ${year.ganzhi}`),
          el('p', { class: 'bazi-clock' }, `這一流年從 ${year.startBeijing} 的立春算起，到 ${year.endBeijing} 的立春換年（UTC+8）。`),
          ...(year.cycles.length ? [el('p', {}, `當年交會大運：${year.cycles.join('、')}。${year.cycles.length > 1 ? '同一流年中途有交運，所以這一年同時對照兩段大運。' : '這一段大運涵蓋了當年立春年期間的一部分或全部。'}`)]
            : [el('p', { class: 'bazi-clock' }, '這一年沒有可以對照的已排大運，仍可閱讀流年干支及與本命柱位的關係。')]),
          ...(reading ? [reading] : []),
          periodRelations(result, year.pillar, '流年'));
      };
      renderYear();
      months.setYear(selectedYear.year);
      reverse.fill(result.data.pillars);
      tools.append(iconButton('export', '匯出八字', () => openExports(result, person, selectedYear, run.signal)));
      const disclosures = Object.entries(glossary).map(([name, body]) =>
        el('details', { class: 'term' }, el('summary', {}, name), el('p', {}, body)));
      const rules = el('details', { class: 'term' }, el('summary', {}, '排盤口徑'),
        ...[result.ruleset.year, result.ruleset.month, result.ruleset.day, result.ruleset.clock, result.ruleset.dayun, result.ruleset.minor, result.ruleset.analysis].map((line) => el('p', {}, line)));
      const editable = result.warnings.some(({ kind, code }) => kind === 'input' || code === 'civil-gap');
      const edit = el('button', { type: 'button', class: 'button outline bazi-edit-profile' }, '編輯生辰卡');
      edit.addEventListener('click', () => editProfile(store, signal, person, () => edit.isConnected ? edit : go));
      const notes = result.warnings.length ? panel('排盤警告',
        el('ul', { class: 'bazi-notes' }, ...result.warnings.map(({ message }) => el('li', {}, message))),
        ...(editable ? [edit] : [])) : null;
      const relate = (/** @type {Pillar} */ pillar, /** @type {string} */ period) => periodRelations(result, pillar, period);
      const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
      const overviewNode = overview(result);
      const elementsNode = overviewNode.firstElementChild;
      const relationNode = overviewNode.children[1] ?? null;
      const starsNode = starsPanel(result);
      const analysisNode = analysisPanel(result);
      const flowNode = panel('流年', yearForm, yearContent,
        explanation('流年怎麼看',
          el('p', {}, '流年是某個立春年對應的年度干支。選年份可以看該年的干支、它相對日主的十神，以及當年遇到的大運。'),
          el('p', {}, glossary.流年)));
      const termsNode = panel('術語與口徑', el('p', { class: 'bazi-reading-summary' }, '口徑說明本站如何處理交節、換日與交運。術語可以逐項展開查閱。'), rules, ...disclosures);
      /** 骨架卡、亮點與十神條共用的跳轉。 @type {import('./engage-view.js').Jump} */
      const jump = {
        pillar(index) {
          cards.select(index);
          cards.section.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
        },
        section(key) {
          const node = { analysis: analysisNode, elements: elementsNode, stars: starsNode, relations: relationNode }[key];
          if (node instanceof HTMLElement) node.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
        },
      };
      const headlineNode = baziHeadline(result, jump);
      const timelineNode = fortuneTimeline(result, (year) => {
        if (year < firstYear || year > lastYear) return;
        selectedYear = flowYear(year, result);
        yearField.setValue(String(year));
        renderYear();
        months.setYear(year);
        flowNode.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
      }, run.signal);
      const nav = sectionNav([
        { label: '總覽', target: () => headlineNode },
        { label: '結構', target: () => overviewNode },
        { label: '行運', target: () => timelineNode },
        { label: '進階', target: () => starsNode },
        { label: '術語', target: () => termsNode },
      ]);
      output.replaceChildren(nav, cards.section, ...(notes ? [notes] : []), headlineNode, baziHighlights(result, jump), tenGodPanel(result, jump),
        overviewNode, starsNode, analysisNode,
        solarPanel(result, person.birth.place.longitude, zi), timelineNode, cycles(result), minorPanel(result, fortuneReading, relate),
        flowNode, months.node, termsNode);
      const entry = reportPurchaseEntry('bazi-natal', { result, profile: person, zi, route: 'bazi', signal: run.signal });
      if (entry) output.append(entry);
      ziNote.textContent = ziDifference(person.birth, zi);
      if (animate) cards.play();
    } catch (error) {
      output.replaceChildren(panel('排盤資料待確認', speech(error instanceof Error ? error.message : '這張卡暫時排不出來。'),
        el('a', { href: href('profiles'), class: 'button outline' }, '檢查生辰卡')));
    }
  }
  const update = () => {
    const active = store.active;
    const changed = active?.id !== previous?.id || active?.updatedAt !== previous?.updatedAt;
    const rerun = changed && active && active.id === previous?.id && output.childElementCount > 0;
    previous = active;
    start.hidden = !active;
    noPerson.hidden = Boolean(active);
    const hasProfiles = store.current.profiles.length > 0;
    profileLink.href = href('profiles') + (hasProfiles ? '' : '/new');
    profileLink.textContent = hasProfiles ? '選擇生辰卡' : '新增生辰卡';
    if (rerun) {
      calculate(false);
    } else if (!active || changed) {
      chartRun?.abort();
      output.replaceChildren();
      tools.replaceChildren();
      ziNote.textContent = '';
    }
  };
  store.addEventListener('change', update, { signal });
  update();
  // 首次進頁已選生辰卡時直接排盤，不播成盤動畫；之後換人仍按「排盤」。
  if (store.active) calculate(false);
  return { node };
}
