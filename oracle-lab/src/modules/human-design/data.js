// Gate and channel topology adapted from free-human-design (MIT).
// The 302° gate convention follows Mingyu (MIT). Notices are in vendor/human-design.
export const gateOrder = [
  41, 19, 13, 49, 30, 55, 37, 63, 22, 36, 25, 17, 21, 51, 42, 3,
  27, 24, 2, 23, 8, 20, 16, 35, 45, 12, 15, 52, 39, 53, 62, 56,
  31, 33, 7, 4, 29, 59, 40, 64, 47, 6, 46, 18, 48, 57, 32, 50,
  28, 44, 1, 43, 14, 34, 9, 5, 26, 11, 10, 58, 38, 54, 61, 60,
];
export const gateHexagrams = [
  '乾','坤','屯','蒙','需','訟','師','比','小畜','履','泰','否','同人','大有','謙','豫',
  '隨','蠱','臨','觀','噬嗑','賁','剝','復','無妄','大畜','頤','大過','坎','離','咸','恆',
  '遯','大壯','晉','明夷','家人','睽','蹇','解','損','益','夬','姤','萃','升','困','井',
  '革','鼎','震','艮','漸','歸妹','豐','旅','巽','兌','渙','節','中孚','小過','既濟','未濟',
];

export const centerData = {
  head: { name: '頭頂中心', short: '頭頂', gates: [64, 61, 63], text: '人類圖用頭頂中心描述靈感、問題和想找到答案的壓力。' },
  ajna: { name: '邏輯中心', short: '邏輯', gates: [47, 24, 4, 17, 11, 43], text: '象徵整理概念、形成觀點和理解資訊的方式。' },
  throat: { name: '喉嚨中心', short: '喉嚨', gates: [62, 23, 56, 35, 12, 45, 33, 8, 31, 20, 16], text: '象徵觀點如何被說出，或意圖如何轉為行動。' },
  identity: { name: 'G 中心', short: 'G 中心', gates: [1, 13, 25, 46, 2, 15, 10, 7], text: '用來談自我認同、方向感，以及如何理解和他人的連結。' },
  heart: { name: '意志力中心', short: '意志', gates: [21, 40, 26, 51], text: '象徵承諾、投入意願、資源與個人價值感。' },
  spleen: { name: '脾臟中心', short: '脾臟', gates: [48, 57, 44, 50, 32, 28, 18], text: '在人類圖裡指向當下的直覺、熟悉感和對環境的反應。' },
  solar: { name: '情緒中心', short: '情緒', gates: [6, 37, 30, 55, 49, 22, 36], text: '用來描述情緒隨時間起伏，以及澄清感受的過程。' },
  sacral: { name: '薦骨中心', short: '薦骨', gates: [34, 5, 14, 29, 59, 9, 3, 42, 27], text: '常以回應、投入與維持活動的節奏來理解。' },
  root: { name: '根部中心', short: '根部', gates: [53, 60, 52, 19, 39, 41, 58, 38, 54], text: '用來談啟動、推動變動和面對時間壓力的方式。' },
};

/** @typedef {keyof typeof centerData} CenterId */
/** @typedef {'personality' | 'design'} Stream */
/** @typedef {'both' | Stream} Layer */

export const centerIds = /** @type {CenterId[]} */ (Object.keys(centerData));
export const gateCenters = Object.fromEntries(centerIds.flatMap((id) => centerData[id].gates.map((gate) => [gate, id])));
export const channels = [
  [1, 8], [2, 14], [3, 60], [4, 63], [5, 15], [6, 59], [7, 31], [9, 52], [10, 20],
  [10, 34], [10, 57], [11, 56], [12, 22], [13, 33], [16, 48], [17, 62], [18, 58], [19, 49],
  [20, 34], [20, 57], [21, 45], [23, 43], [24, 61], [25, 51], [26, 44], [27, 50], [28, 38],
  [29, 46], [30, 41], [32, 54], [34, 57], [35, 36], [37, 40], [39, 55], [42, 53], [47, 64],
].map(([one, two]) => ({
  key: `${one}–${two}`, gates: /** @type {[number, number]} */ ([one, two]),
  centers: /** @type {[CenterId, CenterId]} */ ([gateCenters[one], gateCenters[two]]),
}));

export const types = {
  reflector: { name: '反映者', strategy: '等待一個月亮週期', signature: '驚喜', notSelfTheme: '失望',
    text: '圖中沒有兩端都啟動的通道。傳統讀法會留意自己在不同場域、不同時段的變化。' },
  generator: { name: '生產者', strategy: '等待回應', signature: '滿足', notSelfTheme: '挫折',
    text: '薦骨中心有定義。人類圖以是否對具體情境產生回應，描述投入與行動的起點。' },
  manifestingGenerator: { name: '顯示生產者', strategy: '等待回應', signature: '滿足', notSelfTheme: '挫折',
    text: '薦骨中心有定義，且至少一個動力中心透過通道連至喉嚨。沿用生產者的回應策略。' },
  manifestor: { name: '顯示者', strategy: '行動前告知', signature: '平靜', notSelfTheme: '憤怒',
    text: '薦骨未定義，仍有動力中心連至喉嚨。傳統上強調在行動前讓相關的人知道。' },
  projector: { name: '投射者', strategy: '等待認可與邀請', signature: '成功', notSelfTheme: '苦澀',
    text: '至少一個中心有定義，薦骨未定義，且無動力中心連至喉嚨。傳統上強調在受到認可後參與重大合作。' },
};

export const authorities = {
  lunar: { name: '月亮權威', text: '以跨越一段月亮週期的觀察來整理對重大決定的感受。' },
  emotional: { name: '情緒權威', text: '以情緒中心的定義為優先。傳統建議讓感受經過起伏後，再確認自己的傾向。' },
  sacral: { name: '薦骨權威', text: '在人類圖詞彙中，用對眼前選項的即時回應來辨認是否願意投入。' },
  splenic: { name: '脾臟權威', text: '傳統著重當下出現的直覺和對環境的即時反應。' },
  ego: { name: '意志力權威', text: '傳統著重自己真心想做的事與願意承諾投入的程度。' },
  self: { name: '自我投射權威', text: '透過把想法說出來，觀察自己的話與長期方向是否一致。' },
  environmental: { name: '環境權威', text: '在不同情境中觀察自己，並用對話整理想法。' },
};

export const profileLines = ['研究與打基礎', '獨處與自然才能', '實作與試錯', '熟人網絡與互信', '回應他人期待與提供解法', '以經驗形成觀察與示範'];
export const definitions = ['無定義', '一分人', '二分人', '三分人', '四分人'];
export const streams = { both: '整合', personality: '人格', design: '設計' };
export const bodyNames = {
  Sun: '太陽', Earth: '地球', Moon: '月亮', NorthNode: '北交點', SouthNode: '南交點', Mercury: '水星', Venus: '金星',
  Mars: '火星', Jupiter: '木星', Saturn: '土星', Uranus: '天王星', Neptune: '海王星', Pluto: '冥王星',
};
