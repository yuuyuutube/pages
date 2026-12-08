import { civilSolar, convertDate } from '../../../core/chinese-calendar.js';
import { registerPairEngine } from '../../../core/bond-engines.js';
import { calculateBazi } from '../../bazi/engine.js';
import { animals, branchRelations, branches, kindLines, sources } from './knowledge.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {'lichun' | 'lunar-new-year'} YearBasis */
/** @typedef {{ branches: string[]; status: 'certain' | 'candidates' | 'unavailable'; basis: string; note: string }} YearBranch */

export const yearBases = /** @type {const} */ ([
  { value: 'lichun', label: '立春交節', note: '與八字、八宅、九星相同：以立春交節的時刻換年。' },
  { value: 'lunar-new-year', label: '農曆新年', note: '與紫微斗數相同：以農曆正月初一換年。' },
]);

const ruleset = { id: 'zodiac-branch-relations', version: '1.0.0', sources: sources.map(({ url }) => url) };

/** @param {string} ganzhi */
const branchOf = (ganzhi) => ganzhi[1];

/** @param {string} date @param {number} days */
function shift(date, days) {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

/** 依口徑取年支。立春口徑重用八字引擎的年柱判斷；資料不足時保留候選，不補時間。
 * @param {Profile} profile @param {YearBasis} basis @returns {YearBranch} */
export function yearBranch(profile, basis) {
  try {
    if (basis === 'lunar-new-year') {
      const { lunar } = convertDate(profile.birth.date);
      return { branches: [branches[((lunar.year - 4) % 12 + 12) % 12]], status: 'certain', basis: '農曆新年',
        note: `農曆 ${lunar.year} 年。` };
    }
    if (profile.birth.place.timeZone) {
      const [years] = calculateBazi(profile.birth).data.candidates;
      const found = [...new Set(years.map(branchOf))];
      if (found.length) return { branches: found, status: found.length > 1 ? 'candidates' : 'certain', basis: '立春交節',
        note: found.length > 1 ? '出生日跨立春交節，出生時間不足以判定前後，兩個年支都保留。' : '依出生地時間與立春交節時刻判定。' };
    }
    // 沒有時區：以出生日前後半日的北京時間取樣，涵蓋所有可能時區，跨立春就保留候選。
    const { solar } = convertDate(profile.birth.date);
    const samples = [civilSolar(shift(solar, -1), '12:00:00'), civilSolar(solar, '00:00:00'), civilSolar(solar, '23:59:59'),
      civilSolar(shift(solar, 1), '12:00:00')];
    const found = [...new Set(samples.map((item) => branchOf(item.getLunar().getYearInGanZhiExact())))];
    return { branches: found, status: found.length > 1 ? 'candidates' : 'certain', basis: '立春交節',
      note: found.length > 1 ? '沒有出生地時區，出生日靠近立春，兩個年支都保留。' : '沒有出生地時區，但出生日離立春夠遠，年支確定。' };
  } catch (cause) {
    return { branches: [], status: 'unavailable', basis: basis === 'lichun' ? '立春交節' : '農曆新年',
      note: cause instanceof Error ? cause.message : '這個日期無法換算年支。' };
  }
}

/** @param {YearBranch} year */
export const yearLabel = (year) => year.branches.map((branch) => `${branch}${animals[branches.indexOf(branch)]}`).join(' 或 ');

/** @param {PairContext} context */
function settingsOf(context) {
  return {
    basis: /** @type {YearBasis} */ (context.settings.basis === 'lunar-new-year' ? 'lunar-new-year' : 'lichun'),
    selfPunishment: context.settings.selfPunishment !== false,
  };
}

/** 兩人年支的全部組合（候選 × 候選）與各自的地支關係。 @param {Profile} a @param {Profile} b @param {PairContext} context */
export function zodiacPair(a, b, context) {
  const { basis, selfPunishment } = settingsOf(context);
  const years = { a: yearBranch(a, basis), b: yearBranch(b, basis) };
  const combos = years.a.branches.flatMap((x) => years.b.branches.map((y) => ({ a: x, b: y, relations: branchRelations(x, y, { selfPunishment }) })));
  return { basis, selfPunishment, years, combos };
}

/** @typedef {ReturnType<typeof zodiacPair>} ZodiacData */

export const zodiacEngine = registerPairEngine({
  id: 'oracle-lab.bond.zodiac', system: '生肖', version: '1.0.0', ruleset, orderInvariant: true,
  requires: { time: 'none', place: 'none' },
  /** @param {unknown} value */
  swapData(value) {
    const data = /** @type {ZodiacData} */ (value);
    return { ...data, years: { a: data.years.b, b: data.years.a },
      combos: data.combos.map(({ a, b, relations }) => ({ a: b, b: a, relations })) };
  },
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const data = zodiacPair(a, b, context);
    const candidates = data.combos.length > 1;
    /** @type {RelationshipSignal[]} */
    const signals = data.combos.flatMap((combo) => combo.relations.map((relation) => ({
      id: `zodiac:${combo.a}${combo.b}:${relation.kind}:${relation.group ?? ''}`,
      system: '生肖', type: relation.name, participants: /** @type {('a' | 'b')[]} */ (['a', 'b']),
      elements: [{ owner: /** @type {const} */ ('a'), key: `year.branch.${combo.a}`, label: `${combo.a}${animals[branches.indexOf(combo.a)]}` },
        { owner: /** @type {const} */ ('b'), key: `year.branch.${combo.b}`, label: `${combo.b}${animals[branches.indexOf(combo.b)]}` }],
      direction: /** @type {'shared' | 'mutual'} */ (relation.kind === 'same' ? 'shared' : 'mutual'), symmetric: true, line: kindLines[relation.kind],
      topics: ['general'], basis: relation.basis, rulesetVersion: ruleset.version,
      raw: { kind: relation.kind, a: combo.a, b: combo.b, group: relation.group ?? null, missing: relation.missing ?? null, complete: relation.complete },
      knowledge: [`zodiac.${relation.kind}`],
      limitations: relation.complete === false ? ['兩人只占組合中的部分地支，不成完整的局、方或三刑。'] : [],
      completeness: /** @type {'candidates' | 'complete'} */ (candidates ? 'candidates' : 'complete'),
    })));
    /** @type {MissingInput[]} */
    const missing = /** @type {const} */ (['a', 'b']).flatMap((side) => /** @type {MissingInput[]} */ (data.years[side].status === 'unavailable'
      ? [{ participant: side, field: 'gregorian-date', effect: data.years[side].note }]
      : data.years[side].status === 'candidates'
        ? [{ participant: side, field: 'time', effect: data.years[side].note }] : []));
    return {
      schemaVersion: /** @type {const} */ (1), system: '生肖', engine: { id: 'oracle-lab.bond.zodiac', version: '1.0.0' }, ruleset, context,
      natal: { a: data.years.a, b: data.years.b }, data, signals, missing,
      warnings: candidates ? [{ kind: /** @type {const} */ ('input'), code: 'year-candidates', message: '至少一位人物的年支有候選，每個組合分開列出。' }] : [],
      sources: sources.map(({ label, url }) => `${label} ${url}`),
    };
  },
});

/** 一句話抬頭：「子鼠 × 午馬：六沖」，只列傳統關係名稱。 @param {{ a: string; b: string; relations: { name: string }[] }} combo */
export function headlineText(combo) {
  const pair = `${combo.a}${animals[branches.indexOf(combo.a)]} × ${combo.b}${animals[branches.indexOf(combo.b)]}`;
  return `${pair}：${combo.relations.length ? combo.relations.map(({ name }) => name).join('、') : '沒有傳統地支關係'}`;
}

/** 補一支成組：部分三合、三會、三刑所缺的地支，列出已存人物中年支為該支者（同一口徑）。
 * @param {{ name: string; missing?: string; complete: false | null }[]} relations @param {Profile[]} profiles
 * @param {YearBasis} basis @param {string[]} exclude @param {(profile: Profile) => YearBranch} [yearOf] */
export function completers(relations, profiles, basis, exclude, yearOf = (profile) => yearBranch(profile, basis)) {
  return relations.flatMap((relation) => relation.missing && relation.complete === false ? [{
    name: relation.name, missing: relation.missing,
    people: profiles.filter(({ id }) => !exclude.includes(id)).flatMap((profile) => {
      const year = yearOf(profile);
      return year.branches.includes(/** @type {string} */ (relation.missing))
        ? [{ nickname: profile.nickname, candidate: year.status === 'candidates' }] : [];
    }),
  }] : []);
}

/** 兩種年界口徑並排：立春交節與農曆新年給出不同年支時才有意義。 @param {Profile} profile */
export function basisContrast(profile) {
  const lichun = yearBranch(profile, 'lichun');
  const lunar = yearBranch(profile, 'lunar-new-year');
  const same = lichun.branches.length === lunar.branches.length && lichun.branches.every((branch) => lunar.branches.includes(branch));
  return { lichun, lunar, differs: !same };
}
