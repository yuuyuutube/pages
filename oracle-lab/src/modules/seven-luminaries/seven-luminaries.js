import { href } from '../../app/config.js';
import { angularDifference } from '../../core/astronomy.js';
import { displayDate } from '../../core/profiles-model.js';
import { iconButton } from '../../ui/buttons.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { picker, segments } from '../../ui/fields.js';
import { localMomentFields } from '../astrology/view-tools.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { sevenChart } from './chart.js';
import { branches, calculateSevenLuminaries, houseForSector, houses, nodeNames, ruleset, sevenTransits } from './engine.js';
import { limitPanel, periodPanel, relationPanel, traditionPanel } from './panels.js';
import { openSevenExport } from './exports.js';
import { certainChart } from './highlights.js';
import { limitTimeline, sevenHeadline, sevenHighlights, transformCards, widthStrip } from './overview-view.js';
import { bodies, dignityFor, dignityNotes, dignityStatesFor, houseTopics, mansionRulers, palaceRulers, references } from './knowledge.js';

/** @typedef {import('./engine.js').NatalResult} NatalResult */
/** @typedef {import('./engine.js').SevenChart} SevenChart */
/** @typedef {import('./engine.js').NodeNaming} NodeNaming */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

/** @param {number} value */
const degrees = (value) => `${value.toFixed(2)}°`;

/** @param {SevenChart} chart */
function rulersPanel(chart) {
  const { ascendant } = chart;
  const moon = chart.positions[1];
  const byId = new Map(chart.positions.map((body) => [body.id, body]));
  /** @param {string} label @param {SevenChart['positions'][number]['id']} id */
  const ruler = (label, id) => {
    const placement = byId.get(id);
    return el('div', {}, el('dt', {}, label), el('dd', {}, el('strong', {}, bodies[id].name),
      placement ? el('span', { class: 'seven-muted' },
        ` · 落${placement.branch}宮、${placement.mansion}宿${placement.house ? ' · ' + placement.house : ''}`) : null),
    el('dd', { class: 'seven-muted' }, bodies[id].text));
  };
  return el('section', { class: 'paper seven-card' }, el('h3', {}, '命宮、命度與身宮'),
    el('div', { class: 'seven-ruler-grid' },
      el('section', {}, el('h4', {}, '上升定命'),
        el('p', {}, ascendant
          ? `${ascendant.branch}宮 ${degrees(ascendant.sectorDegree)} · ${ascendant.mansion}宿 ${degrees(ascendant.mansionDegree)}`
          : '補上出生地經緯度後，就能從上升點定位命宮與命度。本站支援南北緯 66° 內。'),
        el('p', { class: 'seven-muted' }, '上升點落入的地支宮是命宮，所在的宿與宿內角度是命度。讀命宮可從行事方式看起，再看兩位主曜落在哪個生活領域。'),
        ascendant ? el('dl', {}, ruler('命宮主', palaceRulers[ascendant.branch]), ruler('命度主', mansionRulers[ascendant.mansion])) : null),
      el('section', {}, el('h4', {}, '太陰定身'),
        el('p', {}, `身宮 ${moon.branch}宮 ${degrees(moon.sectorDegree)} · 身度 ${moon.mansion}宿 ${degrees(moon.mansionDegree)}`),
        el('p', { class: 'seven-muted' }, '以出生時太陰的位置定身宮、身度。可和命宮一起讀，著重日常感受、照料方式以及習以為常的反應。'),
        el('dl', {}, ruler('身宮主', palaceRulers[moon.branch]), ruler('身度主', mansionRulers[moon.mansion])))));
}

/** @param {SevenChart} chart */
function housesPanel(chart) {
  const { ascendant } = chart;
  return el('details', { class: 'paper seven-card seven-house-guide' }, el('summary', {}, '十二宮落曜與解說'),
    el('p', { class: 'seven-muted' }, ascendant
      ? '從上升所在的地支宮起命宮，依序排出十二個生活領域。各宮列出本命落在該宮的七政與四餘。'
      : '可先閱讀十二宮的主題。各宮對應的地支與落曜需由出生地的上升點定位。'),
    el('dl', {}, ...houses.map((house, index) => {
      const branch = ascendant ? branches[(ascendant.sector + index) % branches.length] : null;
      const placements = chart.positions.filter((body) => body.house === house).map(({ id }) => bodies[id].name);
      const { title, text } = houseTopics[house];
      return el('div', {}, el('dt', {}, house, branch ? el('span', { class: 'seven-muted' }, ` · ${branch}宮`) : null),
        el('dd', {}, el('strong', {}, title), el('p', {}, text),
          branch ? el('p', { class: 'seven-muted' }, placements.length ? placements.join('、') : '本命無曜落入') : null));
    })));
}

/** @param {SevenChart} chart @param {SevenChart | undefined} [natal] */
function positionsList(chart, natal) {
  const natalById = new Map(natal?.positions.map((body) => [body.id, body]));
  return el('div', { class: 'seven-position-list' }, ...chart.positions.map((body) => {
    const { name, glyph, text } = bodies[body.id];
    const { inPalace, inMansion } = dignityFor(body);
    const states = dignityStatesFor(body);
    const transitHouse = natal?.ascendant ? houseForSector(body.sector, natal.ascendant.sector) : null;
    const house = body.house ?? transitHouse;
    const reference = natalById.get(body.id);
    const difference = reference ? angularDifference(body.longitude, reference.longitude) : null;
    const direction = difference == null || Math.abs(difference) < .005 ? '' : difference > 0 ? '+' : '−';
    return el('details', { class: 'seven-position', 'data-group': body.group },
      el('summary', {}, el('span', { class: 'seven-star', 'aria-hidden': true }, glyph), el('strong', {}, name),
        el('span', {}, `${body.branch}宮 ${degrees(body.sectorDegree)}`), el('span', {}, `${body.mansion}宿 ${degrees(body.mansionDegree)}`),
        transitHouse ? el('span', { class: 'seven-muted' }, `入本命${transitHouse}`) : null,
        inPalace ? el('span', { class: 'seven-dignity' }, '入垣') : null,
        inMansion ? el('span', { class: 'seven-dignity' }, '升殿') : null,
        ...states.map((state) => el('span', { class: 'seven-dignity' }, state))),
      el('div', { class: 'seven-position-copy' }, el('p', {}, text), el('p', { class: 'seven-muted' },
        `${body.group} · 真黃經 ${degrees(body.longitude)} · ${body.speed < 0 ? '逆行' : '順行'}`),
      house ? el('p', {}, el('strong', {}, `${transitHouse ? '行運入本命' : '本命落'}${house} · ${houseTopics[house].title}`), '。' + houseTopics[house].text) : null,
      inPalace ? el('p', {}, `入垣。 ${name}落在自己所主的${body.branch}宮，傳統上可留意這一曜如何展現本身的特質。`) : null,
      inMansion ? el('p', {}, `升殿。 ${name}落在自己所主的${body.mansion}宿，可再參照宿度與實際落宮一起讀。`) : null,
      ...states.map((state) => el('p', {}, el('strong', {}, state + '。'), dignityNotes[state])),
      difference == null ? null : el('p', { class: 'seven-muted' }, `本命 ${reference?.branch}宮${reference?.mansion}宿 · 行運相對本命 ${direction}${degrees(Math.abs(difference))}`)));
  }));
}

/** @param {SevenChart} chart @param {AbortSignal} signal @param {string} zone
 * @param {{ certain: SevenChart | null; root: HTMLElement }} context */
function natalPanel(chart, signal, zone, { certain, root }) {
  const sky = sevenChart(chart);
  const motion = diagramMotion(sky.layers, signal, { replay: '重播七政四餘命盤', skip: '跳過七政四餘命盤動畫' });
  const asc = chart.ascendant;
  const moon = chart.positions[1];
  const overview = el('dl', { class: 'seven-overview' }, el('dt', {}, '命宮'), el('dd', {}, asc ? `${asc.branch}宮` : '經緯度待定'),
    el('dt', {}, '命度'), el('dd', {}, asc ? `${asc.mansion}宿 ${degrees(asc.mansionDegree)}` : '待定'),
    el('dt', {}, '出生月宿'), el('dd', {}, `${moon.mansion}宿 ${degrees(moon.mansionDegree)}`));
  const panel = el('section', { class: 'paper seven-card' }, el('div', { class: 'seven-header' }, el('h3', {}, '本命天度環'), motion.controls),
    el('div', { class: 'seven-map-layout' }, sky.node, el('div', {}, overview,
      el('p', { class: 'seven-muted' }, asc ? '由外向內依序為二十八宿、十二地支宮和十一曜。外圈細線標示宿界。' : '目前可讀十一曜的宮宿。上升與命宮需要出生地座標，緯度支援南北 66° 內。'))));
  const mansions = el('details', { class: 'paper seven-card seven-mansions' }, el('summary', {}, '二十八宿距星與宿界'),
    el('p', { class: 'seven-muted' }, '按當日真黃經排序。宿寬為本宿距星至下一距星的黃經差。'),
    el('dl', {}, ...chart.boundaries.flatMap(({ mansion, star, longitude, width }) => [
      el('dt', {}, `${mansion}宿`), el('dd', {}, el('span', {}, `距星 ${star}`), el('span', {}, `宿界 ${degrees(longitude)} · 寬 ${degrees(width)}`)),
    ])));
  const tradition = traditionPanel(chart);
  tradition.classList.add('west-tradition');
  const timeline = limitTimeline(chart, zone, signal);
  return { play: motion.start, panels: [sevenHeadline(chart, zone), sevenHighlights(certain, root), panel, transformCards(chart, sky.node),
    ...(timeline ? [timeline] : []), widthStrip(chart), rulersPanel(chart), housesPanel(chart),
    el('section', { class: 'paper seven-card west-seven-positions' }, el('h3', {}, '十一曜落點'),
      el('p', { class: 'seven-muted' }, '七政落在自己所主的地支宮稱為入垣，落在自己所主的宿稱為升殿。展開各曜可看落點解說。'),
      positionsList(chart)), tradition, relationPanel(chart), limitPanel(chart, zone, signal), mansions] };
}

/** @param {NodeNaming} naming @param {AbortSignal} signal @param {() => SevenChart | undefined} natalChart
 * @param {(result: SevenChart) => void} update @param {string | null | undefined} zone */
function transitPanel(naming, signal, natalChart, update, zone) {
  // 以出生地時區輸入，可切換本機或 UTC；內部一律換成 UTC 瞬間。
  const moment = localMomentFields('行運', { zone, signal });
  const submit = el('button', { class: 'button primary', type: 'submit' }, '查看行運');
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const outlet = el('div', { class: 'seven-transit-output' });
  /** @type {SevenChart | undefined} */
  let flow;
  let run = new AbortController();
  signal.addEventListener('abort', () => run.abort(), { once: true });

  function render(animate = false) {
    if (!flow) return;
    run.abort();
    run = new AbortController();
    const sky = sevenChart(flow, '行運');
    const motion = diagramMotion(sky.layers, run.signal, { replay: '重播行運天度環', skip: '跳過行運天度環動畫' });
    const natal = natalChart();
    outlet.replaceChildren(el('div', { class: 'seven-header' },
      el('h4', { tabindex: -1 }, moment.describe(Date.parse(flow.utc))), motion.controls),
    sky.node, el('p', { class: 'seven-muted' }, natal?.ascendant
      ? '行運入本命宮表示查詢時刻的星曜落入本命盤的哪個生活領域。展開各曜可查看宮位主題。'
      : '可查看行運星曜的地支宮與宿度。取得本命上升點後可對照行運落入的本命宮。'),
    positionsList(flow, natal), ...(natal ? [relationPanel(flow, natal)] : []));
    if (animate) motion.start();
  }

  const form = el('form', { class: 'seven-transit-form' }, ...moment.nodes, submit);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    error.hidden = true;
    try {
      const picked = moment.read();
      if (!picked) throw new Error('這個時分在所選時區不存在，請改選其他時刻。');
      const iso = new Date(picked.instant).toISOString();
      flow = sevenTransits(iso.slice(0, 10), iso.slice(11, 16), naming);
      update(flow);
      render(true);
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : '這個時刻暫時無法排出行運。';
      error.hidden = false;
    }
  });
  return { render, section: el('details', { class: 'paper seven-card seven-transits' }, el('summary', {}, '行運對照'), form, error, outlet) };
}

/** @param {NatalResult} result @param {Profile} profile @param {AbortSignal} signal */
function resultView(result, profile, signal) {
  const title = el('h2', { tabindex: -1 }, '七政四餘結果');
  const output = el('div', { class: 'seven-results' });
  let selected = 0;
  /** @type {SevenChart | null} */
  let flow = null;
  const selectedChart = () => result.kind === 'chart' ? result.charts[selected] : undefined;
  const period = periodPanel(result.naming, selectedChart, signal);
  const compare = transitPanel(result.naming, signal, selectedChart, (chart) => { flow = chart; }, profile.birth.place.timeZone);
  const share = iconButton('export', '匯出七政四餘', () => openSevenExport(result, selected, flow, profile, signal));
  const section = el('section', { class: 'seven-results' }, el('div', { class: 'seven-header' }, title, share), output, compare.section, period.node);
  let run = new AbortController();
  signal.addEventListener('abort', () => run.abort(), { once: true });

  const certain = result.kind === 'chart' ? certainChart(result) : null;
  /** @param {boolean} [animate] */
  function play(animate = true) {
    run.abort();
    run = new AbortController();
    if (result.kind === 'moon-candidates') {
      output.replaceChildren(el('section', { class: 'paper seven-card' }, el('h3', {}, '當日可能的月宿'),
        el('p', { class: 'seven-muted' }, '約略或未知的生時會顯示當天月亮可能經過的宿。查看本命天度環與命宮時，請補上確切生時。'),
        el('p', { class: 'seven-candidates' }, result.moonCandidates.map((name) => `${name}宿`).join('、'))));
      return;
    }
    const natal = natalPanel(result.charts[selected], run.signal, profile.birth.place.timeZone ?? 'UTC', { certain, root: section });
    output.replaceChildren(...natal.panels);
    if (animate) natal.play();
    compare.render();
    period.refresh();
  }
  if (result.kind === 'chart' && result.charts.length > 1) {
    const choices = result.charts.map(({ utc }, index) => ({ value: String(index), label: `候選 ${index + 1} · ${utc.slice(11, 19)} UTC` }));
    const candidates = picker('出生時間候選', choices, '0', (value) => { selected = Number(value); play(false); }, signal);
    output.before(el('div', { class: 'paper seven-card' }, el('p', { class: 'seven-muted' },
      [result.repeatedTime ? '這個生時對應兩個 UTC 時點。' : '', result.minuteBoundary ? '出生分鐘內跨宮或跨宿，列出分鐘兩端的命盤。' : ''].join(' ').trim()), candidates.node));
  }
  return { section, title, play };
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  const setup = el('div', { class: 'paper seven-card' });
  const output = el('div', { class: 'seven-output' });
  const method = el('details', { class: 'paper seven-card seven-method' }, el('summary', {}, '計算口徑與參考'),
    el('ul', {}, ...[ruleset.sectors, ruleset.houses, ruleset.mansions, ruleset.nodes, ruleset.apogee, ruleset.ziqi, ruleset.time, ruleset.transit]
      .map((value) => el('li', {}, value))), el('ul', {}, ...references.map(({ title, url }) => el('li', {},
    el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, title)))));
  const node = el('section', { class: 'content-wrap seven-page' }, el('div', { class: 'page-heading' }, el('h1', {}, '七政四餘')), setup, output, method);
  /** @type {Profile | undefined} */
  let previous;
  /** @type {NodeNaming} */
  let naming = 'rahu';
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
      setup.replaceChildren(speech('選一張生辰卡，看看日月五星和四餘落在哪一宮、哪一宿。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') }, hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    const edit = el('button', { class: 'button outline', type: 'button' }, '編輯生辰卡');
    edit.addEventListener('click', () => editProfile(store, signal, profile, () => edit));
    const submit = el('button', { class: 'button primary', type: 'button' }, '排七政四餘');
    const nodes = segments('羅計命名', Object.entries(nodeNames).map(([value, label]) => ({ value, label })), naming, (value) => {
      naming = value === 'ketu' ? 'ketu' : 'rahu';
      if (output.childElementCount) submit.click();
    });
    // 按鈕觸發時移焦點並播動畫；進頁自動排盤則否。
    const draw = (/** @type {boolean} */ interactive) => {
      run.abort();
      run = new AbortController();
      error.hidden = true;
      output.replaceChildren();
      try {
        const view = resultView(calculateSevenLuminaries(profile.birth, naming), profile, run.signal);
        output.append(view.section);
        if (interactive) view.title.focus({ preventScroll: true });
        view.play(interactive);
      } catch (issue) {
        run.abort();
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡暫時無法排出七政四餘。';
        error.hidden = false;
      }
    };
    submit.addEventListener('click', () => draw(true));
    setup.replaceChildren(el('div', { class: 'seven-header' }, el('div', {}, el('strong', {}, profile.nickname),
      el('p', { class: 'seven-muted' }, displayDate(profile.birth.date))),
    el('div', { class: 'inline-tools seven-actions' }, edit, submit)), nodes, error);
    // 生時不是未知且有時區時，進頁直接排出結果。
    if (profile.birth.time.precision !== 'unknown' && profile.birth.place.timeZone) draw(false);
  }
  store.addEventListener('change', update, { signal });
  update();
  return { node };
}
