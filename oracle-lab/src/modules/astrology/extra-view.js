import { href } from '../../app/config.js';
import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { countries } from '../../core/places.js';
import { yearPicker } from '../../ui/calendar-fields.js';
import { datePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { checkbox, picker, segments } from '../../ui/fields.js';
import { calculateNatal, longitudeLabel } from './engine.js';
import { houses, planets, pointName, signs } from './knowledge.js';
import {
  compositeChart, hellenisticLots, primaryDirections, profection, progressions, relocatedChart, returnChart, searchAspects,
  synastry, zodiacalReleasing,
} from './techniques.js';
import { wheel } from './wheel.js';

/** @typedef {import('./engine.js').NatalChart} NatalChart */
/** @typedef {import('./engine.js').ChartPlace} ChartPlace */
/** @typedef {import('./engine.js').HouseSystem} HouseSystem */
/** @typedef {import('./engine.js').Zodiac} Zodiac */
/** @typedef {import('./exports.js').Techniques} Techniques */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {{ chart: NatalChart, place: ChartPlace, system: HouseSystem, zodiac: Zodiac, profile: Profile,
 *   birthDate: string, approximate: boolean, profiles: Profile[], signal: AbortSignal,
 *   record: <K extends keyof Techniques>(key: K, value: Techniques[K]) => void }} PanelContext */

export { pointName };
/** @param {number} instant */
const utcLabel = (instant) => new Date(instant).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
/** @param {number} instant */
const dateLabel = (instant) => new Date(instant).toISOString().slice(0, 10);
const today = () => new Date().toISOString().slice(0, 10);

/** @param {string} title @param {...(HTMLElement | null | false)} contents */
function panel(title, ...contents) {
  return el('details', { class: 'paper astro-aspects astro-extra' }, el('summary', {}, title), ...contents.filter(Boolean));
}

/** @param {string} text */
const meta = (text) => el('p', { class: 'astro-meta' }, text);

/** @param {unknown} issue @param {string} fallback */
const failure = (issue, fallback) => el('p', { class: 'form-error', role: 'alert' }, issue instanceof Error ? issue.message : fallback);

/** @param {{ from: string, to: string, name: string, deviation: number }[]} items @param {string} left @param {string} right @param {string} empty */
function pairList(items, left, right, empty) {
  return items.length ? el('ul', { class: 'astro-pairs' }, ...items.map(({ from, to, name, deviation }) =>
    el('li', {}, `${left}${pointName(from)} · ${name} · ${right}${pointName(to)}`, el('small', {}, `偏差 ${deviation.toFixed(2)}°`))))
    : meta(empty);
}

/** A compact chart: wheel, angles and every body with sign and house. @param {NatalChart} chart @param {string} title */
export function chartSummary(chart, title) {
  const detail = el('p', { class: 'astro-meta', 'aria-live': 'polite' }, '點星盤上的星體可查看位置。');
  const view = wheel(chart, (id) => {
    view.emphasize(id);
    const body = chart.bodies.find((item) => item.id === id);
    if (body) detail.textContent = `${planets[id].name} · ${longitudeLabel(body.longitude)}${body.house ? ` · 第 ${body.house} 宮` : ''}`;
  }, title);
  return el('div', { class: 'astro-extra-chart' },
    el('div', { class: 'astro-extra-wheel' }, view.svg, detail),
    el('div', {},
      chart.angles ? el('p', {}, `上升 ${longitudeLabel(chart.angles.ascendant)} · 天頂 ${longitudeLabel(chart.angles.midheaven)}`)
        : meta('這組座標沒有上升與天頂。'),
      chart.housesUnavailable ? meta('地點在極圈內，這個宮位制無法定義，可改用整宮制或等宮制。') : null,
      el('ul', { class: 'astro-transit-positions' }, ...chart.bodies.map(({ id, longitude, house, motion }) =>
        el('li', {}, el('strong', {}, planets[id].name), el('span', {}, ` ${longitudeLabel(longitude)}`),
          el('small', {}, house ? `第 ${house} 宮 · ${motion}` : motion))))));
}

const presetPlaces = countries.flatMap((country) => country.cities.map((city, index) => ({
  value: `${country.id}:${index}`, label: country.name === city.name ? city.name : `${country.name} · ${city.name}`,
  place: { latitude: city.latitude, longitude: city.longitude },
})));

/** @param {string} label @param {boolean} birthOption @param {AbortSignal} signal */
function placeChooser(label, birthOption, signal) {
  const options = [...(birthOption ? [{ value: '', label: '出生地' }] : []), ...presetPlaces];
  let value = birthOption ? '' : presetPlaces[0].value;
  const field = picker(label, options, value, (next) => { value = next; }, signal);
  return {
    node: field.node,
    /** @param {ChartPlace} birth */
    resolve(birth) {
      const preset = presetPlaces.find((item) => item.value === value);
      return { place: preset?.place ?? birth, label: preset?.label ?? '出生地', atBirthPlace: !preset };
    },
  };
}

/** @param {PanelContext} context */
function returnPanel({ chart, place, system, signal, record, approximate }) {
  let kind = /** @type {'solar' | 'lunar'} */ ('solar');
  let year = String(new Date().getUTCFullYear());
  const yearField = yearPicker('回歸年份', year, (value) => { year = value; }, signal, firstYear, lastYear);
  const dateField = datePicker('月亮回歸起算日（UTC）', { value: today(), minYear: firstYear, maxYear: lastYear, utc: true, signal });
  dateField.node.hidden = true;
  const location = placeChooser('回歸地點', true, signal);
  const output = el('div', { class: 'astro-extra-output', 'aria-live': 'polite' });
  const go = el('button', { type: 'button', class: 'button outline' }, '排回歸盤');
  go.addEventListener('click', () => {
    try {
      const where = location.resolve(place);
      const when = kind === 'solar' ? year : dateField.value;
      if (!when) throw new Error(kind === 'solar' ? '請先選年份。' : '請先選起算日。');
      const result = returnChart(kind, chart, kind === 'solar' ? Number(when) : when, where.place, system);
      record('return', { kind, when, location: where.label, atBirthPlace: where.atBirthPlace, chart: result });
      const name = kind === 'solar' ? `${when} 年太陽回歸盤` : '月亮回歸盤';
      output.replaceChildren(el('h3', {}, `${name} · ${utcLabel(Date.parse(result.utc))}`),
        meta(`${where.label} · ${kind === 'solar' ? '太陽' : '月亮'}回到本命黃經 ${longitudeLabel(chart.bodies[kind === 'solar' ? 0 : 1].longitude)}`),
        chartSummary(result, name));
    } catch (issue) {
      output.replaceChildren(failure(issue, '這次回歸盤無法計算。'));
    }
  });
  return panel('回歸盤',
    meta('太陽回歸盤取每年太陽回到本命位置的時刻，月亮回歸盤約每 27.3 天一次。地點預設為出生地，也可改成其他城市。'),
    approximate && meta('出生時間是約略值，回歸時刻仍可信，但本命上升與宮位的比對會有偏移。'),
    segments('回歸類型', [{ value: 'solar', label: '太陽回歸' }, { value: 'lunar', label: '月亮回歸' }], kind, (value) => {
      kind = /** @type {'solar' | 'lunar'} */ (value);
      yearField.node.hidden = kind !== 'solar';
      dateField.node.hidden = kind === 'solar';
    }),
    el('div', { class: 'astro-transit-form' }, yearField.node, dateField.node, location.node, go), output);
}

/** @param {PanelContext} context */
function relocationPanel({ chart, system, signal, record }) {
  const location = placeChooser('遷移地點', false, signal);
  const output = el('div', { class: 'astro-extra-output', 'aria-live': 'polite' });
  const go = el('button', { type: 'button', class: 'button outline' }, '排遷移盤');
  go.addEventListener('click', () => {
    const where = location.resolve({ latitude: null, longitude: null });
    const result = relocatedChart(chart, where.place, system);
    record('relocation', { location: where.label, chart: result });
    const moved = result.bodies.filter(({ id, house }) => house !== chart.bodies.find((body) => body.id === id)?.house);
    output.replaceChildren(el('h3', {}, `遷移到${where.label}`),
      meta(moved.length ? `換宮的星體 · ${moved.map(({ id, house }) => `${planets[id].name}到第 ${house ?? '–'} 宮`).join('、')}` : '星體的宮位和本命相同。'),
      chartSummary(result, `${where.label}遷移盤`));
  });
  return panel('遷移盤', meta('出生的同一時刻換到另一個地點，星體位置不變，上升、天頂和宮位會跟著地點改變。'),
    el('div', { class: 'astro-transit-form' }, location.node, go), output);
}

/** @param {PanelContext} context */
function progressionPanel({ chart, place, signal, record, approximate }) {
  const date = datePicker('推運日期（UTC）', { value: today(), minYear: firstYear, maxYear: lastYear, utc: true, signal });
  const output = el('div', { class: 'astro-extra-output', 'aria-live': 'polite' });
  const go = el('button', { type: 'button', class: 'button outline' }, '計算推運');
  go.addEventListener('click', () => {
    try {
      const result = progressions(chart, place, date.value);
      record('progressions', result);
      output.replaceChildren(
        el('h3', {}, `${result.age.toFixed(2)} 歲 · 推運時刻 ${utcLabel(Date.parse(result.utc))}`),
        meta(`太陽弧 ${result.arc.toFixed(3)}°${result.angles ? ` · 推運上升 ${longitudeLabel(result.angles.ascendant)} · 推運天頂 ${longitudeLabel(result.angles.midheaven)}` : ''}`),
        el('ul', { class: 'astro-transit-positions' }, ...result.bodies.map(({ id, longitude, motion }) =>
          el('li', {}, el('strong', {}, `推運${planets[id].name}`), el('span', {}, ` ${longitudeLabel(longitude)}`), el('small', {}, motion)))),
        el('h4', {}, '次限推運對本命（容許度 1°）'),
        pairList(result.progressedContacts, '推運', '本命', '這天沒有 1° 內的推運相位。'),
        el('h4', {}, '太陽弧對本命（容許度 1°）'),
        pairList(result.directedContacts, '太陽弧', '本命', '這天沒有 1° 內的太陽弧相位。'));
    } catch (issue) {
      output.replaceChildren(failure(issue, '這次推運無法計算。'));
    }
  });
  return panel('推運與太陽弧',
    meta('次限推運以出生後一天對應人生一年（平均回歸年 365.24219 天）。太陽弧把每個本命點都推進推運太陽走過的度數。推運天頂取天頂加太陽弧，推運上升依出生緯度由推運天頂求出。'),
    approximate && meta('出生時間是約略值，推運上升和天頂每差 4 分鐘約差 1°，可對照前後時間一起看。'),
    el('div', { class: 'astro-transit-form' }, date.node, go), output);
}

/** @param {PanelContext} context */
function profectionPanel({ chart, birthDate, signal, record }) {
  const date = datePicker('年限查看日期', { value: today(), minYear: firstYear, maxYear: lastYear, utc: true, signal });
  const output = el('div', { class: 'astro-extra-output', 'aria-live': 'polite' });
  const go = el('button', { type: 'button', class: 'button outline' }, '查看年限');
  go.addEventListener('click', () => {
    try {
      const years = profection(chart, birthDate, date.value);
      record('profection', years);
      const [current, ...next] = years;
      const lordText = (/** @type {typeof current} */ year) => `年主星${planets[year.lord].name}${year.lordSign === null ? ''
        : ` · 本命在${signs[year.lordSign].name}${year.lordHouse ? `第 ${year.lordHouse} 宮` : ''}`}`;
      output.replaceChildren(el('h3', {}, `${current.age} 歲 · 第 ${current.house} 宮 · ${signs[current.sign].name}`),
        el('p', {}, lordText(current)), el('p', { class: 'astro-meta' }, houses[current.house - 1]),
        el('ol', { class: 'astro-house-list' }, ...next.map((year) => el('li', {},
          el('strong', {}, `${year.age} 歲　`), `第 ${year.house} 宮 · ${signs[year.sign].name}`,
          el('p', { class: 'astro-meta' }, lordText(year))))));
    } catch (issue) {
      output.replaceChildren(failure(issue, '這次年限無法計算。'));
    }
  });
  return panel('年限法', meta('出生那年從上升星座起算第 1 宮，每過一次生日往下一個星座，12 年繞一圈。年主星採傳統七星守護。'),
    el('div', { class: 'astro-transit-form' }, date.node, go), output);
}

/** @param {PanelContext} context */
function releasingPanel({ chart, signal, record, approximate }) {
  let lot = /** @type {'spirit' | 'fortune'} */ ('spirit');
  const date = datePicker('釋放查看日期', { value: today(), minYear: firstYear, maxYear: lastYear, utc: true, signal });
  const output = el('div', { class: 'astro-extra-output', 'aria-live': 'polite' });
  const go = el('button', { type: 'button', class: 'button outline' }, '查看釋放期');
  go.addEventListener('click', () => {
    try {
      const lots = hellenisticLots(chart);
      const longitude = lots[lot];
      const birth = Date.parse(chart.utc);
      const periods = zodiacalReleasing(longitude, birth);
      record('releasing', { lot, periods });
      const target = Date.parse(`${date.value}T12:00:00Z`);
      const current = periods.find(({ start, end }) => target >= start && target < end);
      output.replaceChildren(...[
        el('h3', {}, `${lot === 'spirit' ? '精神點' : '福點'} · ${longitudeLabel(longitude)}`),
        meta(`${lots.diurnal ? '日生盤（太陽在地平線上）' : '夜生盤（太陽在地平線下）'} · 第一層從${signs[periods[0].sign].name}起`),
        el('ol', { class: 'astro-house-list' }, ...periods.map((period) => el('li', { 'aria-current': period === current ? 'true' : undefined },
          el('strong', {}, `${signs[period.sign].name}　`), `${dateLabel(period.start)} – ${dateLabel(period.end)}`,
          period === current ? el('p', { class: 'astro-meta' }, '查看日期在這一期') : null))),
        current ? el('h4', {}, `${signs[current.sign].name}期的第二層`) : meta('查看日期不在本站列出的範圍內。'),
        current ? el('ol', { class: 'astro-house-list' }, ...current.subperiods.map((sub) => el('li', {
          'aria-current': target >= sub.start && target < sub.end ? 'true' : undefined },
        el('strong', {}, `${signs[sub.sign].name}　`), `${dateLabel(sub.start)} – ${dateLabel(sub.end)}`,
        sub.loosing ? el('p', { class: 'astro-meta' }, '解開束縛 · 跳到第一層星座的對宮') : null))) : null].filter((node) => node !== null));
    } catch (issue) {
      output.replaceChildren(failure(issue, '這次黃道釋放無法計算。'));
    }
  });
  return panel('黃道釋放',
    meta('依 Valens《占星選集》第四卷：從精神點或福點所在星座起，每個星座的期間是其守護星的小年數（360 日為一年），第二層以 30 日為一月。第二層繞完 12 個星座仍在同一期時，跳到第一層星座的對宮繼續，稱為解開束縛。'),
    approximate && meta('出生時間是約略值，上升會影響福點與精神點，起始星座可能不同。'),
    segments('起算點', [{ value: 'spirit', label: '精神點' }, { value: 'fortune', label: '福點' }], lot, (value) => {
      lot = /** @type {'spirit' | 'fortune'} */ (value);
    }),
    el('div', { class: 'astro-transit-form' }, date.node, go), output);
}

/** @param {PanelContext} context */
function directionsPanel({ chart, place, signal, record, approximate }) {
  const output = el('div', { class: 'astro-extra-output', 'aria-live': 'polite' });
  const section = panel('主限向運',
    meta('星體隨天球周日旋轉到四軸所需的赤經弧，以 Naibod 比率（每年 0°59′08″）換算年齡。採黃道式（不計黃緯）、順向，到上升與下降時用出生緯度的斜升弧。'),
    approximate && meta('出生時間是約略值，每差 4 分鐘弧角約差 1°，相當於約一年。'),
    output);
  section.addEventListener('toggle', () => {
    if (!section.open || output.hasChildNodes()) return;
    try {
      const directions = primaryDirections(chart, place);
      record('directions', directions);
      output.replaceChildren(directions.length ? el('ul', { class: 'astro-pairs' }, ...directions.map(({ promissor, angle, arc, years, at }) =>
        el('li', {}, `${planets[promissor].name}到${pointName(angle)}`, el('small', {}, `弧 ${arc.toFixed(2)}° · ${years.toFixed(1)} 歲 · ${dateLabel(at)}`))))
        : meta('90 歲以內沒有星體向運到四軸。'));
    } catch (issue) {
      output.replaceChildren(failure(issue, '這張盤暫時無法計算主限向運。'));
    }
  }, { signal });
  return section;
}

/** @param {PanelContext} context */
function searchPanel({ chart, signal, record }) {
  const now = today();
  const until = new Date(Date.parse(now) + 90 * 86_400_000).toISOString().slice(0, 10);
  const from = datePicker('搜尋起日（UTC）', { value: now, minYear: firstYear, maxYear: lastYear, utc: true, signal });
  const to = datePicker('搜尋迄日（UTC）', { value: until, minYear: firstYear, maxYear: lastYear, utc: true, signal });
  let includeMoon = false;
  const moon = checkbox('包含月亮', false, (value) => { includeMoon = value; });
  const output = el('div', { class: 'astro-extra-output', 'aria-live': 'polite' });
  const go = el('button', { type: 'button', class: 'button outline' }, '搜尋精確相位');
  let request = 0;
  go.addEventListener('click', async () => {
    const current = ++request;
    go.disabled = true;
    output.replaceChildren(meta('正在逐日掃描…'));
    await new Promise((resolve) => setTimeout(resolve, 0));
    try {
      if (signal.aborted || current !== request) return;
      const result = searchAspects(chart, from.value, to.value, { includeMoon });
      record('search', result);
      output.replaceChildren(meta(`${result.events.length} 次精確相位 · 逆行可能讓同一組相位精確多次`),
        result.events.length ? el('ol', { class: 'astro-pairs astro-search-list' }, ...result.events.map(({ at, from: mover, to: target, name, motion, pass, passes }) =>
          el('li', {}, el('strong', {}, utcLabel(at)), ` 行運${pointName(mover)} · ${name} · 本命${pointName(target)}`,
            el('small', {}, `${motion}${passes > 1 ? ` · 第 ${pass}／${passes} 次` : ''}`))))
          : meta('這段期間沒有精確相位。'));
    } catch (issue) {
      output.replaceChildren(failure(issue, '這次搜尋無法完成。'));
    } finally {
      go.disabled = false;
    }
  });
  return panel('精確相位日期',
    meta('逐日掃描行運星體與本命星體、上升、天頂之間的五種主要相位，找出角度精確的時刻（誤差約 1 分鐘）。範圍最長 366 天。'),
    el('div', { class: 'astro-transit-form' }, from.node, to.node, moon, go), output);
}

/** @param {PanelContext} context */
function partnerPanel({ chart, system, zodiac, profile, profiles, signal, record }) {
  const partners = profiles.filter(({ id }) => id !== profile.id);
  if (!partners.length) return panel('雙人比較與組合盤', meta('新增另一張生辰卡，就能比較兩張星盤。'),
    el('a', { class: 'button outline', href: href('profiles') + '/new' }, '新增生辰卡'));
  let view = /** @type {'synastry' | 'composite'} */ ('synastry');
  /** @type {{ other: NatalChart, name: string } | null} */
  let pair = null;
  const candidates = el('div');
  const output = el('div', { class: 'astro-extra-output', 'aria-live': 'polite' });

  function render() {
    if (!pair) return;
    const { other, name } = pair;
    if (view === 'synastry') {
      const result = synastry(chart, other);
      record('synastry', { partner: name, ...result });
      /** @param {{ id: import('../../core/astronomy.js').BodyId, house: number | null }[] | null} overlay @param {string} guest @param {string} host */
      const overlayList = (overlay, guest, host) => overlay ? el('div', {}, el('h4', {}, `${guest}的星體落在${host}的宮位`),
        el('ul', { class: 'astro-transit-positions' }, ...overlay.map(({ id, house }) => el('li', {}, el('strong', {}, planets[id].name),
          el('span', {}, house ? ` 第 ${house} 宮` : ' 宮位暫缺')))))
        : meta(`${host}的宮位暫缺，需要出生時間與座標。`);
      output.replaceChildren(el('h4', {}, `${profile.nickname}與${name}的交互相位（容許度至多 6°）`),
        pairList(result.aspects, `${profile.nickname}的`, `${name}的`, '沒有落入容許度的交互相位。'),
        overlayList(result.secondInFirst, name, profile.nickname), overlayList(result.firstInSecond, profile.nickname, name));
    } else {
      const result = compositeChart(chart, other);
      record('composite', { partner: name, chart: result });
      output.replaceChildren(meta('每個星體、軸點與宮頭取兩張盤在較短弧上的中點。組合盤沒有對應的真實時刻。'),
        chartSummary(result, `${profile.nickname}與${name}的組合盤`),
        el('h4', {}, '組合盤相位'), pairList(result.aspects, '', '', '組合盤沒有落入容許度的主要相位。'));
    }
  }

  const select = picker('第二張生辰卡', partners.map(({ id, nickname }) => ({ value: id, label: nickname })), '', (id) => {
    candidates.replaceChildren();
    pair = null;
    const person = partners.find((item) => item.id === id);
    if (!person) return;
    try {
      const result = calculateNatal(person.birth, system, null, zodiac);
      if (result.kind === 'window') throw new Error(`${person.nickname}的出生時間不詳，比較盤需要確切或約略的出生時間。`);
      const notes = result.warnings.filter(({ code }) => code !== 'civil-fold').map(({ message }) => message);
      if (notes.length) candidates.append(meta(notes.join(' ')));
      if (result.charts.length > 1) candidates.append(picker(`${person.nickname}的候選盤`, result.charts.map(({ utc }, index) =>
        ({ value: String(index), label: `候選 ${index + 1} · ${utc.slice(11, 16)} UTC` })), '0', (value) => {
        pair = { other: result.charts[Number(value)], name: person.nickname };
        render();
      }, signal).node);
      pair = { other: result.charts[0], name: person.nickname };
      render();
    } catch (issue) {
      output.replaceChildren(failure(issue, '無法比較這兩張星盤。'));
    }
  }, signal);

  return panel('雙人比較與組合盤', meta(`第一人為${profile.nickname}，第二人沿用目前的黃道與宮位制。`), select.node, candidates,
    segments('比較方式', [{ value: 'synastry', label: '比較盤' }, { value: 'composite', label: '組合盤' }], view, (value) => {
      view = /** @type {'synastry' | 'composite'} */ (value);
      render();
    }), output);
}

/** @param {PanelContext} context */
export function extraPanels(context) {
  const timed = Boolean(context.chart.angles);
  const notes = timed ? [] : [panel('需要出生時間與座標的技法', meta('回歸盤和遷移盤仍可排出星體，年限法、黃道釋放、主限向運與推運角度需要上升點，補上生辰卡的出生時間與座標後即可查看。'))];
  return el('div', { class: 'astro-extra-panels' }, ...notes,
    returnPanel(context), relocationPanel(context), progressionPanel(context),
    ...(timed ? [profectionPanel(context), releasingPanel(context), directionsPanel(context)] : []),
    searchPanel(context), partnerPanel(context));
}
