import { registerPairEngine } from '../../../core/bond-engines.js';
import { natalSkyMansions } from '../../sukuyodo/astronomy.js';
import { beginning, calculateSukuyodo, compatibilityFor, roleFrom } from '../../sukuyodo/engine.js';
import { mansions, references } from '../../sukuyodo/knowledge.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {import('../../../core/contracts.js').RelationLine} RelationLine */
/** @typedef {'lunar' | 'sky'} Basis */
/** @typedef {'midnight' | 'lateZi'} Boundary */
/** @typedef {'base' | 'split'} LeapPolicy */
/** @typedef {'命' | '業胎' | '榮親' | '友衰' | '安壞' | '危成'} Kind */

export const bases = /** @type {const} */ ([
  { value: 'lunar', label: '農曆查表', note: '依農曆月朔日宿順數日數，是《宿曜經》系統與日本宿曜占星常用的本命宿。' },
  { value: 'sky', label: '恆星月亮', note: '依出生時月亮在 Lahiri 恆星黃道的 27 等分位置。需要出生地時區；與農曆查表是不同的宿位，兩種結果分開計算，不混用。' },
]);

/** 六種相性：各角色在三九中相對本命宿的順數步數（0–26）。 */
export const kinds = /** @type {const} */ ([
  { kind: '命', roles: [['命', [0]]] },
  { kind: '業胎', roles: [['業', [9]], ['胎', [18]]] },
  { kind: '榮親', roles: [['榮', [1, 10, 19]], ['親', [8, 17, 26]]] },
  { kind: '友衰', roles: [['友', [7, 16, 25]], ['衰', [2, 11, 20]]] },
  { kind: '安壞', roles: [['安', [3, 12, 21]], ['壞', [6, 15, 24]]] },
  { kind: '危成', roles: [['危', [4, 13, 22]], ['成', [5, 14, 23]]] },
]);

/** @type {Record<Kind, RelationLine>} */
export const kindLines = { 命: 'shared', 業胎: 'two-way', 榮親: 'complementary', 友衰: 'two-way', 安壞: 'two-way', 危成: 'complementary' };

export const distanceNote = '近、中、遠距離取兩方向較短的步數：1–4 近、5–8 中、9–13 遠；命與業胎不分距離。這是現代日本宿曜占星的分法（診斷ナビ），不是《宿曜經》原文。';

export const sources = references;
const ruleset = { id: 'sukuyodo-sankyu-pair', version: '1.0.0', sources: references.map(({ url }) => url) };

/** 兩個宿位之間的完整有向關係。 @param {number} a @param {number} b */
export function mansionPair(a, b) {
  const value = compatibilityFor(a, b);
  const forward = roleFrom(a, b);
  const backward = roleFrom(b, a);
  return {
    a, b, kind: /** @type {Kind} */ (value.kind), distance: value.distance,
    aSeesB: value.fromNatal, bSeesA: value.fromOther,
    steps: { aToB: forward.offset, bToA: backward.offset }, rounds: { aToB: forward.round, bToA: backward.round },
  };
}

/** @typedef {ReturnType<typeof mansionPair>} MansionPair */

/** 從任一本命宿出發，27 宿中有幾宿與它屬同一相性與距離。只取決於步數，與起點宿無關。
 * @param {Kind} kind @param {string | null} distance */
export function classCount(kind, distance) {
  let total = 0;
  for (let index = 0; index < 27; index++) {
    const value = mansionPair(0, index);
    if (value.kind === kind && value.distance === distance) total += 1;
  }
  return total;
}

/** 兩種宿位口徑的相性類別對照，語意同紅線研究所的 mansionContrast：候選集合重疊時保留不確定性。
 * @param {MansionPair[]} lunar @param {MansionPair[]} sky @returns {'same' | 'overlap' | 'different' | 'unavailable'} */
export function basisContrast(lunar, sky) {
  const [x, y] = [new Set(lunar.map(({ kind }) => kind)), new Set(sky.map(({ kind }) => kind))];
  if (!x.size || !y.size) return 'unavailable';
  if (x.size === 1 && y.size === 1 && [...x].every((kind) => y.has(kind))) return 'same';
  return [...x].some((kind) => y.has(kind)) ? 'overlap' : 'different';
}

/** @param {Profile} profile @param {Basis} basis @param {Boundary} boundary @param {LeapPolicy} leap */
export function natalMansions(profile, basis, boundary, leap) {
  try {
    if (basis === 'sky') {
      const values = [...new Set(natalSkyMansions(profile.birth).map(({ index }) => index))];
      return values.length ? { status: /** @type {'candidates' | 'ready'} */ (values.length > 1 ? 'candidates' : 'ready'), indices: values,
        note: values.length > 1 ? '出生時間不精確，月亮在可能的時段內跨過宿界，列出全部候選。' : '' }
        : { status: /** @type {'unavailable'} */ ('unavailable'), indices: /** @type {number[]} */ ([]), note: '恆星月亮口徑需要出生地時區。' };
    }
    const result = calculateSukuyodo(profile.birth, beginning, boundary, leap);
    const indices = result.candidates.map(({ index }) => index);
    return { status: /** @type {'candidates' | 'ready'} */ (indices.length > 1 ? 'candidates' : 'ready'), indices, note: result.warning };
  } catch (error) {
    return { status: /** @type {'unavailable'} */ ('unavailable'), indices: /** @type {number[]} */ ([]), note: error instanceof Error ? error.message : '本命宿無法計算。' };
  }
}

/** @typedef {ReturnType<typeof natalMansions>} NatalMansions */

/** @param {PairContext} context */
function settingsOf(context) {
  return {
    basis: /** @type {Basis} */ (context.settings.basis === 'sky' ? 'sky' : 'lunar'),
    boundary: /** @type {Boundary} */ (context.settings.boundary === 'lateZi' ? 'lateZi' : 'midnight'),
    leap: /** @type {LeapPolicy} */ (context.settings.leap === 'split' ? 'split' : 'base'),
  };
}

/** @param {Profile} a @param {Profile} b @param {PairContext} context */
export function sukuyodoPair(a, b, context) {
  const settings = settingsOf(context);
  const natal = { a: natalMansions(a, settings.basis, settings.boundary, settings.leap), b: natalMansions(b, settings.basis, settings.boundary, settings.leap) };
  const combos = natal.a.indices.flatMap((x) => natal.b.indices.map((y) => mansionPair(x, y)));
  return { ...settings, natal, combos };
}

/** @typedef {ReturnType<typeof sukuyodoPair>} SukuyodoPairData */

/** 交換 A/B：人物、宿位、角色與步數全部對調。 @param {MansionPair} pair @returns {MansionPair} */
export function swapPair(pair) {
  return { ...pair, a: pair.b, b: pair.a, aSeesB: pair.bSeesA, bSeesA: pair.aSeesB,
    steps: { aToB: pair.steps.bToA, bToA: pair.steps.aToB }, rounds: { aToB: pair.rounds.bToA, bToA: pair.rounds.aToB } };
}

/** @param {MansionPair} pair */
const label = (pair) => `${mansions[pair.a].name}宿 × ${mansions[pair.b].name}宿`;

export const sukuyodoPairEngine = registerPairEngine({
  id: 'oracle-lab.bond.sukuyodo', system: '宿曜', version: '1.0.0', ruleset,
  // 相性類別對稱；角色有方向，交換時由 swapData 對調角色與步數。
  orderInvariant: true,
  requires: { time: 'none', place: 'none' },
  /** @param {unknown} value */
  swapData(value) {
    const data = /** @type {SukuyodoPairData} */ (value);
    return { ...data, natal: { a: data.natal.b, b: data.natal.a }, combos: data.combos.map(swapPair) };
  },
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const data = sukuyodoPair(a, b, context);
    const candidates = data.combos.length > 1;
    const completeness = /** @type {'complete' | 'candidates' | 'unavailable'} */ (!data.combos.length ? 'unavailable' : candidates ? 'candidates' : 'complete');
    const basisLabel = bases.find(({ value }) => value === data.basis)?.label ?? '';
    /** @type {RelationshipSignal[]} */
    const signals = data.combos.flatMap((pair) => {
      const key = `${mansions[pair.a].name}${mansions[pair.b].name}`;
      const [nameA, nameB] = [mansions[pair.a].name, mansions[pair.b].name];
      const elements = /** @type {import('../../../core/contracts.js').ChartElementRef[]} */ ([
        { owner: 'a', key: `mansion.${nameA}`, label: `${nameA}宿` }, { owner: 'b', key: `mansion.${nameB}`, label: `${nameB}宿` }]);
      /** @type {RelationshipSignal[]} */
      const list = [{
        id: `sukuyodo:${data.basis}:${key}:kind`, system: '宿曜', type: `${pair.kind}${pair.distance ? `・${pair.distance}` : ''}（${label(pair)}）`,
        participants: ['a', 'b'], elements, direction: pair.kind === '命' ? 'shared' : 'mutual', symmetric: true, line: kindLines[pair.kind],
        topics: ['general'], basis: `${basisLabel}：${nameA}宿與${nameB}宿，三九秘宿屬${pair.kind}。${pair.distance ? `兩宿較短一側相隔 ${Math.min(pair.steps.aToB, pair.steps.bToA)} 步，屬${pair.distance}。` : ''}`,
        rulesetVersion: ruleset.version, raw: { basis: data.basis, ...pair }, knowledge: [`sukuyodo.${pair.kind}`],
        limitations: pair.distance ? [distanceNote] : [], completeness,
      }];
      // 角色訊號以宿名敘述，不寫 A/B：交換視角時方向由共用層翻轉，文字仍然正確。
      for (const side of /** @type {const} */ (['a', 'b'])) {
        const other = side === 'a' ? 'b' : 'a';
        const [from, to] = side === 'a' ? [nameA, nameB] : [nameB, nameA];
        const role = side === 'a' ? pair.aSeesB : pair.bSeesA;
        const steps = side === 'a' ? pair.steps.aToB : pair.steps.bToA;
        const round = side === 'a' ? pair.rounds.aToB : pair.rounds.bToA;
        list.push({
          id: `sukuyodo:${data.basis}:${key}:role:${side}`, system: '宿曜', type: `${from}宿看${to}宿為${role}`,
          participants: [side, other], elements, direction: side === 'a' ? 'a-to-b' : 'b-to-a', symmetric: false, line: 'one-way', topics: ['general'],
          basis: `從${from}宿順數 ${steps} 步到${to}宿，落在第 ${round} 組九宿的「${role}」。`,
          rulesetVersion: ruleset.version, raw: { basis: data.basis, role, steps, from, to }, knowledge: [`sukuyodo.role.${role}`],
          limitations: [], completeness,
        });
      }
      return list;
    });
    /** @type {MissingInput[]} */
    const missing = /** @type {const} */ (['a', 'b']).flatMap((side) => {
      const natal = data.natal[side];
      /** @type {MissingInput[]} */
      const found = [];
      if (natal.status === 'unavailable') found.push({ participant: side, field: data.basis === 'sky' ? 'place' : 'gregorian-date', effect: natal.note });
      if (natal.status === 'candidates') found.push({ participant: side, field: 'time', effect: natal.note });
      return found;
    });
    return {
      schemaVersion: /** @type {const} */ (1), system: '宿曜', engine: { id: 'oracle-lab.bond.sukuyodo', version: '1.0.0' }, ruleset, context,
      natal: { a: data.natal.a, b: data.natal.b }, data, signals, missing,
      warnings: candidates ? [{ kind: /** @type {const} */ ('input'), code: 'mansion-candidates', message: '至少一人的本命宿有候選，每組配對分開列出。' }] : [],
      sources: references.map(({ name, url }) => `${name} ${url}`),
    };
  },
});
