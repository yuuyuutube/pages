import { kootaRules } from '../../../vendor/mingyu/vedic-tables.js';
import { zodiacPlacement } from './engine.js';
import { signRulers } from './knowledge.js';

/** @typedef {import('./engine.js').VedicChart['positions'][number]} Placement */
/** @typedef {'symmetric'|'first'|'second'} KootaDirection */
/** @typedef {'varna'|'vashya'|'tara'|'yoni'|'graha'|'gana'|'bhakoot'|'nadi'} KootaId */
/** @typedef {Pick<Placement, 'longitude' | 'sign' | 'nakshatra' | 'pada' | 'navamsa'>} MoonPoint */
/** @typedef {MoonPoint & { range: [number, number] | null }} MoonOption */

// 月座分組的表格索引：0–3 依序對應 Śūdra、Vaiśya、Kṣatriya、Brāhmaṇa（傳統社會分類，只作查表用）。
export const varna = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];
export const varnaNames = ['Śūdra', 'Vaiśya', 'Kṣatriya', 'Brāhmaṇa'];
export const vashya = ['四足', '人相', '水居', '野獸', '蠍類'];
export const yoniAnimals = ['馬', '象', '羊', '蛇', '狗', '貓', '鼠', '牛', '水牛', '虎', '鹿', '猴', '獴', '獅'];
export const gunas = ['Deva', 'Manushya', 'Rakshasa'];
export const nadis = ['初脈 Ādi', '中脈 Madhya', '末脈 Antya'];
const padaWidth = 10 / 3;

/** @param {number} signA @param {number} signB */
function friendScores(signA, signB) {
  const first = /** @type {keyof typeof kootaRules.NATURAL_FRIENDSHIP} */ (signRulers[signA].toLowerCase());
  const second = /** @type {keyof typeof kootaRules.NATURAL_FRIENDSHIP} */ (signRulers[signB].toLowerCase());
  const forward = kootaRules.NATURAL_FRIENDSHIP[first][second];
  const reverse = kootaRules.NATURAL_FRIENDSHIP[second][first];
  if (first === second || forward + reverse === 2) return 5;
  if (forward + reverse === 1) return 4;
  if (forward + reverse === 0) return forward === 0 ? 3 : 1;
  return forward + reverse === -1 ? 0.5 : 0;
}

/** @param {number} mansion */
export function nadiIndex(mansion) {
  const offset = mansion % 3;
  return Math.floor(mansion / 3) % 2 === 0 ? offset : 2 - offset;
}

/** 月亮的 Vaśya 類別：射手與摩羯兩座以 15° 分前後半。 @param {MoonPoint} moon */
export const vashyaOf = (moon) => kootaRules.vashyaBySign[moon.sign][moon.longitude % 30 < 15 ? 0 : 1];

/** @param {MoonPoint} a @param {MoonPoint} b @param {KootaDirection} direction */
export function ashtaKoota(a, b, direction) {
  const from = direction === 'second' ? b : a;
  const to = direction === 'second' ? a : b;
  const n1 = a.nakshatra;
  const n2 = b.nakshatra;
  const v1 = vashyaOf(a);
  const v2 = vashyaOf(b);
  const [t1, t2] = [(n2 - n1 + 27) % 9 + 1, (n1 - n2 + 27) % 9 + 1];
  const yoni1 = kootaRules.NAKSHATRA_YONI[n1];
  const yoni2 = kootaRules.NAKSHATRA_YONI[n2];
  const g1 = gunas.indexOf(kootaRules.NAKSHATRA_GANA[n1]);
  const g2 = gunas.indexOf(kootaRules.NAKSHATRA_GANA[n2]);
  const [d1, d2] = [(b.sign - a.sign + 12) % 12 + 1, (a.sign - b.sign + 12) % 12 + 1];
  const nadi1 = nadiIndex(n1);
  const nadi2 = nadiIndex(n2);
  const bhakoot = ![2, 5, 6].includes(Math.min(d1, d2));
  const varnaPoint = direction === 'symmetric' ? Number(varna[a.sign] === varna[b.sign]) : Number(varna[from.sign] >= varna[to.sign]);
  const voices = [varna[a.sign] + 1, varna[b.sign] + 1];
  const bhakootException = !bhakoot && (friendScores(a.sign, b.sign) === 5 || friendScores(a.navamsa, b.navamsa) === 5)
    ? '宮主相同或相友可作緩解參考，原分維持。' : '';
  const nadiException = nadi1 === nadi2 && (a.sign !== b.sign && n1 === n2 || a.sign === b.sign && (n1 !== n2 || a.pada !== b.pada))
    ? '同座、同宿或異足的差別可作緩解參考，原分維持。' : '';
  const points = [
    { id: /** @type {const} */ ('varna'), label: 'Varṇa · 月座分組', max: 1, score: varnaPoint, exception: '',
      detail: `月座分組 ${voices.join('／')}。對稱口徑需兩方向都成立，即同組才得分。`,
      raw: { a: varna[a.sign], b: varna[b.sign] } },
    { id: /** @type {const} */ ('vashya'), label: 'Vaśya · 月座類別', max: 2, score: kootaRules.VASHYA_SCORE_MATRIX[v1][v2], exception: '',
      detail: `${vashya[v1]}／${vashya[v2]}，按兩者類別查表。`, raw: { a: v1, b: v2 } },
    { id: /** @type {const} */ ('tara'), label: 'Tārā · 月宿距離', max: 3, score: [t1, t2].filter((distance) => ![3, 5, 7].includes(distance)).length * 1.5,
      exception: '', detail: `雙向從出生月宿起數，循九位得 ${t1}／${t2}。`, raw: { a: t1, b: t2 } },
    { id: /** @type {const} */ ('yoni'), label: 'Yoni · 月宿象徵', max: 4, score: kootaRules.YONI_SCORE_MATRIX[yoni1.animalIdx][yoni2.animalIdx], exception: '',
      detail: `${yoniAnimals[yoni1.animalIdx]}／${yoniAnimals[yoni2.animalIdx]}，按月宿的動物象徵查表。`, raw: { a: yoni1.animalIdx, b: yoni2.animalIdx } },
    { id: /** @type {const} */ ('graha'), label: 'Graha Maitrī · 宮主關係', max: 5, score: friendScores(a.sign, b.sign), exception: '',
      detail: '比較兩個月座宮主的自然友敵關係。', raw: { a: signRulers[a.sign], b: signRulers[b.sign] } },
    { id: /** @type {const} */ ('gana'), label: 'Gaṇa · 月宿性情', max: 6, score: direction === 'symmetric' ? kootaRules.GANA_SYMMETRIC_MATRIX[g1][g2]
      : kootaRules.GANA_DIRECTED_MATRIX[direction === 'first' ? g1 : g2][direction === 'first' ? g2 : g1], exception: '',
      detail: `${gunas[g1]}／${gunas[g2]}，比較月宿的傳統性情分類。`, raw: { a: g1, b: g2 } },
    { id: /** @type {const} */ ('bhakoot'), label: 'Bhakūṭa · 月座宮距', max: 7, score: bhakoot ? 7 : 0, exception: bhakootException,
      detail: `兩個月座互數為第 ${d1}／${d2} 宮。` + (bhakootException ? ` ${bhakootException}` : ''), raw: { a: d1, b: d2 } },
    { id: /** @type {const} */ ('nadi'), label: 'Nāḍī · 月宿脈系', max: 8, score: nadi1 === nadi2 ? 0 : 8, exception: nadiException,
      detail: `${nadis[nadi1]}／${nadis[nadi2]}。` + (nadiException ? ` ${nadiException}` : ''), raw: { a: nadi1, b: nadi2 } },
  ];
  return { points, total: points.reduce((sum, item) => sum + item.score, 0), maximum: 36 };
}

/** 本命結果中可能的月亮。生辰篇與緣分篇共用，所以出生時間的處理一致：
 * 確切時間取每張盤的月亮（分鐘兩端或時鐘回撥時可能有兩個）；約略或未知時間取當天月亮經過的每一足。
 * 一足跨過射手或摩羯 15°（Vaśya 前後半不同）時再分成兩半，讓八項分數都有唯一的輸入。
 * @param {ReturnType<typeof import('./engine.js').calculateVedic>} result @returns {MoonOption[]} */
export function moonOptions(result) {
  /** @type {MoonOption[]} */
  const options = result.kind === 'chart'
    ? result.charts.map(({ positions: [, moon] }) => ({ longitude: moon.longitude, sign: moon.sign, nakshatra: moon.nakshatra, pada: moon.pada, navamsa: moon.navamsa, range: null }))
    : result.moonCandidates.flatMap((placement) => {
      const start = (placement.nakshatra * 4 + placement.pada - 1) * padaWidth;
      const end = start + padaWidth;
      const half = placement.sign * 30 + 15;
      const pieces = start < half && half < end && kootaRules.vashyaBySign[placement.sign][0] !== kootaRules.vashyaBySign[placement.sign][1]
        ? [[start, half], [half, end]] : [[start, end]];
      return pieces.map(([from, to]) => ({ ...zodiacPlacement((from + to) / 2), longitude: (from + to) / 2, range: /** @type {[number, number]} */ ([from, to]) }));
    });
  const seen = new Set();
  return options.filter((moon) => {
    const key = `${moon.sign}:${moon.nakshatra}:${moon.pada}:${vashyaOf(moon)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** 兩人所有可能月亮的組合分數，以及每項的最低與最高分。
 * @param {MoonOption[]} first @param {MoonOption[]} second @param {KootaDirection} direction */
export function kootaCombos(first, second, direction) {
  const combos = first.flatMap((a, i) => second.map((b, j) => ({ a: i, b: j, ...ashtaKoota(a, b, direction) })));
  const ids = combos[0]?.points.map(({ id }) => id) ?? [];
  const ranges = ids.map((id, index) => {
    const scores = combos.map(({ points }) => points[index].score);
    return { id, min: Math.min(...scores), max: Math.max(...scores) };
  });
  const totals = combos.map(({ total }) => total);
  return { combos, ranges, total: combos.length ? { min: Math.min(...totals), max: Math.max(...totals) } : null };
}
