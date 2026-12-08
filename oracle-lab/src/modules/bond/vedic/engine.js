import { registerPairEngine } from '../../../core/bond-engines.js';
import { calculateVedic, ruleset as natalRuleset } from '../../vedic/engine.js';
import { grahas, nakshatras, signs, sources as natalSources } from '../../vedic/knowledge.js';
import { ashtaKoota, gunas, kootaCombos, moonOptions, nadiIndex, nadis, vashya, vashyaOf, varna, varnaNames, yoniAnimals } from '../../vedic/koota.js';
import { kootaRules } from '../../../../vendor/mingyu/vedic-tables.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {import('../../vedic/engine.js').VedicChart} VedicChart */
/** @typedef {Pick<VedicChart, 'ascendant' | 'positions'>} Chart */
/** @typedef {import('../../vedic/koota.js').MoonOption} MoonOption */
/** @typedef {import('../../vedic/koota.js').KootaId} KootaId */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'symmetric' | 'a' | 'b'} Role 誰作傳統男方；symmetric 為不分角色 */

/** 八項配對：比較的對象、計分方式、方向性，以及文化背景說明。分數規則沿用生辰篇的 ashtaKoota。 */
export const kootas = /** @type {const} */ ([
  { id: 'varna', name: 'Varṇa', zh: '月座分組', max: 1, directed: true, basis: '兩人月亮星座的傳統四分組。',
    rule: '分角色時，男方組別不低於女方得 1 分；不分角色時同組才得分。',
    culture: '四分組沿用古代印度的社會階序名稱（Varṇa）。本頁只把它當成查表索引，呈現原始規則，不代表個人的價值、地位或能力。' },
  { id: 'vashya', name: 'Vaśya', zh: '月座類別', max: 2, directed: false, basis: '月亮星座的五種類別（四足、人相、水居、野獸、蠍類）；射手與摩羯分前後半。',
    rule: '依兩人的類別查 5×5 表，0–2 分。', culture: '傳統上描述誰較能影響、吸引對方，是古代婚配觀念的一部分。' },
  { id: 'tara', name: 'Tārā', zh: '月宿距離', max: 3, directed: false, basis: '從一人的出生月宿數到另一人的月宿，以九為一輪。',
    rule: '雙向各數一次；落在第 3、5、7 位不得分，其餘各得 1.5 分。', culture: '傳統以九種星宿吉凶分類看兩人的互動是否順利。' },
  { id: 'yoni', name: 'Yoni', zh: '月宿象徵', max: 4, directed: false, basis: '每個月宿對應的動物象徵（14 種）。',
    rule: '依兩種動物查 14×14 表，0–4 分。', culture: '原始規則與婚姻中的親密關係有關。本頁只列出動物象徵與查表分數，不對個人的身體或親密生活下任何判斷。' },
  { id: 'graha', name: 'Graha Maitrī', zh: '宮主關係', max: 5, directed: false, basis: '兩人月亮星座宮主星的自然友敵關係。',
    rule: '同一宮主或互為朋友 5 分；一友一中立 4 分；互為中立 3 分；一友一敵 1 分；一中立一敵 0.5 分；互為敵人 0 分。',
    culture: '傳統以行星之間的友敵關係比喻兩人的想法是否相近。' },
  { id: 'gana', name: 'Gaṇa', zh: '月宿性情', max: 6, directed: true, basis: '月宿的三種傳統性情：Deva、Manushya、Rakshasa。',
    rule: '依兩人的類別查表。分角色時用有方向的表，男方 Deva、女方 Rakshasa 得 1 分，反過來 0 分；不分角色時兩者都是 0 分。',
    culture: '三種性情是古籍中的分類名稱（字面為天人、凡人、羅剎），不是對個人品格的評價。' },
  { id: 'bhakoot', name: 'Bhakūṭa', zh: '月座宮距', max: 7, directed: false, basis: '兩人月亮星座互相數到對方是第幾宮。',
    rule: '互為 2／12、5／9、6／8 宮不得分，其餘得 7 分。宮主相同或相友時，傳統上可作緩解參考，但原分不改。',
    culture: '古籍把特定宮距連結到家庭、財務等婚後生活面向；本頁只呈現宮距與原始規則。' },
  { id: 'nadi', name: 'Nāḍī', zh: '月宿脈系', max: 8, directed: false, basis: '月宿依序分成三種脈系（初、中、末），每 9 宿循環三次。',
    rule: '兩人同一脈系 0 分，不同 8 分。同座異宿、同宿異座或同宿異足等情況，傳統上可作緩解參考，但原分不改。',
    culture: '傳統把同脈系連結到健康與子嗣。這是阿育吠陀式的古代觀念，不是醫學或遺傳判斷，本頁不作任何健康或生育的推論。' },
]);
/** @type {Record<KootaId, (typeof kootas)[number]>} */
export const kootaById = /** @type {never} */ (Object.fromEntries(kootas.map((item) => [item.id, item])));

export const usageNote = 'Ashtakoota（八項配對）的原始用途是傳統婚配評估，以兩人出生時月亮的位置查表計分。它不是為友情、家人、工作能力或團隊合作設計的，本頁也不把分數套用到這些關係。';
export const scoreNote = '總分 36 分，是八項原始分數的加總。傳統上常以 18 分作為婚配門檻，但各地流派對門檻、例外與抵銷的看法不同；本頁只呈現原始分數與規則，不判定適不適合。';
export const rawNotes = {
  /** @param {number} value */ varna: (value) => `第 ${value + 1} 組（${varnaNames[value]}）`,
  /** @param {number} value */ vashya: (value) => vashya[value],
  /** @param {number} value */ tara: (value) => `數到第 ${value} 位`,
  /** @param {number} value */ yoni: (value) => yoniAnimals[value],
  /** @param {string} value */ graha: (value) => grahas[/** @type {keyof typeof grahas} */ (value)]?.name ?? value,
  /** @param {number} value */ gana: (value) => gunas[value],
  /** @param {number} value */ bhakoot: (value) => `第 ${value} 宮`,
  /** @param {number} value */ nadi: (value) => nadis[value],
};

export const sources = [
  { label: 'Mingyu 82cedc7：Ashta Koota 查表（MIT）', url: natalSources[0].url },
  { label: 'Bṛhat Saṃhitā：出生月宿', url: natalSources.find(({ name }) => name.includes('出生月宿'))?.url ?? '' },
  { label: 'Swiss Ephemeris：Lahiri 恆星黃道', url: natalSources.find(({ name }) => name.includes('Swiss'))?.url ?? '' },
];
const ruleset = { id: 'ashtakoota-mingyu', version: '1.0.0', sources: sources.map(({ url }) => url) };
/** @type {Record<Role, import('../../vedic/koota.js').KootaDirection>} */
const directionOf = { symmetric: 'symmetric', a: 'first', b: 'second' };

/** 月亮的文字描述。 @param {MoonOption} moon */
export const moonLabel = (moon) => `${signs[moon.sign]}・${nakshatras[moon.nakshatra].name} 第 ${moon.pada} 足`;

/** 一個人的本命資料：沿用生辰篇的 calculateVedic，出生時間的處理與生辰篇一致。
 * @param {Profile} profile */
export function natalVedic(profile) {
  try {
    const result = calculateVedic(profile.birth);
    const moons = moonOptions(result);
    if (result.kind === 'chart') {
      // 只保留畫宮格需要的上升與星體位置；不帶 UTC 時刻與大運起訖日，以免匯出時透露出生時間。
      const { ascendant, positions } = result.charts[0];
      return { status: /** @type {const} */ ('ready'), precision: profile.birth.time.precision, chart: /** @type {Chart | null} */ ({ ascendant, positions }), charts: result.charts.length, moons,
        note: result.charts.length < 2 ? '' : moons.length > 1
          ? (result.repeatedTime ? '出生地時鐘回撥，這個時間對應兩個時點，月亮位置不同。' : '出生分鐘內月亮換宿或換足，列出分鐘兩端。')
          : '出生分鐘內其他點換宿或換足，月亮不變，配對不受影響。' };
    }
    return { status: /** @type {const} */ ('candidates'), precision: profile.birth.time.precision, chart: /** @type {Chart | null} */ (null), charts: 0, moons,
      note: `出生時間${profile.birth.time.precision === 'approximate' ? '是約略值' : '未知'}，和生辰篇相同，以整個出生日計算月亮：可能落在 ${moons.length} 個位置。命盤的上升與宮位不計算。` };
  } catch (error) {
    return { status: /** @type {const} */ ('unavailable'), precision: profile.birth.time.precision, chart: /** @type {Chart | null} */ (null), charts: 0,
      moons: /** @type {MoonOption[]} */ ([]), note: error instanceof Error ? error.message : '印度占星無法計算。' };
  }
}

/** @typedef {ReturnType<typeof natalVedic>} NatalVedic */

/** 各項分數的原始資料：兩人的類別、雙向距離等，以 a／b 欄位記錄，交換時對調。
 * @param {MoonOption} a @param {MoonOption} b */
export function rawFor(a, b) {
  const points = ashtaKoota(a, b, 'symmetric').points;
  return Object.fromEntries(points.map(({ id, raw }) => [id, raw]));
}

/** @param {Profile} a @param {Profile} b @param {Role} role */
export function vedicPair(a, b, role) {
  const natal = { a: natalVedic(a), b: natalVedic(b) };
  const direction = directionOf[role];
  const { combos, ranges, total } = kootaCombos(natal.a.moons, natal.b.moons, direction);
  return { role, natal, combos, ranges, total };
}

/** @typedef {ReturnType<typeof vedicPair>} VedicPairData */

/** @param {string} text @param {Role} role */
const roleText = (text, role) => role === 'symmetric' ? text : `${text}（以 ${role.toUpperCase()} 作傳統男方）`;

export const vedicPairEngine = registerPairEngine({
  id: 'oracle-lab.bond.vedic', system: '印度占星', version: '1.0.0', ruleset,
  // Varṇa 與 Gaṇa 分角色時有方向，所以兩個順序分開計算與快取；角色設定也是快取鍵的一部分。
  orderInvariant: false,
  requires: { time: 'preferred', place: 'none' },
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const role = /** @type {Role} */ (['a', 'b'].includes(String(context.settings.role)) ? context.settings.role : 'symmetric');
    const data = vedicPair(a, b, role);
    const count = data.combos.length;
    const uncertain = count > 1;
    const completeness = /** @type {'complete' | 'candidates' | 'unavailable'} */ (!count ? 'unavailable' : uncertain ? 'candidates' : 'complete');
    const first = data.combos[0];
    /** @type {RelationshipSignal[]} */
    const signals = !first ? [] : kootas.map((koota, index) => {
      const range = data.ranges[index];
      const fixed = range.min === range.max;
      const directed = koota.directed && role !== 'symmetric';
      const describe = (/** @type {unknown} */ value) => /** @type {(value: never) => string} */ (rawNotes[koota.id])(/** @type {never} */ (value));
      // 候選組合中每一方可能的原始值，全部列出，不只取第一組。
      const values = (/** @type {Side} */ side) => [...new Set(data.combos.map(({ points }) => describe(points[index].raw[side])))].join(' 或 ');
      return {
        id: `vedic:koota:${koota.id}:${role}`, system: '印度占星',
        type: roleText(`${koota.name} ${koota.zh} ${fixed ? range.min : `${range.min}–${range.max}`}／${koota.max}`, role),
        participants: directed ? [role, role === 'a' ? 'b' : 'a'] : ['a', 'b'],
        elements: [{ owner: 'a', key: `moon.${koota.id}`, label: `A ${values('a')}` }, { owner: 'b', key: `moon.${koota.id}`, label: `B ${values('b')}` }],
        direction: directed ? (role === 'a' ? 'a-to-b' : 'b-to-a') : 'mutual', symmetric: !directed, line: directed ? 'one-way' : 'symmetric',
        topics: ['affection', 'family'],
        basis: `${koota.basis}${koota.rule}${fixed ? '' : `出生時間不確定，${count} 組候選的分數在 ${range.min}–${range.max} 之間。`}`,
        rulesetVersion: ruleset.version,
        raw: { category: 'koota', koota: koota.id, score: fixed ? range.min : null, min: range.min, max: koota.max, candidateMax: range.max, exception: [...new Set(data.combos.map(({ points }) => points[index].exception).filter(Boolean))].join(' ') },
        knowledge: [`vedic.koota.${koota.id}`],
        limitations: [usageNote, koota.culture, ...(fixed ? [] : ['分數隨出生時間的候選而不同，未確定。'])],
        completeness: fixed ? (uncertain ? 'complete' : completeness) : 'candidates',
      };
    });
    if (data.total) {
      const fixed = data.total.min === data.total.max;
      signals.push({
        id: `vedic:total:${data.role}`, system: '印度占星',
        type: roleText(`Ashtakoota 總分 ${fixed ? data.total.min : `${data.total.min}–${data.total.max}`}／36`, data.role),
        participants: ['a', 'b'], elements: [], direction: 'mutual', symmetric: true, line: 'symmetric', topics: ['affection', 'family'],
        basis: scoreNote, rulesetVersion: ruleset.version,
        raw: { category: 'total', score: fixed ? data.total.min : null, min: data.total.min, max: 36, candidateMax: data.total.max },
        knowledge: ['vedic.koota.total'], limitations: [usageNote], completeness: fixed ? (uncertain ? 'complete' : completeness) : 'candidates',
      });
    }
    /** @type {MissingInput[]} */
    const missing = /** @type {const} */ (['a', 'b']).flatMap(/** @returns {MissingInput[]} */ (side) => {
      const person = data.natal[side];
      if (person.status === 'unavailable') return [{ participant: side, field: /** @type {const} */ ('place'), effect: person.note }];
      if (person.status === 'candidates') return [{ participant: side, field: /** @type {const} */ ('time'), effect: person.note }];
      if (person.chart && !person.chart.ascendant) return [{ participant: side, field: /** @type {const} */ ('coordinates'), effect: '沒有出生地經緯度：命盤沒有上升與宮位。月亮與八項配對不受影響。' }];
      return [];
    });
    return {
      schemaVersion: /** @type {const} */ (1), system: '印度占星', engine: { id: 'oracle-lab.bond.vedic', version: '1.0.0' }, ruleset, context,
      natal: { a: data.natal.a, b: data.natal.b }, data, signals, missing,
      warnings: uncertain ? [{ kind: /** @type {const} */ ('input'), code: 'moon-candidates', message: `至少一人的月亮位置未確定，共 ${count} 組組合；分數以範圍表示，不挑一組冒充確定結果。` }] : [],
      sources: [...sources.map(({ label, url }) => `${label} ${url}`), `本命引擎 oracle-lab.vedic・${natalRuleset.id} ${natalRuleset.version}`],
    };
  },
});

export { gunas, kootaRules, nadiIndex, nadis, signs, nakshatras, vashyaOf, varna, varnaNames, yoniAnimals, vashya, grahas };
