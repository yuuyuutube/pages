export const signs = [
  { name: '牡羊座', glyph: '♈', element: '火', mode: '基本', text: '從開始、直接行動與試探邊界來理解這個星座。' },
  { name: '金牛座', glyph: '♉', element: '土', mode: '固定', text: '常從維持、感官經驗與長期累積的方式來解讀。' },
  { name: '雙子座', glyph: '♊', element: '風', mode: '變動', text: '重點在交換資訊、連結線索與切換觀察角度。' },
  { name: '巨蟹座', glyph: '♋', element: '水', mode: '基本', text: '經常連結到保護、記憶和對熟悉環境的回應。' },
  { name: '獅子座', glyph: '♌', element: '火', mode: '固定', text: '從表達、自我呈現與為創造投入心力來理解。' },
  { name: '處女座', glyph: '♍', element: '土', mode: '變動', text: '常提到分辨細節、調整方法及讓事情運作得更順。' },
  { name: '天秤座', glyph: '♎', element: '風', mode: '基本', text: '常用協調、比較觀點和建立互惠來描述。' },
  { name: '天蠍座', glyph: '♏', element: '水', mode: '固定', text: '從深入探索、信任與維護親密界線來理解。' },
  { name: '射手座', glyph: '♐', element: '火', mode: '變動', text: '常連結到探索、擴大視野與尋找經驗中的意義。' },
  { name: '摩羯座', glyph: '♑', element: '土', mode: '基本', text: '常從安排資源、承擔責任與建立長期秩序來理解。' },
  { name: '水瓶座', glyph: '♒', element: '風', mode: '固定', text: '經常連到集體、系統與重新思考慣例。' },
  { name: '雙魚座', glyph: '♓', element: '水', mode: '變動', text: '常用想像、共感和彈性理解界線來描述。' },
];

export const planets = {
  Sun: { name: '太陽', glyph: '☉', text: '代表占星語彙中的自我意識、主動選擇與想投入的方向。' },
  Moon: { name: '月亮', glyph: '☽', text: '常用來談熟悉感、情緒回應、日常節奏和如何得到支持。' },
  Mercury: { name: '水星', glyph: '☿', text: '連結到學習、推理、表達與交換資訊的方式。' },
  Venus: { name: '金星', glyph: '♀', text: '常用來看喜好、價值判斷、親近的方式及相處中的互惠。' },
  Mars: { name: '火星', glyph: '♂', text: '常與採取行動、面對競爭、表達需求和設立界線連結。' },
  Jupiter: { name: '木星', glyph: '♃', text: '用擴張、學習、信念與期待來描述這顆星的傳統主題。' },
  Saturn: { name: '土星', glyph: '♄', text: '常指時間、限制、練習和提起責任後逐步建立的能力。' },
  Uranus: { name: '天王星', glyph: '♅', text: '在現代占星常象徵改變慣例、試驗和對既有秩序的變動。' },
  Neptune: { name: '海王星', glyph: '♆', text: '在現代占星常與想像、理想化及難以清楚劃分的經驗連結。' },
  Pluto: { name: '冥王星', glyph: '♇', text: '在現代占星常用於談權力、重整及長期的深層變化。' },
};

export const houses = [
  '呈現自己與進入新情境的方式。', '資源、價值與維持生活的條件。', '日常溝通、學習與近距離往來。',
  '家庭、居處及私下建立的安全感。', '創造、遊戲及可以自由表達的事物。', '工作習慣、日常責任與照護。',
  '一對一的互動、協議及夥伴關係。', '共同投入的資源、依賴與調整。', '遠行、高等學習與世界觀。',
  '社會角色、公開目標及責任。', '朋友、社群及想共同投入的願景。', '退隱、獨處及不容易被看見的經驗。',
];

export const aspectTypes = /** @type {const} */ ([
  { id: 'conjunction', name: '合相', angle: 0, orb: 8, text: '兩顆星的主題靠在一起，閱讀時先看彼此如何同時浮現。' },
  { id: 'sextile', name: '六分相', angle: 60, orb: 4, text: '代表可主動使用的合作機會，常用在理解兩種能力如何配合。' },
  { id: 'square', name: '四分相', angle: 90, orb: 6, text: '兩個方向之間有張力，常用來看如何調整各自的優先順序。' },
  { id: 'trine', name: '三分相', angle: 120, orb: 6, text: '形容兩種主題之間較熟悉或流暢的連結。' },
  { id: 'opposition', name: '對分相', angle: 180, orb: 8, text: '兩個主題面向相反，可從往返協調、互補與界線來理解。' },
]);

export const concepts = {
  熱帶黃道: '從春分點起算，把黃道分為十二個各 30° 的區段。星盤上的星座採用這些區段。',
  上升與天頂: '上升點是出生當地的東方地平線與黃道的交點。天頂是黃道和當地上中天子午線的交點。兩者都對出生時刻敏感。',
  宮位: '宮位將盤面用於描述不同的生活領域。普拉西德制（Placidus）按出生地的天體升落時間分宮，第一宮從上升點起、第十宮從天頂起。科赫制三等分天頂度數的晝弧，芮氏制等分天赤道，坎氏制等分卯酉圈，波菲利制三等分上升與天頂之間的黃道弧。整宮制從上升星座的 0° 起第一宮，等宮制從上升點起第一宮，兩者的每宮都是 30°。',
  元素與模式: '相同元素的星座在傳統上共享行動、具體化、理解或感受的取象。基本、固定、變動是啟動、延續、調整的三種分類。',
  恆星黃道: '以歲差值（ayanamsa）把星座起點對齊恆星。Lahiri 與 Fagan-Bradley 是兩種常用定義，熱帶與恆星黃道的差距每年約增加 50″。',
  相位與逆行: '相位取兩顆星的黃經角距，依容許度判定。逆行是從地球觀測時，星體黃經在一段時間內反向變化。',
};

const angleNames = { Ascendant: '上升', Midheaven: '天頂', IC: '天底', Descendant: '下降' };
/** Chinese name of a body or chart angle. @param {string} id */
export const pointName = (id) => id in planets ? planets[/** @type {keyof typeof planets} */ (id)].name
  : angleNames[/** @type {keyof typeof angleNames} */ (id)] ?? id;
