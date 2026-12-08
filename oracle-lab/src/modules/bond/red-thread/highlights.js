/** 紅線亮點：從各體系已計算的確定訊號挑出可比較罕見度的結構。
 * 偵測器同時用於頁面與 scripts/red-thread-rarity.mjs 的隨機抽樣，兩邊的判定一致。
 * 罕見度只描述「隨機兩組生日出現這個結構的比例」，不是吉凶或相合程度。 */

/** @typedef {import('./engine.js').Study} Study */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {{ systemId: string; variant: string; signalId: string; title: string; value?: number }} Hit */
/** @typedef {{ id: string; systemId: string; name: string; mode: 'flag' | 'at-least'; find: (study: Study) => Hit | null }} Detector */

import { highlightCeiling, rarityOf, rarityText } from '../../../core/rarity.js';

export { rarityOf };
export const highlightVersion = '1.1.0';

/** @param {Study} study @param {string} systemId @param {number} [variant] */
function certain(study, systemId, variant = 0) {
  const system = study.systems.find(({ id }) => id === systemId);
  const chosen = system?.variants[variant];
  return { variant: chosen?.name ?? '', signals: chosen?.result?.signals.filter(({ completeness }) => completeness === 'complete') ?? [] };
}

/** @param {RelationshipSignal} signal */
const rawOf = (signal) => /** @type {Record<string, any>} */ (signal.raw ?? {});

/** @param {string} systemId @param {string} variant @param {RelationshipSignal | undefined} signal @param {number} [value] @param {string} [title] @returns {Hit | null} */
function hit(systemId, variant, signal, value, title) {
  return signal ? { systemId, variant, signalId: signal.id, title: title ?? signal.type, ...(value === undefined ? {} : { value }) } : null;
}

/** @param {string} id @param {string} systemId @param {string} name @param {(signal: RelationshipSignal) => boolean} test @param {number} [variant] @returns {Detector} */
function flag(id, systemId, name, test, variant = 0) {
  return { id, systemId, name, mode: 'flag', find(study) {
    const { variant: label, signals } = certain(study, systemId, variant);
    return hit(systemId, label, signals.find(test));
  } };
}

const zodiacKinds = /** @type {const} */ ([
  ['same', '同生肖'], ['harmony', '生肖六合'], ['triad', '生肖三合'], ['season', '生肖三會'],
  ['clash', '生肖相沖'], ['punishment', '生肖相刑'], ['harm', '生肖相害'], ['break', '生肖相破'],
]);
const dayPillar = /** @type {const} */ ([
  ['stem', 'stem-combo', '日干相合'], ['stem', 'same-stem', '日主相同'],
  ['branch', 'harmony', '日支六合'], ['branch', 'clash', '日支相沖'], ['branch', 'triad', '日支三合'], ['branch', 'same', '日支相同'],
]);
const mansionKinds = ['命', '業胎', '榮親', '友衰', '安壞', '危成'];
/** @param {string} one @param {string} two @param {string} type */
const aspectBetween = (one, two, type) => (/** @type {RelationshipSignal} */ signal) => {
  const raw = rawOf(signal);
  return raw.category === 'synastry' && raw.type === type
    && ((raw.a === one && raw.b === two) || (raw.a === two && raw.b === one));
};
const galacticRelations = /** @type {const} */ ([
  ['same-kin', '相同 Kin'], ['same-seal', '相同圖騰'], ['same-tone', '相同調性'], ['same-wave', '同一波符'],
  ['same-color', '同色家族'], ['analog', '互為支持'], ['antipode', '互為挑戰'], ['occult', '互為隱藏推動'],
]);

/** @type {Detector[]} */
export const detectors = [
  ...zodiacKinds.map(([kind, name]) => flag(`zodiac:${kind}`, 'zodiac', name, (signal) => rawOf(signal).kind === kind)),
  ...dayPillar.map(([layer, kind, name]) => flag(`bazi:day:${kind}`, 'bazi', name, (signal) => {
    const raw = rawOf(signal);
    return raw.layer === layer && raw.kind === kind && raw.positions?.[0] === 2 && raw.positions?.[1] === 2;
  })),
  flag('ziwei:soul-in-spouse', 'ziwei', '命宮落入對方夫妻宮', (signal) => /:soul$/.test(signal.id) && rawOf(signal).lands === '夫妻'),
  flag('ziwei:transform-into-soul', 'ziwei', '生年四化落入對方命宮', (signal) => rawOf(signal).other === '命宮'),
  ...mansionKinds.map((kind) => /** @type {Detector} */ ({ id: `sukuyodo:${kind}`, systemId: 'sukuyodo', name: `宿曜${kind}`, mode: 'flag', find(study) {
    const { variant, signals } = certain(study, 'sukuyodo');
    const kinds = signals.filter(({ id }) => id.endsWith(':kind'));
    return kinds.length === 1 && rawOf(kinds[0]).kind === kind ? hit('sukuyodo', variant, kinds[0]) : null;
  } })),
  flag('astrology:sun-moon', 'astrology', '太陽與月亮合相', aspectBetween('Sun', 'Moon', 'conjunction')),
  flag('astrology:venus-mars', 'astrology', '金星與火星合相', aspectBetween('Venus', 'Mars', 'conjunction')),
  flag('astrology:sun-sun', 'astrology', '太陽合相', aspectBetween('Sun', 'Sun', 'conjunction')),
  flag('astrology:moon-moon', 'astrology', '月亮合相', aspectBetween('Moon', 'Moon', 'conjunction')),
  { id: 'human-design:electromagnetic', systemId: 'human-design', name: '電磁通道數', mode: 'at-least', find(study) {
    const { variant, signals } = certain(study, 'human-design');
    const channels = signals.filter((signal) => rawOf(signal).kind === 'electromagnetic');
    return hit('human-design', variant, channels[0], channels.length, `電磁通道 ${channels.length} 條`);
  } },
  flag('human-design:companionship', 'human-design', '陪伴通道', (signal) => rawOf(signal).kind === 'companionship'),
  { id: 'vedic:total', systemId: 'vedic', name: 'Ashtakoota 總分', mode: 'at-least', find(study) {
    const { variant, signals } = certain(study, 'vedic');
    const total = signals.find((signal) => rawOf(signal).category === 'total');
    const raw = total ? rawOf(total) : null;
    return total && raw && raw.min === raw.candidateMax ? hit('vedic', variant, total, raw.min) : null;
  } },
  flag('numerology:same-life-path', 'numerology', '生命數相同', (signal) => signal.id === 'numerology:life-path' && rawOf(signal).relation === 'same'),
  flag('numerology:same-birthday', 'numerology', '生日數相同', (signal) => signal.id === 'numerology:birthday' && rawOf(signal).relation === 'same'),
  { id: 'numerology:shared-digits', systemId: 'numerology', name: '九宮格共有數字', mode: 'at-least', find(study) {
    const { variant, signals } = certain(study, 'numerology');
    const shared = signals.find(({ id }) => id === 'numerology:grid:shared');
    const count = shared ? (rawOf(shared).digits?.length ?? 0) : 0;
    return count ? hit('numerology', variant, shared, count, `九宮格共有 ${count} 個數字`) : null;
  } },
  ...galacticRelations.map(([relation, name]) => flag(`galactic:${relation}`, 'galactic', name,
    (signal) => rawOf(signal).category === 'natal' && rawOf(signal).relation === relation)),
  flag('galactic:guide', 'galactic', '指引圖騰', (signal) => /^guide-of-/.test(String(rawOf(signal).relation))),
];

/** @typedef {import('../../../core/rarity.js').RarityTable} RarityTable */

/** 每個體系最多一則，依抽樣比例由低到高取前幾則。比例過高的結構不算亮點。
 * @param {Study} study @param {RarityTable} table @param {number} [limit] */
export function pickHighlights(study, table, limit = 3) {
  if (table.version !== highlightVersion) return [];
  const found = detectors.flatMap((detector) => {
    const result = detector.find(study);
    return result ? [{ detector, hit: result, rarity: rarityOf(detector, result, table) }] : [];
  }).filter(({ rarity }) => rarity.rate <= highlightCeiling).sort((x, y) => x.rarity.rate - y.rarity.rate);
  /** @type {typeof found} */
  const picked = [];
  for (const item of found) {
    if (picked.some(({ detector }) => detector.systemId === item.detector.systemId)) continue;
    picked.push(item);
    if (picked.length === limit) break;
  }
  return picked;
}

export { rarityText };
