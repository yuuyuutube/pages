import upstream from '../../../vendor/iztro/iztro.js';
import { civilSolar, convertDate, firstYear, lastYear, library, resolveCivilDate, standardTimeBirth } from '../../core/chinese-calendar.js';
import { detectPatterns } from './patterns.js';
import { flyingTransformations, sihuaSchool, sihuaTable } from './sihua.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('../../core/contracts.js').CalculationWarning} Warning */
/** @typedef {import('./iztro-api.js').SourcedLayer} SourcedLayer */
/** @typedef {ReturnType<typeof calculateZiwei>['result']} ZiweiResult */
/** @typedef {ReturnType<ReturnType<typeof calculateZiwei>['forYear']>} YearLayers */
/** @typedef {ReturnType<ReturnType<typeof calculateZiwei>['forDate']>} DateLayers */
/** @typedef {{ sihua?: string }} ZiweiOptions */

const iztro = /** @type {import('./iztro-api.js').Iztro} */ (/** @type {unknown} */ (upstream));
// 每張盤各自帶設定，不改 iztro 的全域預設，避免不同四化表互相污染。
const baseConfig = /** @type {const} */ ({ yearDivide: 'normal', horoscopeDivide: 'normal', ageDivide: 'normal', dayDivide: 'current', algorithm: 'default' });

export const branchOrder = [...'子丑寅卯辰巳午未申酉戌亥'];
export const transforms = [...'祿權科忌'];
const palaceSequence = ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '交友', '官祿', '田宅', '福德', '父母'];
/** 選配星曜的分組，依 iztro 的雜曜與四組十二神。 */
export const extraGroups = /** @type {const} */ (['雜曜', '長生十二神', '博士十二神', '將前十二星', '歲前十二星']);
const purpleStars = new Set(['紫微', '天機', '太陽', '武曲', '天同', '廉貞']);
const verifiedStars = new Set([
  ...purpleStars, '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍',
  '文昌', '文曲', '左輔', '右弼', '天魁', '天鉞', '祿存', '擎羊', '陀羅', '火星', '鈴星', '地空', '地劫', '天馬',
  '天刑', '天姚', '紅鸞', '天喜', '天哭', '天虛',
]);
export const hourWindows = ['00:00–00:59', '01:00–02:59', '03:00–04:59', '05:00–06:59',
  '07:00–08:59', '09:00–10:59', '11:00–12:59', '13:00–14:59', '15:00–16:59',
  '17:00–18:59', '19:00–20:59', '21:00–22:59', '23:00–23:59'].map((range, index) => ({
  index, range, branch: branchOrder[index % 12],
  label: `${index === 0 ? '早子' : index === 12 ? '晚子' : branchOrder[index]}時 ${range}`,
}));

/** @param {string} clock */
export function hourIndex(clock) {
  return Math.floor((Number(clock.slice(0, 2)) + 1) / 2);
}

/** @param {string} name */
function palaceName(name) { return name === '僕役' ? '交友' : name; }

/** @param {string} branch */
export function threeSidesAndOpposite(branch) {
  const index = branchOrder.indexOf(branch);
  if (index < 0) throw new RangeError('無法比對該宮地支。');
  return { trines: [branchOrder[(index + 4) % 12], branchOrder[(index + 8) % 12]], opposite: branchOrder[(index + 6) % 12] };
}

/** @param {ReturnType<typeof resolveCivilDate>} day @param {string} range */
function possibleWindow(day, range) {
  const [begin, end] = range.split('–').map((clock) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3)));
  for (let value = begin; value <= end; value++) {
    const clock = `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
    if (day.at(clock).length) return true;
  }
  return false;
}

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const clockPattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

/** @param {BirthInput} birth @param {number | null} [selectedHour] @param {ZiweiOptions} [options] */
export function calculateZiwei(birth, selectedHour = null, options = {}) {
  const dst = standardTimeBirth(birth);
  const input = dst.input;
  const school = sihuaSchool(options.sihua);
  const table = sihuaTable(school.id);
  if (!input.traditionalParameter) throw new Error('請在生辰卡選擇傳統排盤參數，才能安星和排大限。');
  const known = input.time.precision !== 'unknown';
  const clock = input.time.precision === 'unknown' ? null : input.time.value;
  const index = clock === null ? selectedHour : hourIndex(clock);
  const hour = index === null || !Number.isInteger(index) ? undefined : hourWindows[index];
  if (!hour) throw new Error('請選一個候選出生時辰。');
  const { solar } = convertDate(input.date);

  /** @type {Warning[]} */
  const warnings = dst.warning ? [dst.warning] : [];
  if (!known) warnings.push({ kind: 'input', code: 'assumed-hour', message: `目前展示你選的候選命盤：${hour.label}。` });
  if (input.time.precision === 'approximate' && clock !== null) {
    const minutes = Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
    const nearby = [...new Set([-30, 0, 30].map((offset) => {
      const value = Math.min(1439, Math.max(0, minutes + offset));
      return hourIndex(`${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`);
    }))].map((at) => hourWindows[at].label.split(' ')[0]);
    warnings.push({
      kind: 'input', code: 'approximate-time',
      message: nearby.length === 1
        ? `出生時間是約略值，前後 30 分鐘內都在${nearby[0]}，命盤不受影響。`
        : `出生時間是約略值，前後 30 分鐘內可能落在 ${nearby.join('～')}，不同時辰的命盤會不一樣。`,
    });
  }
  if (input.place.timeZone) {
    const resolver = resolveCivilDate(solar, input.place.timeZone);
    if (clock !== null) {
      const instants = resolver.at(clock);
      if (!instants.length) throw new Error('該出生時刻因當地時鐘跳時而不存在，請核對生辰卡。');
      if (instants.length > 1) warnings.push({ kind: 'calendar', code: 'time-fold', message: '當地時鐘回撥使此時間對應兩個絕對時點。兩者的民用時辰相同。' });
    } else if (!possibleWindow(resolver, hour.range)) {
      throw new Error('這個時辰在出生地的民用日期沒有可用時間，請改選時辰。');
    }
  } else {
    warnings.push({ kind: 'input', code: 'missing-zone', message: '出生地尚無時區，按生辰卡上的當地鐘錶時間排盤，歷史夏令時間無法核對。' });
  }

  // 先處理晚子跨日，再以早子排次日。閏月及生年也會一起跟著實際日期過界。
  const effective = index === 12 ? civilSolar(solar).next(1).toYmd() : solar;
  const chart = iztro.astro.withOptions({
    type: 'solar', dateStr: effective, timeIndex: hour.index % 12, gender: input.traditionalParameter === 'male' ? '男' : '女',
    fixLeap: true, language: 'zh-TW', config: { ...baseConfig, mutagens: school.overrides },
  });
  const { lunarYear, lunarMonth, lunarDay, isLeap } = chart.rawDates.lunarDate;
  const palaces = chart.palaces.map((palace) => {
    const major = new Set(palace.majorStars.map(({ name }) => name));
    const auxiliary = new Set(palace.minorStars.map(({ name }) => name));
    const stars = [...palace.majorStars, ...palace.minorStars, ...palace.adjectiveStars]
      .filter(({ name }) => verifiedStars.has(name))
      .map((star) => ({
        name: star.name,
        category: major.has(star.name) ? '主星' : auxiliary.has(star.name) ? '輔煞' : '雜曜',
        system: purpleStars.has(star.name) ? '紫微系' : major.has(star.name) ? '天府系' : null,
        brightness: major.has(star.name) ? star.brightness || null : null,
        transformation: star.mutagen ? `化${star.mutagen}` : null,
      }));
    const extras = [
      ...palace.adjectiveStars.filter(({ name }) => !verifiedStars.has(name)).map(({ name }) => ({ name, group: extraGroups[0] })),
      { name: palace.changsheng12, group: extraGroups[1] }, { name: palace.boshi12, group: extraGroups[2] },
      { name: palace.jiangqian12, group: extraGroups[3] }, { name: palace.suiqian12, group: extraGroups[4] },
    ];
    return {
      index: palace.index, name: palaceName(palace.name), branch: palace.earthlyBranch, stem: palace.heavenlyStem,
      isSoul: palace.earthlyBranch === chart.earthlyBranchOfSoulPalace, isBody: palace.isBodyPalace,
      decadalAges: palace.decadal.range, stars, extras,
    };
  });
  const natalTransformations = palaces.flatMap((palace) => palace.stars
    .flatMap((star) => star.transformation ? [{ type: star.transformation, star: star.name, branch: palace.branch }] : []))
    .sort((a, b) => transforms.indexOf(a.type.slice(1)) - transforms.indexOf(b.type.slice(1)));
  const schedule = palaces.map((palace) => ({
    palace: palace.name, branch: palace.branch, stem: palace.stem,
    startAge: palace.decadalAges[0], endAge: palace.decadalAges[1],
    startYear: lunarYear + palace.decadalAges[0] - 1, endYear: lunarYear + palace.decadalAges[1] - 1,
  })).sort((a, b) => a.startAge - b.startAge);
  const direction = branchOrder[(branchOrder.indexOf(schedule[0].branch) + 1) % 12] === schedule[1].branch ? '順行' : '逆行';
  const result = {
    schemaVersion: 1,
    engine: { id: 'oracle-lab.ziwei', version: '1.1.0' },
    ruleset: {
      id: 'iztro-default-lunar-split15-late-zi', version: '1.1.0',
      sihua: { id: school.id, label: school.label, note: school.note, source: school.source },
      flows: '流月依農曆月（閏月十五日前沿用本月，十六日起算下月），以斗君定正月；流日自流月命宮起初一；流時自流日命宮起子時；小限依生年三合起宮，男順女逆',
      year: '生年及流年以農曆正月初一換年',
      lateZi: '23:00 起以次日子時排盤',
      leapMonth: '閏月初一至十五沿用本月，十六起按下一月安月系星及宮位',
      age: '以農曆年差加一算虛歲，按五行局起大限',
      source: 'https://github.com/SylarLong/iztro/tree/v2.6.2',
    },
    calendar: {
      calendarId: 'chinese-lunisolar', dataVersion: 'iztro 2.6.2 / lunar-lite',
      timeZoneDataVersion: 'Intl / 瀏覽器時區資料', validatedRange: null,
    },
    original: birth,
    normalized: {
      civilDate: solar, effectiveDate: effective,
      lunar: { year: lunarYear, month: lunarMonth, day: lunarDay, leap: isLeap },
      hour, calendarYear: chart.rawDates.chineseDate.yearly.join(''),
    },
    warnings,
    completeness: known ? /** @type {const} */ ('complete') : /** @type {const} */ ('candidates'),
    data: {
      soulBranch: chart.earthlyBranchOfSoulPalace, bodyBranch: chart.earthlyBranchOfBodyPalace,
      soulStar: chart.soul, bodyStar: chart.body, bureau: chart.fiveElementsClass, direction,
      palaces, natalTransformations, schedule,
      flights: flyingTransformations(palaces, table),
      patterns: detectPatterns({ soulBranch: chart.earthlyBranchOfSoulPalace, bodyBranch: chart.earthlyBranchOfBodyPalace, palaces, natalTransformations }),
    },
  };
  const branchAt = (/** @type {number} */ index) => palaces[index].branch;
  /** @param {string} name */
  const starBranch = (name) => palaces.find((palace) => palace.stars.some((star) => star.name === name))?.branch ?? null;
  /** @param {SourcedLayer} layer */
  function takeLayer(layer) {
    return {
      // iztro 的 index 是命宮所在宮位；流月、流日、流時的 earthlyBranch 是該時段干支，與宮位不同。
      anchorBranch: branchAt(layer.index), ganzhi: layer.heavenlyStem + layer.earthlyBranch,
      byBranch: palaces.map((palace) => ({ branch: palace.branch, name: palaceName(layer.palaceNames[palace.index]) })),
      transformations: layer.mutagen.map((name, slot) => ({ type: `化${transforms[slot]}`, star: name, branch: starBranch(name) })),
      stars: (layer.stars ?? []).flatMap((list, index) => list.length ? [{ branch: branchAt(index), names: list.map(({ name }) => name) }] : []),
    };
  }

  /** @param {number} year */
  function forYear(year) {
    if (!Number.isInteger(year) || year < Math.max(firstYear, lunarYear) || year > lastYear) throw new RangeError('請選出生農曆年以後、支援區間內的流年。');
    const startDate = library.Lunar.fromYmd(year, 1, 1).getSolar().toYmd();
    const endDate = library.Lunar.fromYmd(year + 1, 1, 1).getSolar().toYmd();
    const age = year - lunarYear + 1;
    const active = schedule.find((decade) => age >= decade.startAge && age <= decade.endAge) ?? null;
    const horoscope = chart.horoscope(startDate, 0);
    if (horoscope.age.nominalAge !== age || (active && horoscope.decadal.earthlyBranch !== active.branch)) {
      throw new Error('流年虛歲或大限與命盤對照不一致。');
    }
    return {
      year, age, startDate, endDate,
      decadal: active ? { ...takeLayer(horoscope.decadal), ...active } : null,
      yearly: takeLayer(horoscope.yearly),
    };
  }

  /**
   * 小限。iztro 只列到虛歲 120（每宮十輪），之後依十二年一輪沿用同一宮，宮名與四化照同一口徑補上。
   * @param {SourcedLayer & { nominalAge: number }} age
   */
  function smallLimit(age) {
    if (age.index >= 0) return { ...takeLayer(age), ganzhi: age.heavenlyStem + age.earthlyBranch };
    const index = chart.palaces.findIndex((palace) => palace.ages.some((value) => (age.nominalAge - value) % 12 === 0));
    if (index < 0) throw new Error('小限與命盤對照不一致。');
    const palace = chart.palaces[index];
    return takeLayer({
      index, heavenlyStem: palace.heavenlyStem, earthlyBranch: palace.earthlyBranch, mutagen: table[palace.heavenlyStem],
      palaceNames: chart.palaces.map((_, at) => palaceSequence[(index - at + 12) % 12]),
    });
  }

  /**
   * 指定公曆日期與鐘錶時間的完整運限。23:00 起與出生一樣改用次日早子時。
   * @param {string} date YYYY-MM-DD @param {string} clock HH:MM
   */
  function forDate(date, clock) {
    if (!datePattern.test(date) || !clockPattern.test(clock)) throw new RangeError('請選擇查詢日期與時間。');
    const index = hourIndex(clock);
    const effectiveDate = index === 12 ? civilSolar(date).next(1).toYmd() : date;
    const solarYear = Number(effectiveDate.slice(0, 4));
    if (solarYear < firstYear || solarYear > lastYear) throw new RangeError(`查詢日期請落在 ${firstYear}–${lastYear} 年之間。`);
    const lunarDate = civilSolar(effectiveDate).getLunar();
    const yearLayers = forYear(lunarDate.getYear());
    const horoscope = chart.horoscope(effectiveDate, index % 12);
    if (horoscope.yearly.earthlyBranch !== yearLayers.yearly.anchorBranch || horoscope.age.nominalAge !== yearLayers.age) {
      throw new Error('流年與流月、流日的換年口徑不一致。');
    }
    return {
      ...yearLayers, date, clock, effectiveDate, hour: hourWindows[index],
      lunar: { year: lunarDate.getYear(), month: Math.abs(lunarDate.getMonth()), day: lunarDate.getDay(), leap: lunarDate.getMonth() < 0 },
      smallLimit: smallLimit(horoscope.age),
      monthly: takeLayer(horoscope.monthly),
      daily: takeLayer(horoscope.daily),
      hourly: takeLayer(horoscope.hourly),
    };
  }
  return { result, forYear, forDate };
}
