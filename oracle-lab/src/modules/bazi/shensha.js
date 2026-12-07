import { branches } from './knowledge.js';

/** @typedef {import('./knowledge.js').Pillar} Pillar */
/** @typedef {'年干' | '月干' | '日干' | '年支' | '月支' | '日支'} Basis */

export const shenshaSource = 'https://github.com/jinchenma94/bazi-skill/blob/112a5d84cd1a001a0038cafca3be68d93e4c0cc9/references/shensha-table.md';
export const bladeSource = 'https://zh.wikisource.org/zh-hant/三命通會/卷三';

const labels = /** @type {const} */ (['年', '月', '日', '時']);
/** @param {string} text */
const table = (text) => Object.fromEntries(text.split(' ').map((pair) => [pair[0], pair.slice(1)]));
/** 三合局的四個代表地支：長生、帝旺、墓、驛馬等都以局查。 @param {string} branch */
const trine = (branch) => ['申子辰', '寅午戌', '巳酉丑', '亥卯未'].find((group) => group.includes(branch)) ?? '';
/** @param {Record<string, string>} map */
const byTrine = (map) => /** @param {string} branch */ (branch) => map[trine(branch)];

const noble = table('甲丑未 乙子申 丙亥酉 丁亥酉 戊丑未 己子申 庚丑未寅午 辛寅午 壬卯巳 癸卯巳');
const literary = table('甲巳 乙午 丙申 丁酉 戊申 己酉 庚亥 辛子 壬寅 癸卯');
const study = table('甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯');
const salary = table('甲寅 乙卯 丙巳 丁午 戊巳 己午 庚申 辛酉 壬亥 癸子');
const carriage = table('甲辰 乙巳 丙未 丁申 戊未 己申 庚戌 辛亥 壬丑 癸寅');
const heavenly = table('寅丁 卯申 辰壬 巳辛 午亥 未甲 申癸 酉寅 戌丙 亥乙 子己 丑庚');
const monthly = table('寅丙 午丙 戌丙 申壬 子壬 辰壬 亥甲 卯甲 未甲 巳庚 酉庚 丑庚');
const lonely = table('亥寅 子寅 丑寅 寅巳 卯巳 辰巳 巳申 午申 未申 申亥 酉亥 戌亥');
const widow = table('亥戌 子戌 丑戌 寅丑 卯丑 辰丑 巳辰 午辰 未辰 申未 酉未 戌未');

/**
 * 羊刃採《三命通會》「祿前一位」：陰干也取祿的下一支。
 * bazi-skill 的陰干取帝旺（且辛取子），兩者口徑不同，這裡在說明中標出。
 * @param {string} stem
 */
const blade = (stem) => branches[(branches.indexOf(salary[stem]) + 1) % 12];

/**
 * @typedef {{ name: string; bases: Basis[]; target: '天干' | '地支'; rule: string; lookup: (char: string) => string }} StarRule
 * @type {StarRule[]}
 */
export const starRules = [
  { name: '天乙貴人', bases: ['年干', '日干'], target: '地支', rule: '甲戊庚見丑未、乙己見子申、丙丁見亥酉、壬癸見卯巳、辛見寅午，庚另加寅午。', lookup: (c) => noble[c] },
  { name: '文昌', bases: ['年干', '日干'], target: '地支', rule: '甲巳、乙午、丙戊申、丁己酉、庚亥、辛子、壬寅、癸卯。', lookup: (c) => literary[c] },
  { name: '學堂', bases: ['日干'], target: '地支', rule: '日干的長生位，例如甲見亥、丙見寅。', lookup: (c) => study[c] },
  { name: '祿神', bases: ['日干'], target: '地支', rule: '日干的臨官位，例如甲見寅、庚見申。', lookup: (c) => salary[c] },
  { name: '羊刃', bases: ['日干'], target: '地支', rule: '祿前一位，例如甲祿寅、卯為刃；乙祿卯、辰為刃。', lookup: blade },
  { name: '金輿', bases: ['日干'], target: '地支', rule: '甲辰、乙巳、丙戊未、丁己申、庚戌、辛亥、壬丑、癸寅。', lookup: (c) => carriage[c] },
  { name: '天德', bases: ['月支'], target: '天干', rule: '寅月見丁、辰月見壬、巳月見辛等；卯、午、酉月查的是地支申、亥、寅。', lookup: (c) => heavenly[c] },
  { name: '月德', bases: ['月支'], target: '天干', rule: '寅午戌月見丙、申子辰月見壬、亥卯未月見甲、巳酉丑月見庚。', lookup: (c) => monthly[c] },
  { name: '天醫', bases: ['月支'], target: '地支', rule: '月支的前一位，例如寅月見丑。', lookup: (c) => branches[(branches.indexOf(c) + 11) % 12] },
  { name: '將星', bases: ['年支', '日支'], target: '地支', rule: '三合局的中間一支：寅午戌見午、申子辰見子、巳酉丑見酉、亥卯未見卯。', lookup: byTrine({ 寅午戌: '午', 申子辰: '子', 巳酉丑: '酉', 亥卯未: '卯' }) },
  { name: '華蓋', bases: ['年支', '日支'], target: '地支', rule: '三合局的墓庫：寅午戌見戌、申子辰見辰、巳酉丑見丑、亥卯未見未。', lookup: byTrine({ 寅午戌: '戌', 申子辰: '辰', 巳酉丑: '丑', 亥卯未: '未' }) },
  { name: '驛馬', bases: ['年支', '日支'], target: '地支', rule: '寅午戌見申、申子辰見寅、巳酉丑見亥、亥卯未見巳。', lookup: byTrine({ 寅午戌: '申', 申子辰: '寅', 巳酉丑: '亥', 亥卯未: '巳' }) },
  { name: '咸池', bases: ['年支', '日支'], target: '地支', rule: '寅午戌見卯、申子辰見酉、巳酉丑見午、亥卯未見子。', lookup: byTrine({ 寅午戌: '卯', 申子辰: '酉', 巳酉丑: '午', 亥卯未: '子' }) },
  { name: '劫煞', bases: ['年支', '日支'], target: '地支', rule: '申子辰見巳、寅午戌見亥、巳酉丑見寅、亥卯未見申。', lookup: byTrine({ 申子辰: '巳', 寅午戌: '亥', 巳酉丑: '寅', 亥卯未: '申' }) },
  { name: '災煞', bases: ['年支', '日支'], target: '地支', rule: '申子辰見午、寅午戌見子、巳酉丑見卯、亥卯未見酉。', lookup: byTrine({ 申子辰: '午', 寅午戌: '子', 巳酉丑: '卯', 亥卯未: '酉' }) },
  { name: '亡神', bases: ['年支', '日支'], target: '地支', rule: '申子辰見亥、寅午戌見巳、巳酉丑見申、亥卯未見寅。', lookup: byTrine({ 申子辰: '亥', 寅午戌: '巳', 巳酉丑: '申', 亥卯未: '寅' }) },
  { name: '孤辰', bases: ['年支'], target: '地支', rule: '亥子丑年見寅、寅卯辰年見巳、巳午未年見申、申酉戌年見亥。', lookup: (c) => lonely[c] },
  { name: '寡宿', bases: ['年支'], target: '地支', rule: '亥子丑年見戌、寅卯辰年見丑、巳午未年見辰、申酉戌年見未。', lookup: (c) => widow[c] },
];

const basisIndex = { 年干: [0, 'stem'], 月干: [1, 'stem'], 日干: [2, 'stem'], 年支: [0, 'branch'], 月支: [1, 'branch'], 日支: [2, 'branch'] };

/**
 * 依各神煞的查法，用已確定的起查字找對應干支，再列出命中的柱位。
 * 起查柱未確定時整條略過；未確定的柱位不參與命中。
 * @param {(Pillar | null)[]} pillars
 */
export function advancedStars(pillars) {
  const found = [];
  for (const rule of starRules) {
    const lookups = [];
    for (const basis of rule.bases) {
      const [index, part] = /** @type {[number, 'stem' | 'branch']} */ (basisIndex[basis]);
      const source = pillars[index];
      if (!source) continue;
      const char = source[part];
      const targets = rule.lookup(char);
      // 天德在卯、午、酉月是地支，其餘是天干。
      const targetKind = rule.name === '天德' && branches.includes(targets) ? 'branch' : rule.target === '天干' ? 'stem' : 'branch';
      const hits = pillars.flatMap((pillar, i) => pillar && targets.includes(pillar[targetKind]) ? [{ position: i, char: pillar[targetKind] }] : []);
      lookups.push({ basis, char, targets: [...targets], targetKind: targetKind === 'stem' ? '天干' : '地支', hits });
    }
    const hits = [...new Map(lookups.flatMap((item) => item.hits).map((hit) => [hit.position, hit])).values()].sort((a, b) => a.position - b.position);
    if (hits.length) found.push({ name: rule.name, rule: rule.rule, lookups, positions: hits.map((hit) => hit.position), labels: hits.map((hit) => `${labels[hit.position]}${hit.char}`) });
  }
  return found;
}
