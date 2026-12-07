/** @typedef {import('./contracts.js').Profile} Profile */
/** @typedef {import('./contracts.js').PairContext} PairContext */
/** @typedef {import('./contracts.js').PairEngine} PairEngine */
/** @typedef {import('./contracts.js').RelationshipResult} RelationshipResult */
/** @typedef {import('./contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('./contracts.js').RelationDirection} RelationDirection */
/** @typedef {import('./contracts.js').MissingInput} MissingInput */

/** @type {Map<string, PairEngine>} */
const engines = new Map();

/** 合盤引擎登錄。B01 之後的每個應用在自己的模組裡呼叫，不在這裡預先登錄任何假引擎。
 * @param {PairEngine} engine */
export function registerPairEngine(engine) {
  if (!engine.id || !engine.version || !engine.ruleset?.version) throw new Error('合盤引擎缺少識別或版本。');
  const existing = engines.get(engine.id);
  if (existing && existing !== engine) throw new Error(`合盤引擎 ${engine.id} 已經登錄過。`);
  engines.set(engine.id, engine);
  return engine;
}

/** @param {string} id */
export function pairEngine(id) { return engines.get(id); }
export function pairEngines() { return [...engines.values()]; }
/** 只供測試清空登錄。 */
export function resetPairEngines() { engines.clear(); }

/** @param {Record<string, unknown>} settings */
function stable(settings) {
  return Object.keys(settings).sort().map((key) => [key, settings[key]]);
}

/** 快取鍵含雙方資料版本、體系、引擎與規則版本、設定、方向與參考日期。
 * 主題與關係類型只影響呈現與匯出，不進鍵。
 * @param {PairEngine} engine @param {PairContext} context */
export function pairCacheKey(engine, context) {
  const people = [context.a, context.b];
  // 對稱引擎以固定順序計算一次；有方向性的引擎各方向分開快取。
  if (engine.orderInvariant) people.sort((x, y) => x.id < y.id ? -1 : x.id > y.id ? 1 : 0);
  return JSON.stringify([engine.system, engine.id, engine.version, engine.ruleset.id, engine.ruleset.version,
    stable(context.settings), context.referenceDate, engine.orderInvariant ? 'canonical' : 'ordered',
    people.map(({ id, version }) => [id, version])]);
}

/** @type {Record<RelationDirection, RelationDirection>} */
const flipped = { 'a-to-b': 'b-to-a', 'b-to-a': 'a-to-b', mutual: 'mutual', shared: 'shared', none: 'none' };
/** @param {'a' | 'b'} side */
const other = (side) => side === 'a' ? 'b' : 'a';

/** 把以 A/B 表示的結果改寫成交換後的視角。對稱訊號只換參與者標籤，方向性訊號同時翻轉方向。
 * @param {RelationshipSignal} signal @returns {RelationshipSignal} */
export function swapSignal(signal) {
  return {
    ...signal,
    participants: signal.participants.map(other),
    elements: signal.elements.map((item) => item.owner === 'both' ? item : { ...item, owner: other(item.owner) }),
    direction: flipped[signal.direction],
  };
}

/** @param {RelationshipResult} result @param {PairEngine} [engine] @returns {RelationshipResult} */
export function swapResult(result, engine) {
  return {
    ...result,
    data: engine?.swapData ? engine.swapData(result.data) : result.data,
    context: { ...result.context, a: result.context.b, b: result.context.a },
    natal: { a: result.natal.b, b: result.natal.a },
    signals: result.signals.map(swapSignal),
    missing: result.missing.map((item) => ({ ...item, participant: other(item.participant) })),
  };
}

export class PairCache {
  /** @type {Map<string, { ids: string[]; value: Promise<RelationshipResult> }>} */
  #entries = new Map();
  #limit;

  constructor(limit = 120) { this.#limit = limit; }
  get size() { return this.#entries.size; }

  /** @param {string} key */
  #touch(key) {
    const entry = this.#entries.get(key);
    if (!entry) return undefined;
    this.#entries.delete(key);
    this.#entries.set(key, entry);
    return entry.value;
  }

  /** @param {string} key @param {string[]} ids @param {() => Promise<RelationshipResult>} compute */
  get(key, ids, compute) {
    const cached = this.#touch(key);
    if (cached) return cached;
    const value = compute();
    this.#entries.set(key, { ids, value });
    // 失敗或取消的計算不留在快取，下次重試。
    value.catch(() => { if (this.#entries.get(key)?.value === value) this.#entries.delete(key); });
    while (this.#entries.size > this.#limit) this.#entries.delete(/** @type {string} */ (this.#entries.keys().next().value));
    return value;
  }

  /** 人物資料改動或刪除時，移除所有牽涉此人的結果。 @param {string} profileId */
  invalidate(profileId) {
    for (const [key, entry] of this.#entries) if (entry.ids.includes(profileId)) this.#entries.delete(key);
  }

  clear() { this.#entries.clear(); }
}

export const pairCache = new PairCache();

/** @param {Profile} profile */
export const profileVersion = (profile) => profile.updatedAt;

/** @param {Profile} a @param {Profile} b @param {Partial<Omit<PairContext, 'a' | 'b'>>} [options] @returns {PairContext} */
export function makePairContext(a, b, options = {}) {
  return {
    a: { id: a.id, version: profileVersion(a) }, b: { id: b.id, version: profileVersion(b) },
    topic: options.topic ?? 'general', relation: options.relation ?? '', rulesetId: options.rulesetId ?? '',
    settings: options.settings ?? {}, referenceDate: options.referenceDate ?? null,
  };
}

/** 執行合盤。對稱引擎在 A/B 交換時共用同一份結果並重新標示視角。
 * @param {PairEngine} engine @param {Profile} a @param {Profile} b @param {PairContext} context
 * @param {{ signal?: AbortSignal; cache?: PairCache }} [options] */
export async function runPair(engine, a, b, context, { signal, cache = pairCache } = {}) {
  if (a.id === b.id) throw new Error('合盤需要兩位不同的人物。');
  const swapped = engine.orderInvariant && b.id < a.id;
  const [first, second] = swapped ? [b, a] : [a, b];
  const ordered = swapped ? { ...context, a: context.b, b: context.a } : context;
  const result = await cache.get(pairCacheKey(engine, context), [a.id, b.id],
    () => engine.calculate(first, second, ordered, signal));
  signal?.throwIfAborted();
  const oriented = swapped ? swapResult(result, engine) : result;
  return { ...oriented, context: { ...oriented.context, topic: context.topic, relation: context.relation } };
}

/** 人物資料精確度，不推測、不補值。 @param {Profile} profile */
export function birthPrecision(profile) {
  const { date, time, place, traditionalParameter } = profile.birth;
  return {
    calendar: date.calendar,
    time: time.precision,
    place: place.latitude !== null && place.longitude !== null ? 'coordinates' : place.timeZone ? 'zone' : 'missing',
    sex: traditionalParameter !== null,
  };
}

/** @typedef {{ time: 'none' | 'preferred' | 'required'; place: 'none' | 'preferred' | 'required'; sex?: 'none' | 'required';
 * effects?: Partial<Record<MissingInput['field'], string>> }} Requirements */

/** 依應用所需資料判斷可用狀態。必要資料缺失時阻擋；偏好資料缺失時部分可用並列出受影響的結構。
 * @param {Requirements} requires @param {Profile} a @param {Profile} b */
export function pairAvailability(requires, a, b) {
  /** @type {MissingInput[]} */
  const missing = [];
  let blocked = false;
  for (const [participant, profile] of /** @type {const} */ ([['a', a], ['b', b]])) {
    const precision = birthPrecision(profile);
    if (requires.time !== 'none' && precision.time === 'unknown') {
      blocked ||= requires.time === 'required';
      missing.push({ participant, field: 'time', effect: requires.effects?.time ?? '依賴出生時間的結構不可用' });
    }
    if (requires.place !== 'none' && precision.place !== 'coordinates') {
      blocked ||= requires.place === 'required';
      missing.push({ participant, field: 'coordinates', effect: requires.effects?.coordinates ?? '依賴出生地經緯度的結構不可用' });
    }
    if (requires.sex === 'required' && !precision.sex) {
      blocked = true;
      missing.push({ participant, field: 'sex', effect: requires.effects?.sex ?? '需要傳統排盤參數' });
    }
  }
  const approximate = [a, b].filter((profile) => profile.birth.time.precision === 'approximate').length;
  return {
    state: /** @type {'ready' | 'partial' | 'blocked'} */ (blocked ? 'blocked' : missing.length ? 'partial' : 'ready'),
    missing,
    approximate,
  };
}
