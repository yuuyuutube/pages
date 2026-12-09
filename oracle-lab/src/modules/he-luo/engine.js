import { beijingSolar, civilSolar, convertDate, resolveCivilDate, standardTimeBirth } from '../../core/chinese-calendar.js';
import { directions } from '../../core/directions.js';
import { sexagenaryName } from '../bazi/knowledge.js';
import { describeHexagram, isYang } from './hexagrams.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../core/contracts.js').CalculationWarning} CalculationWarning */
/** @typedef {NonNullable<BirthInput['traditionalParameter']>} Parameter */
/** @typedef {'same' | 'next'} ZiRule */

export const parameterLabels = { male: '男命', female: '女命' };
export const references = [
  { title: '《河洛理數》卷一 · 起卦、元堂與換卦', url: 'https://www.shidianguji.com/zh/book/NA09030/chapter/1m8od60nhc1me' },
  { title: '中國國家圖書館藏《河洛理數》影印本', url: 'https://commons.wikimedia.org/wiki/File:NLC416-13jh000625-42999_河洛理數.pdf' },
  { title: '《河洛真數》· 大象與小象遊變', url: 'https://vr-d.com/pdf-file/%E5%91%A8%E6%98%93%2F%E6%B2%B3%E6%B4%9B%E7%9C%9F%E6%95%B0-%E9%82%B5%E9%9B%8D.pdf#page=59' },
  { title: '《河洛理數推命術》· 取數及三元對照', url: 'https://lelehehe.oss-cn-shenzhen.aliyuncs.com/user_files/1/publish/file/file-2020-02-08-04-52-40.pdf#page=6' },
  { title: '《河洛理數推命術》· 寄宮詩訣與寄宮表', url: 'https://lelehehe.oss-cn-shenzhen.aliyuncs.com/user_files/1/publish/file/file-2020-02-08-04-52-40.pdf#page=8' },
  { title: '《周易》· 六十四卦', url: 'https://ctext.org/book-of-changes/zh' },
  { title: '《河洛真數》· 起月卦及起日卦例', url: 'https://vr-d.com/pdf-file/%E5%91%A8%E6%98%93%2F%E6%B2%B3%E6%B4%9B%E7%9C%9F%E6%95%B0-%E9%82%B5%E9%9B%8D.pdf#page=62' },
];

export const ruleset = {
  id: 'heluo-volume-one-general', version: '1.1.0',
  calendar: '出生地鐘錶時間取日柱與時柱，立春換年及十二節換月使用 UTC+8 的節氣時刻。',
  numbers: '天干取配數、地支取河圖成數，奇數合為天數，偶數合為地數。天數以 25、地數以 30 化簡，五依三元寄宮：上元男艮女坤，中元陽男陰女艮、陰男陽女坤，下元男離女兌。',
  change: '以上、下卦合成先天卦，按出生時支定元堂。採卷一通例，變元堂一爻再互換上、下卦。',
  cycles: '先天、後天各由元堂起，往上循行六爻，陽爻九年、陰爻六年。出生節年為虛歲一歲。',
  sources: references.map(({ url }) => url),
};

const stems = '甲乙丙丁戊己庚辛壬癸';
const branches = '子丑寅卯辰巳午未申酉戌亥';
const stemNumbers = [6, 2, 8, 7, 1, 9, 3, 4, 6, 2];
const branchNumbers = [[1, 6], [5, 10], [3, 8], [3, 8], [5, 10], [2, 7], [2, 7], [5, 10], [4, 9], [4, 9], [5, 10], [1, 6]];
const positions = [0, 1, 2, 3, 4, 5];

/** @param {number} sum @param {number} limit */
function reduce(sum, limit) {
  const rest = (sum - 1) % limit + 1;
  const digit = rest % 10 || rest / 10;
  return { sum, rest, digit };
}

/** @param {number} year */
const eraIndex = (year) => ((Math.floor((year - 1864) / 60) % 3) + 3) % 3;

/** @param {number} digit @param {number} era @param {Parameter} parameter @param {boolean} yangYear */
function trigramFor(digit, era, parameter, yangYear) {
  const male = parameter === 'male';
  const aligned = male === yangYear;
  const number = digit === 5 ? [male ? 8 : 2, aligned ? 8 : 2, male ? 9 : 7][era] : digit;
  const trigram = directions.find((entry) => entry.number === number);
  if (!trigram) throw new Error('無法將天地數配成八卦。');
  return trigram;
}

/** @param {number} bits @param {number} hour @param {Parameter} parameter @param {boolean} winterHalf */
export function originLine(bits, hour, parameter, winterHalf) {
  const yangTime = hour < 6;
  const index = hour % 6;
  if (bits === 0 || bits === 63) {
    const reverse = bits === 63 ? parameter === 'female' && winterHalf : parameter === 'male' && !winterHalf;
    const line = index % 3 + (yangTime ? 0 : 3);
    return reverse ? 5 - line : line;
  }
  const same = positions.filter((line) => isYang(bits, line) === yangTime);
  const other = positions.filter((line) => isYang(bits, line) !== yangTime);
  return (same.length <= 3 ? [...same, ...same, ...other] : [...same, ...other])[index];
}

/** @param {number} bits @param {number} origin @param {boolean|null} [supremeSeason] */
export function transform(bits, origin, supremeSeason = null) {
  const changed = bits ^ (1 << origin);
  const limited = [3, 29, 39].includes(describeHexagram(bits).number);
  if (limited && (origin === 4 && supremeSeason === false || origin === 5 && supremeSeason === true)) {
    return { bits: changed, origin };
  }
  return { bits: ((changed & 7) << 3) | (changed >> 3), origin: (origin + 3) % 6 };
}

/** @param {number} year */
function isYangYear(year) {
  return year % 2 === 0;
}

/** @param {number} bits @param {number} line @param {number} firstYear */
export function annualRun(bits, line, firstYear) {
  const yang = isYang(bits, line);
  const order = positions.map((_, index) => (line + index) % 6);
  const moves = yang ? [isYangYear(firstYear) ? null : line, (line + 3) % 6, line, ...order.slice(1), line] : order;
  let active = bits;
  return moves.map((changed, index) => {
    const previous = active;
    if (changed !== null) active ^= 1 << changed;
    const year = firstYear + index;
    return { year, ganzhi: sexagenaryName(year - 4), bits: active, line: changed ?? line, changed, previous };
  });
}

/** @param {string[]} pillars @param {number} year @param {Parameter} parameter @param {boolean} winterHalf @param {boolean} [supreme] */
export function fromPillars(pillars, year, parameter, winterHalf, supreme = false) {
  const values = pillars.map((name) => {
    const stem = stemNumbers[stems.indexOf(name[0])];
    const branch = branchNumbers[branches.indexOf(name[1])];
    if (!stem || !branch) throw new Error('四柱含有無法辨識的干支。');
    return { name, stem, branch };
  });
  const numbers = values.flatMap(({ stem, branch }) => [stem, ...branch]);
  const odds = numbers.filter((number) => number % 2);
  const evens = numbers.filter((number) => !(number % 2));
  const heaven = reduce(odds.reduce((sum, number) => sum + number, 0), 25);
  const earth = reduce(evens.reduce((sum, number) => sum + number, 0), 30);
  const era = eraIndex(year);
  const yangYear = stems.indexOf(pillars[0][0]) % 2 === 0;
  const heavenTrigram = trigramFor(heaven.digit, era, parameter, yangYear);
  const earthTrigram = trigramFor(earth.digit, era, parameter, yangYear);
  const heavenAbove = yangYear === (parameter === 'male');
  const upper = heavenAbove ? heavenTrigram : earthTrigram;
  const lower = heavenAbove ? earthTrigram : heavenTrigram;
  const hour = branches.indexOf(pillars[3][1]);
  const bits = (upper.lines << 3) | lower.lines;
  const origin = originLine(bits, hour, parameter, winterHalf);
  const earlier = { ...describeHexagram(bits), origin };
  const laterForm = transform(bits, origin, supreme ? winterHalf : null);
  const later = { ...describeHexagram(laterForm.bits), origin: laterForm.origin };

  let nextAge = 1;
  const periods = [earlier, later].flatMap((chart, stage) => positions.map((_, index) => {
    const line = (chart.origin + index) % 6;
    const firstAge = nextAge;
    const count = isYang(chart.bits, line) ? 9 : 6;
    const years = annualRun(chart.bits, line, year + firstAge - 1).map((entry, i) => ({ ...entry, age: firstAge + i }));
    nextAge += count;
    return { stage, line, count, firstAge, lastAge: nextAge - 1, years };
  }));
  return { year, parameter, heavenAbove, yangYear, hour: branches[hour], winterHalf,
    era: ['上元', '中元', '下元'][era], values, odds, evens,
    heaven: { ...heaven, trigram: heavenTrigram.trigram }, earth: { ...earth, trigram: earthTrigram.trigram },
    earlier, later, periods, supremeApplied: laterForm.origin === origin };
}

/** @param {string} time */
const minuteOfDay = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** @param {number} minute */
const civilClock = (minute) => `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;

/** @param {string} term */
const termUtc = (term) => Date.parse(term.replace(' ', 'T') + '+08:00');

/** @param {import('../../core/lunar-api.js').SolarDate} beijing @param {string} ganzhi */
function yearForPillar(beijing, ganzhi) {
  const civilYear = Number(beijing.toYmd().slice(0, 4));
  return sexagenaryName(civilYear - 4) === ganzhi ? civilYear : civilYear - 1;
}

/** @param {number} instant */
export function solarYearAt(instant) {
  const beijing = beijingSolar(instant);
  return yearForPillar(beijing, beijing.getLunar().getYearInGanZhiExact());
}

/** @param {BirthInput} birth @param {ZiRule} [zi] @param {boolean} [supreme] */
export function calculateHeLuo(birth, zi = 'same', supreme = false) {
  const dst = standardTimeBirth(birth);
  const input = dst.input;
  const { solar, lunar } = convertDate(input.date);
  if (!input.place.timeZone) throw new Error('請在生辰卡補上出生地時區，以便確認節氣交界。');
  const civil = resolveCivilDate(solar, input.place.timeZone);
  const time = input.time;
  const minute = time.precision === 'unknown' ? 0 : minuteOfDay(time.value);
  const first = time.precision === 'unknown' ? 0 : Math.max(0, minute - (time.precision === 'approximate' ? 30 : 0));
  const last = time.precision === 'unknown' ? 1439 : Math.min(1439, minute + (time.precision === 'approximate' ? 30 : 0));
  const termTable = civilSolar(solar).getLunar().getJieQiTable();
  const terms = Object.values(termTable).map((term) => termUtc(term.toYmdHms()));
  const summer = termUtc(termTable['夏至'].toYmdHms());
  const winter = termUtc(termTable.DONG_ZHI.toYmdHms());
  /** @type {Map<string, { pillars: string[]; year: number; winterHalf: boolean }>} */
  const choices = new Map();
  const seen = new Set();
  let fold = false;
  for (let clockMinute = first; clockMinute <= last; clockMinute++) {
    const clock = civilClock(clockMinute);
    const starts = civil.at(clock);
    const ends = civil.at(clock, 59);
    if (starts.length > 1 || ends.length > 1) fold = true;
    for (const instant of [...starts, ...ends]) {
      const hour = Math.floor((clockMinute + 60) / 120);
      const monthGroup = terms.filter((term) => term <= instant).length;
      const winterHalf = instant < summer || instant >= winter;
      const signature = `${hour}/${monthGroup}/${winterHalf}`;
      if (seen.has(signature)) continue;
      seen.add(signature);
      const beijing = beijingSolar(instant);
      const regional = beijing.getLunar();
      const local = civilSolar(solar, clock).getLunar();
      const yearStem = regional.getYearInGanZhiExact();
      const year = yearForPillar(beijing, yearStem);
      const day = zi === 'next' ? local.getDayInGanZhiExact() : local.getDayInGanZhiExact2();
      const pillars = [yearStem, regional.getMonthInGanZhiExact(), day, local.getTimeInGanZhi()];
      choices.set(`${year}/${pillars.join('/')}/${winterHalf}`, { pillars, year, winterHalf });
    }
  }
  if (!choices.size) throw new Error('這個出生時間在當地沒有對應時點，請核對生辰卡。');
  const parameters = /** @type {Parameter[]} */ (input.traditionalParameter ? [input.traditionalParameter] : ['male', 'female']);
  const calculated = [...choices.values()].flatMap(({ pillars, year, winterHalf }) =>
    parameters.map((parameter) => fromPillars(pillars, year, parameter, winterHalf, supreme)));
  const indexed = new Map(calculated.map((chart) => [
    `${chart.year}/${chart.values.map(({ name }) => name).join('/')}/${chart.parameter}/${chart.earlier.origin}`, chart,
  ]));
  const candidates = [...indexed.values()];
  const timeBasis = time.precision === 'exact' ? '出生分鐘' : time.precision === 'unknown'
    ? '出生地整個民用日' : '約略時分前後 30 分鐘（限出生當日）';
  /** @type {CalculationWarning[]} */
  const warnings = dst.warning ? [dst.warning] : [];
  if (time.precision !== 'exact') warnings.push({ kind: 'input', code: 'time-range', message: `依${timeBasis}列出可成立的時柱和命卦。` });
  if (candidates.length > parameters.length && time.precision === 'exact') warnings.push({ kind: 'calendar', code: 'term-candidates', message: '出生分鐘可能跨過交節，請比較候選盤。' });
  if (fold) warnings.push({ kind: 'calendar', code: 'civil-fold', message: '出生地時鐘曾回撥，已比對可成立的時點。' });
  if (!input.traditionalParameter) warnings.push({ kind: 'input', code: 'parameter-candidates', message: '生辰卡尚未指定傳統排盤參數，兩種排法均可查看。' });
  return {
    schemaVersion: 1, engine: { id: 'oracle-lab.he-luo', version: '1.1.0' }, ruleset,
    calendar: { calendarId: 'chinese-lunisolar', dataVersion: 'lunar-javascript 1.7.8', timeZoneDataVersion: 'Intl / 瀏覽器時區資料', validatedRange: null },
    original: birth, normalized: { solarDate: solar, lunarDate: lunar, timeBasis, zi, supreme },
    warnings, completeness: candidates.length === 1 ? /** @type {const} */ ('complete') : /** @type {const} */ ('candidates'),
    data: { candidates },
  };
}
