import { registerPairEngine } from '../../../core/bond-engines.js';
import { calculateNumerology, reduceNumber, ruleset as natalRuleset } from '../../numerology/engine.js';
import { lineThemes, references } from '../../numerology/knowledge.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'same' | 'same-root' | 'different'} Relation */

export const ruleset = { id: 'numerology-structure', version: '1.0.0', sources: references.map(({ url }) => url) };
export const noRulesNote = '生命靈數沒有統一、有可靠出處的雙人配對規則。坊間的「相容數字表」各家不同且多半沒有來源，本頁不採用，也不判斷兩人合不合；只列出可以自行核對的數字比較。';
export const cycleNote = '個人年是「出生月＋出生日＋查詢年」的數根，兩人的個人年每年同時加一，所以相差的步數固定不變：同步的兩人每年都同步，不同步的兩人永遠差同樣幾步。個人月同理。';
export const componentLabels = /** @type {const} */ (['出生年', '出生月', '出生日']);
export const componentKeys = /** @type {const} */ (['year', 'month', 'day']);

/** 單位數的根數：主數 11、22、33 歸到 2、4、6。 @param {number} value */
export const rootOf = (value) => reduceNumber(value).value;

/** @param {number} x @param {number} y @returns {Relation} */
export const relationOf = (x, y) => x === y ? 'same' : rootOf(x) === rootOf(y) ? 'same-root' : 'different';
export const relationLabels = { same: '相同', 'same-root': '同根數', different: '不同' };

/** 參考年月：預設今天。 @param {string | null} referenceDate */
export function referenceOf(referenceDate) {
  const match = /^(\d{4})-(\d{2})/.exec(referenceDate ?? '');
  const now = new Date();
  return match ? { year: Number(match[1]), month: Number(match[2]) } : { year: now.getFullYear(), month: now.getMonth() + 1 };
}

/** 一個人的數字結構。沿用生辰篇的 calculateNumerology；只保留歸約後的數字，不帶出生日期字串與年份原數，以免匯出時直接透露生日。
 * @param {Profile} profile @param {number} year @param {number} month */
export function natalNumbers(profile, year, month) {
  try {
    const result = calculateNumerology(profile.birth.date, year, month);
    const years = Array.from({ length: 9 }, (_, i) => year - 3 + i).map((at) => ({ year: at, value: calculateNumerology(profile.birth.date, at, 1).personalYear.value }));
    return {
      status: /** @type {const} */ ('ready'),
      lifePath: { value: result.lifePath.value, master: result.lifePath.master, root: rootOf(result.lifePath.value) },
      components: result.components.map(({ value, master }) => ({ value, master })),
      birthday: { value: result.birthday.value, root: result.birthday.root.value },
      grid: { counts: result.grid.rows.flat().sort((x, y) => x.digit - y.digit).map(({ count }) => count), missing: result.grid.missing, lines: result.grid.lines.map((line) => line.join('-')) },
      personalYear: result.personalYear.value, personalMonth: result.personalMonth.value,
      years, months: result.months.map(({ month: at, number }) => ({ month: at, value: number.value })),
      note: profile.birth.date.calendar === 'gregorian' ? '' : '生辰卡是農曆，和生辰篇相同，以共用曆表換算成公曆後計算。',
    };
  } catch (error) {
    return { status: /** @type {const} */ ('unavailable'), note: error instanceof Error ? error.message : '這張生辰卡的公曆日期無效。' };
  }
}

/** @typedef {ReturnType<typeof natalNumbers>} NatalNumbers */
/** @typedef {Extract<NatalNumbers, { status: 'ready' }>} ReadyNumbers */

/** 兩人九宮格的對照。 @param {ReadyNumbers} a @param {ReadyNumbers} b */
export function gridCompare(a, b) {
  const digits = Array.from({ length: 9 }, (_, i) => i + 1);
  return {
    shared: digits.filter((digit) => a.grid.counts[digit - 1] && b.grid.counts[digit - 1]),
    bothMissing: digits.filter((digit) => !a.grid.counts[digit - 1] && !b.grid.counts[digit - 1]),
    // 一方的缺數出現在另一方的九宮格中：aFillsB 是 B 缺、A 有。
    aFillsB: b.grid.missing.filter((digit) => a.grid.counts[digit - 1]),
    bFillsA: a.grid.missing.filter((digit) => b.grid.counts[digit - 1]),
    sharedLines: a.grid.lines.filter((line) => b.grid.lines.includes(line)),
  };
}

/** 兩人個人年（或個人月）相差的步數，0 為同步。數根每年加一，所以這個差固定。 @param {number} x @param {number} y */
export const cycleOffset = (x, y) => Math.min((x - y + 9) % 9, (y - x + 9) % 9);

/** @param {Profile} a @param {Profile} b @param {{ year: number; month: number }} reference */
export function numerologyPair(a, b, reference) {
  const natal = { a: natalNumbers(a, reference.year, reference.month), b: natalNumbers(b, reference.year, reference.month) };
  if (natal.a.status !== 'ready' || natal.b.status !== 'ready') return { reference, natal, compare: null };
  const [x, y] = [natal.a, natal.b];
  return {
    reference, natal,
    compare: {
      lifePath: relationOf(x.lifePath.value, y.lifePath.value),
      components: x.components.map((item, i) => relationOf(item.value, y.components[i].value)),
      birthday: x.birthday.value === y.birthday.value ? /** @type {Relation} */ ('same') : x.birthday.root === y.birthday.root ? /** @type {Relation} */ ('same-root') : /** @type {Relation} */ ('different'),
      grid: gridCompare(x, y),
      yearOffset: cycleOffset(x.personalYear, y.personalYear),
      monthOffset: cycleOffset(x.personalMonth, y.personalMonth),
    },
  };
}

/** @typedef {ReturnType<typeof numerologyPair>} NumerologyPairData */

/** 交換 A/B：雙方數字與單向的補位清單對調；對稱的比較不變。 @param {NumerologyPairData} data @returns {NumerologyPairData} */
export function swapPair(data) {
  return {
    ...data, natal: { a: data.natal.b, b: data.natal.a },
    compare: data.compare && { ...data.compare, grid: { ...data.compare.grid, aFillsB: data.compare.grid.bFillsA, bFillsA: data.compare.grid.aFillsB } },
  };
}

/** 依大小排列兩個數字，文字不帶 A/B，交換視角時不必改寫。 @param {number} x @param {number} y */
const pairText = (x, y) => x === y ? `都是 ${x}` : `分別為 ${Math.min(x, y)} 與 ${Math.max(x, y)}`;

export const numerologyPairEngine = registerPairEngine({
  id: 'oracle-lab.bond.numerology', system: '生命靈數', version: '1.0.0', ruleset,
  // 數字比較對稱；補位清單有方向，交換時由 swapData 對調。
  orderInvariant: true,
  requires: { time: 'none', place: 'none' },
  /** @param {unknown} value */
  swapData: (value) => swapPair(/** @type {NumerologyPairData} */ (value)),
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const reference = referenceOf(context.referenceDate);
    const data = numerologyPair(a, b, reference);
    /** @type {RelationshipSignal[]} */
    const signals = [];
    const { compare } = data;
    if (compare && data.natal.a.status === 'ready' && data.natal.b.status === 'ready') {
      const [x, y] = [data.natal.a, data.natal.b];
      const common = { system: '生命靈數', rulesetVersion: ruleset.version, limitations: [noRulesNote], completeness: /** @type {const} */ ('complete') };
      /** @param {string} key @param {string} label @param {number} vx @param {number} vy @param {Relation} relation @param {string} basis @param {string[]} topics */
      const core = (key, label, vx, vy, relation, basis, topics) => signals.push({
        ...common, id: `numerology:${key}`, type: `${label}${relationLabels[relation]}（${pairText(vx, vy)}）`,
        participants: ['a', 'b'], elements: [{ owner: 'a', key: `number.${key}`, label: `${label} ${vx}` }, { owner: 'b', key: `number.${key}`, label: `${label} ${vy}` }],
        direction: relation === 'different' ? 'none' : 'mutual', symmetric: true, line: relation === 'different' ? 'symmetric' : 'shared', topics,
        basis, raw: { category: 'core', key, relation }, knowledge: [`numerology.${key}`],
      });
      core('life-path', '生命數', x.lifePath.value, y.lifePath.value, compare.lifePath,
        `${natalRuleset.lifePath}${compare.lifePath === 'same-root' ? '兩人一方是主數，歸到同一個單位數根數。' : ''}`, ['general']);
      componentKeys.forEach((key, i) => core(`component-${key}`, `${componentLabels[i]}歸約`, x.components[i].value, y.components[i].value, compare.components[i],
        `生命數的分項：${componentLabels[i]}的數字加總，歸約到 1–9 或主數。`, ['general']));
      core('birthday', '生日數', x.birthday.value, y.birthday.value, compare.birthday, `${natalRuleset.birthday}同根數指兩人的日數不同，但歸約後的根數相同。`, ['general']);
      const grid = compare.grid;
      signals.push({
        ...common, id: 'numerology:grid:shared', type: `九宮格共有數字 ${grid.shared.join('、') || '無'}`,
        participants: ['a', 'b'], elements: grid.shared.map((digit) => ({ owner: /** @type {const} */ ('both'), key: `digit.${digit}`, label: `數字 ${digit}` })),
        direction: grid.shared.length ? 'shared' : 'none', symmetric: true, line: 'shared', topics: ['difference'],
        basis: `${natalRuleset.grid}兩人生日中都出現的數字。${grid.sharedLines.length ? `兩人都有的連線：${grid.sharedLines.map((line) => `${line}（${lineThemes[line].title}）`).join('、')}。` : '兩人沒有共同的完整連線。'}${grid.bothMissing.length ? `兩人都缺：${grid.bothMissing.join('、')}。` : ''}`,
        raw: { category: 'grid', key: 'shared', digits: grid.shared, lines: grid.sharedLines, bothMissing: grid.bothMissing }, knowledge: ['numerology.grid'],
      });
      for (const [from, to, digits] of /** @type {const} */ ([['a', 'b', grid.aFillsB], ['b', 'a', grid.bFillsA]])) {
        if (!digits.length) continue;
        signals.push({
          ...common, id: `numerology:grid:fills:${from}`, type: `一方的生日數字出現在另一方的缺數 ${digits.join('、')}`,
          participants: [from, to], elements: digits.flatMap((digit) => [{ owner: from, key: `digit.${digit}`, label: `有 ${digit}` }, { owner: to, key: `digit.${digit}`, label: `缺 ${digit}` }]),
          direction: from === 'a' ? 'a-to-b' : 'b-to-a', symmetric: false, line: 'complementary', topics: ['difference'],
          basis: '缺數是九宮格中沒出現的數字。這裡只列出一方缺、另一方生日中有的數字，是可核對的結構差異，不代表誰能補足誰。',
          raw: { category: 'grid', key: 'fills', digits }, knowledge: ['numerology.grid.missing'],
        });
      }
      for (const [key, label, offset, vx, vy, note] of /** @type {const} */ ([
        ['personal-year', `${reference.year} 年個人年`, compare.yearOffset, x.personalYear, y.personalYear, natalRuleset.personalYear],
        ['personal-month', `${reference.year} 年 ${reference.month} 月個人月`, compare.monthOffset, x.personalMonth, y.personalMonth, natalRuleset.personalMonth]])) {
        signals.push({
          ...common, id: `numerology:${key}`, type: `${label}${offset === 0 ? `同步（都是 ${vx}）` : `相差 ${offset} 步（${pairText(vx, vy)}）`}`,
          participants: ['a', 'b'], elements: [{ owner: 'a', key: `cycle.${key}`, label: `${label} ${vx}` }, { owner: 'b', key: `cycle.${key}`, label: `${label} ${vy}` }],
          direction: offset === 0 ? 'mutual' : 'none', symmetric: true, line: offset === 0 ? 'shared' : 'symmetric', topics: ['living'],
          basis: `${note}${cycleNote}`, raw: { category: 'cycle', key, offset, year: reference.year, month: reference.month }, knowledge: [`numerology.${key}`],
        });
      }
    }
    /** @type {MissingInput[]} */
    const missing = /** @type {const} */ (['a', 'b']).flatMap((side) => data.natal[side].status === 'unavailable'
      ? [{ participant: side, field: /** @type {const} */ ('gregorian-date'), effect: data.natal[side].note }] : []);
    return {
      schemaVersion: /** @type {const} */ (1), system: '生命靈數', engine: { id: 'oracle-lab.bond.numerology', version: '1.0.0' }, ruleset, context,
      natal: { a: data.natal.a, b: data.natal.b }, data, signals, missing,
      warnings: [{ kind: /** @type {const} */ ('input'), code: 'no-pairing-rules', message: noRulesNote }],
      sources: [...references.map(({ name, url }) => `${name} ${url}`), `本命引擎 oracle-lab.numerology 1.1.0・${natalRuleset.id} ${natalRuleset.version}`],
    };
  },
});

/** 一項核心數字的歸約步驟，逐步呈現用。只在畫面上使用，不放進匯出。
 * @param {{ initial: number; steps: { digits: number[]; sum: number }[] }} reduction @param {string} [lead] 第一步之前的算式 */
export function reductionSteps(reduction, lead = '') {
  return [lead ? `${lead} = ${reduction.initial}` : String(reduction.initial),
    ...reduction.steps.map(({ digits, sum }) => `${digits.join(' + ')} = ${sum}`)];
}

/** 一句話抬頭：生命數的關係與固定的個人年差。 @param {ReadyNumbers} a @param {ReadyNumbers} b @param {Relation} relation @param {number} yearOffset */
export function headlineText(a, b, relation, yearOffset) {
  const life = relation === 'same' ? `生命數同為 ${a.lifePath.value}`
    : relation === 'same-root' ? `生命數 ${a.lifePath.value} 與 ${b.lifePath.value} 同根數 ${a.lifePath.root}`
      : `生命數 ${a.lifePath.value} 與 ${b.lifePath.value}`;
  return `${life}；${yearOffset ? `個人年永遠相差 ${yearOffset} 步` : '個人年每年同步'}`;
}
