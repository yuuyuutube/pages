import { href } from '../../app/config.js';
import { directions } from '../../core/directions.js';
import { displayDate } from '../../core/profiles-model.js';
import { iconButton } from '../../ui/buttons.js';
import { directionCompass } from '../../ui/compass.js';
import { el, idFor } from '../../ui/dom.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { compassMotion } from './compass-motion.js';
import { calculateDirections, parameterLabels } from './engine.js';
import { openDirectionsExports } from './exports.js';
import { housePanel } from './house-view.js';
import { concepts, housingNotes, references, relationGuide, relations, starElementNote, toneLabels } from './knowledge.js';
import { chartMethod, directionOverview, sectorReading, trigramExplanation } from './reading-view.js';
import { directionsHeadline, directionsHighlights, flipSteps, shareTable, toneFootnote } from './engagement-view.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/directions.js').DirectionId} DirectionId */
/** @typedef {import('./engine.js').DirectionsResult} DirectionsResult */
/** @typedef {DirectionsResult['data']['charts'][number]} DirectionChart */

/** @param {string} heading @param {HTMLElement[]} items */
function encyclopediaSection(heading, items) {
  return el('details', { class: 'directions-article' }, el('summary', {}, heading), el('div', { class: 'directions-cards' }, ...items));
}

function encyclopedia() {
  return el('section', { class: 'paper directions-encyclopedia', 'aria-label': '八宅百科' },
    el('h2', {}, '八宅百科'),
    encyclopediaSection('命卦與計算規則', Object.entries(concepts).map(([name, text]) =>
      el('div', {}, el('h3', {}, name), el('p', {}, text)))),
    encyclopediaSection('八卦與方位', directions.map(({ trigram, glyph, number, label, degrees, element, group }) =>
      el('div', {}, el('h3', {}, el('span', { 'aria-hidden': 'true' }, glyph + ' '), trigram + '卦'),
        el('p', { class: 'directions-meta' }, `${label} ${degrees}° · 洛書 ${number} · ${element} · ${group}`),
        trigramExplanation(trigram)))),
    encyclopediaSection('八種游年', relations.map(({ name, text, tone, star, change }) =>
      el('div', {}, el('h3', {}, name), el('p', { class: 'directions-meta' }, `${toneLabels[tone]} · ${star}（${relationGuide[name].element}） · ${change}`),
        el('p', {}, text), name === '伏位' ? el('p', { class: 'directions-meta' }, starElementNote) : null))),
    encyclopediaSection('命卦與住宅怎麼一起看', housingNotes.map(({ title, text }) =>
      el('div', {}, el('h3', {}, title), el('p', {}, text)))),
    el('details', { class: 'directions-article' }, el('summary', {}, '古籍與資料來源'),
      el('ul', { class: 'directions-references' }, ...references.map(({ name, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))))));
}

/** @param {DirectionChart} chart @param {AbortSignal} signal */
function chartView(chart, signal) {
  const { home, sectors } = chart;
  const detailId = idFor('direction-info');
  const detail = el('div', { class: 'directions-sector', id: detailId });
  const selectionStatus = el('p', { class: 'sr-only', 'aria-live': 'polite', 'aria-atomic': 'true' });
  const center = el('div', {},
    el('span', { class: 'direction-compass-mark' }, home.glyph), el('strong', {}, home.trigram + '卦'));
  const compass = directionCompass(sectors.map(({ id, label, relation }) => (
    { id, heading: label, detail: relation.name, tone: relation.tone }
  )), center, home.id, showSector);
  const hintId = idFor('direction-select-hint');
  compass.node.setAttribute('aria-describedby', hintId);
  compass.points.forEach((control) => control.setAttribute('aria-controls', detailId));
  compass.node.addEventListener('click', (event) => {
    if (event.detail > 0 && event.target instanceof Element && event.target.closest('button')
      && matchMedia('(max-width: 720px)').matches) detail.scrollIntoView({ block: 'nearest' });
  });

  /** @param {DirectionId} id */
  function showSector(id) {
    const direction = sectors.find((candidate) => candidate.id === id);
    if (!direction) return;
    const comparing = detail.querySelector('details')?.open ?? false;
    detail.dataset.tone = direction.relation.tone;
    detail.replaceChildren(...sectorReading(home, direction, comparing));
    selectionStatus.textContent = `${direction.label}方 · ${direction.relation.name} · ${direction.relation.change}`;
  }
  showSector(home.id);

  const motion = compassMotion(compass, signal);
  /** 亮點與骨架卡的「查看」：在羅盤上選取該方位，並把說明捲入視野。 @param {DirectionId} id */
  function reveal(id) {
    const point = compass.points.find((control) => control.dataset.direction === id);
    if (!point) return;
    point.click();
    point.focus({ preventScroll: true });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    compass.node.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }
  const note = chart.raw === 5 ? el('p', { class: 'directions-meta' }, `洛書原數五，${parameterLabels[chart.parameter]}五寄${home.trigram}。`) : null;
  const plot = el('div', { class: 'directions-chart' },
    el('div', { class: 'paper directions-wheel-panel' },
      el('div', { class: 'directions-wheel-toolbar' },
        el('p', { id: hintId, class: 'directions-meta' }, '點選方位查看游年'), motion.controls),
      compass.node,
      el('div', { class: 'directions-legend' },
        el('span', { 'data-tone': 'support' }, toneLabels.support),
        el('span', { 'data-tone': 'caution' }, toneLabels.caution)),
      el('p', { class: 'directions-meta directions-tone-note' }, toneFootnote)),
    el('div', { class: 'paper directions-readout' },
      el('div', { class: 'directions-reading' },
        el('div', { class: 'directions-birth-gua' },
          el('span', { 'aria-hidden': 'true' }, home.glyph),
          el('div', {}, el('h2', {}, `${home.trigram}命 · ${home.group}`),
            el('p', { class: 'directions-meta' }, `立春年 ${chart.year} · ${parameterLabels[chart.parameter]} · 洛書 ${home.number} · 五行${home.element}`))),
        trigramExplanation(home.trigram), note),
      detail, selectionStatus));
  const node = el('div', { class: 'directions-reading-stack' }, plot, directionsHeadline(chart, reveal), directionsHighlights(chart, reveal),
    directionOverview(chart), flipSteps(chart, signal, reveal), shareTable(chart), chartMethod(chart));
  return { node, play: motion.start };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  /** @type {Profile | null | undefined} */
  let previous;
  /** @type {AbortController | undefined} */
  let chartRun;
  // 進頁時若生辰卡資料足夠就直接排盤；切換人物後仍維持按「排八宅盤」才排。
  let firstVisit = true;
  const tools = el('div', { class: 'inline-tools' });
  const setup = el('div', { class: 'paper directions-setup' });
  const resultArea = el('div', { class: 'directions-results' });
  const house = housePanel(store, signal);
  const page = el('section', { class: 'content-wrap directions-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '八宅命卦'), tools),
    setup, resultArea, house.node, encyclopedia(),
    el('p', { class: 'directions-meta directions-source' }, '八宅方位解說屬傳統文化取象。 ',
      el('a', { href: 'https://github.com/voidforall/fengshui.skill/blob/a17780098a4a6bfb5336d044d79f96f0151e32fc/docs/how-it-works.md#各项怎么算' }, '計算參考')));
  signal.addEventListener('abort', () => chartRun?.abort(), { once: true });

  function update() {
    const person = store.active;
    if (person?.id === previous?.id && person?.updatedAt === previous?.updatedAt && setup.childElementCount) return;
    previous = person;
    chartRun?.abort();
    tools.replaceChildren();
    resultArea.replaceChildren();
    if (!person) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('挑一張生辰卡，我幫你找出八方的對應。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') },
          hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }

    const edit = el('button', { type: 'button', class: 'button outline' }, '編輯生辰卡');
    edit.addEventListener('click', () => editProfile(store, signal, person, () => setup.querySelector('button')));
    const calculate = el('button', { type: 'button', class: 'button primary' }, '排八宅盤');
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    setup.replaceChildren(
      el('div', { class: 'directions-person' }, el('strong', {}, person.nickname),
        el('span', { class: 'directions-meta' }, `${displayDate(person.birth.date)} · ${person.birth.traditionalParameter
          ? parameterLabels[person.birth.traditionalParameter] : '傳統排盤參數未指定'}`)),
      el('div', { class: 'inline-tools' }, edit, calculate), error);
    const owner = person;
    /** @param {boolean} animate */
    function draw(animate) {
      chartRun?.abort();
      const run = new AbortController();
      chartRun = run;
      error.hidden = true;
      resultArea.replaceChildren();
      tools.replaceChildren();
      try {
        makeResult(owner, calculateDirections(owner.birth), run.signal, animate);
      } catch (issue) {
        run.abort();
        if (!animate) return;
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡暫時排不出來。';
        error.hidden = false;
      }
    }
    calculate.addEventListener('click', () => draw(true));
    if (firstVisit) draw(false);
    firstVisit = false;
  }

  /** @param {Profile} person @param {DirectionsResult} result @param {AbortSignal} run @param {boolean} animate */
  function makeResult(person, result, run, animate) {
    const { charts } = result.data;
    const surface = el('div', { class: 'directions-surface' });
    const title = el('h2', { class: 'directions-result-title', tabindex: -1 },
      charts.length > 1 ? '候選方位盤' : '本命方位盤');
    let active = 0;
    let viewRun = new AbortController();
    run.addEventListener('abort', () => viewRun.abort(), { once: true });
    const choices = charts.length < 2 ? [] : charts.map(({ year, parameter, home }, index) => {
      const key = el('button', { type: 'button', class: 'button outline' }, `${year} · ${parameterLabels[parameter]} · ${home.trigram}卦`);
      key.addEventListener('click', () => {
        if (index !== active) show(index);
      });
      return key;
    });
    const warnings = result.warnings.map(({ message }) => el('li', {}, message));
    resultArea.replaceChildren(
      el('div', { class: 'directions-result-top' },
        title,
        choices.length ? el('div', { class: 'inline-tools directions-choices', role: 'group', 'aria-label': '候選方位盤' }, ...choices) : null,
        warnings.length ? el('ul', { class: 'directions-warnings', 'aria-label': '排盤說明' }, ...warnings) : null),
      surface);
    tools.append(iconButton('export', '匯出八宅', () => openDirectionsExports(result, active, person, run, house.snapshot)));
    show(0, animate);
    if (animate) title.focus({ preventScroll: true });

    /** @param {number} index @param {boolean} [play] */
    function show(index, play = true) {
      active = index;
      viewRun.abort();
      viewRun = new AbortController();
      choices.forEach((key, i) => key.setAttribute('aria-pressed', String(i === active)));
      const view = chartView(charts[active], viewRun.signal);
      surface.replaceChildren(view.node);
      if (play) view.play();
    }
  }

  store.addEventListener('change', update, { signal });
  update();
  return { node: page };
}
