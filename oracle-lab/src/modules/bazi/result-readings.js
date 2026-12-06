import { branches, elementOf, stems } from './knowledge.js';
import { fortuneThemeOf } from './interpretation.js';
import { elementReadings, relationReadings, starReadings, tenGodReadings } from './reading.js';

export const relationSource = 'https://zh.wikisource.org/zh-hant/三命通會/卷二';
export const nayinSource = 'https://zh.wikisource.org/zh-hant/三命通會/卷一';
export const starsSource = 'https://zh.wikisource.org/zh-hant/三命通會/卷三';

export const pillarReadings = {
  年柱: '年柱由出生時所在的立春年決定。傳統讀盤有時用這個位置談家族背景、早年環境，以及較外圍的人際關係。',
  月柱: '月柱由出生時所在的節令決定。月支稱月令，常用來看出生季節，也有讀法從這個位置談成長環境與日常分工。',
  日柱: '日柱由出生地的民用日期和換日規則決定。上面的天干是日主。下面的日支，有些讀法用來談親密關係與日常相處。',
  時柱: '時柱由出生時間換成的時辰決定。有些讀法從這個位置談後輩、長期投入的事情與較晚的人生階段。',
};

/** @param {string} char */
export function ganzhiReading(char) {
  const ganIndex = stems.indexOf(char);
  const zhiIndex = branches.indexOf(char);
  const index = ganIndex >= 0 ? ganIndex : zhiIndex;
  if (char.length !== 1 || index < 0) return null;
  const kind = ganIndex >= 0 ? '天干' : '地支';
  const element = /** @type {keyof typeof elementReadings} */ (elementOf(char));
  const yinYang = index % 2 ? '陰' : '陽';
  const animal = zhiIndex >= 0 ? '鼠牛虎兔龍蛇馬羊猴雞狗豬'[zhiIndex] : null;
  return { kind, element, yinYang, animal, image: elementReadings[element] };
}

const godExamples = {
  比肩: '例如幾位同輩並肩做事，各有一套做法，需要留出能自主決定的空間。',
  劫財: '例如和兄弟姊妹或同輩既能互相幫忙，也可能得協調分工、份額或使用同一份資源的順序。',
  食神: '例如熟悉一項手藝後，把做法整理成作品，或分享給身邊的人。',
  傷官: '例如發現原有做法不順手，試著說出不同觀點，並提出新的作法。',
  偏財: '例如有人帶來新的合作機會，於是討論如何交換、調度原本分散的資源。',
  正財: '例如有固定收入或定期支出，要分配每月可使用的資源。',
  七殺: '例如短時間內面對比平常更高的要求，要在壓力下決定先處理什麼。',
  正官: '例如接手有明確職責的角色，得按照共同規則完成分內的工作。',
  偏印: '例如遇到一般方法解不開的問題，改從專門資料或不同角度研究。',
  正印: '例如向有經驗的人學習，在回饋與支持下逐漸摸清做法。',
};

/** @param {string | null} name */
export function readTenGod(name) {
  const theme = fortuneThemeOf(name);
  if (!theme) return null;
  const key = /** @type {keyof typeof tenGodReadings} */ (theme.tenGod);
  return { rule: tenGodReadings[key], theme: theme.body, example: godExamples[key] };
}

export const nayinImages = {
  海中金: '藏在海底的金屬，取其藏於深水的意象。',
  爐中火: '爐裡持續燃燒的火，讓人聯想到聚熱與冶煉。',
  大林木: '林中成片的高大樹木，取其群木生長的意象。',
  路旁土: '道路兩旁的土，取其承托道路的意象。',
  劍鋒金: '鍛成劍刃的金屬，取其鋒利成形的意象。',
  山頭火: '山頭上可遠望的火光，取其居高而明的意象。',
  澗下水: '從山澗低處流過的水，取其循地勢而下的意象。',
  城頭土: '築成城垣的土，取其圍護與成形的意象。',
  白蠟金: '以名稱中的白蠟比喻金屬，取其尚可冶整成形的意象。',
  楊柳木: '楊柳細枝可彎，取其柔韌、隨風搖曳的意象。',
  泉中水: '從地中湧出的泉水，取其有源而流的意象。',
  屋上土: '用在屋頂的泥瓦，取其成形後遮蔽風雨的意象。',
  霹靂火: '雷電迸發的光火，取其突然明亮的意象。',
  松柏木: '四季常綠的松柏，取其經寒而長的意象。',
  長流水: '綿延不斷的水流，取其循道持續的意象。',
  沙中金: '混在砂礫中的金屬，取其夾藏、需要辨取的意象。',
  山下火: '山腳附近的火光，取其在低處發亮的意象。',
  平地木: '平地長成的樹木，取其扎根於開闊土壤的意象。',
  壁上土: '用於牆壁的土，取其形成界面、隔開內外的意象。',
  金箔金: '打成薄箔的金屬，取其柔薄、用來貼飾的意象。',
  覆燈火: '有遮罩護著的燈火，取其小而可照明的意象。',
  天河水: '取天上河流的想像，也讓人聯想到自天而降的水。',
  大驛土: '驛道和驛站一帶的土地，取其承載往來的意象。',
  釵釧金: '製成髮釵與手環的金屬，取其經雕琢而成器的意象。',
  桑柘木: '古人生活所用的桑樹與柘樹，取其可栽培、可利用的意象。',
  大溪水: '順著溪谷匯流而下的水，取其受地勢引導的意象。',
  沙中土: '夾著細砂的土，取其散落、顆粒分明的意象。',
  天上火: '取日光照耀的意象，比喻火光從高處照到廣處。',
  石榴木: '會開花結果的石榴樹，取其在枝頭結實的意象。',
  大海水: '聚納眾流的海水，取其廣大與容納的意象。',
};

const relationThemes = {
  天干五合: '常用相牽或互相配合來理解，像兩個原本分開的角色因為一件事需要一起安排。',
  六合: '常用靠近、接合來理解，像不同安排逐漸互相配合，也可能因此彼此牽動。',
  六沖: '通常用移動或重新協調來理解，像兩邊的安排都要往前走，舊有順序便需要調整。',
  六害: '常以間接牽絆作比喻，像其中一邊改了做法，另一邊的配合變得不容易。',
  六破: '常以原有安排出現缺口作比喻，例如原先配合的步調開始鬆動，需要重新接合。',
  刑: '白話可用摩擦、牽制或反覆作比喻，偏向描述一種相處或處理事情的形態。',
  三合: '常用三方聚成一組來理解，像不同位置的作用逐漸往同一方向聚集。',
  三刑: '常用幾股要求同時相牽來理解，像原有做法在多方牽制下出現摩擦。',
};

const selfExamples = {
  辰: '例如想把一件事想周全，分析一輪又回頭重做，於是比較難收尾。',
  午: '例如心急時一再催自己快一點，節奏越催越緊。',
  酉: '例如反覆檢查某個細節，越想做到完整，越不容易放手。',
  亥: '例如把想法留在心裡一再琢磨，同一個念頭繞了好幾圈。',
};

const combinedElements = {
  申子辰: '水',
  亥卯未: '木',
  寅午戌: '火',
  巳酉丑: '金',
};

/** @param {string} kind @param {string} chars */
export function readRelation(kind, chars) {
  const key = /** @type {keyof typeof relationReadings} */ (kind);
  const base = relationReadings[key];
  const theme = relationThemes[key];
  let title = `${chars}${kind}`;
  let match = `${[...chars].join('、')}同時出現，符合${kind}的對照條件。`;
  let example = theme;
  if (kind === '刑' && chars.length === 2 && chars[0] === chars[1] && Object.hasOwn(selfExamples, chars[0])) {
    const branch = /** @type {keyof typeof selfExamples} */ (chars[0]);
    title = `${chars}自刑`;
    match = `兩個柱位都見${branch}，在這套規則叫「自刑」。單獨出現一個${branch}時，這一條尚未成立。`;
    example = `白話常以自己反覆拉扯來比喻。${selfExamples[branch]}`;
  } else if (kind === '刑' || kind === '三刑') {
    const sorted = [...chars].sort().join('');
    const group = sorted === [...'子卯'].sort().join('') ? '無禮之刑'
      : [...chars].every((char) => '寅巳申'.includes(char)) ? '無恩之刑' : '恃勢之刑';
    match += `傳統歸在「${group}」這一組。這是配對名稱，閱讀時可以先看是哪幾個位置牽動。`;
  } else if (kind === '三合') {
    const key = /** @type {keyof typeof combinedElements | undefined} */ (
      Object.keys(combinedElements).find((name) => [...name].sort().join('') === [...chars].sort().join('')));
    if (key) match += `這一組在傳統表裡歸${combinedElements[key]}；是否成化還需另看條件。`;
  }
  return { title, match, base, example };
}

export const starThemes = {
  驛馬: '象徵移動、往返與接觸新環境。可用通勤、奔波或不同地方之間的往來作為理解例子。',
  '桃花（咸池）': '象徵人際互動、吸引與被看見。有些讀法也從社交場合或審美表達來談這個標記。',
  旬空: '常用尚待落實或一時使不上力來比喻。讀盤會先看落在哪個位置，再與其他干支合參。',
};

/** @param {string} kind @param {string} branch @param {string | null} dayBranch */
export function readStar(kind, branch, dayBranch) {
  const key = /** @type {keyof typeof starReadings} */ (kind);
  return {
    rule: starReadings[key],
    match: kind === '旬空'
      ? `依日柱所屬的旬查出 ${branch}，命盤標出實際出現對應地支的位置。`
      : `這張盤以日支 ${dayBranch ?? '未確定'} 查到 ${branch}，並標出出現這個地支的位置。`,
    theme: starThemes[key],
  };
}
