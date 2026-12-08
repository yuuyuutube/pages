import { elementOf, elements } from '../bazi/knowledge.js';
import { doorMeaning, starMeaning } from './knowledge.js';
import { stemPairs } from './stem-pairs.js';
import { locatePillar, palaceName } from './plate.js';

/** @typedef {import('./plate.js').Plate} Plate */
/** @typedef {Plate['cells'][number]} Cell */
/** @typedef {import('./engine.js').Candidate} Candidate */

/** @param {string} a @param {string} b */
export function phaseDelta(a, b) {
  return (elements.indexOf(/** @type {typeof elements[number]} */ (b))
    - elements.indexOf(/** @type {typeof elements[number]} */ (a)) + 5) % 5;
}

const attacks = /** @type {Record<string, number>} */ ({ 戊: 3, 己: 2, 庚: 8, 辛: 9, 壬: 4, 癸: 4 });
// 三奇六儀入墓常用表：乙未、丙戌、丁丑、戊戌、己丑、庚丑、辛辰、壬辰、癸未。
const tombPalaces = /** @type {Record<string, number>} */ ({ 乙: 2, 丙: 6, 丁: 8, 戊: 6, 己: 8, 庚: 8, 辛: 4, 壬: 4, 癸: 2 });
const hourTombs = new Set(['丙戌', '戊戌', '壬辰', '丁丑', '癸未']);
const tongzongOnly = new Set(['乙未', '辛丑']);

/** @param {Cell} cell @param {Plate} plate @param {string} hour */
export function palaceAnalysis(cell, plate, hour) {
  const { earth, sky, skyGuest, star, starHome, door, doorHome, number, element } = cell;
  const stems = [sky, skyGuest].flatMap((stem) => stem ? [{ stem, earth,
    relation: ['比和', '天生地', '天剋地', '地剋天', '地生天'][phaseDelta(elementOf(stem), elementOf(earth))] }] : []);
  const starRelation = star ? ['星宮比和', '星生宮', '星剋宮', '宮剋星', '宮生星'][phaseDelta(starMeaning(star)[0], element)] : null;
  const patterns = [];
  const grounds = earth !== cell.earthGuest && cell.earthGuest ? [earth, cell.earthGuest] : [earth];
  for (const { stem } of stems) {
    for (const ground of grounds) {
      const entry = stemPairs[stem + ground];
      if (entry) patterns.push({ name: entry[0], evidence: `天盤${stem}加地盤${ground} · 十干克應`, note: entry[1] });
    }
    if (door && '乙丙丁'.includes(stem) && ['開門', '休門', '生門'].includes(door)) {
      patterns.push({ name: '三奇配吉門', evidence: `天盤${stem}同宮見${door}` });
    }
    if (attacks[stem] === number) patterns.push({ name: '六儀擊刑', evidence: `天盤${stem}落${palaceName(number)}` });
    if (tombPalaces[stem] === number) patterns.push({ name: '天盤干入墓', evidence: `天盤${stem}落其墓宮 ${palaceName(number)}` });
  }
  if (door && star) {
    const doorPhase = phaseDelta(doorMeaning(door)[0], element);
    if (doorPhase === 2 || doorPhase === 3) {
      patterns.push({ name: doorPhase === 2 ? '門迫' : '門受制', evidence: doorPhase === 2 ? `${door}剋宮` : `宮剋${door}` });
    }
  }
  const opposite = number === 5 ? null : 10 - number;
  // 值符星由旬首所遁六儀的地盤宮出發，移到時干所在宮。值符星回本宮即移宮步數為零，
  // 轉盤與九宮全飛下都等同全盤星伏吟，所以不另列「值符得位」，只在值符宮的星伏吟證據註明。
  if (starHome === number) {
    patterns.push({ name: '星伏吟', evidence: `${star}回本宮${number === plate.leadingStar.palace ? '（值符星亦在本位）' : ''}` });
  }
  if (opposite !== null && starHome === opposite) patterns.push({ name: '星反吟', evidence: `${star}落本宮的對宮` });
  if (doorHome === number) patterns.push({ name: '門伏吟', evidence: `${door}回本宮` });
  if (opposite !== null && doorHome === opposite) patterns.push({ name: '門反吟', evidence: `${door}落本宮的對宮` });
  // 時干入墓看時柱干支本身（干的墓支即時支），屬於整個時辰；盤面上掛在時干所臨的天盤宮。
  if ((hourTombs.has(hour) || tongzongOnly.has(hour)) && locatePillar(plate, hour).sky === number) {
    patterns.push({ name: '時干入墓', evidence: `${hour}時 · 時干${hour[0]}臨此宮天盤${tongzongOnly.has(hour) ? ' · 《奇門遁甲統宗》口徑' : ''}` });
  }
  const constraints = patterns.filter(({ name }) => ['門迫', '六儀擊刑', '天盤干入墓'].includes(name));
  if (constraints.length && patterns.some(({ name }) => name === '三奇配吉門')) {
    patterns.push({ name: '吉門與制約同見', evidence: '三奇配吉門、' + [...new Set(constraints.map(({ name }) => name))].join('、') });
  }
  if (cell.horse && starHome === number && doorHome === number) {
    patterns.push({ name: '伏吟逢時馬', evidence: '星門均回本宮，並同宮見時馬' });
  }
  return { stems, starRelation, patterns };
}

export const patternNotes = /** @type {Record<string, string>} */ ({
  三奇配吉門: '乙、丙、丁與休、生、開門同宮，可從資源和行動條件一起讀。',
  六儀擊刑: '戊震3、己坤2、庚艮8、辛離9、壬癸巽4，依六儀所臨旬首地支的相刑取宮。命中時，可留意受阻、牽制或勉強推進的象意。',
  天盤干入墓: '採奇門常用的三奇六儀墓宮：乙坤2、丙戊乾6、丁己庚艮8、辛壬巽4、癸坤2。用來觀察力量暫藏、沉澱或發揮受限。',
  時干入墓: '時柱干支本身即干逢墓支，如丙戌、戊戌、丁丑、癸未、壬辰時，屬整個時辰的條件，不專屬某宮；盤上標在時干所臨的天盤宮，方便和該宮星門合看。古籍所列時柱略有差異。',
  星伏吟: '九星回到本位，常用來理解反覆或維持原狀。值符星回本宮即全盤星伏吟，不另列值符得位。',
  星反吟: '九星到了本位的對宮，常用來理解反轉和往返。',
  門伏吟: '八門回到本位，可留意原有做法是否反覆。',
  門反吟: '八門到了本位的對宮，可留意情況或做法的翻轉。',
  吉門與制約同見: '同一宮同時有可用條件與受限處。讀吉門時，也把門、干及宮位的制約一起考慮。',
  伏吟逢時馬: '伏吟取重複或維持，時馬取動。兩條線索同時出現，可從變動中保留原有做法理解。',
  門迫: '門的五行剋宮，可同時查看門與所在方位的象意。',
  門受制: '宮的五行剋門，可留意門所象徵的行動在這個方位如何受到限制。',
});

/** @param {Candidate} chart @param {'male' | 'female' | null} parameter */
export function topicPalaces(chart, parameter) {
  const { plate, pillars } = chart;
  /** @param {Partial<Cell>} query */
  const find = (query) => plate.cells.filter((cell) => Object.entries(query).every(([key, value]) =>
    cell[/** @type {keyof Cell} */ (key)] === value)).map(({ number }) => number);
  /** @param {string} name */
  const door = (name) => find({ door: name });
  /** @param {string} name */
  const god = (name) => find({ god: name });
  /** @param {string} name */
  const stem = (name) => [...find({ sky: name }), ...find({ skyGuest: name })];
  /** @param {number} aspect */
  const relatives = (aspect) => plate.cells.filter(({ sky, skyGuest }) => [sky, skyGuest].some((value) =>
    value && phaseDelta(elementOf(pillars[0][0]), elementOf(value)) === aspect)).map(({ number }) => number);
  /** @param {string} label @param {number[]} palaces */
  const match = (label, palaces) => ({ label, palaces });
  /** @param {string} name @param {ReturnType<typeof match>[]} primary @param {ReturnType<typeof match>[]} secondary @param {string} [note] */
  const group = (name, primary, secondary, note = '') => {
    /** @param {ReturnType<typeof match>[]} rules */
    const targets = (rules) => [...new Set(rules.flatMap(({ palaces }) => palaces))].map((number) =>
      ({ number, reasons: [...new Set(rules.filter(({ palaces }) => palaces.includes(number)).map(({ label }) => label))] }));
    return { name, primary: targets(primary), secondary: targets(secondary),
      basis: `主看${primary.map(({ label }) => label).join('、')}，輔看${secondary.map(({ label }) => label).join('、')}。`, note };
  };
  /** @param {string} name */
  const doorRule = (name) => match(name, door(name));
  /** @param {string} name */
  const godRule = (name) => match(name, god(name));
  /** @param {string} name */
  const stemRule = (name) => match('天盤' + name, stem(name));
  /** @param {string} name */
  const starRule = (name) => match(name, find({ star: name }));
  /** @param {number} aspect */
  const related = (aspect) => match(['與年干同五行', '年干所生之干', '年干所剋之干', '剋年干之干', '生年干之干'][aspect], relatives(aspect));
  const variants = parameter ? [parameter] : ['male', 'female'];
  const relationships = variants.map((variant) => {
    const male = variant === 'male';
    return group(`婚戀 · ${male ? '男命' : '女命'}取法`,
      [godRule('六合'), related(male ? 2 : 3), stemRule(male ? '乙' : '庚')], [doorRule('休門'), stemRule(male ? '庚' : '乙')]);
  });
  return [
    group('事業', [doorRule('開門'), godRule('值符'), related(3)], [doorRule('景門'), godRule('九天')]),
    group('財帛', [doorRule('生門'), stemRule('戊'), related(2)], [godRule('九地'), godRule('玄武')]),
    ...relationships,
    // 原名「身體取象」容易被讀成健康斷語；改名並加上框定說明，只列傳統象徵所取的宮位。
    group('身體意象（傳統象徵）', [starRule('天芮'), doorRule('死門'), related(3)], [doorRule('傷門')],
      '傳統以天芮、死門等星門象徵身體與照料，這裡只標出這些符號落在哪一宮，不是健康判斷，也不能取代醫療意見。'),
    group('學業', [related(4), starRule('天輔'), doorRule('景門'), stemRule('丁')], [godRule('九天')]),
    group('居所與差旅', [match('時馬', [plate.horse.palace]), godRule('九天'), doorRule('開門')], [doorRule('傷門'), doorRule('杜門')]),
    group('家庭', [related(4), doorRule('休門')], [match('年命', [chart.yearLife.sky])]),
    group('晚輩', [related(1), match('時干天盤宮', [locatePillar(plate, pillars[3]).sky])], [doorRule('生門')]),
    group('合作', [related(0), godRule('六合')], [doorRule('開門')]),
  ];
}
