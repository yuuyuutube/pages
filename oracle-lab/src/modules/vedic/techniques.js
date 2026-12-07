import { ashtakavargaRules } from '../../../vendor/mingyu/vedic-tables.js';
import { angularDifference, circle } from '../../core/astronomy.js';
import { atInstant, classicalBodies, wholeSignHouse } from './engine.js';
import { activeDasha, dignitiesFor } from './interpretation.js';
import { grahas, signRulers } from './knowledge.js';

/** @typedef {import('./engine.js').VedicChart} VedicChart */
/** @typedef {typeof classicalBodies[number]} Classical */
/** @typedef {VedicChart['positions'][number]} Placement */

/** @param {VedicChart} chart */
export function ashtakavarga(chart) {
  if (!chart.ascendant) return null;
  const ascendant = chart.ascendant.sign;
  const points = Array(12).fill(0);
  const signs = new Map(chart.positions.map(({ id, sign }) => [id, sign]));
  const rows = classicalBodies.map((id) => {
    /** @type {number[]} */
    const scores = Array(12).fill(0);
    const rules = ashtakavargaRules[/** @type {keyof typeof ashtakavargaRules} */ (id.toLowerCase())];
    for (const ref of classicalBodies) {
      const origin = signs.get(ref) ?? 0;
      for (const house of rules[/** @type {keyof typeof rules} */ (ref.toLowerCase())]) scores[(origin + house - 1) % 12]++;
    }
    for (const house of rules.lagna) scores[(ascendant + house - 1) % 12]++;
    scores.forEach((value, i) => { points[i] += value; });
    return { id, scores, total: scores.reduce((sum, value) => sum + value, 0) };
  });
  return { ascendant, rows, points, total: points.reduce((sum, value) => sum + value, 0) };
}

const angles = [1, 4, 7, 10];
const trines = [1, 5, 9];
const difficult = [6, 8, 12];
const fullAspects = { Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10] };

/** @param {Placement} first @param {Placement} second */
export function grahaAspect(first, second) {
  if (first.id === 'Rahu' || first.id === 'Ketu') return false;
  const houses = fullAspects[/** @type {keyof typeof fullAspects} */ (first.id)] ?? [7];
  return houses.includes(wholeSignHouse(second.sign, first.sign));
}

/** @param {Placement} first @param {Placement} second */
function association(first, second) {
  if (first.id === second.id) return '兩宮共主';
  if (first.sign === second.sign) return '整宮同座';
  if (signRulers[first.sign] === second.id && signRulers[second.sign] === first.id) return '兩星互容';
  return grahaAspect(first, second) && grahaAspect(second, first) ? '互相全照' : null;
}

export const yogaNotes = /** @type {const} */ ({
  raja: ['Rāja Yoga · 王侯格', '核對三方與四正的宮主連結，傳統用於查看職責與發揮能力的條件。'],
  dhana: ['Dhana Yoga · 財富格', '以財帛或收益宮主和三方宮主的連結，閱讀資源的取得與運用。'],
  gajakesari: ['Gaja Kesari · 象獅格', '以月亮與木星的四正關係起查，另看木星是否落陷、近日或落在敵座。'],
  budha: ['Budha Āditya · 日水同宮', '以太陽與水星的整宮同座起查，可參考文字、學習與表達。'],
  chandra: ['Chandra Maṅgala · 月火同宮', '以月火同座作為條件，可留意情緒和行動的相互牽動。'],
  yogakaraka: ['Yogakāraka · 三方四正共主', '同一星同掌三方與四正，傳統上可特別對照該星的大運。'],
  viparita: ['Viparīta Rāja Yoga · 逆轉王侯格', '第六、八或十二宮主落入另一困難宮的配置。'],
  neecha: ['Nīchabhanga · 落陷緩解', '落陷星所在座的守護星或該星的入旺座主星具四正條件。實際強弱仍需和全盤合讀。'],
  kemadruma: ['Kemadruma · 月亮孤立格', '以月亮相鄰星座有無五星，以及月亮或上升的四正有無支援，檢查孤立條件。'],
});

const great = /** @type {const} */ ({
  Mars: ['Ruchaka · 火星偉人格', '行動、膽識與執行'],
  Mercury: ['Bhadra · 水星偉人格', '分析、文書與協商'],
  Jupiter: ['Haṃsa · 木星偉人格', '學習、教導與判斷'],
  Venus: ['Mālavya · 金星偉人格', '美感、關係與協調'],
  Saturn: ['Śaśa · 土星偉人格', '紀律、組織與長期承擔'],
});

/** @param {VedicChart} chart */
export function yogaPatterns(chart) {
  const [sun, moon, mercury, venus, mars, jupiter, saturn] = chart.positions;
  /** @type {{id: string; title: string; explanation: string; evidence: string[]}[]} */
  const results = [];
  /** @param {keyof typeof yogaNotes} id @param {string[]} evidence */
  const add = (id, evidence) => {
    if (evidence.length) results.push({ id, title: yogaNotes[id][0], explanation: yogaNotes[id][1], evidence });
  };
  if (sun.sign === mercury.sign) {
    const delta = Math.abs(angularDifference(sun.longitude, mercury.longitude));
    add('budha', [`日水在同一座，相距 ${delta.toFixed(2)}°。`]);
  }
  if (moon.sign === mars.sign) add('chandra', ['月亮與火星同一座。']);
  const fromMoon = wholeSignHouse(jupiter.sign, moon.sign);
  const sunGap = Math.abs(angularDifference(jupiter.longitude, sun.longitude));
  if (angles.includes(fromMoon)) {
    const safeguards = [];
    if (dignitiesFor('Jupiter', jupiter.sign).includes('落陷')) safeguards.push('木星落陷');
    if (sunGap <= 11) safeguards.push('木星近太陽 11° 內');
    if (['Mercury', 'Venus'].includes(signRulers[jupiter.sign])) safeguards.push('木星落在傳統敵座');
    add('gajakesari', [`木星在月亮起算第 ${fromMoon} 宮。`, ...safeguards]);
  }

  const asc = chart.ascendant;
  if (!asc) return results;
  const bodies = new Map(chart.positions.map((body) => [body.id, body]));
  /** @param {number} house */
  const ruler = (house) => bodies.get(signRulers[(asc.sign + house - 1) % 12]);
  /** @param {number[]} a @param {number[]} b */
  function relations(a, b) {
    return a.flatMap((one) => b.flatMap((two) => {
      const first = ruler(one);
      const second = ruler(two);
      if (one === two || !first || !second) return [];
      const link = association(first, second);
      return link ? [`第 ${one} 宮與第 ${two} 宮的宮主${link}。`] : [];
    }));
  }
  add('raja', relations([4, 7, 10], trines));
  add('dhana', relations([2, 11], trines));
  add('yogakaraka', relations([4, 7, 10], [5, 9]).filter((line) => line.includes('兩宮共主')));
  add('viparita', difficult.flatMap((house) => {
    const lord = ruler(house);
    return lord?.house && lord.house !== house && difficult.includes(lord.house) ? [`第 ${house} 宮主落第 ${lord.house} 宮。`] : [];
  }));

  for (const planet of [mars, mercury, jupiter, venus, saturn]) {
    const dignity = dignitiesFor(planet.id, planet.sign).find((name) => name === '入旺' || name === '自守');
    if (!planet.house || !angles.includes(planet.house) || !dignity) continue;
    const [title, explanation] = great[/** @type {keyof typeof great} */ (planet.id)];
    results.push({ id: planet.id, title, explanation: `傳統從${explanation}取象。`, evidence: [`第 ${planet.house} 宮 · ${dignity}`] });
  }
  for (const body of chart.positions.slice(0, 7)) {
    if (!dignitiesFor(body.id, body.sign).includes('落陷')) continue;
    const one = bodies.get(signRulers[body.sign]);
    const two = signRulers.find((id, i) => dignitiesFor(body.id, i).includes('入旺'));
    const resolvers = [...new Set([one, two ? bodies.get(two) : null])].filter((item) => item?.house != null);
    const evidence = resolvers.flatMap((item) => item?.house && angles.includes(item.house) ? [`${grahas[item.id].name}位於上升起算的四正宮。`] : []);
    add('neecha', evidence.length ? [`${grahas[body.id].name}落陷。`, ...evidence] : []);
  }
  const lunarNeighbors = [mars, mercury, jupiter, venus, saturn].some((body) => [1, 2, 12].includes(wholeSignHouse(body.sign, moon.sign)));
  const lunarSupport = [mars, mercury, jupiter, venus, saturn].some((body) =>
    angles.includes(wholeSignHouse(body.sign, moon.sign)) || (body.house && angles.includes(body.house)));
  if (!lunarNeighbors && !lunarSupport) add('kemadruma', ['月亮同座、相鄰及四正均缺少相關五星支援。']);
  return results;
}

const gocharaPairs = /** @type {Partial<Record<Placement['id'], readonly (readonly [number, number])[]>>} */ ({
  Sun: [[3, 9], [6, 12], [10, 4], [11, 5]], Moon: [[1, 5], [3, 9], [6, 12], [7, 2], [10, 4], [11, 8]],
  Mars: [[3, 12], [6, 9], [11, 5]], Mercury: [[2, 5], [4, 3], [6, 9], [8, 1], [10, 8], [11, 12]],
  Jupiter: [[2, 12], [5, 4], [7, 3], [9, 10], [11, 8]], Venus: [[1, 8], [2, 7], [3, 1], [4, 10], [5, 9], [8, 5], [9, 11], [11, 6], [12, 3]],
  Saturn: [[3, 12], [6, 9], [11, 5]],
});

/** @param {Placement['id']} first @param {Placement['id']} second */
function mutualException(first, second) {
  return [first, second].includes('Sun') && [first, second].includes('Saturn')
    || [first, second].includes('Moon') && [first, second].includes('Mercury');
}

/** @param {VedicChart} natal @param {number} instant */
export function gochara(natal, instant) {
  const current = atInstant(instant);
  const natalMoon = natal.positions[1];
  const points = ashtakavarga(natal);
  const { major, minor } = activeDasha(natal.periods, instant);
  const items = current.positions.map((body) => {
    const moonHouse = wholeSignHouse(body.sign, natalMoon.sign);
    const birthHouse = natal.ascendant ? wholeSignHouse(body.sign, natal.ascendant.sign) : null;
    const block = gocharaPairs[body.id]?.find(([house]) => house === moonHouse)?.[1];
    const obstructions = block == null ? [] : current.positions.filter((other) => other.id !== body.id
      && other.id !== 'Rahu' && other.id !== 'Ketu' && !mutualException(body.id, other.id)
      && wholeSignHouse(other.sign, natalMoon.sign) === block).map(({ id }) => id);
    const saturnPhase = body.id === 'Saturn' ? ({ 12: 'Sade Sati · 初期', 1: 'Sade Sati · 中期', 2: 'Sade Sati · 末期',
      4: 'Dhaiya · 月亮第 4 宮', 8: 'Dhaiya · 月亮第 8 宮' })[moonHouse] ?? null : null;
    const dashaTouches = [...new Set([major?.lord, minor?.lord].filter((id) => id != null))]
      .map((id) => natal.positions.find((item) => item.id === id)).flatMap((star) =>
        star && (star.sign === body.sign || grahaAspect(body, star)) ? [star.id] : []);
    return { id: body.id, sign: body.sign, moonHouse, birthHouse, block, obstructions, saturnPhase, dashaTouches,
      bav: points?.rows.find(({ id }) => body.id === id)?.scores[body.sign] ?? null, sav: points?.points[body.sign] ?? null };
  });
  return { items, major, minor };
}

/** @param {number} longitude @param {number} ascendant */
export const equalHouse = (longitude, ascendant) => Math.floor(circle(longitude - ascendant) / 30) + 1;
