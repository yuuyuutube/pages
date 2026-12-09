import { beijingSolar, civilSolar, convertDate, resolveCivilDate, sampleCivilWindow, standardTimeBirth } from '../../core/chinese-calendar.js';
import { calculateBazi } from '../bazi/engine.js';
import { sexagenaryName } from '../bazi/knowledge.js';
import { arrangePlate, ganzhiIndex, locatePillar, temporalMarks } from './plate.js';
import { clockComparison, dayGanzhi, effectiveDay, solarClock } from './clock.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../core/contracts.js').CalculationWarning} CalculationWarning */
/** @typedef {import('./plate.js').Dun} Dun */
/** @typedef {'same' | 'next'} ZiRule */
/** @typedef {{ method?: import('./plate.js').BoardMethod; ju?: 'chaibu' | 'zhirun'; solarClock?: boolean; window?: { start: string; end: string } }} QimenOptions */

export const references = [
  { name: '《遁甲演義》· 八門九星逐時移宮訣', url: 'https://zh.wikisource.org/zh-hans/遁甲演義_(四庫全書本)/全覽' },
  { name: '《奇門法竅》· 二十四節氣定局', url: 'https://ctext.org/wiki.pl?chapter=600483&if=gb' },
  { name: '一念知機 · 陰陽遁四盤完整驗算例', url: 'https://divinationhub.tw/blog/qimen/fundamentals/rotating-chart-tutorial.html' },
  { name: '白話命理 · 奇門終身局及年命取法', url: 'https://baihuamingli.com/tools/qimen-birth/' },
  { name: 'Numerologist · 奇門格局與日馬', url: 'https://github.com/FANzR-arch/Numerologist_skills/tree/cf1f2ea122a64aa84978f8b076eb8ee4536a435f/qimen-dunjia' },
  { name: 'Mingyu · 飛盤、置閏及終身局階段', url: 'https://github.com/Brhiza/mingyu/tree/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/qimen' },
  { name: 'NOAA · 均時差公式', url: 'https://gml.noaa.gov/grad/solcalc/solareqns.PDF' },
  { name: '個人命書 · 終身局及十二地支流年案例', url: 'https://mymingshu.com/zh-TW/qimen/cases/lifetime' },
];

export const ruleset = {
  id: 'qimen-natal-chaibu-zhuanpan', version: '1.1.0',
  clock: '出生地民用鐘錶時間先依 IANA 時區還原瞬間，再換算固定 UTC+8 起局。',
  calendar: '依二十四節氣實際交節與日符頭定元。冬至起陽遁，夏至起陰遁。',
  layout: '時家轉盤、拆補定局、中五固定寄坤，天禽及中五地盤干隨天芮轉。',
  life: '年干在天盤定位年命，日干供對照。流年按立春換年，以年支定位九宮。十年大運沿用八字交運後在本命盤定位運干、運支。',
  sources: references.map(({ url }) => url),
};

const terms = /** @type {const} */ ([
  ['冬至', 1, 7, 4], ['小寒', 2, 8, 5], ['大寒', 3, 9, 6],
  ['立春', 8, 5, 2], ['雨水', 9, 6, 3], ['驚蟄', 1, 7, 4],
  ['春分', 3, 9, 6], ['清明', 4, 1, 7], ['穀雨', 5, 2, 8],
  ['立夏', 4, 1, 7], ['小滿', 5, 2, 8], ['芒種', 6, 3, 9],
  ['夏至', 9, 3, 6], ['小暑', 8, 2, 5], ['大暑', 7, 1, 4],
  ['立秋', 2, 5, 8], ['處暑', 1, 4, 7], ['白露', 9, 3, 6],
  ['秋分', 7, 1, 4], ['寒露', 6, 9, 3], ['霜降', 5, 8, 2],
  ['立冬', 6, 9, 3], ['小雪', 5, 8, 2], ['大雪', 4, 7, 1],
]);
/** @type {Record<string, string>} */
const spellings = {
  DA_XUE: '大雪', DONG_ZHI: '冬至', XIAO_HAN: '小寒', DA_HAN: '大寒', LI_CHUN: '立春',
  YU_SHUI: '雨水', JING_ZHE: '驚蟄', 惊蛰: '驚蟄', 谷雨: '穀雨', 小满: '小滿', 芒种: '芒種', 处暑: '處暑',
};
const hourMs = 3_600_000;
const minuteMs = 60_000;
const dayMs = 24 * hourMs;
const offset = 8 * hourMs;

/** @param {string} local Fixed UTC+8 ISO-like date-time from the shared calendar. */
const toInstant = (local) => Date.parse(local.replace(' ', 'T') + '+08:00');

/** @param {string} solar */
export function termTable(solar) {
  const raw = civilSolar(solar).getLunar().getJieQiTable();
  return Object.entries(raw).flatMap(([key, value]) => {
    const index = terms.findIndex(([name]) => name === (spellings[key] ?? key));
    return index === -1 ? [] : [{ index, start: toInstant(value.toYmdHms()) }];
  }).sort((a, b) => a.start - b.start);
}

/** @param {number} index @param {string} ganzhi */
export function readJu(index, ganzhi) {
  const day = ganzhiIndex(ganzhi);
  const head = sexagenaryName(day - day % 5);
  const branch = head[1];
  const yuan = '子午卯酉'.includes(branch) ? 0 : '寅申巳亥'.includes(branch) ? 1 : 2;
  const [name, ...levels] = terms[index];
  return { name, head, yuan: ['上元', '中元', '下元'][yuan],
    dun: /** @type {Dun} */ (index < 12 ? '陽遁' : '陰遁'), ju: levels[yuan] };
}

/** @param {number} instant */
export function yearForInstant(instant) {
  const time = beijingSolar(instant);
  const year = Number(time.toYmd().slice(0, 4));
  return time.getLunar().getYearInGanZhiExact() === sexagenaryName(year - 4) ? year : year - 1;
}

/** @param {number} minute */
const clockAt = (minute) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

/** @param {string} value */
const minuteOf = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));

/** @param {ReturnType<typeof resolveCivilDate>} civil @param {BirthInput['time']} time @param {QimenOptions['window']} [window] */
function birthMinutes(civil, time, window) {
  if (window) return { starts: sampleCivilWindow(civil, window, 1), ends: civil.at(window.end, 59), repeated: false };
  if (time.precision === 'exact') {
    const starts = civil.at(time.value);
    const ends = civil.at(time.value, 59);
    return { starts, ends, repeated: starts.length > 1 || ends.length > 1 };
  }
  const minute = time.precision === 'approximate' ? minuteOf(time.value) : null;
  const first = minute === null ? 0 : Math.max(0, minute - 30);
  const last = minute === null ? 1439 : Math.min(1439, minute + 30);
  const starts = sampleCivilWindow(civil, { start: clockAt(first), end: clockAt(last) }, 1);
  const ends = civil.at(clockAt(last), 59);
  return { starts, ends, repeated: false };
}

/**
 * Calendar changes occur at UTC minute boundaries or at a recorded solar term.
 * Check those instants within sampled local minutes as historical offsets may include seconds.
 * @param {number[]} starts @param {number[]} ends @param {ReturnType<typeof termTable>} calendar
 */
function sampleBoundaries(starts, ends, calendar) {
  const result = new Set([...starts, ...ends]);
  const minutes = new Set([...starts, ...ends].map(start => Math.floor(start / minuteMs)));
  const first = starts[0];
  const last = Math.max(starts.at(-1) ?? first, ...ends);
  const relevant = calendar.filter(({ start }) => start > first && start <= last);
  for (const start of starts) {
    const edge = Math.ceil(start / minuteMs) * minuteMs;
    if (edge > start && edge <= last && minutes.has(Math.floor(edge / minuteMs))) result.add(edge);
    for (const term of relevant) {
      if (term.start >= start && term.start <= start + 59_000) result.add(term.start);
    }
  }
  return [...result].sort((a, b) => a - b);
}

/** @param {number} year */
function extendedTerms(year) {
  const list = Array.from({ length: 12 }, (_, index) => termTable(`${year - 10 + index}-07-01`)).flat();
  return [...new Map(list.map((term) => [term.start, term])).values()].sort((a, b) => a.start - b.start);
}

/** @param {number} season @param {number} today @param {{ index: number; start: number; day: number }[]} schedule */
function intercalatedJu(season, today, schedule) {
  let cursor = season;
  while (cursor >= 0 && (schedule[cursor].day > today
    || !['甲子', '甲午', '己卯', '己酉'].includes(dayGanzhi(schedule[cursor].day)))) cursor--;
  if (cursor < 0) throw new Error('置閏法無法從歷表查到天然正授的上元符頭。');
  let start = schedule[cursor].day;
  let repeated = false;
  while (today - start >= 15 && schedule[cursor + 1]) {
    const season = schedule[cursor];
    repeated = !repeated && (season.index === 11 || season.index === 23) && season.day - start >= 9;
    if (!repeated) cursor++;
    start += 15;
  }
  const segment = schedule[cursor];
  const span = Math.min(2, Math.floor((today - start) / 5));
  const [name, ...levels] = terms[segment.index];
  const lead = segment.day - start;
  return { name, head: dayGanzhi(start + span * 5), yuan: ['上元', '中元', '下元'][span],
    dun: /** @type {Dun} */ (segment.index < 12 ? '陽遁' : '陰遁'), ju: levels[span],
    note: repeated ? `置閏 · 重複${name}三元` : lead === 0 ? '正授 · 交節日與上元符頭同日'
      : lead > 0 ? `超神 · 上元符頭早 ${lead} 日` : `接氣 · 上元符頭晚 ${-lead} 日` };
}

/** @param {string} solar @param {string} timeZone @param {ZiRule} zi @param {QimenOptions} options @param {number | null} [longitude] */
export function chartReader(solar, timeZone, zi, options, longitude = null) {
  const toClock = (/** @type {number} */ instant) => longitude === null ? instant : solarClock(instant, longitude).clock;
  const window = options.ju === 'zhirun' ? extendedTerms(Number(solar.slice(0, 4))) : termTable(solar);
  const schedule = window.map((term) => ({ ...term, day: effectiveDay(toClock(term.start), zi) }));
  const latestFirst = [...schedule].reverse();
  /** @type {Map<string, ReturnType<typeof intercalatedJu>>} */
  const termCache = new Map();

  return { schedule, key(/** @type {number} */ instant) {
    const term = latestFirst.find(({ start }) => start <= instant)?.start;
    const clock = toClock(instant);
    return `${term}/${effectiveDay(clock, 'same')}/${Math.floor((clock + offset + hourMs) / (2 * hourMs))}`;
  }, read(/** @type {number} */ instant) {
    const term = latestFirst.find(({ start }) => start <= instant);
    if (!term) throw new Error('找不到出生時刻之前的節氣。');
    const clock = toClock(instant);
    const local = beijingSolar(clock);
    const raw = beijingSolar(instant).getLunar();
    const lunar = local.getLunar();
    const day = zi === 'same' ? lunar.getDayInGanZhiExact2() : lunar.getDayInGanZhiExact();
    const pillars = [raw.getYearInGanZhiExact(), raw.getMonthInGanZhiExact(), day, lunar.getTimeInGanZhi()];
    const fixed = readJu(term.index, day);
    let context = { ...fixed, note: '' };
    if (options.ju === 'zhirun') {
      const date = effectiveDay(clock, zi);
      const key = `${term.start}/${date}`;
      const cached = termCache.get(key) ?? intercalatedJu(schedule.indexOf(term), date, schedule);
      termCache.set(key, cached);
      context = cached;
    }
    const plate = arrangePlate(context.dun, context.ju, pillars[3], options.method);
    return {
      instant, intercalated: options.ju === 'zhirun', pillars, year: yearForInstant(instant), term: context.name, termStart: beijingSolar(term.start).toYmdHms(),
      actualTerm: terms[term.index][0], termNote: context.note, yuan: context.yuan, dayHead: context.head, clock: local.toYmdHms(),
      comparison: longitude === null ? null : clockComparison(instant, clock, timeZone),
      flying: options.method === 'fly', plate,
      yearLife: locatePillar(plate, pillars[0]), dayLife: locatePillar(plate, pillars[2]),
      monthLife: locatePillar(plate, pillars[1]), hourLife: locatePillar(plate, pillars[3]), dayMarks: temporalMarks(pillars[2]),
    };
  } };
}

/** @param {BirthInput} birth @param {ZiRule} [zi] @param {QimenOptions} [options] */
export function calculateQimen(birth, zi = 'same', options = {}) {
  const dst = standardTimeBirth(birth);
  const input = dst.input;
  const { solar, lunar } = convertDate(input.date);
  const timeZone = input.place.timeZone;
  if (!timeZone) throw new Error('請在生辰卡補上出生地時區，以便換算起局時刻。');
  if (options.solarClock && input.place.longitude == null) throw new Error('請在生辰卡補上出生地經度，即可對照真太陽時。');
  const civil = resolveCivilDate(solar, timeZone);
  const { starts, ends, repeated } = birthMinutes(civil, input.time, options.window);
  if (!starts.length && !ends.length) throw new Error('這個出生時間在當地沒有對應時點，請核對生辰卡。');
  const reader = chartReader(solar, timeZone, zi, options);
  const samples = sampleBoundaries(starts.length ? starts : ends, ends, reader.schedule);
  const variants = [reader];
  if (options.solarClock) variants.push(chartReader(solar, timeZone, zi, options, input.place.longitude));
  const candidates = variants.flatMap(({ read, key: keyFor }) => {
    const seen = new Set();
    const layouts = new Set();
    return samples.flatMap((instant) => {
      const lookup = keyFor(instant);
      if (seen.has(lookup)) return [];
      seen.add(lookup);
      const chart = read(instant);
      const key = `${chart.termStart}/${chart.term}/${chart.yuan}/${chart.pillars.join('/')}`;
      if (layouts.has(key)) return [];
      layouts.add(key);
      return [chart];
    });
  });
  const timeBasis = options.window ? `出生地自訂時段 ${options.window.start}–${options.window.end}` : input.time.precision === 'exact' ? '出生分鐘' : input.time.precision === 'approximate'
    ? '約略時分前後 30 分鐘（限出生當日）' : '出生地整個民用日';
  /** @type {CalculationWarning[]} */
  const warnings = dst.warning ? [dst.warning] : [];
  if (options.window || input.time.precision !== 'exact') warnings.push({ kind: 'input', code: 'birth-window',
    message: `依${timeBasis}列出可成立的本命候選盤。` });
  if (candidates.length > 1 && input.time.precision === 'exact' && !options.solarClock && !options.window) warnings.push({ kind: 'calendar', code: 'boundary',
    message: '出生分鐘對應多組起局條件，可切換比較候選盤。' });
  if (repeated) warnings.push({ kind: 'calendar', code: 'civil-fold', message: '出生地時鐘曾回撥，已檢查兩個時點。' });
  const periods = !options.window && input.time.precision === 'exact' && input.traditionalParameter
    && candidates.filter((candidate) => !candidate.comparison).length === 1 && !repeated
    ? calculateBazi(input, zi).data.cycles : [];
  const usedRules = { ...ruleset,
    layout: options.method === 'fly' ? '時家九宮全飛，中五可直落，天禽保留本位起飛。' : ruleset.layout,
    calendar: options.ju === 'zhirun' ? '置閏法追溯正授符頭，芒種或大雪滿九日超神時重複三元。' : ruleset.calendar,
    clock: options.solarClock ? ruleset.clock + ' 另列出生地真太陽時對照，四柱年月與交節仍取真實瞬時。' : ruleset.clock };
  return { schemaVersion: 1, engine: { id: 'oracle-lab.qimen-lifetime', version: '1.1.0' }, ruleset: usedRules,
    original: birth, normalized: { solarDate: solar, lunarDate: lunar, timeBasis, zi },
    calendar: { calendarId: 'chinese-lunisolar', dataVersion: 'lunar-javascript 1.7.8',
      timeZoneDataVersion: 'Intl / 瀏覽器時區資料', validatedRange: null },
    warnings, completeness: candidates.length > 1 ? /** @type {const} */ ('candidates') : /** @type {const} */ ('complete'),
    data: { candidates, periods },
  };
}

/** @typedef {ReturnType<typeof calculateQimen>} Result */
/** @typedef {Result['data']['candidates'][number]} Candidate */

/** @param {Candidate} chart @param {number} year */
export function annualProjection(chart, year) {
  const ganzhi = sexagenaryName(year - 4);
  return { year, age: year - chart.year + 1, ...locatePillar(chart.plate, ganzhi) };
}

/** @param {Candidate} chart @param {string} ganzhi */
export const projectPeriod = (chart, ganzhi) => locatePillar(chart.plate, ganzhi);

export const currentSolarYear = () => yearForInstant(Date.now());
