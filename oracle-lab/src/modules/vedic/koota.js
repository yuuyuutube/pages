import { kootaRules } from '../../../vendor/mingyu/vedic-tables.js';
import { signRulers } from './knowledge.js';

/** @typedef {import('./engine.js').VedicChart['positions'][number]} Placement */
/** @typedef {'symmetric'|'first'|'second'} KootaDirection */

const varna = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3];
const vashya = ['四足', '人相', '水居', '野獸', '蠍類'];
const yoniAnimals = ['馬', '象', '羊', '蛇', '狗', '貓', '鼠', '牛', '水牛', '虎', '鹿', '猴', '獴', '獅'];
const gunas = ['Deva', 'Manushya', 'Rakshasa'];
const nadis = ['初脈 Ādi', '中脈 Madhya', '末脈 Antya'];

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
function nadiIndex(mansion) {
  const offset = mansion % 3;
  return Math.floor(mansion / 3) % 2 === 0 ? offset : 2 - offset;
}

/** @param {Placement} a @param {Placement} b @param {KootaDirection} direction */
export function ashtaKoota(a, b, direction) {
  const from = direction === 'second' ? b : a;
  const to = direction === 'second' ? a : b;
  const n1 = a.nakshatra;
  const n2 = b.nakshatra;
  const v1 = kootaRules.vashyaBySign[a.sign][a.longitude % 30 < 15 ? 0 : 1];
  const v2 = kootaRules.vashyaBySign[b.sign][b.longitude % 30 < 15 ? 0 : 1];
  const [t1, t2] = [(n2 - n1 + 27) % 9 + 1, (n1 - n2 + 27) % 9 + 1];
  const yoni1 = kootaRules.NAKSHATRA_YONI[n1];
  const yoni2 = kootaRules.NAKSHATRA_YONI[n2];
  const g1 = gunas.indexOf(kootaRules.NAKSHATRA_GANA[n1]);
  const g2 = gunas.indexOf(kootaRules.NAKSHATRA_GANA[n2]);
  const [d1, d2] = [(b.sign - a.sign + 12) % 12 + 1, (a.sign - b.sign + 12) % 12 + 1];
  const nadi1 = nadiIndex(n1);
  const nadi2 = nadiIndex(n2);
  const bhakoot = ![2, 5, 6].includes(Math.min(d1, d2));
  const varnaPoint = direction === 'symmetric' ? 1 : Number(varna[from.sign] >= varna[to.sign]);
  const voices = [varna[a.sign] + 1, varna[b.sign] + 1];
  const points = [
    { label: 'Varṇa · 月座分組', max: 1, score: varnaPoint, detail: `月座分組 ${voices.join('／')}。對稱口徑保留較高方向分數。` },
    { label: 'Vaśya · 月座類別', max: 2, score: kootaRules.VASHYA_SCORE_MATRIX[v1][v2], detail: `${vashya[v1]}／${vashya[v2]}，按兩者類別查表。` },
    { label: 'Tārā · 月宿距離', max: 3, score: [t1, t2].filter((distance) => ![3, 5, 7].includes(distance)).length * 1.5,
      detail: `雙向從出生月宿起數，循九位得 ${t1}／${t2}。` },
    { label: 'Yoni · 月宿象徵', max: 4, score: yoni1.animalIdx === yoni2.animalIdx && yoni1.gender === yoni2.gender ? 3
      : kootaRules.YONI_SCORE_MATRIX[yoni1.animalIdx][yoni2.animalIdx], detail: `${yoniAnimals[yoni1.animalIdx]}／${yoniAnimals[yoni2.animalIdx]}，按月宿的動物象徵查表。` },
    { label: 'Graha Maitrī · 宮主關係', max: 5, score: friendScores(a.sign, b.sign), detail: '比較兩個月座宮主的自然友敵關係。' },
    { label: 'Gaṇa · 月宿性情', max: 6, score: direction === 'symmetric' ? kootaRules.GANA_SYMMETRIC_MATRIX[g1][g2]
      : kootaRules.GANA_DIRECTED_MATRIX[direction === 'first' ? g1 : g2][direction === 'first' ? g2 : g1], detail: `${gunas[g1]}／${gunas[g2]}，比較月宿的傳統性情分類。` },
    { label: 'Bhakūṭa · 月座宮距', max: 7, score: bhakoot ? 7 : 0,
      detail: `兩個月座互數為第 ${d1}／${d2} 宮。` + (!bhakoot && (friendScores(a.sign, b.sign) === 5 ||
        friendScores(a.navamsa, b.navamsa) === 5) ? ' 宮主相同或相友可作緩解參考，原分維持。' : '') },
    { label: 'Nāḍī · 月宿脈系', max: 8, score: nadi1 === nadi2 ? 0 : 8,
      detail: `${nadis[nadi1]}／${nadis[nadi2]}。` + (nadi1 === nadi2 && (a.sign !== b.sign && n1 === n2 ||
        a.sign === b.sign && (n1 !== n2 || a.pada !== b.pada)) ? ' 同座、同宿或異足的差別可作緩解參考，原分維持。' : '') },
  ];
  return { points, total: points.reduce((sum, item) => sum + item.score, 0), maximum: 36 };
}
