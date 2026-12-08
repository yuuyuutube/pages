import { bondApps } from '../../../app/bond-apps.js';
import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { zodiacEngine } from '../zodiac/engine.js';
import { baziPairEngine } from '../bazi/engine.js';
import { ziweiPairEngine } from '../ziwei/engine.js';
import { sukuyodoPairEngine } from '../sukuyodo/engine.js';
import { astrologyPairEngine } from '../astrology/engine.js';
import { humanDesignPairEngine } from '../human-design/engine.js';
import { vedicPairEngine } from '../vedic/engine.js';
import { numerologyPairEngine } from '../numerology/engine.js';
import { galacticPairEngine } from '../galactic/engine.js';
import { readStructures, structureSystems } from './structures.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').RelationshipResult} RelationshipResult */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').PairContext['settings']} Settings */

/** @type {{ id: string; engine: import('../../../core/contracts.js').PairEngine; note: string }[]} */
const inputs = [
  { id: 'zodiac', engine: zodiacEngine, note: '立春交節換年，包含自刑。' },
  { id: 'bazi', engine: baziPairEngine, note: '午夜換日，包含自刑。' },
  { id: 'ziwei', engine: ziweiPairEngine, note: 'iztro 預設四化表。未知時辰請到紫微關係頁選候選。' },
  { id: 'sukuyodo', engine: sukuyodoPairEngine, note: '農曆查表採午夜換日與閏月同本月，另列 Lahiri 恆星月亮口徑。' },
  { id: 'astrology', engine: astrologyPairEngine, note: '熱帶黃道、Placidus，相位容許度上限 6°，各相位保留自身上限。' },
  { id: 'human-design', engine: humanDesignPairEngine, note: '沿用合圖的候選取樣與通道分類。' },
  { id: 'vedic', engine: vedicPairEngine, note: 'Ashtakoota 採不分角色口徑，原始分數僅用於此體系。' },
  { id: 'numerology', engine: numerologyPairEngine, note: '數字結構比較，週期採研究日期的年與月。' },
  { id: 'galactic', engine: galacticPairEngine, note: '現代 Dreamspell，個人年採研究日期。' },
];
export const labSystems = inputs.map((input) => {
  const app = bondApps.find(({ id }) => id === input.id);
  if (!app?.load) throw new Error(`缺少已開放的合盤應用 ${input.id}`);
  return { ...input, app };
});

export const labLimitations = [
  '各體系的訊號保留原始規則與方向，不合併成相合分數。',
  '主題是並列研究索引。相同主題下的概念仍有各自的定義，單一體系的訊號也保留。',
  '本命結構並列只比較盤面，候選資料不推定為唯一結果。',
];

/** @param {Profile} a @param {Profile} b @param {string} referenceDate @param {AbortSignal} signal */
export async function studyPair(a, b, referenceDate, signal) {
  const systems = await Promise.all(labSystems.map(async ({ id, engine, note, app }) => {
    const availability = pairAvailability(app.requires, a, b);
    const calculate = (/** @type {Settings} */ options) => runPair(engine, a, b, makePairContext(a, b, {
      rulesetId: engine.ruleset.id, referenceDate: id === 'numerology' || id === 'galactic' ? referenceDate : null,
      settings: options,
    }), { signal });
    const results = await Promise.allSettled(id === 'sukuyodo' ? [calculate({ basis: 'lunar' }), calculate({ basis: 'sky' })] : [calculate({})]);
    signal.throwIfAborted();
    const makeVariant = (/** @type {PromiseSettledResult<RelationshipResult>} */ entry, /** @type {number} */ index) => ({
      name: id === 'sukuyodo' ? (index === 0 ? '農曆查表' : '恆星月亮') : '',
      result: entry.status === 'fulfilled' ? entry.value : null,
    });
    const variants = results.map(makeVariant);
    const calculated = variants.flatMap(({ result }) => result ? [result] : []);
    // 同一人同一欄位的缺項合併成一筆，保留各來源的影響說明。
    /** @type {Map<string, import('../../../core/contracts.js').MissingInput>} */
    const merged = new Map();
    for (const item of [...availability.missing, ...calculated.flatMap(({ missing }) => missing)]) {
      const id = `${item.participant}:${item.field}`;
      const known = merged.get(id);
      if (!known) merged.set(id, { ...item });
      else if (!known.effect.includes(item.effect)) known.effect = `${known.effect}；${item.effect}`;
    }
    const missing = [...merged.values()];
    const warnings = calculated.flatMap(({ warnings }) => warnings);
    const hasSignals = calculated.some(({ signals }) => signals.some(({ completeness }) => completeness !== 'unavailable'));
    const unavailable = !hasSignals && (!calculated.length || availability.state === 'blocked'
      || warnings.some(({ code }) => code.endsWith('-error'))
      || missing.some(({ field }) => field === 'place' || field === 'gregorian-date'));
    const partial = missing.length > 0 || variants.some(({ result }) => !result)
      || calculated.some(({ signals }) => signals.some(({ completeness }) => completeness !== 'complete'))
      || warnings.some(({ code }) => /candidates/.test(code));
    const state = /** @type {'ready' | 'partial' | 'blocked'} */ (unavailable ? 'blocked' : partial ? 'partial' : 'ready');
    return { id, name: app.name, system: app.system, built: true, note, state, variants, missing };
  }));
  // 讓雙人結果先完成，再取本命摘要。每個體系只回傳交付所需的欄位。
  const structures = structureSystems.map((system) => ({
    id: system.id, name: system.name, fields: system.fields,
    a: readStructures(system, a.birth), b: readStructures(system, b.birth),
  }));
  return { referenceDate, systems, structures };
}

/** @typedef {Awaited<ReturnType<typeof studyPair>>} Study */
/** @typedef {Study['systems'][number]} System */

/** 宿曜的同一分類軸可直接對照。候選集合重疊時保留不確定性。
 * @param {System} system */
export function mansionContrast(system) {
  const classes = system.variants.map(({ result }) => new Set(result?.signals.filter(({ id }) => id.endsWith(':kind'))
    .flatMap(({ knowledge }) => knowledge) ?? []));
  const [lunar, sky] = classes;
  if (!lunar?.size || !sky?.size) return 'unavailable';
  if (lunar.size === 1 && sky.size === 1 && [...lunar].every((kind) => sky.has(kind))) return 'same';
  return [...lunar].some((kind) => sky.has(kind)) ? 'overlap' : 'different';
}
