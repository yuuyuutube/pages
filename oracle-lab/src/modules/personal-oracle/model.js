// Stage 06 個人命理總覽的資料層：純函式，不碰 DOM。
import { routes } from '../../app/config.js';
import { pickChartHighlights } from '../../core/rarity.js';
import { isMissing, oracleSystems } from './systems.js';
import { mappingVersion, topicIndex } from './topics.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {import('./systems.js').OracleSystem} OracleSystem */
/** @typedef {import('./systems.js').Reading} Reading */
/** @typedef {import('../../app/config.js').Requirement} Requirement */

export const overviewVersion = '1.0.0';

/** 共同上游：同源的結果一致是必然，不能當成互相印證。 */
export const lineages = {
  ganzhi: { label: '四柱干支', note: '共用同一套節氣與干支曆法引擎，年份、月份的分界相同。' },
  ephemeris: { label: '星曆', note: '共用 Astronomy Engine 計算的行星黃經，只是黃道、宮制與取用方式不同。' },
  gregorian: { label: '公曆日期數字', note: '都直接由公曆年月日推算，不看出生時間。' },
  lunar: { label: '農曆', note: '都以農曆月日查表，閏月與月首宿口徑相同。' },
  'day-count': { label: '連續日數', note: '只用儒略日數對照曆輪，不與其他體系共用上游。' },
};
/** @typedef {keyof typeof lineages} LineageId */

/** @param {OracleSystem} system */
export const requirementsOf = (system) => /** @type {Requirement[]} */ (routes.find(({ id }) => id === system.route)?.requires ?? ['date']);

/** 單一體系獨立計算，失敗時回傳不可算與原因，不影響其他體系。
 * @param {OracleSystem} system @param {BirthInput} birth @returns {Reading} */
export function safeRead(system, birth) {
  try {
    return system.read(birth);
  } catch (error) {
    return { status: 'unavailable', facts: [], concepts: {}, ruleset: null, sources: [],
      notes: [error instanceof Error ? error.message : String(error)] };
  }
}

/** @param {BirthInput} birth */
export function missingInputs(birth) {
  return {
    time: birth.time.precision === 'unknown',
    approximate: birth.time.precision === 'approximate',
    place: birth.place.latitude === null || birth.place.longitude === null,
    parameter: !birth.traditionalParameter,
  };
}

/** @param {BirthInput} birth */
export function readAll(birth) {
  return oracleSystems.map((system) => ({ id: system.id, name: system.name, system, reading: safeRead(system, birth) }));
}

/** @typedef {ReturnType<typeof readAll>[number]} Entry */

/** 同源分組：只列出這張生辰卡實際算得出結果的體系。 @param {Entry[]} entries */
export function lineageGroups(entries) {
  return Object.entries(lineages).map(([id, lineage]) => ({
    id, ...lineage,
    systems: entries.filter((entry) => entry.system.lineage === id && entry.reading.status !== 'unavailable').map(({ name }) => name),
  })).filter(({ systems }) => systems.length > 1);
}

/** 依現有缺口模擬：把生辰卡的某項拿掉重算，比對核心事實哪些變成候選或不可算。
 * 這是實際重跑引擎的結果，不是手寫的對照表。
 * @param {BirthInput} birth @param {Entry[]} entries */
export function gapMatrix(birth, entries) {
  /** @type {{ id: 'time' | 'place' | 'parameter'; label: string; present: boolean; birth: BirthInput }[]} */
  const drops = [
    { id: 'time', label: '缺出生時間', present: birth.time.precision !== 'unknown', birth: { ...birth, time: { precision: 'unknown' } } },
    { id: 'place', label: '缺出生地經緯度', present: !missingInputs(birth).place, birth: { ...birth, place: { ...birth.place, latitude: null, longitude: null } } },
    { id: 'parameter', label: '缺傳統排盤參數', present: Boolean(birth.traditionalParameter), birth: { ...birth, traditionalParameter: null } },
  ];
  return drops.map((drop) => ({
    id: drop.id, label: drop.label, present: drop.present,
    rows: entries.map((entry) => {
      const after = drop.present ? safeRead(entry.system, drop.birth) : entry.reading;
      return { id: entry.id, name: entry.name, effect: compare(entry.reading, after, drop.present) };
    }),
  }));
}

/** @param {Reading} before @param {Reading} after @param {boolean} simulated */
function compare(before, after, simulated) {
  if (after.status === 'unavailable') return { kind: /** @type {const} */ ('unavailable'), items: [] };
  const base = simulated ? before : null;
  const lost = after.facts.filter((fact) => isMissing(fact.value) && (!base || !isMissing(base.facts.find(({ label }) => label === fact.label)?.value ?? ''))).map(({ label }) => label);
  const split = after.facts.filter((fact) => fact.value.includes('／') && (!base || !(base.facts.find(({ label }) => label === fact.label)?.value ?? '').includes('／'))).map(({ label }) => label);
  if (!simulated) {
    // 已經缺這項：只能說「目前狀態」，無法分辨是哪一項缺口造成。
    return lost.length || split.length ? { kind: /** @type {const} */ ('current'), items: [...lost, ...split] } : { kind: /** @type {const} */ ('none'), items: [] };
  }
  if (lost.length) return { kind: /** @type {const} */ ('lost'), items: [...lost, ...split] };
  if (split.length) return { kind: /** @type {const} */ ('candidates'), items: split };
  return { kind: /** @type {const} */ ('none'), items: [] };
}

/** 出生時間敏感度：只整理各引擎既有的候選輸出，不另行推算。 @param {Entry[]} entries */
export function timeSensitivity(entries) {
  return entries.flatMap((entry) => {
    const facts = entry.reading.facts.filter(({ value }) => value.includes('／'));
    return facts.length ? [{ id: entry.id, name: entry.name, facts: facts.map(({ label, value }) => ({ label, values: value.split('／') })) }] : [];
  });
}

/** 各單元亮點：沿用各單元的偵測器與抽樣表，版本相同才顯示。每個體系最多一則，結果有候選時不取。
 * @param {import('../../core/contracts.js').Profile} profile @param {Entry[]} entries */
export async function unitHighlights(profile, entries) {
  const units = /** @type {const} */ (['bazi', 'ziwei', 'directions', 'astrology', 'human-design', 'sukuyodo', 'numerology', 'vedic', 'seven-luminaries', 'nine-star-ki', 'he-luo', 'qimen-lifetime']);
  const found = await Promise.all(units.map(async (unit) => {
    const entry = entries.find(({ id }) => id === unit);
    if (!entry || entry.reading.status !== 'ready') return [];
    try {
      const [{ detectors, highlightVersion, sampleChart }, { rarityTable }] = await Promise.all([
        import(`../${unit}/highlights.js`), import(`../${unit}/rarity.js`)]);
      const chart = await sampleChart(profile);
      if (!chart) return [];
      return pickChartHighlights(chart, detectors, rarityTable, highlightVersion, 1)
        .map(({ detector, found: finding, rarity }) => ({ unit, system: entry.name, route: entry.system.route, name: detector.name, title: finding.title, rarity }));
    } catch {
      return [];
    }
  }));
  return found.flat().sort((a, b) => a.rarity.rate - b.rarity.rate);
}

/** 整頁資料。 @param {BirthInput} birth */
export function buildOverview(birth) {
  const entries = readAll(birth);
  return {
    version: overviewVersion, mappingVersion, entries,
    missing: missingInputs(birth),
    topics: topicIndex(entries.map(({ id, name, reading }) => ({ id, name, reading }))),
    lineages: lineageGroups(entries),
    sensitivity: timeSensitivity(entries),
  };
}
/** @typedef {ReturnType<typeof buildOverview>} Overview */
