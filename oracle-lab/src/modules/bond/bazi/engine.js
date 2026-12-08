import { registerPairEngine } from '../../../core/bond-engines.js';
import { climateNeeds, schoolSources, tenGod } from '../../bazi/analysis.js';
import { calculateBazi } from '../../bazi/engine.js';
import { elementOf, elements } from '../../bazi/knowledge.js';
import { library } from '../../../core/chinese-calendar.js';
import { branchRelations, kindLines } from '../zodiac/knowledge.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {import('../../bazi/knowledge.js').Pillar} Pillar */
/** @typedef {import('../zodiac/knowledge.js').BranchRelation} BranchRelation */
/** @typedef {'a' | 'b'} Side */

export const positions = /** @type {const} */ (['年', '月', '日', '時']);
/** 傳統柱位象徵，只作位置說明，不據此推斷事件。 */
export const positionMeanings = ['祖上、早年環境', '父母兄弟、青年', '自身（日干）與配偶宮（日支）', '子女、晚年'];

export const stemCombos = /** @type {const} */ ([
  ['甲己', '土'], ['乙庚', '金'], ['丙辛', '水'], ['丁壬', '木'], ['戊癸', '火'],
]);

export const sources = [
  { label: '《淵海子平》（天干五合、地支刑沖合害、十神）', url: 'https://zh.wikisource.org/zh-hant/淵海子平' },
  { label: '《三命通會》卷二（地支刑沖合害諸論）', url: 'https://zh.wikisource.org/zh-hant/三命通會/卷二' },
  { label: '《窮通寶鑑》調候表', url: schoolSources.climate },
  { label: 'lunar-javascript 1.7.8（四柱、十神、藏干）', url: 'https://github.com/6tail/lunar-javascript/tree/v1.7.8' },
];

const ruleset = { id: 'bazi-cross-chart', version: '1.0.0', sources: sources.map(({ url }) => url) };

/** @typedef {{ kind: 'stem-combo' | 'same-stem'; name: string; basis: string; complete: null }} StemRelation */

/** 跨命盤的天干關係：五合與同干。只標示相合，不判定合化。 @param {string} x @param {string} y @returns {StemRelation[]} */
export function stemRelations(x, y) {
  if (x === y) return [{ kind: 'same-stem', name: `同干 ${x}`, basis: `雙方此位天干同為${x}。`, complete: null }];
  const combo = stemCombos.find(([pair]) => pair === x + y || pair === y + x);
  return combo ? [{ kind: 'stem-combo', name: `${combo[0]}相合`, complete: null,
    basis: `${combo[0]}為天干五合之一，傳統合化五行為${combo[1]}。這是兩張命盤之間的合，不等於任何一方本命盤內的合化。` }] : [];
}

/** 五行生剋，從 from 的角度描述。 @param {string} from @param {string} to */
export function elementRelation(from, to) {
  const offset = (elements.indexOf(/** @type {never} */ (to)) - elements.indexOf(/** @type {never} */ (from)) + 5) % 5;
  return [`${from}與${to}同類`, `${from}生${to}`, `${from}剋${to}`, `${to}剋${from}`, `${to}生${from}`][offset];
}

/** @param {Profile} profile @param {'same' | 'next'} zi */
function natal(profile, zi) {
  const result = calculateBazi(profile.birth, zi);
  const { pillars, candidates, dayMaster, counts, relations } = result.data;
  return {
    pillars: pillars.map((pillar) => pillar ? { ganzhi: pillar.ganzhi, stem: pillar.stem, branch: pillar.branch,
      stemElement: pillar.stemElement, branchElement: pillar.branchElement,
      hidden: library.LunarUtil.ZHI_HIDE_GAN[pillar.branch] } : null),
    candidates, dayMaster, counts,
    internal: relations.map(({ kind, positions: at, chars }) => ({ kind, positions: at, chars })),
    climate: climateNeeds(pillars),
    warnings: result.warnings.map(({ message }) => message),
    completeness: result.completeness,
  };
}

/** @typedef {ReturnType<typeof natal>} Natal */

/** 觀察者日主看對方每一柱的天干與藏干。 @param {Natal} viewer @param {Natal} target */
function tenGodsOf(viewer, target) {
  const master = viewer.dayMaster;
  if (!master) return null;
  return target.pillars.map((pillar, position) => pillar ? {
    position, stem: pillar.stem, tenGod: tenGod(master, pillar.stem),
    hidden: pillar.hidden.map((stem) => ({ stem, tenGod: tenGod(master, stem) })),
  } : null);
}

/** @param {Natal} owner @param {Natal} other */
function climateFound(owner, other) {
  if (!owner.climate) return null;
  return {
    stems: owner.climate.stems, supplemented: owner.climate.supplemented,
    shown: owner.climate.stems.map((stem) => ({ stem,
      stems: other.pillars.flatMap((pillar, i) => pillar?.stem === stem ? [`${positions[i]}干`] : []),
      hidden: other.pillars.flatMap((pillar, i) => pillar?.hidden.includes(stem) ? [`${positions[i]}支${pillar.branch}`] : []) })),
  };
}

/** @param {PairContext} context */
const ziOf = (context) => /** @type {'same' | 'next'} */ (context.settings.zi === 'next' ? 'next' : 'same');

/** @param {Profile} a @param {Profile} b @param {PairContext} context */
export function baziPair(a, b, context) {
  const zi = ziOf(context);
  const people = { a: natal(a, zi), b: natal(b, zi) };
  /** @type {{ layer: 'stem' | 'branch'; a: number; b: number; charA: string; charB: string; relations: (BranchRelation | StemRelation)[] }[]} */
  const cross = [];
  people.a.pillars.forEach((first, i) => people.b.pillars.forEach((second, j) => {
    if (!first || !second) return;
    const stems = stemRelations(first.stem, second.stem);
    if (stems.length) cross.push({ layer: 'stem', a: i, b: j, charA: first.stem, charB: second.stem, relations: stems });
    const branches = branchRelations(first.branch, second.branch, { selfPunishment: context.settings.selfPunishment !== false, subject: '此位地支' });
    if (branches.length) cross.push({ layer: 'branch', a: i, b: j, charA: first.branch, charB: second.branch, relations: branches });
  }));
  const [masterA, masterB] = [people.a.dayMaster, people.b.dayMaster];
  const dayMasters = masterA && masterB ? {
    a: masterA, b: masterB, aSeesB: tenGod(masterA, masterB), bSeesA: tenGod(masterB, masterA),
    elements: elementRelation(elementOf(masterA), elementOf(masterB)), stems: stemRelations(masterA, masterB),
  } : null;
  const contrast = elements.map((element, index) => ({ element, a: people.a.counts[index].count, b: people.b.counts[index].count }));
  return {
    zi, selfPunishment: context.settings.selfPunishment !== false, people, cross, dayMasters,
    tenGods: { aSeesB: tenGodsOf(people.a, people.b), bSeesA: tenGodsOf(people.b, people.a) },
    elements: contrast,
    climate: { a: climateFound(people.a, people.b), b: climateFound(people.b, people.a) },
  };
}

/** @typedef {ReturnType<typeof baziPair>} BaziPairData */

/** @param {number} a @param {number} b */
const at = (a, b) => `${positions[a]}↔${positions[b]}`;

export const baziPairEngine = registerPairEngine({
  id: 'oracle-lab.bond.bazi', system: '八字', version: '1.0.0', ruleset,
  // 十神有方向，每個方向各算各存。
  orderInvariant: false,
  requires: { time: 'preferred', place: 'none' },
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const data = baziPair(a, b, context);
    const partial = [data.people.a, data.people.b].some(({ completeness }) => completeness !== 'complete');
    const completeness = /** @type {'complete' | 'partial'} */ (partial ? 'partial' : 'complete');
    /** @type {RelationshipSignal[]} */
    const signals = data.cross.flatMap((link) => link.relations.map((relation) => ({
      id: `bazi:${link.layer}:${link.a}${link.b}:${relation.kind}:${'group' in relation ? relation.group ?? '' : ''}`,
      system: '八字', type: `${at(link.a, link.b)} ${relation.name}`, participants: /** @type {Side[]} */ (['a', 'b']),
      elements: [{ owner: /** @type {const} */ ('a'), key: `pillar.${link.a}.${link.layer}`, label: `A ${positions[link.a]}${link.layer === 'stem' ? '干' : '支'}${link.charA}` },
        { owner: /** @type {const} */ ('b'), key: `pillar.${link.b}.${link.layer}`, label: `B ${positions[link.b]}${link.layer === 'stem' ? '干' : '支'}${link.charB}` }],
      direction: /** @type {'shared' | 'mutual'} */ (relation.kind === 'same' || relation.kind === 'same-stem' ? 'shared' : 'mutual'),
      symmetric: true,
      line: relation.kind === 'stem-combo' ? 'complementary' : relation.kind === 'same-stem' ? 'shared' : kindLines[/** @type {BranchRelation} */ (relation).kind],
      topics: link.a === 2 || link.b === 2 ? ['general', 'affection', 'family'] : ['general'],
      basis: relation.basis, rulesetVersion: ruleset.version,
      raw: { layer: link.layer, positions: [link.a, link.b], chars: [link.charA, link.charB], kind: relation.kind,
        missing: 'missing' in relation ? relation.missing ?? null : null },
      knowledge: [`bazi.${relation.kind}`], limitations: ['跨命盤的合、三合、三會不等於本命盤內的合化或成局。'],
      completeness,
    })));
    for (const [side, viewer, list] of /** @type {const} */ ([['a', 'A', data.tenGods.aSeesB], ['b', 'B', data.tenGods.bSeesA]])) {
      if (!list) continue;
      const other = side === 'a' ? 'b' : 'a';
      for (const item of list) {
        if (!item) continue;
        signals.push({
          id: `bazi:ten-god:${side}:${item.position}`, system: '八字', type: `${viewer} 日主看 ${other.toUpperCase()} ${positions[item.position]}干 ${item.stem}：${item.tenGod}`,
          participants: [side, other], elements: [{ owner: side, key: 'pillar.2.stem', label: `${viewer} 日主` },
            { owner: other, key: `pillar.${item.position}.stem`, label: `${other.toUpperCase()} ${positions[item.position]}干${item.stem}` }],
          direction: side === 'a' ? 'a-to-b' : 'b-to-a', symmetric: false, line: 'one-way', topics: ['general', 'communication', 'living'],
          basis: `以${viewer}的日主對照對方天干的五行生剋與陰陽，得${item.tenGod}。藏干：${item.hidden.map(({ stem, tenGod: god }) => `${stem}${god}`).join('、')}。`,
          rulesetVersion: ruleset.version, raw: item, knowledge: [`bazi.ten-god.${item.tenGod}`],
          limitations: ['十神是以觀察者日主為參照的分類；交換觀察者，結果通常不同。'], completeness,
        });
      }
    }
    if (data.dayMasters) {
      const { a: ma, b: mb, aSeesB, bSeesA, elements: relation } = data.dayMasters;
      signals.push({
        id: 'bazi:day-masters', system: '八字', type: `日主 ${ma}・${mb}：${relation}`, participants: ['a', 'b'],
        elements: [{ owner: 'a', key: 'pillar.2.stem', label: `A 日主${ma}` }, { owner: 'b', key: 'pillar.2.stem', label: `B 日主${mb}` }],
        direction: 'mutual', symmetric: false, line: 'two-way', topics: ['general', 'affection', 'living'],
        basis: `A 日主${ma}（${elementOf(ma)}）看 B 日主為${aSeesB}；B 日主${mb}（${elementOf(mb)}）看 A 日主為${bSeesA}。五行：${relation}。`,
        rulesetVersion: ruleset.version, raw: data.dayMasters, knowledge: ['bazi.day-master'], limitations: [], completeness,
      });
    }
    /** @type {MissingInput[]} */
    const missing = [];
    for (const side of /** @type {const} */ (['a', 'b'])) {
      const person = data.people[side];
      if (!person.pillars[3]) missing.push({ participant: side, field: 'time', effect: '時柱不可用，時柱相關的跨盤關係與十神不列出。' });
      if (person.pillars.slice(0, 3).some((pillar) => !pillar)) {
        missing.push({ participant: side, field: 'time', effect: '出生日跨節氣或換日邊界，未確定的柱位只列候選，不參與比對。' });
      }
    }
    return {
      schemaVersion: /** @type {const} */ (1), system: '八字', engine: { id: 'oracle-lab.bond.bazi', version: '1.0.0' }, ruleset, context,
      natal: { a: data.people.a, b: data.people.b }, data, signals, missing,
      warnings: [...data.people.a.warnings.map((message) => ({ kind: /** @type {const} */ ('input'), code: 'a-natal', message: `A：${message}` })),
        ...data.people.b.warnings.map((message) => ({ kind: /** @type {const} */ ('input'), code: 'b-natal', message: `B：${message}` }))],
      sources: sources.map(({ label, url }) => `${label} ${url}`),
    };
  },
});

/** 十二時辰掃描用的代表時刻：各時辰中點前後的整點，子時取 00:00 避開換日口徑。 */
export const hourSamples = /** @type {const} */ ([
  ['子', '00:30'], ['丑', '02:00'], ['寅', '04:00'], ['卯', '06:00'], ['辰', '08:00'], ['巳', '10:00'],
  ['午', '12:00'], ['未', '14:00'], ['申', '16:00'], ['酉', '18:00'], ['戌', '20:00'], ['亥', '22:00'],
]);

/** 出生時間未知的一方：逐一代入十二時辰，統計涉及其時柱的跨盤關係出現在幾個時辰。只在記憶體計算，不存檔。
 * @param {Profile} a @param {Profile} b @param {PairContext} context @param {Side} side */
export function hourScan(a, b, context, side) {
  /** @type {Map<string, { label: string; layer: 'stem' | 'branch'; hours: string[] }>} */
  const found = new Map();
  let runs = 0;
  for (const [hour, value] of hourSamples) {
    const target = side === 'a' ? a : b;
    const filled = { ...target, birth: { ...target.birth, time: /** @type {Profile['birth']['time']} */ ({ precision: 'exact', value }) } };
    let data;
    try {
      data = side === 'a' ? baziPair(filled, b, context) : baziPair(a, filled, context);
    } catch {
      continue;
    }
    runs += 1;
    const other = side === 'a' ? 'b' : 'a';
    for (const link of data.cross) {
      if (link[side] !== 3) continue;
      const own = side === 'a' ? link.charA : link.charB;
      const theirs = side === 'a' ? link.charB : link.charA;
      for (const relation of link.relations) {
        // 以「對方哪一柱、什麼關係」為鍵，時柱的字隨時辰而變。
        const key = `${link.layer}:${link[other]}:${relation.kind}:${'group' in relation ? relation.group ?? '' : ''}:${theirs}`;
        const entry = found.get(key) ?? { label: `時${link.layer === 'stem' ? '干' : '支'}與對方${positions[link[other]]}${link.layer === 'stem' ? '干' : '支'}${theirs}：${relation.name}`, layer: link.layer, hours: [] };
        if (!entry.hours.includes(`${hour}（${own}）`)) entry.hours.push(`${hour}（${own}）`);
        found.set(key, entry);
      }
    }
  }
  return { side, runs, items: [...found.values()].sort((x, y) => y.hours.length - x.hours.length || x.label.localeCompare(y.label)) };
}

