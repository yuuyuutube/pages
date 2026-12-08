/** 罕見度共用工具：固定種子的隨機生日、抽樣表查詢與文字。
 * 罕見度只描述「隨機生日出現這個結構的比例」，不是吉凶、強弱或相合程度。
 * 各單元在自己的 highlights.js 定義偵測器，scripts/unit-rarity.mjs 用同一個引擎抽樣。 */

/** @typedef {{ title: string; value?: number; detail?: string; target?: string }} Finding */
/** @template Chart @typedef {{ id: string; name: string; mode: 'flag' | 'at-least'; find: (chart: Chart) => Finding | null }} Detector */
/** 抽樣結果：flag 記出現次數，at-least 記數值分布。樣本數以 pairs 表示（單人單元為「張」）。
 * @typedef {{ version: string; pairs: number; seed: number; range: [string, string]; note: string;
 *   counts: Record<string, number>; histograms: Record<string, Record<string, number>> }} RarityTable */

export const samplingRange = /** @type {[string, string]} */ (['1950-01-01', '2009-12-31']);
export const samplingSeed = 20261208;
/** 單人與雙人亮點共用的門檻：抽樣比例高於此值的結構不列為亮點。 */
export const highlightCeiling = .35;

/** mulberry32：固定種子，重跑得到相同樣本。 @param {number} seed */
export function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 抽樣用的虛構生辰卡：日期在範圍內均勻、時間在一天內均勻、地點固定臺北、傳統排盤參數隨機。
 * @param {() => number} random @param {number} index */
export function sampleProfile(random, index) {
  const start = Date.parse(`${samplingRange[0]}T00:00:00Z`);
  const days = Math.round((Date.parse(`${samplingRange[1]}T00:00:00Z`) - start) / 86400000) + 1;
  const date = new Date(start + Math.floor(random() * days) * 86400000).toISOString().slice(0, 10);
  const minutes = Math.floor(random() * 1440);
  const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  return {
    schemaVersion: /** @type {1} */ (1), createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
    id: `sample-${index}`, nickname: `樣本 ${index}`, tags: ['fiction'],
    birth: {
      date: { calendar: /** @type {'gregorian'} */ ('gregorian'), date },
      time: { precision: /** @type {'exact'} */ ('exact'), value: time },
      place: { country: '台灣', city: '臺北市', timeZone: 'Asia/Taipei', latitude: 25.0375, longitude: 121.5637 },
      traditionalParameter: /** @type {'female' | 'male'} */ (random() < .5 ? 'female' : 'male'),
    },
  };
}

export const samplingNote = `${samplingRange[0]}～${samplingRange[1]} 均勻抽取生日，出生時間在一天內均勻抽取，地點固定臺北，傳統排盤參數隨機。只統計確定的結果。`;

/** @param {{ id: string; mode: 'flag' | 'at-least' }} detector @param {{ value?: number }} found @param {RarityTable} table */
export function rarityOf(detector, found, table) {
  const hits = detector.mode === 'flag' ? table.counts[detector.id] ?? 0
    : Object.entries(table.histograms[detector.id] ?? {}).reduce((sum, [value, count]) => sum + (Number(value) >= (found.value ?? 0) ? count : 0), 0);
  return { hits, pairs: table.pairs, rate: hits / table.pairs };
}

/** 單人命盤的亮點：依抽樣比例由低到高取前幾則，比例過高者不列入。版本不符時不顯示。
 * @template Chart @param {Chart} chart @param {Detector<Chart>[]} detectors @param {RarityTable} table @param {string} version @param {number} [limit] */
export function pickChartHighlights(chart, detectors, table, version, limit = 3) {
  if (table.version !== version) return [];
  return detectors.flatMap((detector) => {
    let found = null;
    try { found = detector.find(chart); } catch { found = null; }
    return found ? [{ detector, found, rarity: rarityOf(detector, found, table) }] : [];
  }).filter(({ rarity }) => rarity.rate <= highlightCeiling).sort((x, y) => x.rarity.rate - y.rarity.rate).slice(0, limit);
}

/** @param {{ hits: number; pairs: number; rate: number }} rarity @param {string} [unit] */
export function rarityText({ hits, pairs, rate }, unit = '對') {
  if (!hits) return `抽樣 ${pairs.toLocaleString('en-US')} ${unit}中未出現`;
  if (hits < 10) return `抽樣 ${pairs.toLocaleString('en-US')} ${unit}中只有 ${hits} ${unit}`;
  const every = 1 / rate;
  return `約每 ${every < 10 ? every.toFixed(1).replace(/\.0$/, '') : Math.round(every)} ${unit}有 1 ${unit}`;
}

/** 比例條寬度：開根號讓少見與常見的差別看得出來。 @param {{ rate: number; pairs: number }} rarity */
export const meterWidth = ({ rate, pairs }) => Math.max(2, Math.min(100, Math.sqrt(Math.max(rate, 1 / pairs)) * 100));
