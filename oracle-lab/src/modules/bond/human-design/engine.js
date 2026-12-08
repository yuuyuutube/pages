import { registerPairEngine } from '../../../core/bond-engines.js';
import { authorities, bodyNames, centerData, centerIds, channels, types } from '../../human-design/data.js';
import { calculateHumanDesign, defineGraph, humanDesignRules } from '../../human-design/engine.js';
import { connectionChannels } from '../../human-design/overlays.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {import('../../../core/contracts.js').RelationLine} RelationLine */
/** @typedef {import('../../human-design/engine.js').Chart} Chart */
/** @typedef {import('../../human-design/data.js').CenterId} CenterId */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'companionship' | 'electromagnetic' | 'compromise' | 'dominance'} Kind */
/** @typedef {'personality' | 'design' | 'both'} Stream */

/** 合圖通道的四種分類。分類只看兩人各自啟動了通道的哪幾端。 */
export const kinds = /** @type {const} */ ([
  { kind: 'electromagnetic', name: '電磁', rule: '兩人各啟動通道的一端，而且是不同的一端。合在一起才接成完整通道，任何一人單獨都沒有。' },
  { kind: 'companionship', name: '陪伴', rule: '兩人各自都已啟動通道的兩端，同一條通道兩人都有定義。' },
  { kind: 'compromise', name: '妥協', rule: '一人已有完整通道，另一人只啟動其中一端。' },
  { kind: 'dominance', name: '支配', rule: '一人已有完整通道，另一人兩端都沒有啟動。' },
]);
export const kindNames = /** @type {Record<Kind, string>} */ (Object.fromEntries(kinds.map(({ kind, name }) => [kind, name])));
/** @type {Record<Kind, RelationLine>} */
export const kindLines = { electromagnetic: 'complementary', companionship: 'shared', compromise: 'one-way', dominance: 'one-way' };

export const compositeNote = '合圖中心是兩人在一起時才形成的定義，只描述這段互動的結構；它不會改寫任何一人的本命定義、類型、策略或權威。';

export const sources = [
  { label: 'Jovian Archive：Human Design Dictionary（Connection Chart 與四種連結）', url: humanDesignRules.sources[0] },
  { label: 'Mingyu 82cedc7：CompositeChannel 分類（MIT）', url: 'https://github.com/Brhiza/mingyu/tree/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/human-design' },
  { label: 'free-human-design：閘門與通道拓撲（MIT）', url: humanDesignRules.sources[4] },
];
const ruleset = { id: 'human-design-connection', version: '1.0.0', sources: sources.map(({ url }) => url) };

/** @param {Chart} chart @param {number} gate @returns {Stream | null} */
export function streamOf(chart, gate) {
  const p = chart.personality.some((item) => item.gate === gate);
  const d = chart.design.some((item) => item.gate === gate);
  return p && d ? 'both' : p ? 'personality' : d ? 'design' : null;
}

/** 一張圖的閘門集合簽名：只有閘門會影響通道與中心，爻與星體不同不必另列候選。 @param {Chart} chart */
const gateSignature = (chart) => [...new Set([...chart.personality, ...chart.design].map(({ gate }) => gate))].sort((x, y) => x - y).join(',');

/** @param {number} instant @param {string} timeZone */
function localClock(instant, timeZone) {
  return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(instant);
}

/** 一個人的本命圖。精確時間直接排；約略時間取前後 30 分鐘；時間未知整天取樣。閘門相同的候選合併，保留出現的時段。
 * @param {Profile} profile */
export function natalHumanDesign(profile) {
  const { time, place } = profile.birth;
  try {
    // 與生辰篇同一個本命引擎：約略時間取前後 30 分鐘（approximateWindow），時間未知取整天。
    const result = calculateHumanDesign(profile.birth);
    /** @type {Map<string, { chart: Chart; clocks: string[]; profiles: Set<string> }>} */
    const variants = new Map();
    for (const { chart, example } of result.candidates) {
      const key = gateSignature(chart);
      const clock = localClock(example, /** @type {string} */ (place.timeZone));
      const found = variants.get(key);
      // 類型與權威只由閘門決定，同組相同；人生角色看太陽的爻，同組內仍可能不同，全部保留。
      if (found) {
        found.clocks.push(clock);
        found.profiles.add(chart.profile.join('/'));
      } else variants.set(key, { chart, clocks: [clock], profiles: new Set([chart.profile.join('/')]) });
    }
    const list = [...variants.values()].map(({ chart, clocks, profiles }) => {
      const sorted = [...clocks].sort();
      return { chart, from: sorted[0], to: sorted[sorted.length - 1], profiles: [...profiles].sort() };
    });
    const note = list.length > 1
      ? time.precision === 'unknown' ? `出生時間未知，整天每 30 分鐘取樣，閘門組合有 ${list.length} 種候選。`
        : time.precision === 'approximate' ? `出生時間是約略值，前後 30 分鐘內閘門組合有 ${list.length} 種候選。`
          : '出生的這一分鐘內有閘門改變，列出兩種結果。'
      : time.precision === 'unknown' ? '出生時間未知，但整天取樣的閘門組合都相同。'
        : time.precision === 'approximate' ? '出生時間是約略值，前後 30 分鐘內閘門組合不變。' : '';
    return { status: /** @type {'ready' | 'candidates'} */ (list.length > 1 ? 'candidates' : 'ready'), precision: time.precision, variants: list, note,
      warnings: result.warnings };
  } catch (error) {
    return { status: /** @type {'unavailable'} */ ('unavailable'), precision: time.precision, variants: /** @type {{ chart: Chart; from: string; to: string; profiles: string[] }[]} */ ([]),
      note: error instanceof Error ? error.message : '人類圖無法計算。', warnings: /** @type {string[]} */ ([]) };
  }
}

/** @typedef {ReturnType<typeof natalHumanDesign>} NatalHumanDesign */

/** 個人結果摘要：類型、策略、權威、人生角色與本命定義，合圖不會改動這些。
 * @param {Chart} chart @param {string[]} [profiles] 同一閘門組合內所有可能的人生角色 */
export function personalSummary(chart, profiles = [chart.profile.join('/')]) {
  return {
    type: types[chart.type].name, strategy: types[chart.type].strategy, authority: authorities[chart.authority].name,
    profile: profiles.join(' 或 '), definedCenters: [...chart.definedCenters], definedChannels: chart.definedChannels.map(({ key }) => key),
  };
}

/** 兩張圖的合圖。 @param {Chart} first @param {Chart} second */
export function connectionOf(first, second) {
  const left = new Set([...first.personality, ...first.design].map(({ gate }) => gate));
  const right = new Set([...second.personality, ...second.design].map(({ gate }) => gate));
  const union = new Set([...left, ...right]);
  const graph = defineGraph(union);
  const linked = connectionChannels(left, right).map(({ channel, left: a, right: b, kind }) => ({
    key: channel.key, gates: channel.gates, centers: channel.centers, kind: /** @type {Kind} */ (kind), a, b,
    // 有完整通道的一方：妥協與支配才有，電磁與陪伴沒有單一持有者。
    holder: /** @type {Side | null} */ (kind === 'compromise' || kind === 'dominance' ? (a.length === 2 ? 'a' : 'b') : null),
  }));
  const gates = [...union].sort((x, y) => x - y).map((gate) => ({ gate, a: streamOf(first, gate), b: streamOf(second, gate) }));
  const together = graph.definedCenters.filter((id) => !first.definedCenters.includes(id) && !second.definedCenters.includes(id));
  return {
    gates, channels: linked,
    centers: { a: [...first.definedCenters], b: [...second.definedCenters], composite: [...graph.definedCenters], together },
    groups: graph.groups.length,
  };
}

/** @typedef {ReturnType<typeof connectionOf>} Connection */

/** @param {Profile} a @param {Profile} b */
export function humanDesignPair(a, b) {
  const natal = { a: natalHumanDesign(a), b: natalHumanDesign(b) };
  const combos = natal.a.variants.flatMap((x, i) => natal.b.variants.map((y, j) => ({ a: i, b: j, ...connectionOf(x.chart, y.chart) })));
  // 穩定度：一條合圖通道在所有候選組合都以同一分類出現時為確定，否則只是可能。
  /** @type {Map<string, Set<string>>} */
  const seen = new Map();
  for (const combo of combos) for (const item of combo.channels) {
    const key = item.key;
    if (!seen.has(key)) seen.set(key, new Set());
    seen.get(key)?.add(`${item.kind}:${item.holder ?? ''}`);
  }
  const stable = combos.length ? [...seen].filter(([key, variants]) => variants.size === 1
    && combos.every((combo) => combo.channels.some((item) => item.key === key))).map(([key]) => key) : [];
  return {
    natal: {
      a: { ...natal.a, variants: natal.a.variants.map((item) => ({ ...item, summary: personalSummary(item.chart, item.profiles) })) },
      b: { ...natal.b, variants: natal.b.variants.map((item) => ({ ...item, summary: personalSummary(item.chart, item.profiles) })) },
    },
    combos, stable,
  };
}

/** @typedef {ReturnType<typeof humanDesignPair>} HumanDesignPairData */
/** @typedef {HumanDesignPairData['combos'][number]} Combo */

/** 交換 A/B：人物、閘門來源、通道兩側與持有者全部對調。分類本身不變。 @param {Combo} combo @returns {Combo} */
export function swapCombo(combo) {
  return {
    ...combo, a: combo.b, b: combo.a,
    gates: combo.gates.map((item) => ({ ...item, a: item.b, b: item.a })),
    channels: combo.channels.map((item) => ({ ...item, a: item.b, b: item.a, holder: item.holder === 'a' ? 'b' : item.holder === 'b' ? 'a' : null })),
    centers: { ...combo.centers, a: combo.centers.b, b: combo.centers.a },
  };
}

/** @param {number} gate @param {Stream | null} stream */
const streamText = (gate, stream) => `${gate}（${stream === 'both' ? '人格與設計' : stream === 'personality' ? '人格' : '設計'}）`;

/** 合圖通道的計算依據，以閘門敘述，不寫 A/B：交換視角時由共用層翻轉方向。
 * @param {Combo['channels'][number]} item @param {Combo} combo */
export function channelBasis(item, combo) {
  const stream = (/** @type {Side} */ side, /** @type {number} */ gate) => combo.gates.find((entry) => entry.gate === gate)?.[side] ?? null;
  const own = (/** @type {Side} */ side) => (side === 'a' ? item.a : item.b).map((gate) => streamText(gate, stream(side, gate))).join('、') || '沒有';
  const centers = item.centers.map((id) => centerData[id].name).join('與');
  if (item.kind === 'electromagnetic') return `一方啟動 ${own('a')}，另一方啟動 ${own('b')}。兩端合起來接通 ${item.key}，連接${centers}。`;
  if (item.kind === 'companionship') return `雙方都啟動 ${item.key} 的兩端，各自已定義${centers}之間的這條通道。`;
  const holder = /** @type {Side} */ (item.holder);
  const other = holder === 'a' ? 'b' : 'a';
  return item.kind === 'compromise'
    ? `一方啟動兩端 ${own(holder)}，已有完整通道；另一方只啟動 ${own(other)}。`
    : `一方啟動兩端 ${own(holder)}，已有完整通道；另一方兩端都沒有啟動。`;
}

/** @param {HumanDesignPairData['natal']['a']} natal */
const precisionMissing = (natal) => natal.status === 'candidates' || natal.precision !== 'exact';

export const humanDesignPairEngine = registerPairEngine({
  id: 'oracle-lab.bond.human-design', system: '人類圖', version: '1.0.0', ruleset,
  // 分類對稱；妥協與支配由持有完整通道的一方指向另一方，交換時由 swapData 對調兩側。
  orderInvariant: true,
  requires: { time: 'preferred', place: 'none' },
  /** @param {unknown} value */
  swapData(value) {
    const data = /** @type {HumanDesignPairData} */ (value);
    return { ...data, natal: { a: data.natal.b, b: data.natal.a }, combos: data.combos.map(swapCombo) };
  },
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const data = humanDesignPair(a, b);
    const candidates = data.combos.length > 1;
    const completeness = /** @type {'complete' | 'candidates' | 'unavailable'} */ (!data.combos.length ? 'unavailable' : candidates ? 'candidates' : 'complete');
    // 同一條通道在各候選中的分類與持有者相同時合併成一個訊號，並記下出現在哪些候選；全部候選都有才算確定。
    /** @type {Map<string, { item: Combo['channels'][number]; combo: Combo; indices: number[] }>} */
    const channelGroups = new Map();
    /** @type {Map<CenterId, number[]>} */
    const centerGroups = new Map();
    data.combos.forEach((combo, index) => {
      for (const item of combo.channels) {
        const key = `${item.key}:${item.kind}:${item.holder ?? ''}`;
        const found = channelGroups.get(key);
        if (found) found.indices.push(index);
        else channelGroups.set(key, { item, combo, indices: [index] });
      }
      for (const center of combo.centers.together) centerGroups.set(center, [...(centerGroups.get(center) ?? []), index]);
    });
    const total = data.combos.length;
    const span = (/** @type {number[]} */ indices) => indices.length === total ? '' : `（${total} 組候選中的 ${indices.length} 組）`;
    /** @type {RelationshipSignal[]} */
    const signals = [...channelGroups.values()].map(({ item, combo, indices }) => {
      const holder = item.holder;
      const everywhere = indices.length === total;
      return {
        id: `human-design:channel:${item.key}:${item.kind}${holder ? ':held' : ''}${everywhere ? '' : ':' + indices.join('.')}`, system: '人類圖',
        type: `${kindNames[item.kind]}通道 ${item.key}${span(indices)}`,
        participants: /** @type {Side[]} */ (holder ? [holder, holder === 'a' ? 'b' : 'a'] : ['a', 'b']),
        elements: [...item.a.map((gate) => ({ owner: /** @type {const} */ ('a'), key: `gate.${gate}`, label: `${gate} 號閘門` })),
          ...item.b.map((gate) => ({ owner: /** @type {const} */ ('b'), key: `gate.${gate}`, label: `${gate} 號閘門` }))],
        direction: /** @type {import('../../../core/contracts.js').RelationDirection} */ (holder ? (holder === 'a' ? 'a-to-b' : 'b-to-a') : item.kind === 'companionship' ? 'shared' : 'mutual'),
        symmetric: !holder, line: kindLines[item.kind], topics: ['general'],
        basis: channelBasis(item, combo), rulesetVersion: ruleset.version,
        // raw 不放 A/B 專屬欄位，雙方來源記在 elements 的 owner，交換視角時由共用層翻轉。
        raw: { category: 'channel', key: item.key, gates: item.gates, centers: item.centers, kind: item.kind, candidates: indices },
        knowledge: [`human-design.connection.${item.kind}`, `human-design.channel.${item.key}`],
        limitations: everywhere ? [] : ['至少一人的出生時間不確定，這條通道或它的分類只在部分候選中出現。'],
        completeness: everywhere ? (candidates ? 'complete' : completeness) : 'candidates',
      };
    });
    for (const [center, indices] of centerGroups) {
      const everywhere = indices.length === total;
      signals.push({
        id: `human-design:center:${center}${everywhere ? '' : ':' + indices.join('.')}`, system: '人類圖', type: `合圖中心・${centerData[center].name}${span(indices)}`,
        participants: ['a', 'b'], elements: [{ owner: 'both', key: `center.${center}`, label: centerData[center].name }],
        direction: 'mutual', symmetric: true, line: 'complementary', topics: ['general'],
        basis: `${centerData[center].name}在兩人各自的圖中都未定義，合圖後由跨人通道接通而定義。`,
        rulesetVersion: ruleset.version, raw: { category: 'center', center, candidates: indices }, knowledge: [`human-design.center.${center}`],
        limitations: [compositeNote, ...(everywhere ? [] : ['只在部分候選中出現。'])], completeness: everywhere ? (candidates ? 'complete' : completeness) : 'candidates',
      });
    }
    /** @type {MissingInput[]} */
    const missing = /** @type {const} */ (['a', 'b']).flatMap(/** @returns {MissingInput[]} */ (side) => {
      const natal = data.natal[side];
      if (natal.status === 'unavailable') return [{ participant: side, field: /** @type {const} */ ('place'), effect: natal.note }];
      return precisionMissing(natal) ? [{ participant: side, field: /** @type {const} */ ('time'), effect: natal.note || '閘門以出生時間附近的範圍計算。' }] : [];
    });
    return {
      schemaVersion: /** @type {const} */ (1), system: '人類圖', engine: { id: 'oracle-lab.bond.human-design', version: '1.0.0' }, ruleset, context,
      natal: { a: data.natal.a, b: data.natal.b }, data, signals, missing,
      warnings: candidates ? [{ kind: /** @type {const} */ ('input'), code: 'gate-candidates', message: '至少一人的閘門組合有候選，每組合圖分開計算；在所有候選都相同的通道才標為確定。' }] : [],
      sources: [...sources.map(({ label, url }) => `${label} ${url}`), `本命引擎 oracle-lab.human-design 1.3.0・${humanDesignRules.id} ${humanDesignRules.version}`],
    };
  },
});

export { bodyNames, centerIds, channels };

/** 一組合圖的通道分類計數與只在合圖中定義的中心，供一句話抬頭使用。只是計數，不是分數。
 * @param {Combo} combo */
export function connectionCounts(combo) {
  const counts = /** @type {Record<Kind, number>} */ (Object.fromEntries(kinds.map(({ kind }) => [kind, combo.channels.filter((item) => item.kind === kind).length])));
  return { counts, together: combo.centers.together.map((id) => centerData[id].name) };
}

/** 一句話抬頭：「電磁 3・陪伴 1・一起才定義：薦骨」。 @param {ReturnType<typeof connectionCounts>} summary */
export function connectionHeadline({ counts, together }) {
  return `電磁 ${counts.electromagnetic}・陪伴 ${counts.companionship}・${together.length ? `一起才定義：${together.join('、')}` : '沒有只在一起才定義的中心'}`;
}
