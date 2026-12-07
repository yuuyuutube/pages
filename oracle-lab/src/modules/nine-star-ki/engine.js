import { civilSolar, convertDate, firstYear, lastYear, resolveCivilDate } from '../../core/chinese-calendar.js';
import { directions } from '../../core/directions.js';
import { isGregorianDate } from '../../core/profiles-model.js';
import { dayCycle } from './day.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../core/contracts.js').CalculationWarning} CalculationWarning */

export const sources = [
  { title: '日本國立國會圖書館藏《運勢曆》三元九星月表', url: 'https://upload.wikimedia.org/wikipedia/commons/4/44/NDL907733_%E9%81%8B%E5%8B%A2%E6%9A%A6.pdf#page=44' },
  { title: '日本國立天文台 · 令和八年曆要項', url: 'https://eco.mtk.nao.ac.jp/koyomi/yoko/2026/rekiyou262.html' },
  { title: '開運方位案內 · 本命星、月命星與九宮排列', url: 'https://kigaku9.net/about/keisan.php' },
  { title: '暦のページ · 日家九星與九星閏', url: 'https://www.koyomi8.com/sub/9sei.html' },
  { title: 'URANAHI · 夏至、冬至的日星與置閏盤例', url: 'https://uranahi.com/unsei/method/' },
  { title: 'URANAHI · 九星氣學方位與盤例', url: 'https://uranahi.com/kyusei/houi/' },
  { title: 'URANAHI · 九星早期文獻與解說', url: 'https://uranahi.com/kyusei/sources/' },
];

export const ruleset = {
  id: 'kyusei-kigaku-setsu', version: '1.1.0',
  yearBoundary: '以立春交節換年，年星逐年退一位，九星循環。',
  monthBoundary: '以十二節交節換月。寅月按年星分組起八白、二黑或五黃，之後逐月退一位。',
  dayBoundary: '日星按日本曆例取離夏至、冬至最近的甲子。夏至起陰遁、冬至起陽遁，兩基準相隔 240 日時置閏。日星在民用午夜換日。',
  board: '選定年星、月星或日星入中宮，按中、乾、兌、艮、離、坎、坤、震、巽依星數遞增布九宮。',
  queryClock: '查詢使用日本標準時間 UTC+9 的所選分鐘起點。出生盤使用出生地時區。',
  sources: sources.map(({ url }) => url),
};

const months = /** @type {const} */ ([
  ['寅', '立春', '立春'], ['卯', '驚蟄', '惊蛰'], ['辰', '清明', '清明'], ['巳', '立夏', '立夏'],
  ['午', '芒種', '芒种'], ['未', '小暑', '小暑'], ['申', '立秋', '立秋'], ['酉', '白露', '白露'],
  ['戌', '寒露', '寒露'], ['亥', '立冬', '立冬'], ['子', '大雪', '大雪'], ['丑', '小寒', 'XIAO_HAN'],
]);

/** @param {number} number */
const starNumber = (number) => ((number - 1) % 9 + 9) % 9 + 1;

/** @param {number} year The year beginning with Lichun. */
export const yearStar = (year) => starNumber(2027 - year);

/** @param {number} year */
export function monthSchedule(year) {
  const terms = civilSolar(`${year}-07-01`).getLunar().getJieQiTable();
  /** @param {string} key */
  const boundary = (key) => Date.parse(terms[key].toYmdHms().replace(' ', 'T') + '+08:00');
  const annual = yearStar(year);
  const first = [5, 8, 2][annual % 3];
  return months.map(([branch, term, key], index) => ({
    year, branch, term, annual, monthly: starNumber(first - index),
    start: boundary(key), end: boundary(months[index + 1]?.[2] ?? 'LI_CHUN'),
  }));
}

/** @typedef {ReturnType<typeof monthSchedule>[number]} Period */

/** @param {number} instant */
export function cycleAt(instant) {
  const year = new Date(instant).getUTCFullYear();
  const lookup = monthSchedule(year);
  const schedule = instant < lookup[0].start ? monthSchedule(year - 1) : lookup;
  const period = schedule.find(({ end }) => instant < end);
  if (!period) throw new Error('找不到這個時間的節月。');
  return period;
}

/**
 * Index by the palace's Luo Shu number, then present the square north-up.
 * @param {number} center
 */
export function starBoard(center) {
  const middle = { id: 'C', label: '中央', trigram: '中', element: '土' };
  return [6, 1, 8, 7, 5, 3, 2, 9, 4].map((number) => {
    const { id, label, trigram, element } = directions.find((palace) => palace.number === number) ?? middle;
    return { id, label, trigram, element, order: (number + 4) % 9, star: starNumber(center + number - 5) };
  });
}

/** @param {string} date @param {string} clock */
export function calculateQuery(date, clock) {
  const year = Number(date.slice(0, 4));
  if (!isGregorianDate(date) || year < firstYear || year > lastYear || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(clock)) {
    throw new Error(`請選擇 ${firstYear} 至 ${lastYear} 年的查詢日期和時分。`);
  }
  return { date, clock, timeZone: 'Asia/Tokyo', period: cycleAt(Date.parse(`${date}T${clock}:00+09:00`)), day: dayCycle(date) };
}

/** @param {BirthInput} input */
export function calculateNineStarKi(input) {
  const { solar, lunar } = convertDate(input.date);
  if (!input.place.timeZone) throw new Error('請在生辰卡補上出生地時區，以便判定節氣交界。');
  const civil = resolveCivilDate(solar, input.place.timeZone);
  const clock = input.time.precision === 'exact' ? input.time.value : null;
  const instants = clock ? [...civil.at(clock), ...civil.at(clock, 59)] : civil.endpoints();
  if (!instants.length) throw new Error('這個出生日期或時間在當地時區沒有對應時點，請核對生辰卡。');
  const unique = new Map(instants.sort((a, b) => a - b).map((instant) => {
    const period = cycleAt(instant);
    return [period.start, period];
  }));
  const candidates = [...unique.values()];
  /** @type {CalculationWarning[]} */
  const warnings = [];
  if (candidates.length > 1) warnings.push({ kind: 'calendar', code: 'solar-term-candidates',
    message: '可成立的出生時間跨過節氣交界，下方保留交節前後的候選盤。' });
  if (clock && instants.length > 2) warnings.push({ kind: 'calendar', code: 'civil-fold',
    message: '出生地當日曾回撥時鐘，已比對這一分鐘對應的多個時點。' });
  return {
    schemaVersion: 1, engine: { id: 'oracle-lab.nine-star-ki', version: '1.1.0' }, ruleset,
    calendar: { calendarId: 'solar-terms', dataVersion: 'lunar-javascript 1.7.8',
      timeZoneDataVersion: 'Intl / 瀏覽器時區資料', validatedRange: null },
    original: input, normalized: { solarDate: solar, lunarDate: lunar, timeBasis: clock ? '出生分鐘' : '出生地整個民用日' },
    warnings, completeness: candidates.length > 1 ? /** @type {const} */ ('candidates') : /** @type {const} */ ('complete'),
    data: { candidates, day: dayCycle(solar) },
  };
}
