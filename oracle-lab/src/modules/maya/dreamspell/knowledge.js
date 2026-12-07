// Traditional Chinese summaries written for ORACLE LAB from the published Dreamspell terminology.
/** @typedef {{name: string; theme: string; note: string}} SymbolReading */

/** @type {SymbolReading[]} */
export const seals = [
  { name: '紅龍', theme: '滋養', note: '辨認新事物需要哪些資源，為開始建立可以依靠的條件。' },
  { name: '白風', theme: '溝通', note: '注意言語和傾聽如何改變彼此的理解。' },
  { name: '藍夜', theme: '夢與想像', note: '在安靜的時間整理內在圖景，辨認手邊可運用的資源。' },
  { name: '黃種子', theme: '開花', note: '為想培養的事選好環境，給它足夠的發展時間。' },
  { name: '紅蛇', theme: '生命力', note: '從身體感受辨識疲勞、活力和眼前的需求。' },
  { name: '白世界橋', theme: '放下與銜接', note: '留意舊階段如何收尾，以及騰出的空間能接住什麼。' },
  { name: '藍手', theme: '實作', note: '用可以動手完成的小步驟，把理解轉為經驗。' },
  { name: '黃星星', theme: '美與協調', note: '察看事物的比例、節奏和配置如何形成和諧。' },
  { name: '紅月', theme: '流動', note: '讓停滯的事重新流動，分清哪些感受需要消化。' },
  { name: '白狗', theme: '心與忠誠', note: '用可持續的行動照看信任、承諾和親近感。' },
  { name: '藍猴', theme: '遊戲', note: '試著用好奇和幽默重新看待太僵硬的做法。' },
  { name: '黃人', theme: '自由選擇', note: '辨認自己能作的選擇，以及選擇對旁人的影響。' },
  { name: '紅天行者', theme: '探索', note: '在熟悉的範圍外試走一步，再整理沿途觀察。' },
  { name: '白巫師', theme: '專注與接納', note: '留在當下感受正在發生的事，給理解留一點空間。' },
  { name: '藍鷹', theme: '視野', note: '拉開距離看全局，再從眾多方向中辨認重點。' },
  { name: '黃戰士', theme: '提問', note: '用直接的問題檢視假設，辨認哪個問題值得追究。' },
  { name: '紅地球', theme: '定位', note: '觀察環境中的時機、變動和能協同的事。' },
  { name: '白鏡', theme: '映照與秩序', note: '從回饋辨認反覆出現的模式，重新整理界線。' },
  { name: '藍風暴', theme: '催化與轉化', note: '觀察事情加速改變時，哪些條件正在重組。' },
  { name: '黃太陽', theme: '照明', note: '把重要的事照清楚，再思考如何使更多人受益。' },
];

/** @type {SymbolReading[]} */
export const tones = [
  { name: '磁性', theme: '設定目的', note: '從一個明確的意圖起步，讓相關資源有地方聚集。' },
  { name: '月亮', theme: '辨認挑戰', note: '看清兩端的拉力，找出值得先處理的衝突。' },
  { name: '電力', theme: '啟動與連結', note: '把意圖變成一次可執行的行動，連上需要的人或資源。' },
  { name: '自我存在', theme: '界定形式', note: '把抽象的事整理成看得見、能實際遵循的做法。' },
  { name: '超頻', theme: '集中力量', note: '找出手中的能力和資源，把力氣用在目前的重點。' },
  { name: '韻律', theme: '安排平衡', note: '調節步調與分工，讓投入和休息都有可維持的節奏。' },
  { name: '共振', theme: '調頻', note: '先感受環境的訊號，再選擇值得回應的部分。' },
  { name: '銀河', theme: '整合', note: '檢視理念與做法能否一致，補上還沒納入的環節。' },
  { name: '太陽', theme: '實現意圖', note: '聚焦在能推進目標的一步，把想法落實到日常。' },
  { name: '行星', theme: '展現成果', note: '看看已能交付或分享什麼，修整仍影響品質的細節。' },
  { name: '光譜', theme: '鬆綁', note: '整理哪些形式已經完成使命，讓後續行動更有餘裕。' },
  { name: '水晶', theme: '合作', note: '和他人分享可重用的做法，確認下一步如何一起完成。' },
  { name: '宇宙', theme: '延續', note: '回顧一輪走來留下的經驗，辨認什麼可以帶進下一輪。' },
];

export const moonAnimals = ['蝙蝠', '蠍子', '鹿', '貓頭鷹', '孔雀', '蜥蜴', '猴子', '鷹', '美洲豹', '狗', '蛇', '兔子', '龜'];

export const oracleRoles = /** @type {const} */ ([
  { id: 'destiny', name: '主印記', note: '這次查得的 Kin，位於神諭中心。' },
  { id: 'guide', name: '指引', note: '用來思考如何帶動主印記的主題。' },
  { id: 'analog', name: '支持', note: '用來觀察可以互補或協力的地方。' },
  { id: 'antipode', name: '挑戰', note: '從相對的印記閱讀張力，以及可能需要調整的地方。' },
  { id: 'occult', name: '隱藏推動', note: '與主印記的 Kin 相加為 261，用來探索較不明顯的資源。' },
]);

export const references = [
  { name: 'Foundation for the Law of Time · 出生 Kin 與閏日', url: 'https://lawoftime.org/decode/' },
  { name: 'Foundation for the Law of Time · 五方神諭', url: 'https://lawoftime.org/lawoftime/fifth-force-oracle.html' },
  { name: 'Foundation for the Law of Time · 十三月亮曆年鑑', url: 'https://www.lawoftime.org/pdfs/13MoonAlmanac-LawofTime.pdf#page=7' },
  { name: 'Mingyu · 個人年與合 Kin 固定版本', url: 'https://github.com/Brhiza/mingyu/blob/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/maya.ts' },
];
