import { registerPairEngine } from '../../../core/bond-engines.js';
import { angularDifference, bodyIds, circle, trueAscendingNode } from '../../../core/astronomy.js';
import { convertDate, resolveCivilDate, sampleCivilWindow } from '../../../core/chinese-calendar.js';
import { calculateNatal, houseForLongitude, natalChart, references, signIndex, zodiacLabels, zodiacOffset } from '../../astrology/engine.js';
import { describeCusps, houseCusps, houseLabels, houseSystems } from '../../astrology/houses.js';
import { aspectTypes, planets, signs } from '../../astrology/knowledge.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../../core/contracts.js').PairContext} PairContext */
/** @typedef {import('../../../core/contracts.js').RelationshipSignal} RelationshipSignal */
/** @typedef {import('../../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {import('../../astrology/engine.js').Zodiac} Zodiac */
/** @typedef {import('../../astrology/houses.js').HouseSystem} HouseSystem */
/** @typedef {import('../../astrology/houses.js').Cusp} Cusp */
/** @typedef {import('../../../core/astronomy.js').BodyId} BodyId */
/** @typedef {BodyId | 'NorthNode' | 'Ascendant' | 'Midheaven'} PointId */
/** @typedef {'a' | 'b'} Side */
/**
 * 一個點的黃經。出生時間不確定時以範圍表示：從 `longitude` 順行 `span` 度。
 * @typedef {{ id: PointId; longitude: number; span: number }} Point
 */
/** @typedef {'exact' | 'range' | 'day'} Precision */

export const pointIds = /** @type {PointId[]} */ ([...bodyIds, 'NorthNode', 'Ascendant', 'Midheaven']);
const pointNames = /** @type {Record<PointId, string>} */ ({
  ...Object.fromEntries(bodyIds.map((id) => [id, planets[id].name])), NorthNode: '北交點', Ascendant: '上升', Midheaven: '天頂',
});
/** @param {PointId} id */
export const pointName = (id) => pointNames[id];
export const isAngle = (/** @type {PointId} */ id) => id === 'Ascendant' || id === 'Midheaven';

/** 容許度上限：各相位仍以自己的本命容許度為上限（合相、對分 8°，四分、三分 6°，六分 4°）。 */
export const orbCaps = [3, 6, 8];
export const defaultOrb = 6;
/** 對向中點：兩點的距離在這個範圍內接近 180°，較短弧可能隨小幅移動翻到另一側。 */
export const oppositionMargin = 1;
const approximateMinutes = 30;
const dayStepMinutes = 20;

export const zodiacs = /** @type {Zodiac[]} */ (['tropical', 'lahiri', 'fagan-bradley']);
export const techniques = {
  synastry: { label: '比較盤 Synastry', note: '兩張本命盤疊在一起：跨盤相位、各自行星落入對方宮位。每個點都是兩人各自的實際黃經。' },
  composite: { label: '組合盤 Composite', note: '把兩人同一顆星的黃經取較短弧中點，組成一張新盤。這張盤不屬於任何一人，也不是任何時刻的天空。' },
  davison: { label: 'Davison 關係盤', note: '以兩人出生時刻與地點的中點起一張真實星盤，是另一種技法；本頁未實作，也不與組合盤混用。' },
};
export const compositeHouseNote = '組合盤宮頭取兩人同號宮頭的中點，並依各自從第一宮起算的順行距離選擇中點的一側，使十二宮按順序排列；整宮制與等宮制改從組合上升起算。';

export const sources = [
  { label: 'Astronomy Engine 2.1.19（星曆）', url: references[0] },
  { label: 'JPL Horizons（星曆核對）', url: references[1] },
  { label: '宮位計算核對（xalen-ephemeris）', url: references[2] },
  { label: 'Astrodienst AstroWiki：普拉西德制', url: references[5] },
  { label: 'Robert Hand, Planets in Composite（1975）：中點組合盤', url: '' },
];
const ruleset = { id: 'western-synastry-composite', version: '1.0.0', sources: sources.map(({ url, label }) => url || label) };

/** 點的中央黃經。 @param {Point} point */
export const midOf = (point) => circle(point.longitude + point.span / 2);

/** 點可能所在的星座（範圍跨越星座界線時有多個）。 @param {Point} point */
export function signsOf(point) {
  const first = signIndex(point.longitude);
  const last = signIndex(point.longitude + point.span);
  const list = [first];
  for (let index = first; index !== last; index = (index + 1) % 12) list.push((index + 1) % 12);
  return list;
}

/** 依一組時刻的同一點黃經建立範圍；同一天內各點的移動都遠小於半圈。 @param {PointId} id @param {number[]} values */
function rangeOf(id, values) {
  const base = values[0];
  const offsets = values.map((value) => angularDifference(value, base));
  const low = Math.min(...offsets);
  return { id, longitude: circle(base + low), span: Math.max(...offsets) - low };
}

/** @param {number} instant @param {Zodiac} zodiac */
const nodeAt = (instant, zodiac) => circle(trueAscendingNode(instant) - zodiacOffset(instant, zodiac));

/**
 * 較短弧中點。兩點正好相對時兩側等長，取落在 0°–180° 的一側，使結果與兩人的順序無關。
 * @param {number} one @param {number} two
 */
export function nearMidpoint(one, two) {
  const difference = angularDifference(two, one);
  if (Math.abs(difference) >= 180 - 1e-9) {
    const candidate = circle(one + 90);
    return candidate < 180 ? candidate : circle(candidate + 180);
  }
  return circle(one + difference / 2);
}

/**
 * 兩點之間的相位。點有範圍時，計算角距的區間：整段都在容許度內為「確定」，只有部分重疊為「可能」。
 * 0°／360° 跨界以有號角距處理。
 * @param {Point} one @param {Point} two @param {number} cap
 */
export function contactsBetween(one, two, cap) {
  const difference = angularDifference(midOf(two), midOf(one));
  const half = (one.span + two.span) / 2;
  const [low, high] = [difference - half, difference + half];
  return aspectTypes.flatMap((type) => {
    const orb = Math.min(type.orb, cap);
    const targets = [...new Set([type.angle, -type.angle, type.angle - 360, 360 - type.angle])];
    const fits = targets.flatMap((target) => {
      if (high < target - orb - 1e-9 || low > target + orb + 1e-9) return [];
      const inside = low >= target - orb - 1e-9 && high <= target + orb + 1e-9;
      const minimum = target >= low && target <= high ? 0 : Math.min(Math.abs(low - target), Math.abs(high - target));
      return [{ target, inside, minimum, maximum: Math.max(Math.abs(low - target), Math.abs(high - target)) }];
    }).sort((x, y) => x.minimum - y.minimum);
    if (!fits.length) return [];
    const [fit] = fits;
    return [{
      type: type.id, name: type.name, angle: type.angle, orb,
      separation: Math.abs(difference), deviation: Math.abs(difference - fit.target),
      range: half ? { minimum: fit.minimum, maximum: fit.maximum } : null,
      certainty: /** @type {'exact' | 'certain' | 'possible'} */ (!half ? 'exact' : fit.inside ? 'certain' : 'possible'),
    }];
  });
}

/** @typedef {ReturnType<typeof contactsBetween>[number]} Contact */

/** 點在宮位中的落點；範圍跨越宮頭時列出所有可能的宮。 @param {Point} point @param {Cusp[]} cusps */
export function housesOf(point, cusps) {
  if (!cusps.length) return [];
  const steps = Math.max(1, Math.ceil(point.span / .25));
  const found = /** @type {number[]} */ ([]);
  for (let step = 0; step <= steps; step++) {
    const house = houseForLongitude(circle(point.longitude + point.span * step / steps), cusps);
    if (house !== null && !found.includes(house)) found.push(house);
  }
  return found;
}

/**
 * 一人的本命點。呼叫生辰篇的 calculateNatal 取得盤與提示；時間範圍內另取樣本建立點的範圍。
 * @param {Profile} profile @param {HouseSystem} system @param {Zodiac} zodiac
 */
export function natalPoints(profile, system, zodiac) {
  const birth = profile.birth;
  /** @type {ReturnType<typeof calculateNatal>} */
  let natal;
  try {
    natal = calculateNatal(birth, system, null, zodiac);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { status: /** @type {const} */ ('unavailable'), message, field: /** @type {'place' | 'gregorian-date'} */ (birth.place.timeZone ? 'gregorian-date' : 'place') };
  }
  const warnings = natal.warnings.map(({ message }) => message);
  const bodiesOnly = { latitude: null, longitude: null };
  if (natal.kind === 'window') {
    const civil = resolveCivilDate(convertDate(birth.date).solar, birth.place.timeZone);
    const samples = sampleCivilWindow(civil, { start: '00:00', end: '23:59' }, dayStepMinutes);
    const charts = samples.map((instant) => natalChart(instant, bodiesOnly, system, zodiac));
    const points = [...bodyIds.map((id, index) => rangeOf(id, charts.map((chart) => chart.bodies[index].longitude))),
      rangeOf('NorthNode', samples.map((instant) => nodeAt(instant, zodiac)))];
    return {
      status: /** @type {const} */ ('ready'), precision: /** @type {Precision} */ ('day'), points, cusps: /** @type {Cusp[]} */ ([]),
      housesNote: '出生時間未知，不計算上升、天頂與宮位。', utc: null, samples: samples.length, warnings,
    };
  }
  const instant = Date.parse(natal.charts[0].utc);
  const central = natal.charts[0];
  const exact = birth.time.precision === 'exact' && natal.charts.length === 1;
  // 約略時間取前後 30 分鐘；時鐘回撥則涵蓋兩個 UTC。
  const instants = exact ? [instant] : birth.time.precision === 'approximate'
    ? [...natal.charts.map(({ utc }) => Date.parse(utc) - approximateMinutes * 60_000), ...natal.charts.map(({ utc }) => Date.parse(utc) + approximateMinutes * 60_000)]
    : natal.charts.map(({ utc }) => Date.parse(utc));
  const charts = exact ? [central] : instants.map((at) => natalChart(at, birth.place, system, zodiac));
  const points = [...bodyIds.map((id, index) => rangeOf(id, charts.map((chart) => chart.bodies[index].longitude))),
    rangeOf('NorthNode', instants.map((at) => nodeAt(at, zodiac)))];
  const anglesKnown = charts.every(({ angles }) => angles);
  if (anglesKnown) {
    points.push(rangeOf('Ascendant', charts.map(({ angles }) => /** @type {{ ascendant: number }} */ (angles).ascendant)),
      rangeOf('Midheaven', charts.map(({ angles }) => /** @type {{ midheaven: number }} */ (angles).midheaven)));
  }
  const housesNote = !central.angles ? '沒有出生地經緯度，不計算上升、天頂與宮位。'
    : central.housesUnavailable ? `出生地在極圈內，${houseLabels[system]}無法定義；可改用整宮制或等宮制。`
      : exact ? '' : '出生時間不精確，宮位以填寫的時間起盤，宮頭可能偏移。';
  return {
    status: /** @type {const} */ ('ready'), precision: /** @type {Precision} */ (exact ? 'exact' : 'range'), points,
    cusps: central.cusps, housesNote, utc: central.utc, samples: instants.length, warnings,
  };
}

/** @typedef {ReturnType<typeof natalPoints>} NatalPoints */
/** @typedef {Extract<NatalPoints, { status: 'ready' }>} ReadyNatal */

/** 元素與模式：只計範圍確定在單一星座的十大行星。 @param {ReadyNatal} natal */
export function balance(natal) {
  const bodies = natal.points.filter(({ id }) => bodyIds.includes(/** @type {BodyId} */ (id)));
  const settled = bodies.flatMap((point) => { const list = signsOf(point); return list.length === 1 ? [{ id: point.id, sign: list[0] }] : []; });
  return {
    elements: ['火', '土', '風', '水'].map((name) => ({ name, count: settled.filter(({ sign }) => signs[sign].element === name).length })),
    modes: ['基本', '固定', '變動'].map((name) => ({ name, count: settled.filter(({ sign }) => signs[sign].mode === name).length })),
    unsettled: bodies.filter((point) => signsOf(point).length > 1).map(({ id }) => id),
  };
}

/**
 * 組合盤：同一點的較短弧中點。兩點接近正對時標為歧義並附上另一側。
 * @param {ReadyNatal} a @param {ReadyNatal} b @param {HouseSystem} system @param {number} cap
 */
export function compositeOf(a, b, system, cap) {
  const ids = /** @type {PointId[]} */ ([...bodyIds, 'NorthNode']);
  const find = (/** @type {ReadyNatal} */ natal, /** @type {PointId} */ id) => natal.points.find((point) => point.id === id);
  /** @param {Point} x @param {Point} y */
  const combine = (x, y) => {
    const middle = nearMidpoint(midOf(x), midOf(y));
    const span = (x.span + y.span) / 2;
    const separation = Math.abs(angularDifference(midOf(y), midOf(x)));
    const ambiguous = separation + span >= 180 - oppositionMargin;
    return { id: x.id, longitude: circle(middle - span / 2), span, separation, ambiguous, alternative: ambiguous ? circle(middle + 180) : null };
  };
  const bodies = ids.map((id) => combine(/** @type {Point} */ (find(a, id)), /** @type {Point} */ (find(b, id))));
  const ascA = find(a, 'Ascendant');
  const ascB = find(b, 'Ascendant');
  const housesReady = a.cusps.length === 12 && b.cusps.length === 12 && ascA && ascB;
  /** @type {Cusp[]} */
  let cusps = [];
  const angles = /** @type {ReturnType<typeof combine>[]} */ ([]);
  if (housesReady) {
    const asc = combine(ascA, ascB);
    const ascendant = midOf(asc);
    /** 在中點與其對側之間，選擇較接近參考位置的一側。 @param {number} x @param {number} y @param {number} reference */
    const side = (x, y, reference) => {
      const middle = nearMidpoint(x, y);
      return Math.abs(angularDifference(middle, reference)) <= 90 ? middle : circle(middle + 180);
    };
    if (system === 'whole' || system === 'equal') {
      cusps = houseCusps(ascendant, system);
    } else {
      const firstA = a.cusps[0].longitude;
      const firstB = b.cusps[0].longitude;
      cusps = describeCusps(a.cusps.map((cusp, index) => index === 0 ? ascendant : side(cusp.longitude, b.cusps[index].longitude,
        ascendant + (circle(cusp.longitude - firstA) + circle(b.cusps[index].longitude - firstB)) / 2)));
    }
    const mcA = /** @type {Point} */ (find(a, 'Midheaven'));
    const mcB = /** @type {Point} */ (find(b, 'Midheaven'));
    const reference = ascendant + (angularDifference(midOf(mcA), midOf(ascA)) + angularDifference(midOf(mcB), midOf(ascB))) / 2;
    const midheaven = system === 'whole' || system === 'equal' ? side(midOf(mcA), midOf(mcB), reference) : cusps[9].longitude;
    const mcSpan = (mcA.span + mcB.span) / 2;
    angles.push({ ...asc, id: 'Ascendant' },
      { id: 'Midheaven', longitude: circle(midheaven - mcSpan / 2), span: mcSpan, separation: Math.abs(angularDifference(midOf(mcB), midOf(mcA))), ambiguous: false, alternative: null });
  }
  const points = [...bodies, ...angles];
  const aspects = points.flatMap((one, index) => points.slice(index + 1).flatMap((two) =>
    isAngle(one.id) && isAngle(two.id) ? [] : contactsBetween(one, two, cap).map((contact) => ({ from: one.id, to: two.id, ...contact }))))
    .sort((x, y) => x.deviation - y.deviation);
  return {
    points: points.map((point) => ({ ...point, houses: housesOf(point, cusps) })), cusps, aspects,
    housesNote: housesReady ? '' : '組合盤的上升、天頂與宮位需要雙方的出生時間與經緯度，且雙方的宮位都能計算。',
  };
}

/** @param {PairContext} context */
function settingsOf(context) {
  const { zodiac, house, orb } = context.settings;
  return {
    zodiac: /** @type {Zodiac} */ (zodiacs.includes(/** @type {Zodiac} */ (zodiac)) ? zodiac : 'tropical'),
    house: /** @type {HouseSystem} */ (houseSystems.includes(/** @type {HouseSystem} */ (house)) ? house : 'placidus'),
    orb: typeof orb === 'number' && orbCaps.includes(orb) ? orb : defaultOrb,
  };
}

/** @param {Profile} a @param {Profile} b @param {PairContext} context */
export function astrologyPair(a, b, context) {
  const settings = settingsOf(context);
  const natal = { a: natalPoints(a, settings.house, settings.zodiac), b: natalPoints(b, settings.house, settings.zodiac) };
  if (natal.a.status !== 'ready' || natal.b.status !== 'ready') return { ...settings, natal, synastry: null, composite: null };
  const [na, nb] = [natal.a, natal.b];
  const aspects = na.points.flatMap((one) => nb.points.flatMap((two) =>
    isAngle(one.id) && isAngle(two.id) ? [] : contactsBetween(one, two, settings.orb).map((contact) => ({ a: one.id, b: two.id, ...contact }))))
    .sort((x, y) => x.deviation - y.deviation);
  /** @param {ReadyNatal} guest @param {ReadyNatal} host */
  const overlay = (guest, host) => host.cusps.length ? guest.points.map((point) => ({ id: point.id, houses: housesOf(point, host.cusps) })) : null;
  return {
    ...settings, natal,
    synastry: {
      aspects, aInB: overlay(na, nb), bInA: overlay(nb, na),
      balance: { a: balance(na), b: balance(nb) },
    },
    composite: compositeOf(na, nb, settings.house, settings.orb),
  };
}

/** @typedef {ReturnType<typeof astrologyPair>} AstrologyPairData */

/** 最緊密的跨盤相位：依偏離度數由小到大，只取整段時間範圍都成立的相位。
 * @param {NonNullable<AstrologyPairData['synastry']>['aspects']} aspects @param {number} [limit] */
export function tightestAspects(aspects, limit = 3) {
  return aspects.filter(({ certainty }) => certainty !== 'possible').sort((x, y) => x.deviation - y.deviation).slice(0, limit);
}

/** 跨盤相位鍵值，與比較盤資料的 a、b 方向一致。 @param {PointId} a @param {PointId} b @param {string} type */
export const aspectKey = (a, b, type) => `${a}:${b}:${type}`;

/**
 * 一日掃描：出生時間未知的一方，在出生日 00:00 起每隔 stepMinutes 取一個時刻，
 * 以該時刻的行星與北交點對另一方的點計算跨盤相位。只在記憶體計算，不保存。
 * 時鐘撥快造成不存在的時刻回傳 keys 為 null。
 * @param {Profile} profile 時間未知的一方 @param {Side} side 此人在 A 或 B 的位置 @param {ReadyNatal} other 另一方的本命點
 * @param {Zodiac} zodiac @param {number} cap @param {number} [stepMinutes]
 */
export function dayScan(profile, side, other, zodiac, cap, stepMinutes = 30) {
  const civil = resolveCivilDate(convertDate(profile.birth.date).solar, profile.birth.place.timeZone);
  const bodiesOnly = { latitude: null, longitude: null };
  /** @type {{ minute: number; clock: string; keys: string[] | null }[]} */
  const steps = [];
  for (let minute = 0; minute < 1440; minute += stepMinutes) {
    const clock = `${String(Math.floor(minute / 60)).padStart(2, '0')}:${String(minute % 60).padStart(2, '0')}`;
    const instant = civil.at(clock)[0];
    if (instant === undefined) {
      steps.push({ minute, clock, keys: null });
      continue;
    }
    const chart = natalChart(instant, bodiesOnly, 'placidus', zodiac);
    /** @type {Point[]} */
    const points = [...bodyIds.map((id, index) => ({ id: /** @type {PointId} */ (id), longitude: chart.bodies[index].longitude, span: 0 })),
      { id: 'NorthNode', longitude: nodeAt(instant, zodiac), span: 0 }];
    const keys = new Set();
    for (const one of points) {
      for (const two of other.points) {
        if (isAngle(one.id) && isAngle(two.id)) continue;
        for (const contact of contactsBetween(one, two, cap)) {
          keys.add(side === 'a' ? aspectKey(one.id, two.id, contact.type) : aspectKey(two.id, one.id, contact.type));
        }
      }
    }
    steps.push({ minute, clock, keys: [...keys] });
  }
  return steps;
}

const affection = new Set(['Moon', 'Venus', 'Mars']);
const communication = new Set(['Mercury']);
/** @param {PointId[]} ids */
const topicsOf = (ids) => ['general', ...(ids.some((id) => affection.has(id)) ? ['affection'] : []),
  ...(ids.some((id) => communication.has(id)) ? ['communication'] : [])];
const certaintyLabel = { exact: '', certain: '（時間範圍內都成立）', possible: '（只在部分時間範圍內成立）' };

export const astrologyPairEngine = registerPairEngine({
  id: 'oracle-lab.bond.astrology', system: '西洋占星', version: '1.0.0', ruleset,
  // 宮位疊加有方向（A 的星落入 B 的宮），兩個方向分開計算。相位與組合盤本身對稱。
  orderInvariant: false,
  requires: { time: 'preferred', place: 'preferred' },
  /** @param {Profile} a @param {Profile} b @param {PairContext} context */
  async calculate(a, b, context) {
    const data = astrologyPair(a, b, context);
    const { natal, synastry } = data;
    const ranged = [natal.a, natal.b].some((person) => person.status === 'ready' && person.precision !== 'exact');
    const completeness = /** @type {'complete' | 'partial' | 'candidates' | 'unavailable'} */ (!synastry ? 'unavailable' : ranged ? 'candidates' : 'complete');
    const basis = `${zodiacLabels[data.zodiac]}・${houseLabels[data.house]}・容許度上限 ${data.orb}°`;
    /** @type {RelationshipSignal[]} */
    const signals = [];
    if (synastry) {
      for (const item of synastry.aspects) {
        signals.push({
          id: `astrology:${data.zodiac}:aspect:${item.a}:${item.b}:${item.type}`, system: '西洋占星',
          type: `A ${pointName(item.a)} ${item.name} B ${pointName(item.b)}${certaintyLabel[item.certainty]}`,
          participants: ['a', 'b'],
          elements: [{ owner: 'a', key: `point.${item.a}`, label: `A ${pointName(item.a)}` }, { owner: 'b', key: `point.${item.b}`, label: `B ${pointName(item.b)}` }],
          direction: 'mutual', symmetric: true, line: 'symmetric', topics: topicsOf([item.a, item.b]),
          basis: `角距 ${item.separation.toFixed(2)}°，離 ${item.angle}° 差 ${item.deviation.toFixed(2)}°（容許度 ${item.orb}°）。${basis}。`,
          rulesetVersion: ruleset.version, raw: { category: 'synastry', ...item }, knowledge: [`astrology.aspect.${item.type}`],
          limitations: item.certainty === 'possible' ? ['出生時間不確定，這個相位只在部分可能時刻成立。'] : [],
          completeness: item.certainty === 'exact' ? completeness : 'candidates',
        });
      }
      for (const [side, list] of /** @type {const} */ ([['a', synastry.aInB], ['b', synastry.bInA]])) {
        if (!list) continue;
        const other = /** @type {Side} */ (side === 'a' ? 'b' : 'a');
        const [from, to] = [side.toUpperCase(), other.toUpperCase()];
        for (const item of list) {
          signals.push({
            id: `astrology:${data.zodiac}:${data.house}:house:${side}:${item.id}`, system: '西洋占星',
            type: `${from} ${pointName(item.id)}落入 ${to} 第 ${item.houses.join(' 或 ')} 宮`,
            participants: [side, other],
            elements: [{ owner: side, key: `point.${item.id}`, label: `${from} ${pointName(item.id)}` },
              ...item.houses.map((house) => ({ owner: other, key: `house.${house}`, label: `${to} 第 ${house} 宮` }))],
            direction: side === 'a' ? 'a-to-b' : 'b-to-a', symmetric: false, line: 'one-way', topics: topicsOf([item.id]),
            basis: `宮位疊加：以 ${to} 的${houseLabels[data.house]}宮頭判斷 ${from} 的點落在哪一宮。`,
            rulesetVersion: ruleset.version, raw: { category: 'overlay', ...item }, knowledge: item.houses.map((house) => `astrology.house.${house}`),
            limitations: item.houses.length > 1 ? ['點的位置跨越宮頭，列出所有可能的宮。'] : [],
            completeness: item.houses.length > 1 ? 'candidates' : completeness,
          });
        }
      }
    }
    /** @type {MissingInput[]} */
    const missing = /** @type {const} */ (['a', 'b']).flatMap((side) => {
      const person = natal[side];
      const profile = side === 'a' ? a : b;
      if (person.status === 'unavailable') return [{ participant: side, field: person.field, effect: person.message }];
      /** @type {MissingInput[]} */
      const found = [];
      if (person.precision === 'day') found.push({ participant: side, field: 'time', effect: '出生時間未知：不計算上升、天頂與宮位；行星以整天的範圍表示，月亮的相位可能只是部分時間成立。' });
      if (profile.birth.time.precision === 'approximate') found.push({ participant: side, field: 'time', effect: '約略時間：行星以前後 30 分鐘的範圍表示，上升與宮頭可能偏移。' });
      if (person.precision !== 'day' && !person.cusps.length && !person.points.some(({ id }) => id === 'Ascendant')) {
        found.push({ participant: side, field: 'coordinates', effect: '沒有出生地經緯度：不計算上升、天頂與宮位，也不做宮位疊加。' });
      }
      return found;
    });
    const warnings = /** @type {const} */ (['a', 'b']).flatMap((side) => {
      const person = natal[side];
      if (person.status !== 'ready') return [];
      const notes = [...person.warnings, ...(person.housesNote && person.precision !== 'day' && person.cusps.length === 0 && person.points.some(({ id }) => id === 'Ascendant') ? [person.housesNote] : [])];
      return notes.map((message) => ({ kind: /** @type {const} */ ('input'), code: `${side}-natal`, message: `${side.toUpperCase()}：${message}` }));
    });
    return {
      schemaVersion: /** @type {const} */ (1), system: '西洋占星', engine: { id: 'oracle-lab.bond.astrology', version: '1.0.0' }, ruleset, context,
      natal: { a: natal.a, b: natal.b }, data, signals, missing, warnings,
      sources: sources.map(({ label, url }) => url ? `${label} ${url}` : label),
    };
  },
});
