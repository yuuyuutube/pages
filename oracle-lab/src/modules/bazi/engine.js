import { beijingSolar, civilSolar, convertDate, resolveCivilDate, standardTimeBirth } from '../../core/chinese-calendar.js';
import { describePillar, elements, relationships, sexagenaryName, symbolicStars } from './knowledge.js';
import { analyzeChart } from './analysis.js';
import { minorCycles } from './periods.js';
import { advancedStars } from './shensha.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../core/contracts.js').CalculationWarning} CalculationWarning */
/** @typedef {'same' | 'next'} ZiRule */
/** @typedef {ReturnType<typeof calculateBazi>} BaziResult */

const sources = [
  'https://github.com/6tail/lunar-javascript/tree/v1.7.8',
  'https://github.com/voidforall/fengshui.skill/tree/a17780098a4a6bfb5336d044d79f96f0151e32fc',
  'https://github.com/jinchenma94/bazi-skill/tree/112a5d84cd1a001a0038cafca3be68d93e4c0cc9',
];

/** @param {BirthInput} birth @param {ZiRule} [zi] */
export function calculateBazi(birth, zi = 'same') {
  const dst = standardTimeBirth(birth);
  const input = dst.input;
  const { solar, lunar } = convertDate(input.date);
  const time = input.time;
  const exact = time.precision === 'exact';
  const clock = exact ? time.value : null;
  const dateResolution = input.place.timeZone ? resolveCivilDate(solar, input.place.timeZone) : null;
  const absolute = dateResolution ? (clock ? dateResolution.at(clock) : dateResolution.endpoints()) : [];
  const sampled = clock && dateResolution ? [...absolute, ...dateResolution.at(clock, 59)] : absolute;
  const beijing = [...new Set(sampled)].sort((a, b) => a - b).map((value) => beijingSolar(value).getLunar());
  /** @type {CalculationWarning[]} */
  const warnings = dst.warning ? [dst.warning] : [];
  if (!clock) warnings.push({ kind: 'input', code: 'uncertain-time', message: '出生時間沒有可驗證的精確範圍，依整個民用日比對年、月柱。時柱與交運留空。' });
  if (!dateResolution) warnings.push({ kind: 'input', code: 'missing-zone', message: '請補出生地時區，以確認年、月柱的交節位置與交運。' });
  if (dateResolution && !absolute.length) warnings.push({ kind: 'calendar', code: 'civil-gap', message: '指定的民用時間在該時區沒有對應時點。請確認出生日期、時間與時區。' });
  if (clock && absolute.length > 1) warnings.push({ kind: 'calendar', code: 'civil-fold', message: '歷史時鐘回撥使這個時間對應到兩個時點。交運暫時留空。' });

  const local = civilSolar(solar, clock ?? '00:00').getLunar();
  const validLocal = !dateResolution || absolute.length > 0;
  const dayChoices = validLocal ? [zi === 'next' && clock ? local.getDayInGanZhiExact() : local.getDayInGanZhiExact2()] : [];
  if (validLocal && !clock && zi === 'next') {
    const late = civilSolar(solar, '23:00').getLunar().getDayInGanZhiExact();
    if (late !== dayChoices[0]) dayChoices.push(late);
  }
  const candidates = [
    [...new Set(beijing.map((item) => item.getYearInGanZhiExact()))],
    [...new Set(beijing.map((item) => item.getMonthInGanZhiExact()))],
    dayChoices,
    validLocal && clock && dateResolution ? [local.getTimeInGanZhi()] : [],
  ];
  const dayStem = dayChoices.length === 1 ? dayChoices[0][0] : undefined;
  const pillars = candidates.map((choices) => choices.length === 1 ? describePillar(choices[0], dayStem) : null);
  if (candidates.some((choices) => choices.length > 1)) {
    warnings.push({ kind: 'calendar', code: 'pillar-candidates', message: '這個時段跨過分界，未確定的柱位會列出候選。若出生那一分鐘內交節，大運也會留空。' });
  }
  const visible = pillars.flatMap((pillar) => pillar ? [pillar.stemElement, pillar.branchElement] : []);
  const counts = elements.map((element) => ({ element, count: visible.filter((entry) => entry === element).length }));
  const parameter = input.traditionalParameter;
  if (!parameter) warnings.push({ kind: 'input', code: 'missing-parameter', message: '可填傳統排盤參數以查看大運順逆和交運。' });
  const yun = exact && absolute.length === 1 && candidates[0].length === 1 && candidates[1].length === 1 && parameter
    ? beijing[0].getEightChar().getYun(parameter === 'male' ? 1 : 0, 2)
    : null;
  const first = yun?.getStartSolar();
  const cycles = (yun?.getDaYun(11).slice(1) ?? []).map((cycle, index) => ({
    ganzhi: cycle.getGanZhi(),
    startBeijing: first?.nextYear(index * 10).toYmdHms() ?? '',
    endBeijing: first?.nextYear((index + 1) * 10).toYmdHms() ?? '',
  }));
  const direction = yun ? (yun.isForward() ? '順行' : '逆行') : null;
  const minor = yun ? minorCycles({ pillars, direction, cycles, dayMaster: dayStem ?? null }, Number(beijing[0].getSolar().toYmd().slice(0, 4))) : [];
  const completeness = /** @type {'complete' | 'partial' | 'candidates' | 'unavailable'} */ (
    candidates.some((list) => list.length > 1) ? 'candidates' :
      pillars.every(Boolean) ? 'complete' : pillars.some(Boolean) ? 'partial' : 'unavailable');
  return {
    schemaVersion: 1,
    engine: { id: 'oracle-lab.bazi', version: '1.1.0' },
    ruleset: {
      id: zi === 'same' ? 'lichun-local-same-day' : 'lichun-local-next-day',
      version: '1.0.0', sources, year: '立春交節', month: '十二節交節',
      day: zi === 'same' ? '午夜換日，晚子時時柱以次日日干起算' : '23:00 換日',
      clock: '出生地民用時間取日、時柱，出生在夏令時間時預設扣回標準時間。以 UTC+8 交節資料判斷年、月柱。',
      dayun: '年干陰陽與傳統排盤參數定順逆，三日折一年，按分鐘換算。',
      minor: '小運從時柱起，一歲一柱，順逆與大運相同，排到交大運前一年。',
      analysis: '旺衰、格局、調候與喜用神只列候選：旺衰用本站的得令、通根、生扶加權，格局取子平月令透干，調候查《窮通寶鑑》表。其他流派的判法不同。',
    },
    calendar: { calendarId: 'chinese-lunisolar', dataVersion: 'lunar-javascript 1.7.8', timeZoneDataVersion: 'Intl / 瀏覽器時區資料', validatedRange: null },
    original: birth,
    normalized: { solarDate: solar, lunarDate: lunar, civilTime: clock, timeZone: birth.place.timeZone || null, clockShiftMinutes: dst.input === birth ? 0 : dst.shiftMinutes, utcCandidates: clock ? absolute.map((value) => new Date(value).toISOString()) : [] },
    warnings, completeness,
    data: { pillars, candidates, dayMaster: dayStem ?? null, counts, relations: relationships(pillars),
      stars: symbolicStars(pillars), direction, cycles, minorCycles: minor,
      advancedStars: advancedStars(pillars), analysis: analyzeChart(pillars) },
  };
}

/** @param {number} year @param {BaziResult} result */
export function flowYear(year, result) {
  const ganzhi = sexagenaryName(year - 4);
  const start = civilSolar(`${year}-02-10`).getLunar().getJieQiTable()['立春'].toYmdHms();
  const end = civilSolar(`${year + 1}-02-10`).getLunar().getJieQiTable()['立春'].toYmdHms();
  return {
    year, ganzhi, startBeijing: start, endBeijing: end,
    pillar: describePillar(ganzhi, result.data.dayMaster ?? undefined),
    cycles: result.data.cycles.filter((cycle) => cycle.startBeijing < end && cycle.endBeijing > start).map((cycle) => cycle.ganzhi),
  };
}
