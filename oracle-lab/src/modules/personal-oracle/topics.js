// Stage 06 主題索引：把各體系「已有知識條目與出處」的本命概念歸到共同主題。
// 映射只用於索引，不把不同體系的概念視為等價，也不產生分數或結論。

export const mappingVersion = '1.0.0';

export const topics = /** @type {const} */ ([
  { id: 'self', label: '自我與核心特質' },
  { id: 'mind', label: '思考與溝通' },
  { id: 'relation', label: '情感與關係' },
  { id: 'action', label: '行動與事業' },
  { id: 'resource', label: '資源與物質' },
  { id: 'cycles', label: '時間週期' },
  { id: 'space', label: '方位與空間' },
]);
/** @typedef {typeof topics[number]['id']} TopicId */

export const sharedLimit = '主題索引只說明「哪些體系用哪個概念談到這個主題」，不表示這些概念等價，也不代表多個體系一致就互相印證。';

const wiki = (/** @type {string} */ section) => ({ title: `Wikipedia · Planets in astrology（${section}）`, url: `https://en.wikipedia.org/wiki/Planets_in_astrology#${section}` });
const ziweiSource = { title: 'Numerologist_skills · 紫微斗數宮位參考', url: 'https://github.com/FANzR-arch/Numerologist_skills/tree/cf1f2ea122a64aa84978f8b076eb8ee4536a435f/ziwei-doushu/references' };
const jovianTypes = { title: 'Jovian Archive · 人類圖四種類型', url: 'https://jovianarchive.com/blogs/human-design-basics/the-4-human-design-types' };
const jovianDictionary = { title: 'Jovian Archive · 人類圖辭典', url: 'https://jovianarchive.com/pages/human-design-dictionary' };

/**
 * @typedef {{ system: string; concept: string; label: string; topic: TopicId; reason: string; knowledge: string; source: { title: string; url: string }; limit?: string }} TopicMapping
 */

/** @type {TopicMapping[]} */
export const mappings = [
  // 自我與核心特質
  { system: 'astrology', concept: 'astro:sun', label: '太陽星座', topic: 'self', knowledge: 'astrology/knowledge.js#planets.Sun',
    reason: '星體知識庫把太陽描述為自我意識與想投入的方向。', source: wiki('Sun') },
  { system: 'astrology', concept: 'astro:ascendant', label: '上升星座', topic: 'self', knowledge: 'astrology/knowledge.js#houses[0]',
    reason: '上升落在第一宮宮頭，傳統用來談呈現自己與進入新情境的方式。', source: { title: 'Wikipedia · Ascendant', url: 'https://en.wikipedia.org/wiki/Ascendant' },
    limit: '需要確切出生時間與地點。' },
  { system: 'bazi', concept: 'bazi:day-master', label: '日主', topic: 'self', knowledge: 'bazi/knowledge.js#glossary.日主',
    reason: '子平法以日柱天干為命主，十神與十二長生都以它為參照。', source: { title: 'bazi-skill · 子平基礎', url: 'https://github.com/jinchenma94/bazi-skill/tree/112a5d84cd1a001a0038cafca3be68d93e4c0cc9' } },
  { system: 'ziwei', concept: 'ziwei:soul', label: '命宮主星', topic: 'self', knowledge: 'ziwei/knowledge.js#palaces.命宮',
    reason: '命宮是本命盤主軸，傳統用來談自我定位與行事習慣。', source: ziweiSource },
  { system: 'human-design', concept: 'hd:type', label: '類型', topic: 'self', knowledge: 'human-design/data.js#types',
    reason: '類型依中心定義分類，是人類圖描述個人運作方式的第一層。', source: jovianTypes },
  { system: 'human-design', concept: 'hd:profile', label: '人生角色', topic: 'self', knowledge: 'human-design/data.js#profileLines',
    reason: '人生角色取個性與設計太陽的爻，人類圖用來談人格特質的組合。', source: jovianDictionary },
  { system: 'numerology', concept: 'numerology:life-path', label: '生命數', topic: 'self', knowledge: 'numerology/knowledge.js#numberNotes',
    reason: 'Numerology.com 把生命數當作核心數字，描述性格與人生方向。', source: { title: 'Numerology.com · 生命數', url: 'https://www.numerology.com/articles/your-numerology-chart/life-path-number-meanings/' } },
  { system: 'sukuyodo', concept: 'sukuyodo:natal', label: '本命宿', topic: 'self', knowledge: 'sukuyodo/knowledge.js#mansionProfiles',
    reason: '《宿曜經》〈宿直所生〉按出生所值的宿描述其人性情。', source: { title: '《宿曜經》卷上 · 宿直所生', url: 'https://www.dazangjing.org/read/zh-hant/T1299_001.html' } },
  { system: 'vedic', concept: 'vedic:lagna', label: '上升（Lagna）', topic: 'self', knowledge: 'vedic/knowledge.js#houses[0]',
    reason: '整宮制以上升星座為第一宮，傳統把第一宮讀作自我與身體。', source: { title: 'Bṛhat Parāśara Horā Śāstra · 十二宮主落宮', url: 'https://saptamatrika.ru/en/chapter-26-en' },
    limit: '需要確切出生時間與地點。' },
  { system: 'seven-luminaries', concept: 'seven:life', label: '命宮', topic: 'self', knowledge: 'seven-luminaries/knowledge.js#references',
    reason: '《張果星宗》〈宮度主論〉以命宮為一盤之主。', source: { title: '《張果星宗》宮度主論、身度主論與十二宮主論', url: 'https://wk.100ke.info/wiki/Page%3AGujin_Tushu_Jicheng%2C_Volume_468_%281700-1725%29.djvu/107' },
    limit: '命度的宿界待對照。' },
  { system: 'he-luo', concept: 'he-luo:earlier', label: '先天卦', topic: 'self', knowledge: 'he-luo/engine.js#references',
    reason: '《河洛理數》以生辰干支取數起先天卦，作為本命卦。', source: { title: '《河洛理數》卷一 · 起卦、元堂與換卦', url: 'https://www.shidianguji.com/zh/book/NA09030/chapter/1m8od60nhc1me' } },
  { system: 'qimen-lifetime', concept: 'qimen:year-life', label: '年命宮', topic: 'self', knowledge: 'qimen-lifetime/engine.js#references',
    reason: '終身局以出生年干所落的宮代表本人。', source: { title: '白話命理 · 奇門終身局及年命取法', url: 'https://baihuamingli.com/tools/qimen-birth/' } },
  { system: 'dreamspell', concept: 'dreamspell:kin', label: '銀河印記', topic: 'self', knowledge: 'maya/dreamspell/knowledge.js#references',
    reason: 'Dreamspell 以出生 Kin 為個人的銀河印記。', source: { title: 'Foundation for the Law of Time · 出生 Kin 與閏日', url: 'https://lawoftime.org/decode/' } },

  // 思考與溝通
  { system: 'astrology', concept: 'astro:mercury', label: '水星星座', topic: 'mind', knowledge: 'astrology/knowledge.js#planets.Mercury',
    reason: '水星在原體系連結學習、推理與交換資訊。', source: wiki('Mercury') },

  // 情感與關係
  { system: 'astrology', concept: 'astro:moon', label: '月亮星座', topic: 'relation', knowledge: 'astrology/knowledge.js#planets.Moon',
    reason: '月亮常用來談情緒回應與如何得到支持。', source: wiki('Moon') },
  { system: 'astrology', concept: 'astro:venus', label: '金星星座', topic: 'relation', knowledge: 'astrology/knowledge.js#planets.Venus',
    reason: '金星常用來看喜好、親近的方式與相處中的互惠。', source: wiki('Venus') },
  { system: 'ziwei', concept: 'ziwei:spouse', label: '夫妻宮主星', topic: 'relation', knowledge: 'ziwei/knowledge.js#palaces.夫妻',
    reason: '夫妻宮是傳統談伴侶與親密關係的宮位。', source: ziweiSource },
  { system: 'vedic', concept: 'vedic:moon', label: '月亮星座（Rāśi）', topic: 'relation', knowledge: 'vedic/knowledge.js#grahas.Moon',
    reason: '月亮在吠陀占星代表感受與如何取得安定，月亮落座有專章。', source: { title: 'Bṛhat Jātaka · 月亮落座', url: 'https://zodiac.stream/library/brihat-jataka/18-on-the-moon-in-the-several-signs-of-the-zodiac/' } },

  // 行動與事業
  { system: 'astrology', concept: 'astro:mars', label: '火星星座', topic: 'action', knowledge: 'astrology/knowledge.js#planets.Mars',
    reason: '火星常與採取行動、面對競爭和表達需求連結。', source: wiki('Mars') },
  { system: 'ziwei', concept: 'ziwei:career', label: '官祿宮主星', topic: 'action', knowledge: 'ziwei/knowledge.js#palaces.官祿',
    reason: '官祿宮又稱事業宮，傳統用來談工作角色與做事方式。', source: ziweiSource },
  { system: 'human-design', concept: 'hd:strategy', label: '策略', topic: 'action', knowledge: 'human-design/data.js#types.strategy',
    reason: '每個類型有對應策略，描述投入與行動的起點。', source: jovianTypes },
  { system: 'human-design', concept: 'hd:authority', label: '內在權威', topic: 'action', knowledge: 'human-design/data.js#authorities',
    reason: '內在權威是人類圖描述做決定方式的概念。', source: jovianDictionary },

  // 資源與物質
  { system: 'ziwei', concept: 'ziwei:wealth', label: '財帛宮主星', topic: 'resource', knowledge: 'ziwei/knowledge.js#palaces.財帛',
    reason: '財帛宮是傳統讀盤談資源取得與收支的宮位。', source: ziweiSource },

  // 時間週期（只列名稱，時間軸留給 Stage 04）
  { system: 'bazi', concept: 'bazi:cycles', label: '大運', topic: 'cycles', knowledge: 'bazi/knowledge.js#glossary.大運',
    reason: '大運以年干陰陽與傳統參數定順逆，從月柱推排人生階段。', source: { title: 'lunar-javascript · 起運與大運', url: 'https://github.com/6tail/lunar-javascript/tree/v1.7.8' } },
  { system: 'ziwei', concept: 'ziwei:decades', label: '大限', topic: 'cycles', knowledge: 'ziwei/knowledge.js#glossary',
    reason: '大限按五行局起運、依陰陽男女定順逆，每十年行一宮。', source: { title: 'iztro · 紫微斗數排盤', url: 'https://github.com/SylarLong/iztro/tree/v2.6.2' } },
  { system: 'numerology', concept: 'numerology:personal-year', label: '個人年', topic: 'cycles', knowledge: 'numerology/knowledge.js#cycleNotes',
    reason: '個人年以生日加流年歸約，形成九年循環。', source: { title: 'World Numerology · 個人年與個人月', url: 'https://www.worldnumerology.com/personal-numerology-forecast/' } },
  { system: 'vedic', concept: 'vedic:dasha', label: '出生大運主星', topic: 'cycles', knowledge: 'vedic/knowledge.js#grahas',
    reason: 'Vimshottari 以出生月宿主星起運，九曜依序輪替。', source: { title: 'Phaladīpikā · 大運、宮主與子運', url: 'https://www.panchanga.lv/wp-content/uploads/2020/06/Phaladipika_Shri-Mantreswara.pdf#page=174' } },
  { system: 'he-luo', concept: 'he-luo:periods', label: '爻運', topic: 'cycles', knowledge: 'he-luo/engine.js#references',
    reason: '先天卦與後天卦從元堂起，按爻分配年限。', source: { title: '《河洛理數》卷一 · 起卦、元堂與換卦', url: 'https://www.shidianguji.com/zh/book/NA09030/chapter/1m8od60nhc1me' } },

  // 方位與空間
  { system: 'directions', concept: 'directions:home', label: '命卦', topic: 'space', knowledge: 'directions/knowledge.js#references',
    reason: '八宅以命卦分東西四命，再依大游年排出八方吉凶。', source: { title: '《陽宅三要》〈大游年歌〉', url: 'https://changxianyi.com/guji/yangzhai-sanyao/qing-volume-one-complete-20261112/great-wandering-year/' } },
  { system: 'directions', concept: 'directions:best', label: '生氣方', topic: 'space', knowledge: 'directions/knowledge.js#references',
    reason: '大游年把生氣列為八方之首。', source: { title: '《八宅明鏡》〈驗過吉凶八位總斷〉', url: 'https://changxianyi.com/guji/bazhai/selected-text-20260928/lower-02/' } },
  { system: 'nine-star-ki', concept: 'nine-star:annual', label: '本命星', topic: 'space', knowledge: 'nine-star-ki/knowledge.js#stars',
    reason: '九星氣學以本命星對照年盤、月盤判斷方位。', source: { title: 'URANAHI · 九星氣學方位與盤例', url: 'https://uranahi.com/kyusei/houi/' } },
];

/** 沒有可映射概念的體系，說明原因而不硬湊主題。 */
export const unmapped = {
  maya: '史實瑪雅曆只算出日期在 Tzolk’in、Haab’ 與長紀曆的位置，本站沒有收錄有出處的個人性格解讀。',
};

/**
 * @param {{ id: string; name: string; reading: { concepts: Record<string, string> } | null }[]} entries
 */
export function topicIndex(entries) {
  return topics.map((topic) => {
    const items = mappings.filter((mapping) => mapping.topic === topic.id).flatMap((mapping) => {
      const entry = entries.find(({ id }) => id === mapping.system);
      const value = entry?.reading?.concepts[mapping.concept];
      return entry && value ? [{ ...mapping, systemName: entry.name, value }] : [];
    });
    const systems = new Set(items.map(({ system }) => system));
    return { ...topic, items, systems: systems.size, coverage: /** @type {'multi' | 'single' | 'none'} */ (systems.size > 1 ? 'multi' : systems.size ? 'single' : 'none') };
  });
}
