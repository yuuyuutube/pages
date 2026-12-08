import { href } from '../../app/config.js';
import { displayDate } from '../../core/profiles-model.js';
import { iconButton } from '../../ui/buttons.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { picker, segments } from '../../ui/fields.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { binduPanel, conventionsPanel, dailyPanel, gocharaPanel, kootaPanel, yogaPanel } from './advanced-view.js';
import { southChart } from './chart.js';
import { calculateVedic, ruleset, wholeSignHouse } from './engine.js';
import { openVedicExport } from './exports.js';
import { vargaSign, vargaWidth, vargas } from './vargas.js';
import { chartReading } from './interpretation.js';
import { dignityNotes, grahas, houses, nakshatras, signNotes, signRulers, signs, sources } from './knowledge.js';
import { dashaView, grahaView, houseView, moonView } from './reading-view.js';
import { certainChart } from './highlights.js';
import { dashaBand, pairView, vedicHeadline, vedicHighlights } from './overview-view.js';

/** @typedef {import('./engine.js').VedicResult} VedicResult */
/** @typedef {import('./engine.js').VedicChart} VedicChart */
/** @typedef {import('./interpretation.js').ChartReading} ChartReading */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

/** @param {VedicChart} chart @param {ChartReading} reading @param {AbortSignal} signal */
function chartPanel(chart, reading, signal) {
  const diagram = el('div', { class: 'vedic-drawing' });
  const details = el('div', { class: 'vedic-map-description' });
  let diagramSignal = new AbortController();
  signal.addEventListener('abort', () => diagramSignal.abort(), { once: true });
  const moon = chart.positions[1];
  const mansion = nakshatras[moon.nakshatra];

  /** @param {import('./vargas.js').Varga} mode @param {boolean} animate */
  function draw(mode, animate) {
    diagramSignal.abort();
    diagramSignal = new AbortController();
    const map = southChart(chart, mode);
    const motion = diagramMotion(map.layers, diagramSignal.signal, { replay: '重播印度占星命盤', skip: '跳過印度占星命盤動畫' });
    diagram.replaceChildren(motion.controls, map.node);
    const [name, note] = vargas[mode];
    const rising = chart.ascendant ? vargaSign(chart.ascendant.longitude, mode) : null;
    const natalMode = mode === 1;
    const lord = rising == null ? undefined : reading.byId.get(signRulers[rising]);
    const lordSign = lord ? vargaSign(lord.longitude, mode) : null;
    const lordHouse = rising != null && lordSign != null ? wholeSignHouse(lordSign, rising) : null;
    const sameRising = chart.ascendant && chart.ascendant.sign === chart.ascendant.navamsa;
    details.replaceChildren(el('h3', {}, name),
      el('p', {}, natalMode
        ? '南印度盤固定星座位置，從上升起算第一宮。上升主星是這個星座的守護星，傳統會看它落在哪裡，理解自我呈現與哪些生活領域相連。'
        : note + ' 分段寬度 ' + vargaWidth(mode) + '。'),
      rising == null ? el('p', { class: 'vedic-muted' }, '目前可以查看九曜的星座。補上經緯度後可計算上升與宮位，緯度須在南北 66° 內。')
        : el('dl', { class: 'vedic-summary' }, el('dt', {}, '上升'), el('dd', {}, `${signs[rising]} · ${signNotes[rising]}`),
          lord && lordHouse && lordSign != null ? el('dt', {}, natalMode ? '上升主星' : `D${mode} 上升主星`) : null,
          lord && lordHouse && lordSign != null ? el('dd', {}, `${grahas[lord.id].name} · ${signs[lordSign]} · 第 ${lordHouse} 宮（${houses[lordHouse - 1]}）`) : null,
          mode === 9 && sameRising ? el('dt', {}, '上升 D1／D9 同座') : null,
          mode === 9 && sameRising ? el('dd', {}, 'Vargottama。' + dignityNotes.Vargottama) : null),
      el('dl', { class: 'vedic-summary' }, el('dt', {}, '出生月宿'), el('dd', {}, `${mansion.name} · 第 ${moon.pada} 足`),
        el('dt', {}, '月宿主星'), el('dd', {}, grahas[moon.lord].name)));
    if (animate) motion.start();
    return motion.start;
  }

  const alternatives = Object.entries(vargas).filter(([key]) => key !== '1' && key !== '9')
    .map(([value, [label]]) => ({ value, label }));
  let displayed = 7;
  const extra = picker('選擇其他分盤', alternatives, '7', (value) => {
    displayed = Number(value);
    draw(/** @type {import('./vargas.js').Varga} */ (displayed), true);
  }, signal);
  extra.node.hidden = true;
  const mode = segments('命盤', [{ value: '1', label: 'D1 本命盤' }, { value: '9', label: 'D9 九分盤' },
    { value: 'other', label: '更多分盤' }], '1', (value) => {
      extra.node.hidden = value !== 'other';
      draw(/** @type {import('./vargas.js').Varga} */ (value === 'other' ? displayed : Number(value)), true);
    });
  const play = draw(1, false);
  const section = el('section', { class: 'paper vedic-card' }, mode, extra.node,
    el('div', { class: 'vedic-map-layout' }, diagram, details));
  return { section, play };
}

/** @param {VedicResult} result @param {Profile} profile @param {Profile[]} profiles @param {AbortSignal} signal */
function resultView(result, profile, profiles, signal) {
  const title = el('h2', { tabindex: -1 }, '印度占星結果');
  let selected = 0;
  const share = iconButton('export', '匯出印度占星', () => openVedicExport(result, selected, profile, signal));
  const section = el('section', { class: 'vedic-results' },
    el('div', { class: 'vedic-header' }, title, share));
  if (result.kind === 'moon-candidates') {
    /** @type {Map<number, { lord: VedicChart['positions'][number]['lord']; padas: string[] }>} */
    const mansions = new Map();
    for (const { nakshatra, pada, lord, navamsa } of result.moonCandidates) {
      const existing = mansions.get(nakshatra);
      const description = `第 ${pada} 足（D9 ${signs[navamsa]}）`;
      if (existing) existing.padas.push(description);
      else mansions.set(nakshatra, { lord, padas: [description] });
    }
    section.append(el('section', { class: 'paper vedic-card' }, el('h3', {}, '當日可能的月宿'),
      el('p', { class: 'vedic-muted' }, '生時是約略值或未知。這裡列出出生地當天的月宿、足與對應的月亮 D9 候選。要確認本命上升、完整九分盤與大運，請填寫確切生時。'),
      el('ul', { class: 'vedic-moon-candidates' }, ...[...mansions].map(([index, { lord, padas }]) => el('li', {},
        el('strong', {}, nakshatras[index].name), el('span', {}, `月宿主星 · ${grahas[lord].name}`),
        el('span', {}, padas.join('、')),
        el('p', {}, nakshatras[index].text))))), dailyPanel(profile.birth.place, result.solar, undefined, signal));
    return { section, title, play() {} };
  }

  const { charts, repeatedTime, minuteBoundary } = result;
  const output = el('div', { class: 'vedic-results' });
  let run = new AbortController();
  signal.addEventListener('abort', () => run.abort(), { once: true });
  /** @param {boolean} animate */
  function show(animate) {
    run.abort();
    run = new AbortController();
    const chart = charts[selected];
    const reading = chartReading(chart);
    const panel = chartPanel(chart, reading, run.signal);
    // 依本命、時間、關係、研究口徑分組。
    const group = (/** @type {string} */ heading, /** @type {HTMLElement[]} */ items) =>
      el('section', { class: 'west-vedic-group', 'aria-label': heading }, el('h2', { class: 'west-group-heading' }, heading), ...items);
    const grahaSection = grahaView(reading);
    grahaSection.classList.add('west-vedic-grahas');
    output.replaceChildren(
      vedicHeadline(chart, reading), vedicHighlights(certainChart(result), output),
      group('本命盤面', [panel.section, pairView(chart, reading), moonView(chart.positions[1]), houseView(reading), grahaSection, yogaPanel(chart), binduPanel(chart)]),
      group('時間', [dashaBand(chart, run.signal), dashaView(chart.periods, reading), dailyPanel(profile.birth.place, result.solar, chart, run.signal),
        gocharaPanel(chart, profile.birth.place.timeZone ?? null, run.signal)]),
      group('關係', [kootaPanel(chart, profile, profiles, run.signal)]),
      group('研究口徑', [conventionsPanel(chart, profile.birth.place, run.signal)]));
    if (animate) panel.play();
    return panel.play;
  }
  if (charts.length > 1) {
    const options = charts.map(({ utc }, index) => ({ value: String(index), label: `候選 ${index + 1} · ${utc.slice(11, 19)} UTC` }));
    section.append(el('div', { class: 'paper vedic-card' }, el('p', { class: 'vedic-muted' },
      [repeatedTime ? '這個生時對應兩個 UTC 時點。' : '', minuteBoundary ? '出生分鐘內有落點換格，已列兩端命盤。' : ''].filter(Boolean).join(' ')),
    picker('出生時間候選', options, '0', (value) => { selected = Number(value); show(true); }, signal).node));
  }
  section.append(output);
  return { section, title, play: show(false) };
}

function method() {
  return el('details', { class: 'paper vedic-method' }, el('summary', {}, '計算口徑與參考'),
    el('ul', {}, ...[ruleset.zodiac, ruleset.nodes, ruleset.houses, ruleset.navamsa, ruleset.dasha, ruleset.time].map((value) => el('li', {}, value))),
    el('ul', { class: 'vedic-sources' }, ...sources.map(({ name, url }) => el('li', {},
      el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name)))));
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  const setup = el('div', { class: 'paper vedic-card' });
  const output = el('div', { class: 'vedic-output' });
  const node = el('section', { class: 'content-wrap vedic-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '印度占星')), setup, output, method());
  /** @type {Profile | undefined} */
  let previous;
  let run = new AbortController();
  signal.addEventListener('abort', () => run.abort(), { once: true });

  function update() {
    const profile = store.active;
    if (previous?.id === profile?.id && previous?.updatedAt === profile?.updatedAt && setup.childElementCount) return;
    previous = profile;
    run.abort();
    output.replaceChildren();
    if (!profile) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('選一張生辰卡，我們來看恆星黃道上的上升和出生月宿。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') }, hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }
    const error = el('p', { class: 'form-error', hidden: true, role: 'alert' });
    const edit = el('button', { type: 'button', class: 'button outline' }, '編輯生辰卡');
    edit.addEventListener('click', () => editProfile(store, signal, profile, () => edit));
    const submit = el('button', { type: 'button', class: 'button primary' }, '排印度占星');
    /** @param {boolean} interactive */
    const draw = (interactive) => {
      run.abort();
      run = new AbortController();
      error.hidden = true;
      output.replaceChildren();
      try {
        const view = resultView(calculateVedic(profile.birth), profile, store.current.profiles, run.signal);
        output.append(view.section);
        if (interactive) {
          view.title.focus({ preventScroll: true });
          view.play();
        }
      } catch (cause) {
        run.abort();
        error.textContent = cause instanceof Error ? cause.message : '這張生辰卡暫時無法排出印度占星命盤。';
        error.hidden = false;
      }
    };
    submit.addEventListener('click', () => draw(true));
    const clock = profile.birth.time;
    setup.replaceChildren(el('div', { class: 'vedic-header' },
      el('div', {}, el('strong', {}, profile.nickname), el('p', { class: 'vedic-muted' },
        `${displayDate(profile.birth.date)} · ${clock.precision === 'unknown' ? '時間不詳' : `${clock.precision === 'approximate' ? '約 ' : ''}${clock.value}`}`)),
      el('div', { class: 'inline-tools vedic-actions' }, edit, submit)), error);
    // 有出生時間與時區時進頁直接排盤。
    if (clock.precision !== 'unknown' && profile.birth.place.timeZone) draw(false);
  }
  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
