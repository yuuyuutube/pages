import { href } from '../../app/config.js';
import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { displayDate } from '../../core/profiles-model.js';
import { iconButton } from '../../ui/buttons.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { speech } from '../../ui/npc.js';
import { editProfile } from '../profiles/profile-form.js';
import { calculateNatal, houseLabels, longitudeLabel, transitsAt, zodiacLabels } from './engine.js';
import { extraPanels, pointName } from './extra-view.js';
import { houseSystems } from './houses.js';
import { segments } from '../../ui/fields.js';
import { openAstrologyExport } from './exports.js';
import { aspectTypes, concepts, houses, planets, signs } from './knowledge.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { wheel } from './wheel.js';
import { planetPaths, symbolIcon, zodiacPaths } from './symbols.js';
import { chartHeadline, highlightBlock, matrixSection, patternSection, yearCard } from './overview-view.js';
import { localMomentFields, spotlight } from './view-tools.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').AstrologyResult} AstrologyResult */
/** @typedef {import('./engine.js').NatalChart} NatalChart */
/** @typedef {import('./engine.js').HouseSystem} HouseSystem */
/** @typedef {import('./engine.js').Zodiac} Zodiac */
/** @typedef {import('./exports.js').Techniques} Techniques */
/** @typedef {ReturnType<typeof transitsAt>} Transits */
/** @typedef {import('../../core/astronomy.js').BodyId} BodyId */

const actualName = (/** @type {BodyId} */ id) => planets[id].name;

/** @param {string} heading @param {HTMLElement[]} content */
function glossaryGroup(heading, content) {
  return el('details', { class: 'astro-term' }, el('summary', {}, heading),
    el('div', { class: 'astro-glossary-grid' }, ...content));
}

/** @param {string} title @param {string} text @param {string} [symbol] */
function note(title, text, symbol) {
  return el('article', {}, el('h3', {}, symbol ? symbolIcon(symbol) : null, title), el('p', {}, text));
}

function astrologyGlossary() {
  return el('section', { class: 'paper astro-glossary', 'aria-label': '占星百科' },
    el('h2', {}, '占星百科'),
    glossaryGroup('排盤規則', Object.entries(concepts).map(([key, text]) => note(key, text))),
    glossaryGroup('十二星座與元素', signs.map(({ name, element, mode, text }, index) => note(`${name} · ${element} · ${mode}`, text, zodiacPaths[index]))),
    glossaryGroup('十個星體', Object.entries(planets).map(([id, { name, text }]) => note(name, text, planetPaths[/** @type {keyof typeof planetPaths} */ (id)]))),
    glossaryGroup('十二宮', houses.map((text, index) => note(`第 ${index + 1} 宮`, text))),
    glossaryGroup('主要相位', aspectTypes.map(({ name, angle, orb, text }) => note(`${name} ${angle}°（±${orb}°）`, text))));
}

/** @param {NatalChart} chart @param {(result: Transits | null) => void} update @param {AbortSignal} signal @param {string | null} zone */
function transitForm(chart, update, signal, zone) {
  const moment = localMomentFields('行運', { zone, signal });
  const status = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const output = el('div', { class: 'astro-transit-output', 'aria-live': 'polite' });
  const form = el('form', { class: 'astro-transit-form' }, ...moment.nodes,
    el('button', { type: 'submit', class: 'button outline' }, '查看行運'));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.hidden = true;
    try {
      const picked = moment.read();
      if (!picked) throw new Error('這個時刻落在當地時鐘跳過的區間，或日期時分不完整。');
      const utc = new Date(picked.instant).toISOString();
      const result = transitsAt(utc.slice(0, 10), utc.slice(11, 16), chart);
      update(result);
      output.replaceChildren(el('p', { class: 'astro-meta' }, `${moment.describe(picked.instant)}${moment.zone === 'UTC' ? '' : ` · ${result.utc.replace('T', ' ').slice(0, 16)} UTC`}${picked.folded ? ' · 時鐘回撥取較早一次' : ''} · 行運星體對本命星體與軸點 · 容許度至多 3°`),
        el('ul', { class: 'astro-transit-positions' }, ...result.bodies.map(({ id, longitude, motion }) =>
          el('li', {}, el('strong', {}, actualName(id)), el('span', {}, longitudeLabel(longitude)), el('small', {}, motion)))),
        result.aspects.length ? el('ul', { class: 'astro-pairs' }, ...result.aspects.map(({ from, to, name, deviation }) =>
          el('li', {}, `行運${actualName(from)} · ${name} · 本命${pointName(to)}`, el('small', {}, `偏差 ${deviation.toFixed(2)}°`))))
          : el('p', { class: 'astro-meta' }, '這個時點沒有落入容許度的主要相位。'));
    } catch (issue) {
      update(null);
      output.replaceChildren();
      status.textContent = issue instanceof Error ? issue.message : '這次行運無法計算。';
      status.hidden = false;
    }
  });
  return el('details', { class: 'paper astro-transits' }, el('summary', {}, '行運探索'),
    el('p', { class: 'astro-meta' }, '日期與時間以所選時區輸入，內部換算成 UTC 計算。'), form, status, output);
}

/** @param {NatalChart} chart @param {AbortSignal} signal
 * @param {{ birthDate: string; place: import('./engine.js').ChartPlace; exact: boolean; tropical: boolean }} context */
function fullChart(chart, signal, context) {
  const selectedDetail = el('div', { class: 'astro-detail', 'aria-live': 'polite' });
  const aspectDetail = el('div', { class: 'astro-aspect-detail', 'aria-live': 'polite' });
  const groupCaption = el('p', { class: 'astro-meta west-group-caption', 'aria-live': 'polite' });
  const view = wheel(chart, select);
  const motion = diagramMotion(view.layers, signal, { replay: '重播星盤', skip: '跳過星盤動畫' });
  const positions = chart.bodies.map(({ id, longitude, house, motion: direction }) => {
    const control = el('button', { type: 'button', class: 'astro-position', 'aria-pressed': 'false' },
      el('span', { class: 'astro-glyph', 'aria-hidden': 'true' }, symbolIcon(planetPaths[/** @type {keyof typeof planetPaths} */ (id)])),
      el('strong', {}, actualName(id)), el('span', {}, longitudeLabel(longitude)),
      el('small', {}, house ? `第 ${house} 宮 · ${direction}` : direction));
    control.addEventListener('click', () => select(id));
    return { id, control };
  });
  const pairButtons = chart.aspects.map((aspect) => {
    const { from, to, name, deviation, text } = aspect;
    const button = el('button', { type: 'button', 'aria-pressed': 'false' },
      `${actualName(from)} ${name} ${actualName(to)}`, el('small', {}, `偏差 ${deviation.toFixed(2)}°`));
    button.addEventListener('click', () => {
      positions.forEach(({ control }) => control.setAttribute('aria-pressed', 'false'));
      pairButtons.forEach((control) => control.setAttribute('aria-pressed', String(control === button)));
      view.emphasize(from, to);
      aspectDetail.replaceChildren(el('h3', {}, `${actualName(from)} · ${name} · ${actualName(to)}`),
        el('p', { class: 'astro-meta' }, `實際角距 ${aspect.separation.toFixed(2)}° · 容許度 ±${aspect.orb}°`), el('p', {}, text));
    });
    return button;
  });

  /** @param {BodyId} id */
  function select(id) {
    const body = chart.bodies.find((item) => item.id === id);
    if (!body) return;
    const sign = signs[body.sign];
    positions.forEach((item) => item.control.setAttribute('aria-pressed', String(item.id === id)));
    pairButtons.forEach((button) => button.setAttribute('aria-pressed', 'false'));
    aspectDetail.replaceChildren();
    groupCaption.textContent = '';
    view.emphasize(id);
    selectedDetail.replaceChildren(el('h3', {}, `${actualName(id)} · ${longitudeLabel(body.longitude)}`),
      el('div', { class: 'astro-facts' },
        el('span', { class: 'astro-tag', 'data-tone': sign.element }, `${sign.element}象`),
        el('span', { class: 'astro-tag', 'data-tone': sign.mode }, sign.mode),
        el('span', { class: 'astro-meta' }, `${body.motion}（${body.speed.toFixed(3)}°／日）`)),
      el('p', {}, planets[id].text),
      el('p', {}, sign.text),
      ...(body.house ? [el('p', {}, el('strong', {}, `第 ${body.house} 宮　`), houses[body.house - 1])] : []));
  }
  select('Sun');

  const sun = chart.bodies[0];
  const moon = chart.bodies[1];
  const highlights = [
    ['太陽', longitudeLabel(sun.longitude)], ['月亮', longitudeLabel(moon.longitude)],
    ['上升', chart.angles ? longitudeLabel(chart.angles.ascendant) : '暫缺'], ['天頂', chart.angles ? longitudeLabel(chart.angles.midheaven) : '暫缺'],
  ];
  const distribution = (/** @type {string} */ title, /** @type {typeof chart.elements} */ entries) =>
    el('div', {}, el('h3', {}, title), el('ul', { class: 'astro-counts' }, ...entries.map(({ name, count }) =>
      el('li', { class: 'astro-tag', 'data-tone': name }, name, el('strong', {}, count)))));
  const aspectsPanel = el('details', { class: 'paper astro-aspects' }, el('summary', {}, '本命相位'),
    pairButtons.length ? el('ul', { class: 'astro-pairs' }, ...pairButtons.map((item) => el('li', {}, item)))
      : el('p', { class: 'astro-meta' }, '沒有落入容許度的主要相位。'), aspectDetail);
  /** @type {import('./overview-view.js').WheelApi} */
  const api = {
    select(id) {
      select(id);
      spotlight(positions.find((item) => item.id === id)?.control);
    },
    showAspect(index) {
      aspectsPanel.open = true;
      pairButtons[index]?.click();
      spotlight(pairButtons[index]);
    },
    showGroup(ids, label) {
      positions.forEach(({ control }) => control.setAttribute('aria-pressed', 'false'));
      pairButtons.forEach((control) => control.setAttribute('aria-pressed', 'false'));
      view.emphasizeGroup(ids);
      groupCaption.textContent = `星盤標亮 · ${label}`;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      view.svg.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    },
  };
  const node = el('div', { class: 'astro-result' },
    yearCard(chart, context.birthDate, context.place, api),
    el('dl', { class: 'paper astro-highlights' }, ...highlights.map(([title, value]) => el('div', {}, el('dt', {}, title), el('dd', {}, value)))),
    el('div', { class: 'astro-chart-grid' },
      el('div', { class: 'paper astro-wheel-panel' }, el('div', { class: 'astro-wheel-tools' },
        el('span', { class: 'astro-meta' }, chart.angles ? '外圈星座 · 內圈宮位' : '熱帶黃道'), motion.controls), view.svg, groupCaption),
      el('section', { class: 'paper astro-star-panel', 'aria-label': '星體位置' },
        el('h2', {}, '星體位置'), el('ul', { class: 'astro-positions' }, ...positions.map(({ control }) => el('li', {}, control))), selectedDetail)),
    chartHeadline(chart, api),
    el('div', { class: 'west-pair-grid' }, patternSection(chart, api), matrixSection(chart, api)),
    el('section', { class: 'paper astro-distribution', 'aria-label': '元素與模式分布' },
      distribution('元素分布', chart.elements), distribution('模式分布', chart.modes)),
    aspectsPanel,
    chart.cusps.length ? el('details', { class: 'paper astro-aspects' },
      el('summary', {}, '十二宮位'),
      el('ol', { class: 'astro-house-list' }, ...chart.cusps.map(({ number, longitude, span }) =>
        el('li', {}, el('strong', {}, `第 ${number} 宮　`), longitudeLabel(longitude),
          el('p', { class: 'astro-meta' }, `宮寬 ${Number(span.toFixed(2))}° · ${houses[number - 1]}`))))) : null,
  );
  // 亮點放在要點卡之後；「查看依據」需要整個結果節點。
  node.querySelector('.west-headline')?.after(highlightBlock(chart, node, context));
  return { node, play: motion.start };
}

/** @param {Extract<AstrologyResult, {kind:'window'}>} result */
function windowChart(result) {
  return el('section', { class: 'paper astro-window', 'aria-label': '星座取樣' },
    el('p', { class: 'astro-meta' }, `出生地時間 ${result.range.start}–${result.range.end} · ${result.sampleCount} 個時點 · 上升、天頂、宮位與相位暫缺`),
    el('ul', {}, ...result.placements.map(({ id, signs: positions }) => el('li', {},
      el('span', { class: 'astro-glyph', 'aria-hidden': 'true' }, symbolIcon(planetPaths[/** @type {keyof typeof planetPaths} */ (id)])),
      el('strong', {}, actualName(id)), el('span', {}, positions.map((index) => signs[index].name).join('／'))))));
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal }) {
  /** @type {Profile | undefined} */
  let previous;
  /** @type {AbortController | undefined} */
  let calculation;
  /** @type {HouseSystem} */
  let system = 'placidus';
  /** @type {Zodiac} */
  let zodiac = 'tropical';
  const tools = el('div', { class: 'inline-tools' });
  const setup = el('div', { class: 'paper astro-setup' });
  const output = el('div', { class: 'astro-output' });
  const page = el('section', { class: 'content-wrap astro-page' },
    el('div', { class: 'page-heading' }, el('h1', {}, '西洋占星'), tools), setup, output, astrologyGlossary());
  signal.addEventListener('abort', () => calculation?.abort(), { once: true });

  function update() {
    const profile = store.active;
    if (profile?.id === previous?.id && profile?.updatedAt === previous?.updatedAt && setup.childElementCount) return;
    previous = profile;
    calculation?.abort();
    output.replaceChildren();
    tools.replaceChildren();
    if (!profile) {
      const hasProfiles = store.current.profiles.length > 0;
      setup.replaceChildren(speech('選一張生辰卡，我幫你找出出生那刻的星體位置。'),
        el('a', { class: 'button primary', href: href('profiles') + (hasProfiles ? '' : '/new') },
          hasProfiles ? '選擇生辰卡' : '新增生辰卡'));
      return;
    }

    const profileForChart = profile;
    const timed = profile.birth.time.precision !== 'unknown';
    const firstClock = timePicker('起始時分', { signal, clearable: true });
    const lastClock = timePicker('結束時分', { signal, clearable: true });
    const window = timed ? null : el('details', { class: 'astro-time-window' },
      el('summary', {}, '限定出生時間範圍'),
      el('p', { class: 'astro-meta' }, '可填出生地同一天的起訖時分。留空會取樣整個民用日。'),
      el('div', { class: 'astro-time-fields' }, firstClock.node, lastClock.node));
    const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
    const go = el('button', { type: 'button', class: 'button primary' }, '排本命星盤');
    const edit = el('button', { type: 'button', class: 'button outline' }, '編輯生辰卡');
    edit.addEventListener('click', () => editProfile(store, signal, profile, () => setup.querySelector('.astro-edit button')));
    const choices = houseSystems;
    const systems = choices.map((id) => {
      const key = el('button', { type: 'button', class: 'button outline', 'aria-pressed': String(id === system) }, houseLabels[id]);
      key.addEventListener('click', () => {
        if (system === id) return;
        system = id;
        systems.forEach((button, index) => button.setAttribute('aria-pressed', String(choices[index] === id)));
        if (output.childElementCount) calculate(false);
      });
      return key;
    });
    go.addEventListener('click', () => calculate(true));

    /** @param {boolean} animate */
    function calculate(animate) {
      calculation?.abort();
      calculation = new AbortController();
      output.replaceChildren();
      tools.replaceChildren();
      error.hidden = true;
      try {
        const range = !timed && (firstClock.value || lastClock.value)
          ? { start: firstClock.value, end: lastClock.value } : null;
        const result = calculateNatal(profileForChart.birth, system, range, zodiac);
        showResult(result, profileForChart, calculation.signal, animate);
      } catch (issue) {
        calculation.abort();
        error.textContent = issue instanceof Error ? issue.message : '這張生辰卡暫時排不了。';
        error.hidden = false;
      }
    }

    setup.replaceChildren(el('div', { class: 'astro-setup-top' },
      el('div', {}, el('strong', {}, profile.nickname), el('p', { class: 'astro-meta' },
        `${displayDate(profile.birth.date)} · ${profile.birth.time.precision === 'unknown' ? '時間不詳' : profile.birth.time.value}`)),
      el('div', { class: 'inline-tools astro-edit' }, edit, go)),
    el('div', { class: 'inline-tools astro-systems', role: 'group', 'aria-label': '宮位制' }, ...systems),
    el('p', { class: 'astro-meta' }, '普拉西德制依出生地緯度與時刻分宮。科赫、芮氏、坎氏、波菲利制是其他象限分宮法，可並列比較。整宮制和等宮制每宮各 30°。'),
    segments('黃道', /** @type {Zodiac[]} */ (['tropical', 'lahiri', 'fagan-bradley']).map((value) => ({ value, label: zodiacLabels[value] })), zodiac, (value) => {
      if (zodiac === value) return;
      zodiac = /** @type {Zodiac} */ (value);
      if (output.childElementCount) calculate(false);
    }),
    el('p', { class: 'astro-meta' }, '恆星黃道以歲差值（ayanamsa）把星座起點對齊恆星，常見 Lahiri 與 Fagan-Bradley 兩種定義，目前相差約 0.9°，和熱帶黃道相差約 24°。'),
    ...(window ? [window] : []), error);
    // 生辰卡有出生時間與時區時，進頁直接排盤，不搶焦點也不播動畫。
    if (timed && profile.birth.place.timeZone) calculate(false);
  }

  /** @param {AstrologyResult} result @param {Profile} profile @param {AbortSignal} run @param {boolean} animate */
  function showResult(result, profile, run, animate) {
    const currentSystem = system;
    const currentZodiac = zodiac;
    const title = el('h2', { tabindex: -1, class: 'astro-result-title' }, result.kind === 'window' ? '候選星座'
      : result.charts.length > 1 ? '候選本命星盤' : '本命星盤');
    const warnings = result.warnings.length ? el('ul', { class: 'astro-warnings', 'aria-label': '排盤說明' },
      ...result.warnings.map(({ message }) => el('li', {}, message))) : null;
    const heading = warnings ? [title, warnings] : [title];
    let index = 0;
    /** @type {Transits | null} */
    let transits = null;
    /** @type {Techniques} */
    let techniques = {};
    const surface = el('div');
    tools.append(iconButton('export', '匯出西洋占星', () => openAstrologyExport(result, index, profile, transits, techniques, run)));

    if (result.kind === 'window') {
      output.replaceChildren(...heading, windowChart(result));
    } else {
      const { charts } = result;
      let viewRun = new AbortController();
      run.addEventListener('abort', () => viewRun.abort(), { once: true });
      const keys = charts.length > 1 ? charts.map(({ utc }, candidate) => {
        const key = el('button', { type: 'button', class: 'button outline' }, `候選 ${candidate + 1} · ${utc.slice(11, 16)} UTC`);
        key.addEventListener('click', () => { if (candidate !== index) show(candidate, true); });
        return key;
      }) : [];
      output.replaceChildren(...heading,
        ...(keys.length ? [el('div', { class: 'inline-tools astro-candidates', role: 'group', 'aria-label': '本命候選' }, ...keys)] : []), surface);

      /** @param {number} candidate @param {boolean} play */
      function show(candidate, play) {
        index = candidate;
        transits = null;
        techniques = {};
        viewRun.abort();
        viewRun = new AbortController();
        keys.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
        const { latitude, longitude } = profile.birth.place;
        const full = fullChart(charts[index], viewRun.signal, { birthDate: result.normalized.solar, place: { latitude, longitude },
          exact: profile.birth.time.precision === 'exact' && charts.length === 1, tropical: currentZodiac === 'tropical' });
        surface.replaceChildren(full.node, transitForm(charts[index], (value) => { transits = value; }, viewRun.signal, profile.birth.place.timeZone ?? null),
          extraPanels({ chart: charts[index], place: { latitude, longitude }, system: currentSystem, zodiac: currentZodiac, profile,
            birthDate: result.normalized.solar, approximate: profile.birth.time.precision === 'approximate',
            profiles: store.current.profiles, signal: viewRun.signal,
            record: (key, value) => { techniques = { ...techniques, [key]: value }; } }));
        if (play) full.play();
      }
      show(0, animate);
    }
    if (animate) title.focus({ preventScroll: true });
  }

  store.addEventListener('change', update, { signal });
  update();
  return { node: page };
}
