import { mansionContrast, labSystems } from './engine.js';
import { mappingVersion, mapSignal, topics } from './topics.js';

/** @typedef {import('./engine.js').Study} Study */

/** @param {Study} study */
export function labEvidence(study) {
  return study.systems.flatMap(({ id, variants }) => variants.flatMap(({ name, result }) =>
    result?.signals.map((signal) => ({ id, variant: name, signal, mappings: mapSignal(signal, result.sources) })) ?? []));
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
    topicIndex: topicIndex(evidence), mansionContrast: mansion ? mansionContrast(mansion) : 'unavailable',
    availability, systems, structures,
  };
  const markdown = ['', '## 跨體系研究', '',
    `研究日期 ${study.referenceDate} · ${selected.label} · 映射 v${mappingVersion}`, '',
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
