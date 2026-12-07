import { civilSolar } from '../../core/chinese-calendar.js';
import { branches, describePillar, relationships, sexagenaryName, stems } from './knowledge.js';

/** @typedef {import('./engine.js').BaziResult} BaziResult */
/** @typedef {import('./engine.js').ZiRule} ZiRule */
/** @typedef {ReturnType<typeof describePillar>} Pillar */

/** 十二節依寅月到丑月排列。前十一節取當年，小寒與下一次立春取次年。 */
export const monthTerms = /** @type {const} */ (['立春', '驚蟄', '清明', '立夏', '芒種', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', '小寒']);
const tableKeys = ['立春', '惊蛰', '清明', '立夏', '芒种', '小暑', '立秋', '白露', '寒露', '立冬', '大雪', 'XIAO_HAN', 'LI_CHUN'];
const periodNames = ['年柱', '月柱', '日柱', '時柱'];

/** @param {string} ganzhi */
export function sexagenaryIndex(ganzhi) {
  const stem = stems.indexOf(ganzhi[0]);
  const branch = branches.indexOf(ganzhi[1]);
  if (ganzhi.length !== 2 || stem < 0 || branch < 0 || (stem - branch) % 2) return -1;
  return (6 * stem - 5 * branch + 60) % 60;
}

/** 五虎遁：由年干推寅月天干。 @param {string} yearStem */
export function firstMonthStem(yearStem) {
  return stems[(stems.indexOf(yearStem) % 5 * 2 + 2) % 10];
}

/** 五鼠遁：由日干推子時天干。 @param {string} dayStem */
export function firstHourStem(dayStem) {
  return stems[stems.indexOf(dayStem) % 5 * 2];
}

/** 立春年 year 的十二節起點（UTC+8 民用時間字串）及下一次立春。 @param {number} year */
export function termStarts(year) {
  const table = civilSolar(`${year}-06-01`).getLunar().getJieQiTable();
  return tableKeys.map((key) => table[key].toYmdHms());
}

/** 只列和這組干支有關的關係，並標出配對到的本命柱位。
 * @param {BaziResult} result @param {Pillar} pillar */
export function natalContacts(result, pillar) {
  const index = result.data.pillars.length;
  return relationships([...result.data.pillars, pillar]).filter((match) => match.positions.includes(index) && match.positions.length === 2)
    .map((match) => ({ kind: match.kind, chars: match.chars, with: periodNames[match.positions[0]] }));
}

/** @param {number} year @param {BaziResult} result */
export function flowMonths(year, result) {
  const starts = termStarts(year);
  const firstStem = stems.indexOf(firstMonthStem(sexagenaryName(year - 4)[0]));
  const dayMaster = result.data.dayMaster ?? undefined;
  return monthTerms.map((term, i) => {
    const ganzhi = stems[(firstStem + i) % 10] + branches[(i + 2) % 12];
    const pillar = describePillar(ganzhi, dayMaster);
    return { index: i, term, ganzhi, startBeijing: starts[i], endBeijing: starts[i + 1], pillar, contacts: natalContacts(result, pillar) };
  });
}

/** @typedef {ReturnType<typeof flowMonths>[number]} FlowMonth */

/** @param {string} date @param {number} days */
function shiftDate(date, days) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/**
 * 流日依民用日期取日干支。午夜換日時一日從 00:00 到 23:59；23:00 換日時，新的日柱從前一日 23:00 起算。
 * 清單從交節當日列到下一節前一日，交節時刻以 UTC+8 顯示。
 * @param {FlowMonth} month @param {BaziResult} result @param {ZiRule} zi
 */
export function flowDays(month, result, zi) {
  const first = month.startBeijing.slice(0, 10);
  const last = shiftDate(month.endBeijing.slice(0, 10), -1);
  const dayMaster = result.data.dayMaster ?? undefined;
  const days = [];
  for (let date = first; date <= last; date = shiftDate(date, 1)) {
    const ganzhi = civilSolar(date).getLunar().getDayInGanZhiExact2();
    const pillar = describePillar(ganzhi, dayMaster);
    days.push({
      date, ganzhi, pillar, contacts: natalContacts(result, pillar),
      window: zi === 'next' ? `${shiftDate(date, -1)} 23:00 至 ${date} 22:59` : `${date} 00:00 至 23:59`,
      termAt: date === first ? month.startBeijing.slice(11, 16) : null,
    });
  }
  return days;
}

/**
 * 小運從時柱起，一歲一柱，方向與大運相同（陽男陰女順、陰男陽女逆），排到交大運前一年。
 * 1 歲為出生的公曆年，與 lunar-javascript 的小運年齡口徑一致。
 * @param {{ pillars: (Pillar | null)[]; direction: string | null; cycles: { startBeijing: string }[]; dayMaster: string | null }} data
 * @param {number} birthYear 出生的公曆年（UTC+8）
 */
export function minorCycles(data, birthYear) {
  const hour = data.pillars[3];
  if (!hour || !data.direction || !data.cycles.length) return [];
  const startYear = Number(data.cycles[0].startBeijing.slice(0, 4));
  const step = data.direction === '順行' ? 1 : -1;
  const origin = sexagenaryIndex(hour.ganzhi);
  return Array.from({ length: Math.max(0, startYear - birthYear) }, (_, i) => {
    const ganzhi = sexagenaryName(origin + step * (i + 1));
    return { age: i + 1, year: birthYear + i, ganzhi, pillar: describePillar(ganzhi, data.dayMaster ?? undefined) };
  });
}
