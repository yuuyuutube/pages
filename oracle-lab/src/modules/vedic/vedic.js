import { href } from '../../app/config.js';
import { displayDate } from '../../core/profiles-model.js';
import { iconButton } from '../../ui/buttons.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { picker, segments } from '../../ui/fields.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { southChart } from './chart.js';
import { calculateVedic, ruleset } from './engine.js';
import { openVedicExport } from './exports.js';
import { grahas, houses, nakshatras, signNotes, signs, sources } from './knowledge.js';

/** @typedef {import('./engine.js').VedicResult} VedicResult */
/** @typedef {import('./engine.js').VedicChart} VedicChart */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

/** @param {number} value */
const dayLabel = (value) => new Date(value).toISOString().slice(0, 10);

/** @param {VedicChart['periods']} periods */
function dashaView(periods) {
  const now = Date.now();
  const entries = periods.map(({ lord, start, end, subperiods }) => {
    const current = start <= now && now < end;
    return el('details', { class: 'vedic-period', open: current },
      el('summary', {}, el('span', { class: 'vedic-period-title' }, el('strong', {}, grahas[lord].name),
        current ? el('span', { class: 'vedic-current' }, '目前大運') : null),
      el('span', { class: 'vedic-period-dates' }, `${dayLabel(start)} 至 ${dayLabel(end)}`)),
      el('p', {}, `傳統主星主題為${grahas[lord].theme}。`),
      el('ul', { class: 'vedic-subperiods', 'aria-label': `${grahas[lord].name}大運的子運` }, ...subperiods.map((part) =>
        el('li', { 'aria-current': part.start <= now && now < part.end ? 'true' : undefined }, el('strong', {}, grahas[part.lord].name),
          el('span', {}, `${dayLabel(part.start)} 至 ${dayLabel(part.end)}`)))));
  });
  return el('section', { class: 'paper vedic-card' }, el('h3', {}, 'Vimshottari 大運'),
    el('p', { class: 'vedic-muted' }, '從出生月宿的剩餘弧度起運。日期採 UTC，點開大運可看主星解說和子運。'), ...entries);
}

/** @param {VedicChart} chart @param {AbortSignal} signal */
function chartPanel(chart, signal) {
  const diagram = el('div', { class: 'vedic-drawing' });
  const details = el('div', { class: 'vedic-map-description' });
  let diagramSignal = new AbortController();
  signal.addEventListener('abort', () => diagramSignal.abort(), { once: true });
  const moon = chart.positions[1];
  const mansion = nakshatras[moon.nakshatra];

  /** @param {'sign' | 'navamsa'} mode @param {boolean} animate */
  function draw(mode, animate) {
    diagramSignal.abort();
    diagramSignal = new AbortController();
    const map = southChart(chart, mode);
    const motion = diagramMotion(map.layers, diagramSignal.signal, { replay: '重播印度占星命盤', skip: '跳過印度占星命盤動畫' });
    diagram.replaceChildren(motion.controls, map.node);
    const rising = chart.ascendant?.[mode];
    details.replaceChildren(el('h3', {}, mode === 'sign' ? 'D1 本命盤' : 'D9 九分盤'),
      el('p', {}, mode === 'sign' ? '南印度盤固定星座位置，從上升星座起算第一宮。' : '每個星座均分九段，把同一顆星換算到九分盤的星座，再以 D9 上升起宮。'),
      rising == null ? el('p', { class: 'vedic-muted' }, '目前可以查看九曜的星座。補上經緯度後可計算上升與宮位，緯度須在南北 66° 內。')
        : el('dl', { class: 'vedic-summary' }, el('dt', {}, '上升'), el('dd', {}, `${signs[rising]} · ${signNotes[rising]}`)),
      el('dl', { class: 'vedic-summary' }, el('dt', {}, '出生月宿'), el('dd', {}, `${mansion.name} · 第 ${moon.pada} 足`),
        el('dt', {}, '月宿主星'), el('dd', {}, grahas[moon.lord].name)), el('p', { class: 'vedic-muted' }, mansion.text));
    if (animate) motion.start();
    return motion.start;
  }

  const mode = segments('命盤', [{ value: 'sign', label: 'D1 本命盤' }, { value: 'navamsa', label: 'D9 九分盤' }], 'sign',
    (value) => draw(value === 'navamsa' ? 'navamsa' : 'sign', true));
  const play = draw('sign', false);
  const section = el('section', { class: 'paper vedic-card' }, mode,
    el('div', { class: 'vedic-map-layout' }, diagram, details));
  return { section, play };
}

/** @param {VedicChart} chart */
function grahaView(chart) {
  return el('section', { class: 'paper vedic-card' }, el('h3', {}, '九曜落點'),
    ...chart.positions.map(({ id, sign, navamsa, house, longitude, nakshatra, pada, speed }) => el('details', { class: 'vedic-graha' },
      el('summary', {}, el('strong', {}, grahas[id].name), el('span', {}, `${signs[sign]} · ${(longitude % 30).toFixed(2)}°`),
        house ? el('span', {}, `第 ${house} 宮`) : null),
      el('div', { class: 'vedic-graha-detail' }, el('p', {}, `傳統主題為${grahas[id].theme}。${house ? `此星落在第 ${house} 宮，該宮關注${houses[house - 1]}。` : ''}`),
        el('p', { class: 'vedic-muted' }, `${nakshatras[nakshatra].name} 第 ${pada} 足 · D9 ${signs[navamsa]} · ${speed < 0 ? '逆行' : '順行'}`)))));
}

/** @param {VedicResult} result @param {Profile} profile @param {AbortSignal} signal */
function resultView(result, profile, signal) {
  const title = el('h2', { tabindex: -1 }, '印度占星結果');
  let selected = 0;
  const share = iconButton('export', '匯出印度占星', () => openVedicExport(result, selected, profile, signal));
  const section = el('section', { class: 'vedic-results' },
    el('div', { class: 'vedic-header' }, title, share));
  if (result.kind === 'moon-candidates') {
    /** @type {Map<number, { lord: VedicChart['positions'][number]['lord']; padas: number[] }>} */
    const mansions = new Map();
    for (const { nakshatra, pada, lord } of result.moonCandidates) {
      const existing = mansions.get(nakshatra);
      if (existing) existing.padas.push(pada);
      else mansions.set(nakshatra, { lord, padas: [pada] });
    }
    section.append(el('section', { class: 'paper vedic-card' }, el('h3', {}, '當日可能的月宿'),
      el('p', { class: 'vedic-muted' }, '生時是約略值或未知。可以先看出生地當天的月宿範圍。上升、宮位、九分盤和大運需有確切生時。'),
      el('ul', { class: 'vedic-moon-candidates' }, ...[...mansions].map(([index, { lord, padas }]) => el('li', {},
        el('strong', {}, nakshatras[index].name), el('span', {}, `第 ${padas.join('、')} 足 · ${grahas[lord].name}`),
        el('p', {}, nakshatras[index].text))))));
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
    const panel = chartPanel(chart, run.signal);
    output.replaceChildren(panel.section, grahaView(chart), dashaView(chart.periods));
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
    submit.addEventListener('click', () => {
      run.abort();
      run = new AbortController();
      error.hidden = true;
      output.replaceChildren();
      try {
        const view = resultView(calculateVedic(profile.birth), profile, run.signal);
        output.append(view.section);
        view.title.focus({ preventScroll: true });
        view.play();
      } catch (cause) {
        run.abort();
        error.textContent = cause instanceof Error ? cause.message : '這張生辰卡暫時無法排出印度占星命盤。';
        error.hidden = false;
      }
    });
    setup.replaceChildren(el('div', { class: 'vedic-header' },
      el('div', {}, el('strong', {}, profile.nickname), el('p', { class: 'vedic-muted' }, displayDate(profile.birth.date))),
      el('div', { class: 'inline-tools vedic-actions' }, edit, submit)), error);
  }
  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
