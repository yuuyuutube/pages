import { mansionContrast, labSystems } from './engine.js';
import { mappingVersion, mapSignal, topics } from './topics.js';
import { highlightVersion, pickHighlights } from './highlights.js';
import { rarityTable } from './rarity.js';

/** @typedef {import('./engine.js').Study} Study */

/** @param {Study} study */
export function labEvidence(study) {
  return study.systems.flatMap(({ id, variants }) => variants.flatMap(({ name, result }) =>
    result?.signals.map((signal) => ({ id, variant: name, signal, mappings: mapSignal(signal, result.sources) })) ?? []));
}

/** 紅線束：依引擎既有的關係線型分四類。只取第一個口徑，避免宿曜雙口徑重複計數。 */
export const bundleKinds = /** @type {const} */ ([
  { id: 'shared', label: '共有', lines: ['shared'] },
  { id: 'complement', label: '互補', lines: ['complementary'] },
  { id: 'direction', label: '方向', lines: ['one-way', 'two-way'] },
  { id: 'mirror', label: '對稱與對照', lines: ['symmetric', 'different', 'multiple', 'unknown'] },
]);
/** @typedef {typeof bundleKinds[number]['id']} BundleKind */

/** @param {Study} study */
export function threadBundles(study) {
  return study.systems.map(({ id, state, variants }) => {
    const signals = variants[0]?.result?.signals.filter(({ completeness }) => completeness !== 'unavailable') ?? [];
    const counts = /** @type {Record<BundleKind, number>} */ (Object.fromEntries(bundleKinds.map(({ id: kind, lines }) =>
      [kind, signals.filter(({ line }) => /** @type {readonly string[]} */ (lines).includes(line)).length])));
    return { id, state, counts, total: signals.length };
  });
}

/** 開場摘要：只陳述各體系是否出現某類結構。 @param {Study} study */
export function threadSummary(study) {
  const bundles = threadBundles(study).filter(({ state }) => state !== 'blocked');
  const having = (/** @type {BundleKind} */ kind) => bundles.filter(({ counts }) => counts[kind] > 0).length;
  return { usable: bundles.length, total: study.systems.length, signals: bundles.reduce((sum, { total }) => sum + total, 0),
    shared: having('shared'), complement: having('complement'), direction: having('direction') };
}

/** @param {Study} study */
export function studyHighlights(study) {
  return pickHighlights(study, rarityTable).map(({ detector, hit, rarity }) => ({
    detector: detector.id, name: detector.name, systemId: hit.systemId, variant: hit.variant, signalId: hit.signalId,
    title: hit.title, hits: rarity.hits, pairs: rarity.pairs, rate: rarity.rate,
  }));
}

/** @param {ReturnType<typeof labEvidence>} evidence */
export function topicIndex(evidence) {
  return topics.flatMap((topic) => {
    const matching = evidence.filter((entry) => entry.mappings.some(({ topic: id }) => id === topic.id));
    return matching.length ? [{ ...topic, systems: [...new Set(matching.map(({ signal }) => signal.system))] }] : [];
  });
}

/** 選取可公開的盤面值，排除各引擎原始本命／設定／請求物件。
 * @param {Study} study @param {ReturnType<typeof labEvidence>} evidence @param {string} topic @param {string} pairTopic */
export function researchExport(study, evidence, topic, pairTopic) {
  const availability = study.systems.map(({ id, name, state, built, missing }) => ({
    id, name, state, built, missing: [...new Map(missing.map(({ participant, field }) => [
      `${participant}:${field}`, { participant, field,
        effect: labSystems.find((item) => item.id === id)?.app.requires.effects?.[field] ?? '請查閱該體系的資料可用性提示。' },
    ])).values()],
  }));
  const systems = study.systems.map(({ id, name, note, variants }) => ({
    id, name, note,
    variants: variants.map(({ name: variant, result }) => ({
      name: variant, engine: result?.engine ?? null, ruleset: result ? { id: result.ruleset.id, version: result.ruleset.version } : null,
      sources: result?.sources ?? [], warnings: result?.warnings.map(({ code }) => code) ?? [],
      evidence: evidence.filter((entry) => entry.id === id && entry.variant === variant).map(({ signal, mappings }) => ({
        id: signal.id, type: signal.type, participants: signal.participants, elements: signal.elements,
        direction: signal.direction, symmetric: signal.symmetric, completeness: signal.completeness,
        basis: signal.basis, knowledge: signal.knowledge, limitations: signal.limitations, mappings,
      })),
    })),
  }));
  const structures = study.structures.map(({ id, name, fields, a, b }) => ({
    id, name, fields, people: { a, b },
  }));
  const selected = topics.find(({ id }) => id === topic) ?? { id: 'all', label: '所有主題' };
  const mansion = study.systems.find(({ id }) => id === 'sukuyodo');
  const data = {
    mappingVersion, referenceDate: study.referenceDate, selectedTopic: selected, pairTopic,
    summary: threadSummary(study),
    highlights: { version: highlightVersion, sample: { pairs: rarityTable.pairs, seed: rarityTable.seed, range: rarityTable.range, note: rarityTable.note },
      items: studyHighlights(study).map(({ signalId, ...item }) => item) },
    topicIndex: topicIndex(evidence), mansionContrast: mansion ? mansionContrast(mansion) : 'unavailable',
    availability, systems, structures,
  };
  const markdown = ['', '## 跨體系研究', '',
    `研究日期 ${study.referenceDate} · ${selected.label} · 映射 v${mappingVersion}`, '',
    ...(data.highlights.items.length ? ['### 紅線亮點', '',
      ...data.highlights.items.map(({ name, title, hits, pairs }) => `- ${name} · ${title} · 隨機抽樣 ${pairs} 對中 ${hits} 對`),
      '', `抽樣 v${highlightVersion}：${rarityTable.note}`, ''] : []),
    ...data.topicIndex.map(({ label, systems }) => `- ${label} · ${systems.join('、')}`),
    ...systems.flatMap(({ name, note, variants }) => ['', `### ${name}`, '', note, ...variants.flatMap((variant) => [
      ...(variant.name ? ['', `#### ${variant.name}`] : []),
      ...(variant.engine && variant.ruleset
        ? [`${variant.engine.id} ${variant.engine.version} · ${variant.ruleset.id} ${variant.ruleset.version}`]
        : ['此口徑無法計算。']),
      ...variant.evidence.flatMap((item) => [
        `- ${item.type} · ${item.direction} · ${item.completeness} · ${item.basis}`,
        ...item.limitations.map((limit) => `  - ${limit}`),
      ]),
      ...variant.sources.map((source) => `- 來源 · ${source}`),
    ])]),
    '', '## 本命結構對照',
    ...structures.flatMap(({ name, fields, people }) => ['', `### ${name}`, ...Object.entries(people).flatMap(([side, { result, issue }]) =>
      result ? [`- ${side.toUpperCase()} · ${result.ruleset.id} ${result.ruleset.version}`,
        ...result.candidates.map((row) => `  - ${row.map((value, i) => `${fields[i]} ${value || '資料不足'}`).join(' · ')}`)]
        : [`- ${side.toUpperCase()} · ${issue}`])]),
  ];
  return { data, markdown };
}
