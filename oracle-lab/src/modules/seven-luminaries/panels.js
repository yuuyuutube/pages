import { firstYear, lastYear } from '../../core/chinese-calendar.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { houseForSector, sevenIds } from './engine.js';
import { bodies, houseTopics } from './knowledge.js';
import { calculateLimits } from './limits.js';
import { scanFlowPeriod } from './period.js';
import { illuminationRelations, natalPatterns, transformsFor } from './relations.js';

/** @typedef {import('./engine.js').SevenChart} Chart */
/** @typedef {import('./engine.js').NodeNaming} NodeNaming */

/** @param {Chart} chart @param {Chart} [natal] */
export function relationPanel(chart, natal) {
  const pairs = illuminationRelations(chart, natal);
  return el('details', { class: 'paper seven-card' }, el('summary', {}, natal ? '流曜吊照本命' : '本命吊照'),
    el('p', { class: 'seven-muted' }, '以真黃經的夾角判斷合照、六合、四正、三方及對照。括號內是與標準角度的差距，越接近零度越貼近該相位。'),
    pairs.length ? el('ul', { class: 'seven-reading-list' }, ...pairs.map(({ moving, target, type, angle, orb, allowance, text }) =>
      el('li', {}, el('strong', {}, `${bodies[moving].name} · ${type} · ${bodies[target].name}`),
        el('p', { class: 'seven-muted' }, `實際角距 ${angle.toFixed(2)}°（偏離 ${orb.toFixed(2)}°，容許 ${allowance}°）`), el('p', {}, text)))) : el('p', {}, '這張盤的星曜未落在所列吊照的容許角度內。'));
}

/** @param {Chart} chart */
export function traditionPanel(chart) {
  const { stem, items } = transformsFor(chart);
  const patterns = natalPatterns(chart);
  return el('details', { class: 'paper seven-card' }, el('summary', {}, '十干化曜與本命格局'),
    el('h4', {}, `${stem}年 · 十干化曜`),
    el('p', { class: 'seven-muted' }, '以立春年干查十種化曜。另可看化曜與命宮主、命度主的五行關係。恩為生我，用為我生，仇為我剋，難為剋我，比和為同五行。'),
    el('ul', { class: 'seven-reading-list' }, ...items.map(({ role, id, branch, house, withPalace, withMansion, text }) =>
      el('li', {}, el('strong', {}, `${role} · ${bodies[id].name} · ${branch}宮${house ? ' · ' + house : ''}`),
        el('p', {}, text), withPalace ? el('p', { class: 'seven-muted' }, `對命宮主 ${withPalace} · 對命度主 ${withMansion}`) : null))),
    el('h4', {}, '符合盤面條件的格局'),
    patterns.length ? el('ul', { class: 'seven-reading-list' },
      ...patterns.map(({ name, text }) => el('li', {}, el('strong', {}, name), el('p', {}, text))))
      : el('p', {}, '目前未見本站收錄的日月夾命、日月拱命、金水輔陽、四星或五星聚會，天祿與天貴或天福夾命／拱命，以及命主得位。'));
}

/** @param {Chart} chart @param {string} zone @param {AbortSignal} signal */
export function limitPanel(chart, zone, signal) {
  const initial = new Date(Math.max(Date.now(), Math.ceil(Date.parse(chart.utc) / 60_000) * 60_000)).toISOString();
  const date = datePicker('行限日期（UTC）', { value: initial.slice(0, 10), signal, minYear: firstYear, maxYear: lastYear, utc: true });
  const time = timePicker('行限時間（UTC）', { value: initial.slice(11, 16), signal });
  const output = el('div', { 'aria-live': 'polite' });
  const form = el('form', { class: 'seven-transit-form' }, date.node, time.node,
    el('button', { type: 'submit', class: 'button primary' }, '查看行限'));
  function render() {
    try {
      const result = calculateLimits(chart, Date.parse(`${date.value}T${time.value}:00Z`), zone);
      const current = result.limit.current;
      const topic = houseTopics[current.house];
      output.replaceChildren(
        el('p', { class: 'seven-muted' }, `查詢 ${date.value} ${time.value} UTC · ${result.elapsed.toFixed(2)} 周歲`),
        el('dl', { class: 'seven-limit-list' },
          el('div', {}, el('dt', {}, '洞微大限'), el('dd', {}, `${current.house} · ${current.branch}宮 · ${current.start.toFixed(2)} 至 ${current.end.toFixed(2)} 周歲前`),
            el('dd', {}, el('strong', {}, topic.title), el('p', {}, topic.text))),
          el('div', {}, el('dt', {}, '童限'), el('dd', {}, `自出生至約 ${result.childEndAge.toFixed(2)} 周歲 · 約第 ${result.childEndNominalAge} 虛歲出童限`)),
          el('div', {}, el('dt', {}, '限宿與度主'), el('dd', {}, `${current.branch}宮 ${result.limitDegree.toFixed(2)}° · ${result.mansion}宿 ${result.mansionDegree.toFixed(2)}° · ${bodies[result.ruler].name}`),
            el('dd', {}, bodies[result.ruler].text)),
          el('div', {}, el('dt', {}, '生日小限'), el('dd', {}, `${result.birthdaySmall.house} · ${result.birthdaySmall.branch}宮`)),
          el('div', {}, el('dt', {}, '立春小限'), el('dd', {}, `${result.annualSmall.house} · ${result.annualSmall.branch}宮`)),
          el('div', {}, el('dt', {}, '太歲入宮'), el('dd', {}, `${result.annual} · ${result.annualPalace.house} · ${result.annualPalace.branch}宮`))),
        el('details', {}, el('summary', {}, '十二宮大限年分'),
          el('ol', { class: 'seven-reading-list' }, ...result.limit.schedule.map(({ house, branch, start, end, span }) =>
            el('li', {}, `${house} · ${branch}宮 · ${start.toFixed(2)} 至 ${end.toFixed(2)} 周歲前 · ${span.toFixed(2)} 年`)))),
        el('p', { class: 'seven-muted' }, `命宮固定十五年法另作對照。以民用年差換歲，此時為${result.standard.current.house}大限。`));
    } catch (issue) {
      output.replaceChildren(el('p', { class: 'form-error', role: 'alert' },
        issue instanceof Error ? issue.message : '此時刻無法排出行限。'));
    }
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); render(); });
  const section = el('details', { class: 'paper seven-card' }, el('summary', {}, '洞微大限、童限與小限'),
    el('p', { class: 'seven-muted' }, '洞微大限按出生地民用生日計算周歲，首宮年分用 10＋命度÷3 的近似式。在限宮內等速退行，再用本命的距星定限宿。立春小限按生年支與查詢年支的差距換宮，生日小限則在出生地的生日與時刻換宮。'),
    chart.ascendant ? form : el('p', {}, '請在生辰卡補上支援範圍內的經緯度以定位命宮。'), output);
  section.addEventListener('toggle', () => { if (section.open && !output.hasChildNodes() && chart.ascendant) render(); }, { signal });
  return section;
}

/** @param {NodeNaming} naming @param {() => Chart | undefined} getNatal @param {AbortSignal} signal */
export function periodPanel(naming, getNatal, signal) {
  const today = new Date().toISOString().slice(0, 10);
  const endDate = new Date(Date.parse(today) + 6 * 86_400_000).toISOString().slice(0, 10);
  const from = datePicker('起日（UTC）', { value: today, signal, minYear: firstYear, maxYear: lastYear, utc: true });
  const to = datePicker('迄日（UTC）', { value: endDate, signal, minYear: firstYear, maxYear: lastYear, utc: true });
  const kind = el('select', { 'aria-label': '事件類型' }, el('option', { value: '' }, '所有事件'),
    ...['相會', '入宮', '停逆'].map((name) => el('option', { value: name }, name)));
  const star = el('select', { 'aria-label': '流曜' }, el('option', { value: '' }, '所有流曜'),
    ...sevenIds.map((id) => el('option', { value: id }, bodies[id].name)));
  const output = el('div', { 'aria-live': 'polite' });
  const submit = el('button', { class: 'button primary', type: 'submit' }, '搜尋流曜事件');
  const form = el('form', { class: 'seven-transit-form' }, from.node, to.node, submit);
  let page = 0;
  let queued = 0;
  /** @type {ReturnType<typeof scanFlowPeriod> | null} */
  let allEvents = null;

  function render() {
    if (!allEvents) return;
    const events = allEvents.filter(({ id, kind: type }) => (!star.value || id === star.value) && (!kind.value || type === kind.value));
    const pageSize = 35;
    const pageCount = Math.max(1, Math.ceil(events.length / pageSize));
    page = Math.min(page, pageCount - 1);
    const asc = getNatal()?.ascendant;
    const previous = el('button', { class: 'button outline', type: 'button', disabled: page === 0 }, '上一頁');
    const next = el('button', { class: 'button outline', type: 'button', disabled: page + 1 >= pageCount }, '下一頁');
    previous.addEventListener('click', () => { page--; render(); });
    next.addEventListener('click', () => { page++; render(); });
    output.replaceChildren(el('p', { class: 'seven-muted' }, events.length ? `${events.length} 筆 · 第 ${page + 1}／${pageCount} 頁` : '這段期間沒有符合篩選的事件。'),
      el('ul', { class: 'seven-reading-list' }, ...events.slice(page * pageSize, (page + 1) * pageSize).map((event) =>
        el('li', {}, el('time', { datetime: new Date(event.at).toISOString() },
          new Date(Math.round(event.at / 60_000) * 60_000).toISOString().slice(0, 16).replace('T', ' ') + ' UTC'),
        el('strong', {}, `${bodies[event.id].name} · ${event.label}${event.target ? ' · 本命' + bodies[event.target].name : ''}`),
        asc && event.sector != null ? el('p', { class: 'seven-muted' }, `對應本命${houseForSector(event.sector, asc.sector)}`) : null)),
      ), ...(pageCount > 1 ? [el('div', { class: 'inline-tools' }, previous, next)] : []));
  }

  function clear() {
    allEvents = null;
    output.replaceChildren();
  }
  function search() {
    clear();
    const natal = getNatal();
    const startDate = from.value;
    const stopDate = to.value;
    submit.disabled = true;
    output.textContent = '正在搜尋…';
    clearTimeout(queued);
    queued = window.setTimeout(() => {
      try {
        allEvents = scanFlowPeriod(startDate, stopDate, naming, natal);
        page = 0;
        render();
      } catch (issue) {
        output.replaceChildren(el('p', { class: 'form-error', role: 'alert' },
          issue instanceof Error ? issue.message : '這段期間暫時無法計算。'));
      } finally {
        submit.disabled = false;
      }
    }, 30);
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); search(); });
  star.addEventListener('change', () => { page = 0; render(); });
  kind.addEventListener('change', () => { page = 0; render(); });
  signal.addEventListener('abort', () => clearTimeout(queued), { once: true });
  return { refresh() { if (allEvents || submit.disabled) search(); }, node: el('details', { class: 'paper seven-card' },
    el('summary', {}, '指定期間的流曜事件'),
    el('p', { class: 'seven-muted' }, '以 UTC 計算，起日與迄日皆包含，最長 366 天。搜尋流曜入宮、順逆行切換，以及與本命星形成的精確角距。時刻顯示到分鐘。'),
    form, el('div', { class: 'inline-tools' }, el('label', {}, '事件 ', kind), el('label', {}, '流曜 ', star)), output) };
}
