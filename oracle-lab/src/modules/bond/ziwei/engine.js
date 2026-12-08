import { registerPairEngine } from '../../../core/bond-engines.js';
import { branchOrder, calculateZiwei, hourWindows, threeSidesAndOpposite } from '../../ziwei/engine.js';
import { knowledgeSource, palaceLabel } from '../../ziwei/knowledge.js';
import { sihuaSchool, sihuaSchools } from '../../ziwei/sihua.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'data' | 'overlay'} Category */

/** 十二宮的標準順序（命宮起逆時針）。 */
export const palaceNames = ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '交友', '官祿', '田宅', '福德', '父母'];
export const majorStars = ['紫微', '天機', '太陽', '武曲', '天同', '廉貞', '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍'];

/** 主題探索：常被拿來在兩人之間對照的宮位。宮位取象見 ziwei/knowledge.js，皆為單盤傳統說法。 */
export const topics = [
  { id: 'self', label: '命身', palaces: ['命宮', '遷移', '福德'] },
  { id: 'partner', label: '夫妻', palaces: ['夫妻', '官祿', '福德'] },
  { id: 'friends', label: '交友', palaces: ['交友', '兄弟', '命宮'] },
  { id: 'siblings', label: '兄弟', palaces: ['兄弟', '交友', '父母'] },
  { id: 'family', label: '家庭', palaces: ['田宅', '父母', '子女'] },
  { id: 'work', label: '事業', palaces: ['官祿', '財帛', '交友'] },
];

export const categories = {
  data: { label: '資料比較', note: '只比較兩張命盤已計算出的結構，例如同宮名的主星、五行局、生年四化。' },
  overlay: { label: '宮位疊圖', note: '把一人的宮位或星曜按地支放到另一人的盤上看落點。這是一般疊圖，不是任何流派的正式合盤技法。' },
};

export const sources = [
  { label: 'iztro 2.6.2（安星、四化、宮位）', url: 'https://github.com/SylarLong/iztro/tree/v2.6.2' },
  { label: '宮位與星曜取象（本站紫微知識庫來源）', url: knowledgeSource },
  { label: '四化表與流派差異（維基百科「安四化星」）', url: sihuaSchools[1].source },
];

// 1.1.0：新增身宮互落訊號（ziwei:anchor:*:body），命宮互落訊號 raw 加上 anchor 欄位。
const ruleset = { id: 'ziwei-pair-structure', version: '1.1.0', sources: sources.map(({ url }) => url) };

/** 兩個地支在十二宮上的位置關係。 @param {string} x @param {string} y */
export function branchPosition(x, y) {
  if (x === y) return { kind: /** @type {const} */ ('same'), label: '同一地支' };
  const { trines, opposite } = threeSidesAndOpposite(x);
  if (opposite === y) return { kind: /** @type {const} */ ('opposite'), label: '對宮' };
  if (trines.includes(y)) return { kind: /** @type {const} */ ('trine'), label: '三合' };
  return { kind: /** @type {const} */ ('none'), label: '不在三方四正' };
}

/** @param {Profile} profile @param {number | null} hour @param {string} sihua */
function natal(profile, hour, sihua) {
  if (!profile.birth.traditionalParameter) {
    return { status: /** @type {const} */ ('needs-parameter'), message: '生辰卡沒有傳統排盤參數，無法安星與排大限。' };
  }
  const unknown = profile.birth.time.precision === 'unknown';
  if (unknown && hour === null) {
    return { status: /** @type {const} */ ('needs-hour'), message: '出生時間未知，請先選一個候選時辰；未選前不顯示命盤。' };
  }
  try {
    const { result } = calculateZiwei(profile.birth, unknown ? hour : null, { sihua });
    const { data, normalized } = result;
    return {
      status: /** @type {const} */ ('ready'), candidate: unknown, hour: normalized.hour.label,
      warnings: result.warnings.map(({ message }) => message),
      soulBranch: data.soulBranch, bodyBranch: data.bodyBranch, soulStar: data.soulStar, bodyStar: data.bodyStar, bureau: data.bureau,
      palaces: data.palaces.map((palace) => ({
        name: palace.name, branch: palace.branch, stem: palace.stem, isSoul: palace.isSoul, isBody: palace.isBody,
        stars: palace.stars.filter(({ category }) => category !== '雜曜')
          .map(({ name, category, brightness, transformation }) => ({ name, category, brightness, transformation })),
      })),
      transformations: data.natalTransformations,
    };
  } catch (error) {
    return { status: /** @type {const} */ ('error'), message: error instanceof Error ? error.message : '紫微命盤無法計算。' };
  }
}

/** @typedef {ReturnType<typeof natal>} Natal */
/** @typedef {Extract<Natal, { status: 'ready' }>} ReadyNatal */

/** @param {ReadyNatal} person @param {string} name */
const palaceNamed = (person, name) => /** @type {ReadyNatal['palaces'][number]} */ (person.palaces.find((palace) => palace.name === name));
/** @param {ReadyNatal} person @param {string} branch */
const palaceAt = (person, branch) => /** @type {ReadyNatal['palaces'][number]} */ (person.palaces.find((palace) => palace.branch === branch));
/** @param {ReadyNatal['palaces'][number]} palace */
const majors = (palace) => palace.stars.filter(({ category }) => category === '主星').map(({ name }) => name);
/** @param {ReadyNatal} person @param {string} star */
const starPalace = (person, star) => person.palaces.find((palace) => palace.stars.some(({ name }) => name === star)) ?? null;

/** @param {ReadyNatal} a @param {ReadyNatal} b */
function compare(a, b) {
  const byName = palaceNames.map((name) => {
    const [x, y] = [palaceNamed(a, name), palaceNamed(b, name)];
    const [ma, mb] = [majors(x), majors(y)];
    return { name, a: { branch: x.branch, stem: x.stem, majors: ma }, b: { branch: y.branch, stem: y.stem, majors: mb },
      sharedMajors: ma.filter((star) => mb.includes(star)), sameBranch: x.branch === y.branch };
  });
  const byBranch = branchOrder.map((branch) => ({ branch, a: palaceAt(a, branch).name, b: palaceAt(b, branch).name }));
  const stars = majorStars.map((star) => ({ star, a: starPalace(a, star)?.name ?? null, b: starPalace(b, star)?.name ?? null }));
  /** 一方的命宮、身宮落在另一方盤上的哪一宮。 @param {ReadyNatal} from @param {ReadyNatal} to */
  const anchors = (from, to) => ({
    soul: { branch: from.soulBranch, lands: palaceAt(to, from.soulBranch).name },
    body: { branch: from.bodyBranch, lands: palaceAt(to, from.bodyBranch).name },
  });
  /** 一方的生年四化星，在另一方盤上的位置。 @param {ReadyNatal} from @param {ReadyNatal} to */
  const transforms = (from, to) => from.transformations.map(({ type, star, branch }) => {
    const own = from.palaces.find((palace) => palace.branch === branch);
    const there = starPalace(to, star);
    return { type, star, own: own?.name ?? null, ownBranch: branch, other: there?.name ?? null, otherBranch: there?.branch ?? null };
  });
  return {
    byName, byBranch, stars,
    soul: branchPosition(a.soulBranch, b.soulBranch),
    shared: {
      bureau: a.bureau === b.bureau ? a.bureau : null,
      soulStar: a.soulStar === b.soulStar ? a.soulStar : null,
      bodyStar: a.bodyStar === b.bodyStar ? a.bodyStar : null,
      soulMajors: byName[0].sharedMajors,
    },
    anchors: { a: anchors(a, b), b: anchors(b, a) },
    transforms: { a: transforms(a, b), b: transforms(b, a) },
  };
}

/** 共有結構徽章：只列兩張盤相同的傳統結構，不評分。 @param {NonNullable<ReturnType<typeof compare>>} comparison */
export function sharedBadges(comparison) {
  const { shared } = comparison;
  const sameNamed = comparison.byName.filter(({ sharedMajors }) => sharedMajors.length).length;
  return [
    comparison.soul.kind === 'same' ? '命宮同一地支' : null,
    shared.bureau ? `同為${shared.bureau}` : null,
    shared.soulStar ? `命主同為${shared.soulStar}` : null,
    shared.bodyStar ? `身主同為${shared.bodyStar}` : null,
    shared.soulMajors.length ? `命宮主星同有${shared.soulMajors.join('、')}` : null,
    sameNamed ? `${sameNamed} 個同名宮位有相同主星` : null,
  ].filter((text) => text !== null);
}

/** @param {PairContext} context */
function settingsOf(context) {
  /** @param {unknown} value */
  const valid = (value) => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < hourWindows.length ? value : null;
  return { sihua: sihuaSchool(typeof context.settings.sihua === 'string' ? context.settings.sihua : undefined).id,
    hours: { a: valid(context.settings.hourA), b: valid(context.settings.hourB) } };
}

/** @param {Profile} a @param {Profile} b @param {PairContext} context */
export function ziweiPair(a, b, context) {
  const settings = settingsOf(context);
  const people = { a: natal(a, settings.hours.a, settings.sihua), b: natal(b, settings.hours.b, settings.sihua) };
  const comparison = people.a.status === 'ready' && people.b.status === 'ready' ? compare(people.a, people.b) : null;
  return { ...settings, people, comparison };
}

/** @typedef {ReturnType<typeof ziweiPair>} ZiweiPairData */

/** 逐一代入 13 個時辰計算一方命盤（另一方固定），回傳命宮與兩向落點。
 * @param {{ a: Profile; b: Profile }} pair @param {Side} side @param {number | null} otherHour @param {string} sihua */
export function hourScan(pair, side, otherHour, sihua) {
  return hourWindows.map(({ index, label }) => {
    const hours = side === 'a' ? { hourA: index, hourB: otherHour } : { hourA: otherHour, hourB: index };
    const data = ziweiPair(pair.a, pair.b, /** @type {PairContext} */ (/** @type {unknown} */ ({ settings: { sihua, ...hours } })));
    const person = data.people[side];
    const comparison = data.comparison;
    const otherSide = side === 'a' ? 'b' : 'a';
    return { index, label, soul: person.status === 'ready' ? person.soulBranch : null,
      lands: comparison?.anchors[side].soul.lands ?? null, back: comparison?.anchors[otherSide].soul.lands ?? null };
  });
}


export const ziweiPairEngine = registerPairEngine({
  id: 'oracle-lab.bond.ziwei', system: '紫微斗數', version: '1.1.0', ruleset,
  // 宮位疊圖與四化落點有方向（A 的星落在 B 的哪一宮），兩個方向分開計算。
  orderInvariant: false,
  requires: { time: 'required', place: 'none' },
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const data = ziweiPair(a, b, context);
    const { people, comparison } = data;
    const candidates = [people.a, people.b].some((person) => person.status === 'ready' && person.candidate);
    const completeness = /** @type {'candidates' | 'complete' | 'unavailable'} */ (!comparison ? 'unavailable' : candidates ? 'candidates' : 'complete');
    /** @type {RelationshipSignal[]} */
    const signals = [];
    /** @param {Category} category */
    const limitations = (category) => category === 'overlay' ? [categories.overlay.note] : [];
    if (comparison) {
      const [pa, pb] = /** @type {[ReadyNatal, ReadyNatal]} */ ([people.a, people.b]);
      if (comparison.soul.kind !== 'none') {
        signals.push({ id: 'ziwei:soul-position', system: '紫微斗數', type: `命宮地支${comparison.soul.label}`, participants: ['a', 'b'],
          elements: [{ owner: 'a', key: 'palace.命宮', label: `A 命宮 ${pa.soulBranch}` }, { owner: 'b', key: 'palace.命宮', label: `B 命宮 ${pb.soulBranch}` }],
          direction: 'mutual', symmetric: true, line: comparison.soul.kind === 'same' ? 'shared' : 'symmetric', topics: ['general'],
          basis: `A 命宮在${pa.soulBranch}、B 命宮在${pb.soulBranch}，兩支${comparison.soul.label}。`, rulesetVersion: ruleset.version,
          raw: { category: 'overlay', ...comparison.soul }, knowledge: ['ziwei.三方四正'], limitations: limitations('overlay'), completeness });
      }
      for (const item of comparison.byName) {
        for (const star of item.sharedMajors) {
          signals.push({ id: `ziwei:shared:${item.name}:${star}`, system: '紫微斗數', type: `兩人${palaceLabel(item.name)}同有${star}`,
            participants: ['a', 'b'], elements: [{ owner: 'a', key: `palace.${item.name}`, label: `A ${palaceLabel(item.name)} ${star}` }, { owner: 'b', key: `palace.${item.name}`, label: `B ${palaceLabel(item.name)} ${star}` }],
            direction: 'shared', symmetric: true, line: 'shared', topics: item.name === '夫妻' ? ['general', 'affection'] : ['general'],
            basis: `同名宮位的主星相同：A 在${item.a.branch}、B 在${item.b.branch}。`, rulesetVersion: ruleset.version,
            raw: { category: 'data', palace: item.name, star }, knowledge: [`ziwei.star.${star}`], limitations: [], completeness });
        }
      }
      for (const side of /** @type {const} */ (['a', 'b'])) {
        const other = side === 'a' ? 'b' : 'a';
        const [from, to] = [side.toUpperCase(), other.toUpperCase()];
        const anchor = comparison.anchors[side];
        signals.push({ id: `ziwei:anchor:${side}:soul`, system: '紫微斗數', type: `${from} 命宮地支落在 ${to} 的${palaceLabel(anchor.soul.lands)}`,
          participants: [side, other], elements: [{ owner: side, key: 'palace.命宮', label: `${from} 命宮 ${anchor.soul.branch}` }, { owner: other, key: `palace.${anchor.soul.lands}`, label: `${to} ${palaceLabel(anchor.soul.lands)}` }],
          direction: side === 'a' ? 'a-to-b' : 'b-to-a', symmetric: false, line: 'one-way', topics: ['general'],
          basis: `${from} 的命宮在${anchor.soul.branch}；${to} 盤的${anchor.soul.branch}位是${palaceLabel(anchor.soul.lands)}。`, rulesetVersion: ruleset.version,
          raw: { category: 'overlay', anchor: 'soul', ...anchor.soul }, knowledge: ['ziwei.命宮'], limitations: limitations('overlay'), completeness });
        signals.push({ id: `ziwei:anchor:${side}:body`, system: '紫微斗數', type: `${from} 身宮地支落在 ${to} 的${palaceLabel(anchor.body.lands)}`,
          participants: [side, other], elements: [{ owner: side, key: 'palace.身宮', label: `${from} 身宮 ${anchor.body.branch}` }, { owner: other, key: `palace.${anchor.body.lands}`, label: `${to} ${palaceLabel(anchor.body.lands)}` }],
          direction: side === 'a' ? 'a-to-b' : 'b-to-a', symmetric: false, line: 'one-way', topics: ['general'],
          basis: `${from} 的身宮在${anchor.body.branch}；${to} 盤的${anchor.body.branch}位是${palaceLabel(anchor.body.lands)}。`, rulesetVersion: ruleset.version,
          raw: { category: 'overlay', anchor: 'body', ...anchor.body }, knowledge: ['ziwei.身宮'], limitations: limitations('overlay'), completeness });
        for (const item of comparison.transforms[side]) {
          signals.push({ id: `ziwei:transform:${side}:${item.type}`, system: '紫微斗數',
            type: `${from} 生年${item.type}${item.star}${item.other ? `，在 ${to} 盤的${palaceLabel(item.other)}` : `，${to} 盤未安此星`}`,
            participants: [side, other], elements: [{ owner: side, key: `star.${item.star}`, label: `${from} ${item.star}${item.type}` },
              .../** @type {import('../../../core/contracts.js').ChartElementRef[]} */ (item.other ? [{ owner: other, key: `palace.${item.other}`, label: `${to} ${palaceLabel(item.other)}` }] : [])],
            direction: side === 'a' ? 'a-to-b' : 'b-to-a', symmetric: false, line: 'one-way', topics: ['general'],
            basis: `${from} 生年干四化（${data.sihua === 'iztro-default' ? '預設表' : sihuaSchool(data.sihua).label}）${item.type}為${item.star}，在 ${from} 盤落${item.own ? palaceLabel(item.own) : '—'}。同一顆星在 ${to} 盤${item.other ? `位於${item.otherBranch}的${palaceLabel(item.other)}` : '沒有安入'}。`,
            rulesetVersion: ruleset.version, raw: { category: 'overlay', ...item }, knowledge: [`ziwei.${item.type}`], limitations: limitations('overlay'), completeness });
        }
      }
    }
    /** @type {MissingInput[]} */
    const missing = /** @type {const} */ (['a', 'b']).flatMap((side) => {
      const person = people[side];
      /** @type {MissingInput[]} */
      const found = [];
      if (person.status === 'needs-parameter') found.push({ participant: side, field: 'sex', effect: person.message });
      if (person.status === 'needs-hour') found.push({ participant: side, field: 'time', effect: person.message });
      if (person.status === 'ready' && person.candidate) {
        found.push({ participant: side, field: 'time', effect: `出生時間未知，目前使用候選${person.hour}；換時辰後命盤會不同。` });
      }
      return found;
    });
    const warnings = /** @type {const} */ (['a', 'b']).flatMap((side) => {
      const person = people[side];
      if (person.status === 'ready') return person.warnings.map((message) => ({ kind: /** @type {const} */ ('input'), code: `${side}-natal`, message: `${side.toUpperCase()}：${message}` }));
      if (person.status === 'error') return [{ kind: /** @type {const} */ ('input'), code: `${side}-error`, message: `${side.toUpperCase()}：${person.message}` }];
      return [];
    });
    return {
      schemaVersion: /** @type {const} */ (1), system: '紫微斗數', engine: { id: 'oracle-lab.bond.ziwei', version: '1.1.0' }, ruleset, context,
      natal: { a: people.a, b: people.b }, data, signals, missing, warnings,
      sources: sources.map(({ label, url }) => `${label} ${url}`),
    };
  },
});
