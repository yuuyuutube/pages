export const bodies = {
  Sun: { name: '太陽', glyph: '日', text: '七政之一，日躔用來定位節氣與黃道宮。傳統解讀著重能見度、主事與承擔。' },
  Moon: { name: '太陰', glyph: '月', text: '七政之一。月亮移動快，出生時間的誤差較容易改變所在的宿。傳統解讀著重日常、感受與照料。' },
  Mercury: { name: '辰星', glyph: '水', text: '水星的傳統名稱。常與學習、言語、文書和商議相聯。' },
  Venus: { name: '太白', glyph: '金', text: '金星的傳統名稱。常與美感、交往、協調和物質享受相聯。' },
  Mars: { name: '熒惑', glyph: '火', text: '火星的傳統名稱。常與行動、競爭和衝突的處理相聯。' },
  Jupiter: { name: '歲星', glyph: '木', text: '木星的傳統名稱。常與成長、知識、支持和拓展相聯。' },
  Saturn: { name: '鎮星', glyph: '土', text: '土星的傳統名稱。常與秩序、責任、限制和長時間累積相聯。' },
  Rahu: { name: '羅睺', glyph: '羅', text: '火餘，月道與黃道的兩個交點之一。升降交點的名稱可在排盤設定切換。' },
  Ketu: { name: '計都', glyph: '計', text: '土餘，位於羅睺正對面，兩者相距 180°。' },
  Apogee: { name: '月孛', glyph: '孛', text: '水餘。本站以月球平均軌道的遠地點定位。遠地點是月球在該軌道上距離地球最遠的方向。' },
  Ziqi: { name: '紫炁', glyph: '炁', text: '木餘。依古曆給定起點與均速推算，約 28 年一周。' },
};

/** @typedef {import('./engine.js').SevenChart} SevenChart */
/** @typedef {SevenChart['positions'][number]} Position */

export const palaceRulers = /** @type {const} */ ({
  子: 'Saturn', 丑: 'Saturn', 寅: 'Jupiter', 亥: 'Jupiter', 卯: 'Mars', 戌: 'Mars',
  辰: 'Venus', 酉: 'Venus', 巳: 'Mercury', 申: 'Mercury', 午: 'Sun', 未: 'Moon',
});

export const mansionRulers = /** @type {const} */ ({
  角: 'Jupiter', 斗: 'Jupiter', 奎: 'Jupiter', 井: 'Jupiter',
  亢: 'Venus', 牛: 'Venus', 婁: 'Venus', 鬼: 'Venus',
  氐: 'Saturn', 女: 'Saturn', 胃: 'Saturn', 柳: 'Saturn',
  房: 'Sun', 虛: 'Sun', 昴: 'Sun', 星: 'Sun',
  心: 'Moon', 危: 'Moon', 畢: 'Moon', 張: 'Moon',
  尾: 'Mars', 室: 'Mars', 觜: 'Mars', 翼: 'Mars',
  箕: 'Mercury', 壁: 'Mercury', 參: 'Mercury', 軫: 'Mercury',
});

export const houseTopics = {
  命宮: { title: '自我與行事方式', text: '看面對環境的基本態度、如何開啟行動，以及初見時容易被注意到的一面。' },
  財帛: { title: '收入與資源', text: '看收入、物資與金錢的運用，包含如何取得、保存和分配手上的資源。' },
  兄弟: { title: '手足與同輩', text: '看手足和熟識的同輩之間如何往來、互相扶持，以及遇事如何分工。' },
  田宅: { title: '居住與家業', text: '看家庭生活、居所、土地與家業，也可讀對安定生活根基的需求。' },
  男女: { title: '子女與後輩', text: '傳統亦稱子女宮，關於和子女或後輩的相處、照顧和教養。' },
  奴僕: { title: '協作與日常支援', text: '古名與役使、部屬有關。今日可用來看職場的協作、分工和接受協助的方式。' },
  夫妻: { title: '伴侶與長期合作', text: '看親密關係與長期承諾，包括雙方如何協商、維護界線和承擔責任。' },
  疾厄: { title: '身心負荷與照顧', text: '古典用來談體質、病厄與勞損。日常閱讀可留意休息與負荷的平衡。' },
  遷移: { title: '出行與外界機會', text: '看離開熟悉環境後的經驗，包含出行、搬遷與對外發展。' },
  官祿: { title: '工作與公共角色', text: '看工作職責、擔任的角色，以及如何累積專業成果和外界的信任。' },
  福德: { title: '興趣與精神休養', text: '看有哪些興趣、信念或支持能滋養日常，讓人在工作與人際之外恢復精神。' },
  相貌: { title: '外在儀態與呈現', text: '看儀態、表情與身段如何被人感知，也可留意自己慣用的外在呈現方式。' },
};

/** @param {Pick<Position, 'id'|'branch'|'mansion'>} body */
export function dignityFor(body) {
  return { inPalace: palaceRulers[body.branch] === body.id, inMansion: mansionRulers[body.mansion] === body.id };
}

export const references = [
  { title: '《七政算內篇》四餘常數', url: 'https://zh.wikisource.org/zh/朝鮮王朝實錄/世宗實錄/七政算內外篇#第七四餘星' },
  { title: 'Mihn 等人《授時曆相關曆法的間隔常數分析》', url: 'https://doi.org/10.1088/1674-4527/14/4/009' },
  { title: '七政四餘的分宮、宿度與羅計沿革', url: 'https://lhttjdr.github.io/calendar/docs/folk/qizheng' },
  { title: '《張果星宗》宮度主論、身度主論與十二宮主論', url: 'https://wk.100ke.info/wiki/Page%3AGujin_Tushu_Jicheng%2C_Volume_468_%281700-1725%29.djvu/107' },
  { title: 'Mingyu 二十八宿距星資料（SIMBAD）', url: 'https://github.com/Brhiza/mingyu/blob/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/qizheng/mansions-tables.json' },
];
