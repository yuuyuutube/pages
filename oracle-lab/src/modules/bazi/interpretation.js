import { elementOf, stems } from './knowledge.js';

export const temperamentSource = 'https://zh.wikisource.org/zh-hant/三命通會/卷七';
export const fortuneSource = 'https://libokang.com/zh-hant/classics/bazi/the-true-explanation-of-ziping-original-text/';

const temperament = {
  木: '傳統以「仁」象徵關懷他人、體恤處境，也借草木的生長比喻培養和扶持。',
  火: '傳統以「禮」象徵接待與相處的分寸，也借火的光亮比喻熱情和明朗的表達。',
  土: '傳統稱「土主信」，常用守信、重承諾、做事求穩來說明，像土地承托作物、給它生長的時間。',
  金: '傳統以「義」象徵看重原則與公平，也借金屬的質地比喻做事清楚、有決斷。',
  水: '傳統以「智」象徵觀察、思考與應變，也借水順勢而流的意象比喻彈性。',
};

/**
 * 性情取象以已確定的日主為索引，五行分布字數不參與。
 * @param {string | null} dayMaster
 */
export function temperamentOf(dayMaster) {
  if (!dayMaster || dayMaster.length !== 1 || !stems.includes(dayMaster)) return null;
  const element = /** @type {keyof typeof temperament} */ (elementOf(dayMaster));
  return { dayMaster, element, body: temperament[element] };
}

const fortuneThemes = {
  比肩: '自主與同輩互動。取象常談自己的立場，以及和同事、同伴如何分工。',
  劫財: '同輩競合與資源分配。取象會留意合作和競爭同時出現時，資源如何共享。',
  食神: '創作、技藝與分享。取象常談把能力用在作品、日常或照料他人。',
  傷官: '表達、創新與對規則的提問。取象常談如何說出觀點、如何面對既有做法。',
  偏財: '流動的資源與多元來源。取象常談機會、交換與資源的調度。',
  正財: '固定資源與日常收支。取象常談收入、開支及資源的安排。',
  七殺: '外在壓力、競爭與應變。取象常談面對要求時的行動與承擔。',
  正官: '規則、角色與責任。取象常談制度中的要求與可承擔的職分。',
  偏印: '專門知識與不同角度。取象常談獨立思考、鑽研和另類學習途徑。',
  正印: '學習、支持與照料。取象常談知識的吸收，以及師友或制度提供的支持。',
};

/** @param {string | null} tenGod */
export function fortuneThemeOf(tenGod) {
  if (!tenGod || !Object.hasOwn(fortuneThemes, tenGod)) return null;
  return { tenGod, body: fortuneThemes[/** @type {keyof typeof fortuneThemes} */ (tenGod)] };
}
