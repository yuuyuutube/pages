/** 本命常見格局。條件依 iztro 格局說明整理，只檢查本站已安的 34 星與生年四化。 */

export const patternSource = 'https://iztro.com/learn/pattern';
const order = [...'子丑寅卯辰巳午未申酉戌亥'];
const shift = (/** @type {string} */ branch, /** @type {number} */ step) => order[(order.indexOf(branch) + step + 12) % 12];
const sha = ['擎羊', '陀羅', '火星', '鈴星'];

/**
 * @typedef {{name: string; category: string; brightness: string | null; transformation: string | null}} Star
 * @typedef {{name: string; branch: string; stars: Star[]}} Palace
 * @typedef {{soulBranch: string; bodyBranch: string; palaces: Palace[]; natalTransformations: {type: string; star: string; branch: string}[]}} ChartData
 * @typedef {{id: string; name: string; group: string; rule: string; note?: string; palaces: string[]; stars: string[]}} Pattern
 * @typedef {{id: string; name: string; group: string; rule: string; note?: string; test: (chart: Reader) => {palaces: string[]; stars: string[]} | null}} PatternRule
 */

/** @param {ChartData} data */
function reader(data) {
  const at = (/** @type {string} */ branch) => data.palaces.find((palace) => palace.branch === branch);
  const names = (/** @type {string} */ branch) => new Set(at(branch)?.stars.map(({ name }) => name) ?? []);
  const where = (/** @type {string} */ star) => data.palaces.find((palace) => palace.stars.some(({ name }) => name === star))?.branch ?? null;
  const star = (/** @type {string} */ name) => data.palaces.flatMap((palace) => palace.stars).find((item) => item.name === name);
  const soul = data.soulBranch;
  const square = [soul, shift(soul, 4), shift(soul, 8), shift(soul, 6)];
  const hasAll = (/** @type {string} */ branch, /** @type {string[]} */ list) => list.every((name) => names(branch).has(name));
  const majors = (/** @type {string} */ branch) => (at(branch)?.stars ?? []).filter(({ category }) => category === '主星');
  /** 兩星分居 branch 前後相鄰兩宮。 @param {string} branch @param {string} a @param {string} b */
  const flanked = (branch, a, b) => {
    const [before, after] = [names(shift(branch, -1)), names(shift(branch, 1))];
    return (before.has(a) && after.has(b)) || (before.has(b) && after.has(a));
  };
  const named = (/** @type {string} */ palace) => data.palaces.find(({ name }) => name === palace)?.branch ?? null;
  return { data, at, names, where, star, soul, square, hasAll, majors, flanked, named };
}
/** @typedef {ReturnType<typeof reader>} Reader */

/** 命宮同宮組合。 @param {string[]} stars @param {string} branches */
const soulPair = (stars, branches) => (/** @type {Reader} */ c) =>
  branches.includes(c.soul) && c.hasAll(c.soul, stars) ? { palaces: [c.soul], stars } : null;
/** 命宮三方四正同見。 @param {string[]} stars */
const inSquare = (stars) => (/** @type {Reader} */ c) => {
  const found = stars.map((name) => c.where(name));
  return found.every((branch) => branch && c.square.includes(branch))
    ? { palaces: [...new Set(/** @type {string[]} */ (found))], stars } : null;
};
/** 兩星夾命。 @param {string} a @param {string} b */
const flankSoul = (a, b) => (/** @type {Reader} */ c) =>
  c.flanked(c.soul, a, b) ? { palaces: [c.soul, shift(c.soul, -1), shift(c.soul, 1)], stars: [a, b] } : null;
/** 命宮或身宮兩星同宮。 @param {string} a @param {string} b */
const soulOrBodyPair = (a, b) => (/** @type {Reader} */ c) => {
  const hit = [...new Set([c.soul, c.data.bodyBranch])].filter((branch) => c.hasAll(branch, [a, b]));
  return hit.length ? { palaces: hit, stars: [a, b] } : null;
};

/** @type {PatternRule[]} */
export const patternRules = [
  { id: 'zi-fu-tong-gong', name: '紫府同宮', group: '主星組合', rule: '命宮在寅或申，紫微、天府同守。', test: soulPair(['紫微', '天府'], '寅申') },
  { id: 'ji-ju-mao-you', name: '極居卯酉', group: '主星組合', rule: '命宮在卯或酉，紫微、貪狼同守。', test: soulPair(['紫微', '貪狼'], '卯酉') },
  { id: 'ji-ju-tong-lin', name: '機巨同臨', group: '主星組合', rule: '天機、巨門同守命宮。', note: '有說法只取酉宮或卯宮，說明裡也標示仍有爭議。', test: soulPair(['天機', '巨門'], '卯酉') },
  { id: 'ju-ri-tong-gong', name: '巨日同宮', group: '主星組合', rule: '命宮在寅或申，太陽、巨門同守。', test: soulPair(['太陽', '巨門'], '寅申') },
  { id: 'wu-tan-tong-xing', name: '武貪同行', group: '主星組合', rule: '命宮在丑或未，武曲、貪狼同守。', test: soulPair(['武曲', '貪狼'], '丑未') },
  { id: 'ri-zhao-lei-men', name: '日照雷門', group: '日月', rule: '命宮在卯，太陽、天梁同守。酉宮的同組合不計。', test: soulPair(['太陽', '天梁'], '卯') },
  { id: 'ri-yue-tong-gong', name: '日月同宮', group: '日月', rule: '命宮在丑或未，太陽、太陰同守。', test: soulPair(['太陽', '太陰'], '丑未') },
  {
    id: 'ri-yue-bing-ming', name: '日月並明', group: '日月', rule: '太陽、太陰都在命宮三方四正，亮度皆為廟或旺。',
    test: (c) => {
      const hit = inSquare(['太陽', '太陰'])(c);
      return hit && ['太陽', '太陰'].every((name) => ['廟', '旺'].includes(c.star(name)?.brightness ?? '')) ? hit : null;
    },
  },
  {
    id: 'ri-yue-fan-bei', name: '日月反背', group: '日月', rule: '太陽、太陰都在命宮三方四正，亮度皆為陷。',
    note: '古書把它當成要多花力氣的組合，仍要和其他星曜、四化一起看。',
    test: (c) => {
      const hit = inSquare(['太陽', '太陰'])(c);
      return hit && ['太陽', '太陰'].every((name) => c.star(name)?.brightness === '陷') ? hit : null;
    },
  },
  {
    id: 'ji-yue-tong-liang', name: '機月同梁', group: '主星組合', rule: '命宮在寅或申，命宮（空宮時看遷移）由天同天梁或天機太陰同守，三方四正集齊四星。',
    test: (c) => {
      if (!'寅申'.includes(c.soul)) return null;
      const holder = c.majors(c.soul).length ? c.soul : shift(c.soul, 6);
      const pair = [['天同', '天梁'], ['天機', '太陰']].find((stars) => c.hasAll(holder, stars));
      return pair ? inSquare(['天機', '太陰', '天同', '天梁'])(c) : null;
    },
  },
  {
    id: 'zi-fu-jia-ming', name: '紫府夾命', group: '主星組合', rule: '命宮在寅或申，由天機、太陰同守，紫微與天府分居前後鄰宮。',
    test: (c) => '寅申'.includes(c.soul) && c.hasAll(c.soul, ['天機', '太陰']) && c.flanked(c.soul, '紫微', '天府')
      ? { palaces: [c.soul, shift(c.soul, -1), shift(c.soul, 1)], stars: ['天機', '太陰', '紫微', '天府'] } : null,
  },
  { id: 'shi-zhong-yin-yu', name: '石中隱玉', group: '主星組合', rule: '命宮在子或午，巨門守命。', test: soulPair(['巨門'], '子午') },
  { id: 'ying-xing-ru-miao', name: '英星入廟', group: '殺破狼', rule: '命宮在子或午，破軍守命。', test: soulPair(['破軍'], '子午') },
  { id: 'qi-sha-chao-dou', name: '七殺朝斗', group: '殺破狼', rule: '命宮在子、午、寅或申，七殺守命。', note: '子午與寅申的稱呼各家說法不同。', test: soulPair(['七殺'], '子午寅申') },
  {
    id: 'sha-po-lang', name: '殺破狼', group: '殺破狼', rule: '七殺、破軍、貪狼任一顆在命宮。三星彼此位在三方。',
    test: (c) => {
      const stars = ['七殺', '破軍', '貪狼'].filter((name) => c.names(c.soul).has(name));
      return stars.length ? { palaces: [c.soul], stars } : null;
    },
  },
  {
    id: 'xiong-su-chao-yuan', name: '雄宿朝元', group: '主星組合', rule: '命宮在寅或申，廉貞守命，命宮不見擎羊、陀羅、火星、鈴星。',
    note: '古書原文寫申、未，說明採寅、申為通則。',
    test: (c) => '寅申'.includes(c.soul) && c.names(c.soul).has('廉貞') && !sha.some((name) => c.names(c.soul).has(name))
      ? { palaces: [c.soul], stars: ['廉貞'] } : null,
  },
  {
    id: 'san-qi-jia-hui', name: '三奇加會', group: '四化與祿馬', rule: '生年化祿、化權、化科都在命宮三方四正。',
    test: (c) => {
      const marks = ['化祿', '化權', '化科'].map((type) => c.data.natalTransformations.find((item) => item.type === type));
      return marks.every((mark) => mark && c.square.includes(mark.branch))
        ? { palaces: [...new Set(marks.map((mark) => /** @type {{branch: string}} */ (mark).branch))], stars: marks.map((mark) => /** @type {{star: string}} */ (mark).star) } : null;
    },
  },
  {
    id: 'quan-lu-sheng-feng', name: '權祿生逢', group: '四化與祿馬', rule: '生年化祿、化權同在命宮，帶化的主星為廟或旺。',
    test: (c) => {
      const marks = ['化祿', '化權'].map((type) => c.data.natalTransformations.find((item) => item.type === type && item.branch === c.soul));
      if (!marks.every(Boolean)) return null;
      const stars = marks.map((mark) => /** @type {{star: string}} */ (mark).star);
      return stars.every((name) => { const star = c.star(name); return star?.category === '主星' && ['廟', '旺'].includes(star.brightness ?? ''); })
        ? { palaces: [c.soul], stars } : null;
    },
  },
  {
    id: 'lu-ma-jiao-chi', name: '祿馬交馳', group: '四化與祿馬', rule: '祿存、天馬同宮。', note: '另有資料把三方會合也算入，本站只取同宮。',
    test: (c) => { const branch = c.where('祿存'); return branch && c.names(branch).has('天馬') ? { palaces: [branch], stars: ['祿存', '天馬'] } : null; },
  },
  { id: 'wen-gui-wen-hua', name: '文貴文華', group: '輔佐與夾宮', rule: '文昌、文曲同宮於命宮或身宮。', test: soulOrBodyPair('文昌', '文曲') },
  { id: 'zuo-you-tong-gong', name: '左右同宮', group: '輔佐與夾宮', rule: '左輔、右弼同守命宮或身宮。', test: soulOrBodyPair('左輔', '右弼') },
  { id: 'chang-qu-jia-ming', name: '昌曲夾命', group: '輔佐與夾宮', rule: '文昌、文曲分居命宮前後鄰宮。', test: flankSoul('文昌', '文曲') },
  { id: 'zuo-you-jia-ming', name: '左右夾命', group: '輔佐與夾宮', rule: '左輔、右弼分居命宮前後鄰宮。', test: flankSoul('左輔', '右弼') },
  { id: 'kui-yue-jia-ming', name: '魁鉞夾命', group: '輔佐與夾宮', rule: '天魁、天鉞分居命宮前後鄰宮。', test: flankSoul('天魁', '天鉞') },
  {
    id: 'zuo-gui-xiang-gui', name: '坐貴向貴', group: '輔佐與夾宮', rule: '天魁或天鉞守命，另一顆在遷移宮與命宮相對。',
    test: (c) => {
      const across = shift(c.soul, 6);
      const pair = [['天魁', '天鉞'], ['天鉞', '天魁']].find(([a, b]) => c.names(c.soul).has(a) && c.names(across).has(b));
      return pair ? { palaces: [c.soul, across], stars: pair } : null;
    },
  },
  {
    id: 'fu-xiang-chao-yuan', name: '府相朝垣', group: '主星組合', rule: '天府在官祿宮、天相在財帛宮，一同朝拱命宮。',
    test: (c) => {
      const [career, wealth] = [c.named('官祿'), c.named('財帛')];
      return career && wealth && c.names(career).has('天府') && c.names(wealth).has('天相')
        ? { palaces: [c.soul, career, wealth], stars: ['天府', '天相'] } : null;
    },
  },
  { id: 'yang-liang-chang-lu', name: '陽梁昌祿', group: '主星組合', rule: '太陽、天梁、文昌、祿存同在命宮三方四正。', test: inSquare(['太陽', '天梁', '文昌', '祿存']) },
  {
    id: 'yang-tuo-jia-ming', name: '羊陀夾命', group: '煞曜', rule: '擎羊、陀羅分居命宮前後鄰宮，祿存守命。',
    note: '說明同時列出主星得地時偏向守成的讀法，以及見化忌、空劫時較受牽制的讀法。',
    test: (c) => c.names(c.soul).has('祿存') && c.flanked(c.soul, '擎羊', '陀羅')
      ? { palaces: [c.soul, shift(c.soul, -1), shift(c.soul, 1)], stars: ['祿存', '擎羊', '陀羅'] } : null,
  },
  { id: 'jie-kong-jia-ming', name: '劫空夾命', group: '煞曜', rule: '地劫、地空分居命宮前後鄰宮。', note: '古書列為較辛苦的組合，仍要合看全盤。', test: flankSoul('地劫', '地空') },
  { id: 'ling-chang-tuo-wu', name: '鈴昌陀武', group: '煞曜', rule: '武曲、文昌、鈴星、陀羅同在命宮三方四正。', note: '古文列為需要留意的組合，現代讀法多看實際行運。', test: inSquare(['武曲', '文昌', '鈴星', '陀羅']) },
];

/** @param {ChartData} data @returns {Pattern[]} */
export function detectPatterns(data) {
  const chart = reader(data);
  return patternRules.flatMap(({ test, ...rule }) => {
    const hit = test(chart);
    return hit ? [{ ...rule, ...hit }] : [];
  });
}
