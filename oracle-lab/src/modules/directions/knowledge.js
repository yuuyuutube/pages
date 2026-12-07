/** Indexed by which trigram lines change, with the bottom line as the low bit. */
export const relations = /** @type {const} */ ([
  { name: '伏位', star: '輔弼', tone: 'support', change: '三爻皆同', text: '命卦與方位卦相同。傳統取象重在安定、延續和熟悉的節奏，可用來理解八宅所說的守成。' },
  { name: '禍害', star: '祿存', tone: 'caution', change: '下爻不同', text: '八宅以小摩擦或溝通落差來比喻這組關係，解讀時常把注意力放在核對訊息和說明細節。' },
  { name: '絕命', star: '破軍', tone: 'caution', change: '中爻不同', text: '這組在傳統分類中的變動取象較強，常以中斷、轉折或重新安排來理解。名稱沿用古法，無法用來推斷生命或事故。' },
  { name: '天醫', star: '巨門', tone: 'support', change: '中、下爻不同', text: '傳統取象偏向照料、修整和恢復節奏，可理解為補足日常支持。天醫是方位術語，健康判斷以醫療專業為準。' },
  { name: '生氣', star: '貪狼', tone: 'support', change: '上爻不同', text: '傳統把這組關係取象為開展、成長和向外活動。看方位時，可以和伏位的安定取象一起對照。' },
  { name: '六煞', star: '文曲', tone: 'caution', change: '上、下爻不同', text: '傳統用牽連和反覆來形容這組關係，常從人際界線、協調成本或分心的角度解讀。' },
  { name: '五鬼', star: '廉貞', tone: 'caution', change: '上、中爻不同', text: '傳統把這組關係取象為突發變化、意見衝突或容易打斷原定節奏。「五鬼」是游年名稱。' },
  { name: '延年', star: '武曲', tone: 'support', change: '三爻皆不同', text: '傳統常把這組關係和合作、持續經營及磨合聯繫起來。「延年」在這裡描述方位取象。' },
]);

export const toneLabels = { support: '傳統吉方', caution: '傳統凶方' };

export const relationGuide = /** @type {const} */ ({
  生氣: { element: '木', theme: '開展與成長' },
  天醫: { element: '土', theme: '照料與休養' },
  延年: { element: '金', theme: '相處與長期經營' },
  伏位: { element: '木', theme: '安定與守成' },
  絕命: { element: '金', theme: '中斷與轉折' },
  五鬼: { element: '火', theme: '突發變動與衝突' },
  六煞: { element: '水', theme: '往來的牽連與反覆' },
  禍害: { element: '土', theme: '細節疏漏與日常摩擦' },
});

export const starElementNote = '游年星五行參照《地理玄珠》，伏位合稱輔弼並採《八宅明鏡》的木。《地理玄珠》分列左輔屬木、右弼隨所臨之宮而變。';

export const trigramVirtues = {
  坎: { name: '陷', text: '水聚在低處，取象著重地勢的高低與如何行經險阻。' },
  艮: { name: '止', text: '山有停止、界限之象，可從止步與確立位置理解。' },
  震: { name: '動', text: '雷聲使萬物驚動，可從啟動、由靜轉動來理解。' },
  巽: { name: '入', text: '風能進入隙縫，可從逐步進入、影響環境來理解。' },
  離: { name: '麗', text: '麗有依附之意，火依附在燃料上，光則使事物得以看見。' },
  坤: { name: '順', text: '地承載與養育萬物，可從承接、順勢與養成理解。' },
  兌: { name: '說', text: '說讀作「悅」，以澤的潤養引出喜悅與往來的意象。' },
  乾: { name: '健', text: '天行持續運轉，取象著重有力、持續與不懈。' },
};

export const trigramNotes = {
  坎: '以水取象，常用流動、深淺及避開阻礙來理解。',
  艮: '以山取象，常用停步、邊界及穩住位置來理解。',
  震: '以雷取象，常用啟動、驚動及第一步來理解。',
  巽: '以風取象，常用滲透、調整及循序影響來理解。',
  離: '以火取象，常用光亮、辨識及依附媒介來理解。',
  坤: '以地取象，常用承接、包容及養成來理解。',
  兌: '以澤取象，常用交談、分享及彼此回應來理解。',
  乾: '以天取象，常用主動、運行及持續推進來理解。',
};

export const concepts = {
  本命卦: '以立春交節所屬的年份和傳統排盤參數求得洛書數，再對應後天八卦。命卦所在的方位是伏位，其他七方由卦的爻位差異求出。',
  東四命與西四命: '坎、離、震、巽屬東四命，乾、坤、艮、兌屬西四命。同組的四方對應生氣、天醫、延年、伏位，另一組的四方對應絕命、五鬼、六煞、禍害。同組命卦的四吉方相同，各方的游年名稱仍隨命卦而變。',
  立春換年: '此處使用立春交節的時點作分界。節氣資料以 UTC+8 表示，出生時刻先按卡片上的出生地時區換算。若可成立的出生時段跨過分界，會列出各自的結果。',
  五寄坤艮: '洛書數五在中央，八方羅盤沒有中央方位。依本頁採用的規則，男命五寄坤（以數二排盤），女命五寄艮（以數八排盤）。',
  八方與游年: '本站羅盤以地理北為 0°，順時針每 45° 分一方。羅盤標的是每一方的中心，兩側各延伸 22.5°。游年是命卦與方位卦之間八種關係的傳統名稱。',
  星宮五行: '命卦、方位卦和游年星各有自己的五行。星宮生剋比較的是游年星與所在方位卦。兩者五行相同稱為比和。生剋有方向，可再看是星生或剋方位卦，還是方位卦生或剋星。四吉四凶以兩卦的游年配法分類。',
};

export const housingNotes = [
  { title: '個人命卦與住宅宅卦', text: '個人命卦以生年與傳統排盤參數起算，這張本命盤以命卦為伏位。相宅則先確定以哪個住宅方位為起點。《三才發秘》有以坐山定宅的做法，例如坐北向南可以坎為宅卦。《八宅全書》另見由門起游年的作法。' },
  { title: '門、主、灶怎麼看', text: '《陽宅三要》先看出街大門和主房，再看廚灶的配合。原書的主房以屋脊最高大的房屋為準，廚房以房門定位。《八宅明鏡》還討論安床與灶口朝向等項目。讀到相關做法時，可先確認書中選的是哪個空間、哪個量測點。' },
  { title: '位置、朝向與量測', text: '門位是大門相對於所採基準點的位置，門向是門口所朝的方向。對照實際住宅需要坐向、平面圖及門、主房、廚房的位置。比對羅盤角度時也要確認使用真北或磁北，磁偏角會隨地點與時間改變。' },
];

export const references = [
  { name: '《陽宅三要》〈大游年歌〉', url: 'https://changxianyi.com/guji/yangzhai-sanyao/qing-volume-one-complete-20261112/great-wandering-year/' },
  { name: '《三才發秘》〈原八宅法〉', url: 'https://www.shidianguji.com/zh/book/SDZJ0165/chapter/1k4pzw29bg2lh' },
  { name: '《地理玄珠》卷一 · 九星五行', url: 'https://www.shidianguji.com/zh/book/NA06401/chapter/1m3spfhg6ww0q' },
  { name: '《八宅明鏡》〈驗過吉凶八位總斷〉', url: 'https://changxianyi.com/guji/bazhai/selected-text-20260928/lower-02/' },
  { name: '《周易注疏》卷九 · 說卦', url: 'https://zh.wikisource.org/zh-hant/周易註疏_(阮元校刻本)/卷九' },
  { name: '《興大中文學報》· 三元九宮與命卦', url: 'https://chinese.nchu.edu.tw/files/users/189/40-5.pdf#page=22' },
  { name: '《陽宅三要》〈定主定門定灶法〉', url: 'https://changxianyi.com/guji/yangzhai-sanyao/qing-volume-one-complete-20261112/each-taiji-method/' },
  { name: 'NOAA · 真北、磁北與磁偏角', url: 'https://www.ncei.noaa.gov/products/magnetic-declination' },
];
