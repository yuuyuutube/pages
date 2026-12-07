import { firstYear, lastYear, resolveCivilDate } from '../../core/chinese-calendar.js';
import { button } from '../../ui/buttons.js';
import { datePicker, timePicker } from '../../ui/date-time-picker.js';
import { el } from '../../ui/dom.js';
import { field, picker, segments } from '../../ui/fields.js';
import { palaceAnalysis } from './analysis.js';
import { chartReader, termTable } from './engine.js';
import { doors, stars } from './knowledge.js';
import { palaceName } from './plate.js';
import { boardView, diagramFacts, methodDetails } from './view.js';

/** @typedef {import('./engine.js').Candidate} Candidate */
/** @typedef {import('./engine.js').QimenOptions} QimenOptions */
/** @typedef {import('./engine.js').ZiRule} ZiRule */
const hour = 3_600_000;

/** @param {Date} date @param {string} zone */
function localClock(date, zone) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
}

/** @param {AbortSignal} signal @param {string} defaultZone */
export function eventPanel(signal, defaultZone) {
  const init = localClock(new Date(), defaultZone);
  const startDate = datePicker('事件日期', { value: init.slice(0, 10), minYear: firstYear, maxYear: lastYear, signal });
  const time = timePicker('事件時間', { value: init.slice(11, 16), signal });
  const endDate = datePicker('擇時迄日', { value: init.slice(0, 10), minYear: firstYear, maxYear: lastYear, signal });
  const zone = field('地點 IANA 時區', { type: 'text', value: defaultZone, placeholder: 'Asia/Taipei' });
  const result = el('div', { class: 'qimen-result-stack' });
  const error = el('p', { role: 'alert', class: 'form-error', hidden: true });
  const more = el('div', { class: 'inline-tools qimen-fields', hidden: true });
  let range = false;
  let palace = '';
  let star = '';
  let door = '';
  let pattern = '';
  /** @type {QimenOptions} */
  const options = {};
  /** @type {ZiRule} */
  let zi = 'same';
  let choiceRun = new AbortController();
  let animation = new AbortController();
  signal.addEventListener('abort', () => { animation.abort(); choiceRun.abort(); }, { once: true });
  const any = { label: '不限', value: '' };
  /** @param {string} name @param {string[]} entries @param {(value: string) => void} apply */
  const criteria = (name, entries, apply) => picker(name, [any, ...entries.map((value) => ({ value, label: value }))], '', apply, signal).node;
  more.append(endDate.node, picker('宮位', [any, ...Array.from({ length: 9 }, (_, i) =>
    ({ value: String(i + 1), label: palaceName(i + 1) }))], '', (value) => { palace = value; }, signal).node,
  criteria('同宮九星', Object.keys(stars), (value) => { star = value; }),
  criteria('同宮八門', Object.keys(doors), (value) => { door = value; }),
  criteria('同宮格局', ['三奇配吉門', '星伏吟', '門伏吟', '六儀擊刑', '天盤干入墓', '門迫', '值符得位'], (value) => { pattern = value; }));

  /** @param {Candidate} chart */
  function renderBoard(chart) {
    animation.abort();
    animation = new AbortController();
    const board = boardView(chart, animation.signal, true);
    grid.replaceChildren(diagramFacts(chart, true), board.node, methodDetails(chart));
    if (palace) board.inspect(Number(palace));
    board.play();
  }
  const grid = el('div', { class: 'qimen-result-stack' });

  function run() {
    animation.abort();
    choiceRun.abort();
    choiceRun = new AbortController();
    error.hidden = true;
    result.replaceChildren();
    grid.replaceChildren();
    try {
      const region = zone.input.value.trim();
      const civil = resolveCivilDate(startDate.value, region);
      const starts = civil.at(time.value);
      if (!starts.length) throw new Error('所填事件時間在該地沒有對應時點。');
      const reader = chartReader(startDate.value, region, zi, options);
      const boundaries = termTable(startDate.value);
      const instantKeys = new Set();
      let choices = starts.flatMap((instant) => [instant, ...boundaries
        .filter(({ start }) => start > instant && start < instant + 60_000).map(({ start }) => start), ...civil.at(time.value, 59)])
        .sort((a, b) => a - b).flatMap((instant) => {
          const key = reader.key(instant);
          if (instantKeys.has(key)) return [];
          instantKeys.add(key);
          return [{ instant, chart: reader.read(instant) }];
        });
      if (range) {
        const start = starts[0];
        const end = resolveCivilDate(endDate.value, region).endpoints().at(-1);
        if (end === undefined || end < start || end - start > 366 * 24 * hour) throw new Error('請選正向且不超過一年的查詢範圍。');
        const years = Array.from({ length: Number(endDate.value.slice(0, 4)) - Number(startDate.value.slice(0, 4)) + 1 },
          (_, i) => Number(startDate.value.slice(0, 4)) + i);
        const terms = years.flatMap((year) => termTable(`${year}-07-01`)).filter((term) => term.start > start && term.start <= end);
        const instants = new Set([start, ...terms.map(({ start }) => start)]);
        const cache = new Map([[Number(startDate.value.slice(0, 4)), reader]]);
        for (let instant = Math.ceil(start / hour) * hour; instant <= end; instant += hour) instants.add(instant);
        const seen = new Set();
        choices = [...instants].sort((a, b) => a - b).flatMap((instant) => {
          const stamp = new Date(instant + 8 * hour).toISOString().slice(0, 10);
          const year = Number(stamp.slice(0, 4));
          const entry = cache.get(year) ?? chartReader(stamp, region, zi, options);
          cache.set(year, entry);
          const chart = entry.read(instant);
          const key = [chart.termStart, chart.term, ...chart.pillars].join('/');
          if (seen.has(key)) return [];
          seen.add(key);
          return chart.plate.cells.some((cell) => (!palace || cell.number === Number(palace))
            && (!star || cell.star === star) && (!door || cell.door === door)
            && (!pattern || palaceAnalysis(cell, chart.plate, chart.pillars[3]).patterns.some(({ name }) => name === pattern)))
            ? [{ chart, instant }] : [];
        });
      }
      if (!choices.length) {
        result.replaceChildren(el('p', { class: 'qimen-meta' }, '這段日期沒有符合條件的盤。'));
        return;
      }
      const select = picker('查看事件盤', choices.map(({ instant, chart }, i) => ({ value: String(i),
        label: `${localClock(new Date(instant), region)} · ${chart.pillars[3]} · ${chart.plate.dun}${chart.plate.ju}局` })),
      '0', (value) => renderBoard(choices[Number(value)].chart), choiceRun.signal);
      result.replaceChildren(choices.length > 1 ? select.node : el('p', { class: 'qimen-meta' },
        localClock(new Date(choices[0].instant), region)), grid);
      renderBoard(choices[0].chart);
    } catch (issue) {
      error.textContent = issue instanceof Error ? issue.message : '無法排事件盤。';
      error.hidden = false;
    }
  }

  return el('div', { class: 'qimen-result-stack' }, el('section', { class: 'paper qimen-card qimen-setup' },
    el('h2', {}, '事件時家局'),
    segments('事件查詢方式', [{ label: '單一事件', value: 'one' }, { label: '按條件擇時', value: 'range' }], 'one',
      (value) => { range = value === 'range'; more.hidden = !range; }),
    el('div', { class: 'inline-tools qimen-fields' }, startDate.node, time.node, zone.node,
      button('用現在時間', 'outline', () => {
        try {
          const now = localClock(new Date(), zone.input.value.trim());
          startDate.value = now.slice(0, 10);
          time.value = now.slice(11, 16);
          endDate.value = startDate.value;
        } catch {
          error.textContent = '請填有效的 IANA 時區，例如 Asia/Taipei。';
          error.hidden = false;
        }
      })),
    el('div', { class: 'inline-tools qimen-fields' },
      segments('事件布盤', [{ label: '轉盤', value: 'rotate' }, { label: '九宮全飛', value: 'fly' }], 'rotate',
        (value) => { options.method = value === 'fly' ? 'fly' : 'rotate'; }),
      segments('事件定局', [{ label: '拆補', value: 'chaibu' }, { label: '置閏', value: 'zhirun' }], 'chaibu',
        (value) => { options.ju = value === 'zhirun' ? 'zhirun' : 'chaibu'; }),
      segments('事件換日', [{ label: '午夜', value: 'same' }, { label: '23:00', value: 'next' }], 'same',
        (value) => { zi = value === 'next' ? 'next' : 'same'; })),
    more, button('查事件盤', 'primary', run), error), result);
}
