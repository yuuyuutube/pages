import { registerPairEngine } from '../../../core/bond-engines.js';
import { combine, decodeKin, natalFor, oracleFor, personalYear, wavespell } from '../../maya/dreamspell/engine.js';
import { references as natalReferences, seals, tones } from '../../maya/dreamspell/knowledge.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {import('../../maya/dreamspell/engine.js').Kin} Kin */
/** @typedef {'a' | 'b'} Side */

export const references = [
  ...natalReferences,
  { name: 'Foundation for the Law of Time · Book of Kin（銀河啟動之門）', url: 'http://lawoftime.org/timeshipearth/bookofkin.html' },
];

export const ruleset = {
  id: 'dreamspell-pair', version: '1.0.0',
  natal: 'maya-modern-dreamspell 1.0.0：1987-07-26 = Kin 34；2 月 29 日出生以當地正午為界取 2 月 28 日或 3 月 1 日，約略時間取前後 30 分鐘。',
  combination: '合盤 Kin：兩人的出生 Kin 相加，折回 1–260（與生辰篇的雙人合 Kin 相同）。合盤的五方神諭與波符用同一套通用規則推出。',
  oracle: '五方神諭：指引與主印記同調性，圖騰依調性推算；支持與挑戰與主印記同調性，圖騰分別為 19 減圖騰、圖騰加 10；隱藏推動的 Kin 與主印記相加為 261。',
  portal: '銀河啟動之門（GAP）：Tzolkin 上固定的 52 個 Kin，依 Law of Time 的 Book of Kin 標示。',
  annual: '個人年：從生日（閏日出生沿用替代日）換年，每年加 105 Kin。',
  sources: references.map(({ url }) => url),
};

export const dreamspellNote = 'Dreamspell（十三月亮曆）是 José Argüelles 於 1987 年提出的現代系統，不是古代瑪雅曆法；它的 Kin 序與歷史上的 Tzolk’in 日序不同。';
export const symbolNote = '支持、挑戰、指引、隱藏推動是 Dreamspell 的象徵對照，用來比較兩人的主題，不是合不合的判斷。';

/** Book of Kin 標示為 galactic activation portal 的 52 個 Kin，以 Kin 與 261−Kin 成對對稱。 */
export const portals = new Set([1, 20, 22, 39, 43, 50, 51, 58, 64, 69, 72, 77, 85, 88, 93, 96,
  106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155,
  165, 168, 173, 176, 184, 189, 192, 197, 203, 210, 211, 218, 222, 239, 241, 260]);
export const isPortal = (/** @type {number} */ kin) => portals.has(kin);

/** Tzolkin 矩陣：13 欄（每欄 20 個 Kin），列是圖騰 1–20。 @param {number} kin */
export const matrixCell = (kin) => ({ column: Math.floor((kin - 1) / 20), row: (kin - 1) % 20 });

/** 兩個 Kin 之間的關係，依 Dreamspell 五方神諭與同 Kin、同圖騰、同調性、同波符。
 * guide-of-first：第二人的圖騰是第一人的指引；guide-of-second 反之。
 * @param {Kin} first @param {Kin} second */
export function kinRelations(first, second) {
  const one = oracleFor(first);
  const two = oracleFor(second);
  return /** @type {RelationId[]} */ ([
    first.kin === second.kin && 'same-kin',
    first.kin !== second.kin && first.seal === second.seal && 'same-seal',
    first.kin !== second.kin && first.tone === second.tone && 'same-tone',
    first.kin !== second.kin && wavespell(first).order === wavespell(second).order && 'same-wave',
    first.kin !== second.kin && first.color === second.color && first.seal !== second.seal && 'same-color',
    one.analog.seal === second.seal && 'analog',
    one.antipode.seal === second.seal && 'antipode',
    one.occult.kin === second.kin && 'occult',
    one.guide.seal === second.seal && first.kin !== second.kin && 'guide-of-first',
    two.guide.seal === first.seal && first.kin !== second.kin && 'guide-of-second',
  ].filter((item) => typeof item === 'string'));
}

/** @typedef {'same-kin' | 'same-seal' | 'same-tone' | 'same-wave' | 'same-color' | 'analog' | 'antipode' | 'occult' | 'guide-of-first' | 'guide-of-second'} RelationId */

/** 關係說明：名稱不寫 A/B，方向由訊號的 direction 表示。 @type {Record<RelationId, { name: string; text: string; topics: string[] }>} */
export const relationInfo = {
  'same-kin': { name: '同一 Kin', text: '兩人的出生 Kin 相同，圖騰與調性都一樣，五方神諭也完全相同。', topics: ['general'] },
  'same-seal': { name: '同圖騰', text: '兩人的太陽圖騰相同，調性不同：同一個主題以不同的方式展開。', topics: ['general'] },
  'same-tone': { name: '同調性', text: '兩人的銀河調性相同：處理主題的方式相近，主題不同。', topics: ['general'] },
  'same-wave': { name: '同波符', text: '兩人的 Kin 落在同一組十三日波符裡，位置不同。', topics: ['general'] },
  'same-color': { name: '同色家族', text: '兩人的圖騰同一顏色（紅、白、藍、黃），圖騰不同。', topics: ['general'] },
  analog: { name: '支持', text: '一方的圖騰是另一方五方神諭中的支持（類比）圖騰，兩人互為支持。Dreamspell 用它觀察可以互補或協力的地方。', topics: ['cooperation'] },
  antipode: { name: '挑戰', text: '一方的圖騰是另一方五方神諭中的挑戰（對立）圖騰，兩人互為挑戰。Dreamspell 用它閱讀做法上的張力。', topics: ['friction', 'difference'] },
  occult: { name: '隱藏推動', text: '兩人的 Kin 相加為 261，互為五方神諭中的隱藏推動（神秘）。Dreamspell 用它探索較不明顯的資源。', topics: ['difference'] },
  'guide-of-first': { name: '指引', text: '一方的圖騰是另一方五方神諭中的指引（引導）圖騰。指引由對方的調性決定，所以這個關係有方向，不一定互相成立。', topics: ['communication'] },
  'guide-of-second': { name: '指引', text: '一方的圖騰是另一方五方神諭中的指引（引導）圖騰。指引由對方的調性決定，所以這個關係有方向，不一定互相成立。', topics: ['communication'] },
};

/** 匯出與畫面用的 Kin 摘要（不含日期）。 @param {Kin} node */
export function kinSummary(node) {
  const oracle = oracleFor(node);
  const wave = wavespell(node);
  return {
    ...node, sealName: seals[node.seal - 1].name, toneName: tones[node.tone - 1].name, portal: isPortal(node.kin),
    oracle: { guide: oracle.guide.kin, analog: oracle.analog.kin, antipode: oracle.antipode.kin, occult: oracle.occult.kin },
    wave: { order: wave.order, name: wave.name, firstKin: wave.days[0].kin, day: wave.day },
  };
}

/** @typedef {ReturnType<typeof kinSummary>} KinSummary */

/** 一個人的出生 Kin 候選。只保留候選名稱與 Kin，不保留出生日期。 @param {Profile} profile */
export function natalKins(profile) {
  try {
    const natal = natalFor(profile.birth);
    return {
      status: /** @type {const} */ ('ready'), leap: natal.leap, natal,
      // 候選名稱不寫替代日期，以免匯出時透露生日；畫面上的完整說明由 view 從生辰卡現算。
      candidates: natal.candidates.map(({ signature }, i) => ({ label: natal.leap ? `閏日候選 ${i + 1}` : '出生當日', kin: kinSummary(signature) })),
      note: profile.birth.date.calendar === 'lunar' ? '生辰卡是農曆，和生辰篇相同，以共用曆表換算成公曆後取 Kin。' : '',
    };
  } catch (error) {
    return { status: /** @type {const} */ ('unavailable'), note: error instanceof Error ? error.message : '這張生辰卡的日期無效。' };
  }
}

/** @param {string | null} referenceDate */
export function referenceOf(referenceDate) {
  if (referenceDate && /^\d{4}-\d{2}-\d{2}$/.test(referenceDate)) return referenceDate;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/** @param {Profile} a @param {Profile} b @param {string} reference */
export function galacticPair(a, b, reference) {
  const read = { a: natalKins(a), b: natalKins(b) };
  /** @param {ReturnType<typeof natalKins>} item */
  const publicNatal = (item) => item.status === 'ready' ? { status: item.status, leap: item.leap, candidates: item.candidates, note: item.note } : item;
  const natal = { a: publicNatal(read.a), b: publicNatal(read.b) };
  const combos = [];
  if (read.a.status === 'ready' && read.b.status === 'ready') {
    const [x, y] = [read.a, read.b];
    for (const [ia, first] of x.natal.candidates.entries()) {
      for (const [ib, second] of y.natal.candidates.entries()) {
        const merged = combine(first.signature, second.signature);
        const yearA = personalYear(x.natal, first, reference);
        const yearB = personalYear(y.natal, second, reference);
        combos.push({
          ia, ib, a: first.signature.kin, b: second.signature.kin, merged: kinSummary(merged),
          relations: kinRelations(first.signature, second.signature),
          // 個人年只留 Kin，不留年齡與換年日期（會透露生日）。
          annual: {
            a: yearA ? yearA.signature.kin : null, b: yearB ? yearB.signature.kin : null,
            merged: yearA && yearB ? combine(yearA.signature, yearB.signature).kin : null,
            relations: yearA && yearB ? kinRelations(yearA.signature, yearB.signature) : [],
          },
        });
      }
    }
  }
  return { reference, natal, combos };
}

/** @typedef {ReturnType<typeof galacticPair>} GalacticPairData */
/** @typedef {GalacticPairData['combos'][number]} Combo */
/** @typedef {Extract<GalacticPairData['natal']['a'], { status: 'ready' }>} ReadyNatal */

/** @param {RelationId} id */
const flipRelation = (id) => id === 'guide-of-first' ? 'guide-of-second' : id === 'guide-of-second' ? 'guide-of-first' : id;

/** 交換 A/B：雙方候選、組合兩側與引導方向對調；合盤 Kin 對稱不變。 @param {GalacticPairData} data @returns {GalacticPairData} */
export function swapPair(data) {
  return {
    ...data, natal: { a: data.natal.b, b: data.natal.a },
    combos: data.combos.map((combo) => ({
      ...combo, ia: combo.ib, ib: combo.ia, a: combo.b, b: combo.a, relations: combo.relations.map(flipRelation),
      annual: { ...combo.annual, a: combo.annual.b, b: combo.annual.a, relations: combo.annual.relations.map(flipRelation) },
    })),
  };
}

export const galacticPairEngine = registerPairEngine({
  id: 'oracle-lab.bond.galactic', system: 'Dreamspell', version: '1.0.0', ruleset,
  // 合盤 Kin 與大部分關係對稱；只有引導有方向，交換時由 swapData 對調。
  orderInvariant: true,
  requires: { time: 'none', place: 'none' },
  /** @param {unknown} value */
  swapData: (value) => swapPair(/** @type {GalacticPairData} */ (value)),
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const reference = referenceOf(context.referenceDate);
    const data = galacticPair(a, b, reference);
    const total = data.combos.length;
    const candidates = total > 1;
    /** @type {RelationshipSignal[]} */
    const signals = [];
    const common = { system: 'Dreamspell', rulesetVersion: ruleset.version };
    /** 在所有候選組合都成立才算確定。 @param {number} count */
    const completeness = (count) => /** @type {'complete' | 'candidates'} */ (count === total ? 'complete' : 'candidates');
    const partial = (/** @type {number} */ count) => count === total ? [] : [`只在 ${count}／${total} 組候選中成立。`];
    if (total) {
      const kinsOf = (/** @type {Side} */ side) => [...new Set(data.combos.map((combo) => combo[side]))];
      const kinText = (/** @type {number[]} */ list) => list.map((kin) => `Kin ${kin} ${decodeKin(kin).label}`).join(' 或 ');
      // 本命關係：每種關係一個訊號，記下成立的候選組合。
      for (const id of /** @type {RelationId[]} */ (Object.keys(relationInfo))) {
        const indices = data.combos.flatMap((combo, i) => combo.relations.includes(id) ? [i] : []);
        if (!indices.length) continue;
        const info = relationInfo[id];
        const direction = id === 'guide-of-first' ? 'b-to-a' : id === 'guide-of-second' ? 'a-to-b' : 'mutual';
        signals.push({
          ...common, id: `galactic:${id}`, type: info.name, participants: id === 'guide-of-first' ? ['b', 'a'] : ['a', 'b'],
          elements: [{ owner: 'a', key: `kin.${kinsOf('a').join('|')}`, label: kinText(kinsOf('a')) }, { owner: 'b', key: `kin.${kinsOf('b').join('|')}`, label: kinText(kinsOf('b')) }],
          direction, symmetric: direction === 'mutual', line: id.startsWith('same') ? 'shared' : id === 'antipode' ? 'different' : id === 'analog' ? 'complementary' : direction === 'mutual' ? 'symmetric' : 'one-way',
          topics: info.topics, basis: `${info.text}${ruleset.oracle}`,
          raw: { category: 'natal', relation: id, candidates: indices }, knowledge: [`dreamspell.oracle.${id}`],
          limitations: [dreamspellNote, symbolNote, ...partial(indices.length)], completeness: completeness(indices.length),
        });
      }
      // 合盤 Kin。
      const mergedKins = [...new Set(data.combos.map((combo) => combo.merged.kin))];
      signals.push({
        ...common, id: 'galactic:merged', type: `合盤 Kin ${mergedKins.map((kin) => `${kin} ${decodeKin(kin).label}`).join(' 或 ')}`,
        participants: ['a', 'b'], elements: mergedKins.map((kin) => ({ owner: /** @type {const} */ ('both'), key: `kin.${kin}`, label: `合盤 Kin ${kin}` })),
        direction: 'shared', symmetric: true, line: 'shared', topics: ['general'],
        basis: ruleset.combination, raw: { category: 'merged', kins: mergedKins }, knowledge: ['dreamspell.combination'],
        limitations: [dreamspellNote, '合盤 Kin 是 Dreamspell 的組合規則，表示兩人一起時的象徵印記，不改寫各自的本命 Kin。', ...(mergedKins.length > 1 ? ['候選不同，合盤 Kin 也不同。'] : [])],
        completeness: mergedKins.length > 1 ? 'candidates' : 'complete',
      });
      // 銀河啟動之門：誰的 Kin、合盤 Kin 是不是 GAP。
      /** @type {[string, Side | 'both', number[]][]} */
      const portalItems = [['a', 'a', kinsOf('a')], ['b', 'b', kinsOf('b')], ['merged', 'both', mergedKins]];
      for (const [key, owner, list] of portalItems) {
        const hits = list.filter(isPortal);
        if (!hits.length) continue;
        signals.push({
          ...common, id: `galactic:portal:${key}`, type: key === 'merged' ? `合盤 Kin 是銀河啟動之門（Kin ${hits.join('、')}）` : `一方的出生 Kin 是銀河啟動之門（Kin ${hits.join('、')}）`,
          participants: owner === 'both' ? ['a', 'b'] : [owner], elements: hits.map((kin) => ({ owner, key: `kin.${kin}`, label: `GAP Kin ${kin}` })),
          direction: owner === 'both' ? 'shared' : 'none', symmetric: owner === 'both', line: 'symmetric', topics: ['general'],
          basis: ruleset.portal, raw: { category: 'portal', key, kins: hits }, knowledge: ['dreamspell.portal'],
          limitations: [dreamspellNote, ...(hits.length < list.length ? ['只在部分候選中成立。'] : [])], completeness: hits.length < list.length ? 'candidates' : 'complete',
        });
      }
      // 個人年比較：參考日當年的兩個個人年 Kin，以及兩者之間的關係。
      const first = data.combos[0].annual;
      if (first.a !== null && first.b !== null) {
        const relations = /** @type {RelationId[]} */ (Object.keys(relationInfo)).filter((id) => data.combos.every((combo) => combo.annual.relations.includes(id)));
        const annualKins = (/** @type {'a' | 'b' | 'merged'} */ key) => [...new Set(data.combos.map((combo) => combo.annual[key]))];
        signals.push({
          ...common, id: 'galactic:annual', type: `${reference.slice(0, 4)} 年個人年${relations.length ? `：${[...new Set(relations.map((id) => relationInfo[id].name))].join('、')}` : '比較'}`,
          participants: ['a', 'b'],
          elements: [{ owner: 'a', key: 'annual', label: `個人年 Kin ${annualKins('a').join(' 或 ')}` }, { owner: 'b', key: 'annual', label: `個人年 Kin ${annualKins('b').join(' 或 ')}` }],
          direction: relations.some((id) => id.startsWith('guide')) ? 'none' : relations.length ? 'mutual' : 'none', symmetric: true, line: 'symmetric', topics: ['living'],
          basis: `${ruleset.annual}兩人每年都加 105 Kin，所以個人年 Kin 的差固定，合盤個人年每年加 210 Kin。`,
          raw: { category: 'annual', reference, relations, merged: annualKins('merged') }, knowledge: ['dreamspell.annual'],
          limitations: [dreamspellNote, symbolNote], completeness: candidates ? 'candidates' : 'complete',
        });
      }
    }
    /** @type {MissingInput[]} */
    const missing = /** @type {const} */ (['a', 'b']).flatMap((side) => data.natal[side].status === 'unavailable'
      ? [{ participant: side, field: /** @type {const} */ ('gregorian-date'), effect: data.natal[side].note }] : []);
    return {
      schemaVersion: /** @type {const} */ (1), system: 'Dreamspell', engine: { id: 'oracle-lab.bond.galactic', version: '1.0.0' }, ruleset, context,
      natal: { a: data.natal.a, b: data.natal.b }, data, signals, missing,
      warnings: [
        { kind: /** @type {const} */ ('input'), code: 'dreamspell-modern', message: dreamspellNote },
        ...(candidates ? [{ kind: /** @type {const} */ ('input'), code: 'leap-candidates', message: '至少一人是 2 月 29 日出生且時間跨過正午，出生 Kin 有兩個候選，每組分開計算。' }] : []),
      ],
      sources: [...references.map(({ name, url }) => `${name} ${url}`), '本命引擎 maya-modern-dreamspell 1.0.0'],
    };
  },
});

/** 從參考日起連續幾年的個人年對照：每過一個生日加 105 Kin，所以第 n 年就是參考日個人年加 105n。
 * 只回傳 Kin 與關係，不含年齡或換年日期。 @param {Combo['annual']} annual @param {number} [count] */
export function annualSeries(annual, count = 13) {
  if (annual.a === null || annual.b === null) return [];
  const [a, b] = [annual.a, annual.b];
  return Array.from({ length: count }, (_, offset) => {
    const [x, y] = [decodeKin(a + 105 * offset), decodeKin(b + 105 * offset)];
    return { offset, a: x.kin, b: y.kin, merged: combine(x, y).kin, relations: kinRelations(x, y) };
  });
}

/** 對任一個 Kin，260 個 Kin 中只有一個符合的關係（同 Kin、隱藏推動），畫面上另外標示。 */
export const rareRelations = /** @type {RelationId[]} */ (['same-kin', 'occult']);

/** 合盤算式：兩個 Kin 相加，超過 260 時折回。 @param {number} x @param {number} y */
export function mergeFormula(x, y) {
  const merged = decodeKin(x + y).kin;
  return { text: `${x} ＋ ${y} → ${merged}`, sum: x + y, merged, wrapped: x + y > 260, portal: isPortal(merged) };
}
