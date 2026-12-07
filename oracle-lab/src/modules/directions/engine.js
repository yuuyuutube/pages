import { civilSolar, convertDate, resolveCivilDate } from '../../core/chinese-calendar.js';
import { directions } from '../../core/directions.js';
import { relations } from './knowledge.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../core/contracts.js').CalculationWarning} CalculationWarning */
/** @typedef {NonNullable<BirthInput['traditionalParameter']>} Parameter */
/** @typedef {ReturnType<typeof calculateDirections>} DirectionsResult */
/** @typedef {import('../../core/directions.js').Direction} Direction */

export const parameterLabels = { male: '男命', female: '女命' };

const ruleset = {
  id: 'bazhai-lichun-instant', version: '1.0.0',
  year: '立春交節換年，使用出生地民用時間與 UTC+8 節氣資料比對。',
  center: '五居中宮，男命五寄坤，女命五寄艮。',
  relationship: '本命卦與方位卦比較上、中、下爻，以大游年關係定名。',
  sources: [
    'https://github.com/voidforall/fengshui.skill/blob/a17780098a4a6bfb5336d044d79f96f0151e32fc/lib/kanyu/bazhai.py',
    'https://github.com/6tail/lunar-javascript/tree/v1.7.8',
  ],
};

/** 以某卦為伏位，按三爻異同排出八方游年。命卦和宅卦共用。 @param {Direction} home */
export function sectorsFor(home) {
  return directions.map((direction) => ({ ...direction, relation: relations[home.lines ^ direction.lines] }));
}

/** @param {number} year @param {Parameter} parameter */
export function directionsForYear(year, parameter) {
  const raw = ((parameter === 'male' ? 10 - year : year + 3) % 9 + 9) % 9 + 1;
  const number = raw === 5 ? (parameter === 'male' ? 2 : 8) : raw;
  const home = directions.find((direction) => direction.number === number);
  if (!home) throw new Error('找不到這個命卦的方位。');
  return {
    year, parameter, raw, home, sectors: sectorsFor(home),
  };
}

/** @param {BirthInput} input */
export function calculateDirections(input) {
  const { solar, lunar } = convertDate(input.date);
  if (!input.place.timeZone) throw new Error('請在生辰卡補上出生地時區，以便比對立春交節。');
  const civil = resolveCivilDate(solar, input.place.timeZone);
  const time = input.time.precision === 'exact' ? input.time.value : null;
  const start = time ? civil.at(time) : civil.endpoints();
  const end = time ? civil.at(time, 59) : [];
  const instants = [...start, ...end];
  if (!instants.length) throw new Error('這個出生日期或時間在當地時區沒有對應時點，請核對生辰卡。');

  const solarYear = Number(solar.slice(0, 4));
  const term = civilSolar(`${solarYear}-02-10`).getLunar().getJieQiTable()['立春'].toYmdHms();
  const boundary = Date.parse(term.replace(' ', 'T') + '+08:00');
  const years = [...new Set(instants.map((instant) => instant < boundary ? solarYear - 1 : solarYear))].sort((a, b) => a - b);
  /** @type {readonly Parameter[]} */
  const parameters = input.traditionalParameter ? [input.traditionalParameter] : ['male', 'female'];
  const charts = years.flatMap((year) => parameters.map((parameter) => directionsForYear(year, parameter)));

  /** @type {CalculationWarning[]} */
  const warnings = [];
  if (years.length > 1) warnings.push({ kind: 'calendar', code: 'lichun-candidates', message: '可成立的出生時段跨過立春。請在候選盤切換交節前後的結果。' });
  if (time && (start.length > 1 || end.length > 1)) warnings.push({ kind: 'calendar', code: 'civil-fold', message: '出生地當日曾回撥時鐘，已把這一分鐘可能對應的時點納入比對。' });
  if (!input.traditionalParameter) warnings.push({ kind: 'input', code: 'parameter-candidates', message: '生辰卡尚未指定傳統排盤參數，可切換男命與女命的候選結果。' });

  return {
    schemaVersion: 1, engine: { id: 'oracle-lab.directions', version: '1.0.0' }, ruleset,
    calendar: { calendarId: 'chinese-lunisolar', dataVersion: 'lunar-javascript 1.7.8', timeZoneDataVersion: 'Intl / 瀏覽器時區資料', validatedRange: null },
    original: input,
    normalized: { solarDate: solar, lunarDate: lunar, timeBasis: time ? '出生分鐘' : '出生地整個民用日', years },
    warnings,
    completeness: /** @type {'complete' | 'candidates'} */ (charts.length === 1 ? 'complete' : 'candidates'),
    data: { charts },
  };
}
