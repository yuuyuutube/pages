export const signs = ['牡羊', '金牛', '雙子', '巨蟹', '獅子', '處女', '天秤', '天蠍', '射手', '摩羯', '水瓶', '雙魚'];

export const signNotes = [
  '啟動、行動和開創', '資源、穩定和感官', '交流、學習和變通', '根基、記憶和照料',
  '表達、尊嚴和領導', '辨析、練習和細節', '協商、關係和平衡', '深入、轉化和界線',
  '遠見、求知和方向', '結構、責任和時間', '社群、制度和連結', '想像、感受和包容',
];

export const houses = ['自我與身體', '資源與言語', '技巧與交流', '家庭與根基', '創作與學習', '日常與磨練',
  '合作與伴侶', '轉變與共有資源', '信念與遠行', '職志與公共角色', '社群與成果', '退隱與收尾'];

export const houseNotes = [
  '看自我呈現、身體感受，以及遇到新情況時如何開始行動。',
  '看收入與儲蓄如何累積，也看家庭早期給的資源與說話方式。',
  '看練出一門技巧需要的主動性，也看手足、同輩與日常訊息往來。',
  '看住處、家人與生活的根基，包含怎麼建立安心、有歸屬感的空間。',
  '看學習、創作、子女與教養，也關注一個人如何運用所學並傳給他人。',
  '看日常勞務、競爭與需要反覆處理的難題，也可閱讀如何分配自身負荷。',
  '看伴侶、合作夥伴和公開往來中的承諾，包含彼此如何協商分工。',
  '看關係或資源的重大變動，例如共同財務、繼承與需要他人信任的安排。',
  '看信念、老師、求學與遠行，包含如何從新的經驗調整自己的方向。',
  '看工作、職責與公開身分，包含如何行使權責及累積專業聲譽。',
  '看收入成果、人脈和共同目標，包含怎麼取得支持、讓投入產生回報。',
  '看支出、獨處、休養與退隱，包含哪些事需要留出空間或時間收尾。',
];

// Aries through Pisces. Classical rulership and exaltation from Phaladīpikā I.6.
export const signRulers = /** @type {const} */ ([
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
]);

export const exaltedSigns = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 };

export const dignityNotes = {
  入旺: '星曜落在傳統上擅長展現其主題的星座。可再看它落在哪一宮，以及其他落點如何配合。',
  落陷: '星曜落在入旺星座的對宮，傳統上會多看它表達自身主題時遇到的條件和阻力。',
  自守: '星曜落回自己掌管的星座，讀盤時可把星曜的主題與該星座所在的宮位一起看。',
  Vargottama: '同一個星曜或上升點在 D1、D9 落在同一星座。傳統在判斷分盤表現時會一併考量。',
};

export const grahas = {
  Sun: { name: '太陽', short: '日', theme: '自我、責任感與可見度' },
  Moon: { name: '月亮', short: '月', theme: '感受、習慣與如何取得安定' },
  Mercury: { name: '水星', short: '水', theme: '分析、溝通與學習方式' },
  Venus: { name: '金星', short: '金', theme: '感情、美感與相處取向' },
  Mars: { name: '火星', short: '火', theme: '行動、競爭與面對阻力' },
  Jupiter: { name: '木星', short: '木', theme: '知識、價值觀與拓展視野' },
  Saturn: { name: '土星', short: '土', theme: '時間、限制與累積責任' },
  Rahu: { name: '羅睺', short: '羅', theme: '企求、嘗試與不熟悉的方向' },
  Ketu: { name: '計都', short: '計', theme: '放下、反省與熟悉的傾向' },
};

export const moonSignNotes = [
  '情緒反應快，起伏過後也較能很快放下。行動、短暫離開現場或換個環境，都可作為調整步調的觀察方向。',
  '重視耐久的關係與熟悉的生活條件，面對壓力可以從穩定作息和長期友誼找回安定感。',
  '往往藉由對話、閱讀或交換消息整理感受。多種聲音並存時，可以留意哪些資訊真的能幫自己安定。',
  '看重熟悉的環境和信任已久的朋友。居所、日常照料和相處的記憶是讀這個位置的幾個入口。',
  '對在意的事態度鮮明，也願意慷慨投入。感受到輕忽時，可留意自尊、表達和延續關係如何兼顧。',
  '容易透過練習、整理與做出具體成品理解感受。清楚的回饋與能逐步改善的任務有助於安頓步調。',
  '在意相處的分寸和交換是否公平。容易先看雙方的立場，有時需要再想想自己真正願意接受的條件。',
  '遇到重要的感受會想深入理解，也較在意誰能取得信任。可留意在環境變動時如何保有自主和界線。',
  '容易在見聞、閱讀和交流中得到新的感受出口。願意在互相尊重的前提下調整看法，自己找到理由也很重要。',
  '重視照料與持續履行承諾。感受往往跟日常責任相連，可留意怎麼在忙碌裡維持適合自己的節奏。',
  '珍惜友伴與能自在參與的群體。有起伏時，可以從長期維持的關係與生活中的小樂趣找回步調。',
  '對熟悉的人和事物有依戀。可從學習、記憶與日常喜好理解感受，再觀察哪些支持需要主動開口。',
];

export const nakshatras = [
  { name: 'Ashwini', text: '古籍看重靈巧、判斷力與待人親切。可以從遇見新題目時怎麼快速找到起點，以及如何把一時的反應變成可持續的做法來讀。' },
  { name: 'Bharani', text: '古籍強調做事堅定、說話守信，遇到得花力氣的工作仍願意承擔。可以留意如何一邊完成承諾，一邊照顧自己的負荷。' },
  { name: 'Krittika', text: '古籍提到食慾與能見度。日常可從對品質、需求有清楚偏好來讀，並觀察怎樣把要求表達得具體。' },
  { name: 'Rohini', text: '古籍提到言談得體、重視真誠與有穩定的觀點。可從如何培養關係、把喜歡的事慢慢做出品質來讀。' },
  { name: 'Mrigashira', text: '古籍描寫善於應對、言談靈活，也容易隨情勢轉移注意力。可以觀察探索需要多少時間，以及何時適合停下來整理線索。' },
  { name: 'Ardra', text: '古文以較尖銳的方式描寫動怒與衝突。日常可從壓力升高時如何表達不滿、把問題說清楚，並在事後重新整理來讀。' },
  { name: 'Punarvasu', text: '古籍提到自制、樂觀和容易知足。可觀察變動過後，哪些習慣讓自己恢復節奏，以及怎麼重新開始。' },
  { name: 'Pushya', text: '古籍取象沉穩、肯學，也容易得到親近者的信任。日常可看如何在規律中提供支持，讓照料能長期維持。' },
  { name: 'Ashlesha', text: '古籍對信任、回報與相處摩擦有較嚴厲的描述。可把它讀成對往來條件保持敏銳，在答應前說清楚各自的界線。' },
  { name: 'Magha', text: '古籍關注祖先、既有身分與接續下來的責任。可觀察哪些傳承值得保留，以及如何在繼承制度時保有判斷。' },
  { name: 'Purva Phalguni', text: '古籍提到待人和氣、樂於分享，也喜歡到處走動。可以看看哪些往來、休息和活動能讓自己感到親近與自在。' },
  { name: 'Uttara Phalguni', text: '古籍著重因學習與本領得到支持、善於交往。可從如何把所學用在互惠合作，以及什麼約定有助於維持關係來讀。' },
  { name: 'Hasta', text: '古籍寫到行動積極，也有做事直接、分寸容易過頭的取象。日常可觀察怎麼把手上的本領做好，同時確認他人同意的範圍。' },
  { name: 'Chitra', text: '古籍特別描寫衣著、裝飾與外在呈現。可從對形式、細節與表達的關注來讀，看看哪些選擇能讓構想一眼就被理解。' },
  { name: 'Swati', text: '古籍兼談自制、交易與和善待人。可以從如何在互動裡保持自主、理解對方所需並談妥交換條件來讀。' },
  { name: 'Vishakha', text: '古籍把善於說服、強烈企圖與口舌競爭放在一起。可觀察如何選定目標，以及競爭時是否還留有可合作的空間。' },
  { name: 'Anuradha', text: '古籍提及走動與在異地生活。可從如何離開熟悉環境、在不同地方建立關係並維繫信任來讀。' },
  { name: 'Jyeshtha', text: '古籍提到守責、較少深交，以及容易激動。可以觀察自己如何保護少數重要關係，在需要出面時掌握分寸。' },
  { name: 'Mula', text: '古籍描寫立場堅定、看重自己的判斷，也保有重視別人處境的一面。可從追問原則、辨認想保留的核心來讀。' },
  { name: 'Purva Ashadha', text: '古籍強調勇氣、照顧親近的人和維持長期友誼。可以觀察自己如何站出來支持某個信念，以及如何把承諾維持下去。' },
  { name: 'Uttara Ashadha', text: '古籍看重禮節、感念他人與能維持的交情。可以從長期努力如何得到支持，以及怎麼回應合作者的信任來讀。' },
  { name: 'Shravana', text: '古籍重視學識與受人重視的專長。可以觀察自己如何聽進不同意見、整理學到的東西，再向別人說清楚。' },
  { name: 'Dhanishta', text: '古籍將音樂、果敢、分享與資源放在一起。日常可看如何抓住團體的節奏，讓投入的時間和物資有所回應。' },
  { name: 'Shatabhisha', text: '古籍提到說話直接、立場不易被說動。可從查清問題、清楚表達界線以及保留獨立思考的時間來讀。' },
  { name: 'Purva Bhadrapada', text: '古籍描寫心事較多，也重視資源得失。可以觀察遇到轉折時如何釐清想守住的條件，讓思考落到具體安排。' },
  { name: 'Uttara Bhadrapada', text: '古籍稱許口才、承擔與應付阻力的能力。日常可從怎麼冷靜說清楚一件複雜的事，以及如何耐心收拾局面來讀。' },
  { name: 'Revati', text: '古籍看重勇氣、誠信與容易親近的形象。可從怎麼取得信任、在一段工作告終時妥善交接來讀。' },
];

export const sources = [
  { name: 'Mingyu · Ashtakavarga、Ashta Koota、Yoga 與流曜', url: 'https://github.com/Brhiza/mingyu/tree/82cedc74fb0b47ec64e3cfb96845bd9fd52315a9/src/systems/vedic' },
  { name: 'VedAstro · 分盤查表', url: 'https://github.com/VedAstro/VedAstro/blob/4d14da8ae07560d5a4d8ba95ea6f5f5cf997e298/Library/Logic/Calculate/Vargas.cs' },
  { name: 'XALEN · KP 與 Raman 歲差曆元', url: 'https://www.npmjs.com/package/@xalen/wasm' },
  { name: 'Swiss Ephemeris · Lahiri 恆星黃道', url: 'https://www.astro.com/swisseph-download/doc/swisseph.pdf#page=36' },
  { name: 'Bṛhat Parāśara Horā Śāstra · D9 分盤', url: 'https://storage.yandexcloud.net/j108/library/hr6fkynz/Maharishi_Parashara_-_Brihat_Parasara_Hora_Sastra_%28Vol._1%29.pdf#page=71' },
  { name: 'Bṛhat Parāśara Horā Śāstra · 十二宮主落宮', url: 'https://saptamatrika.ru/en/chapter-26-en' },
  { name: 'Bṛhat Saṃhitā · 出生月宿', url: 'https://zodiac.stream/library/brihat-samhita/101-nativity-dependent-upon-the-naksatras/' },
  { name: 'Bṛhat Jātaka · 月亮落座', url: 'https://zodiac.stream/library/brihat-jataka/18-on-the-moon-in-the-several-signs-of-the-zodiac/' },
  { name: 'Phaladīpikā · 入旺、落陷與星座宮主', url: 'https://www.panchanga.lv/wp-content/uploads/2020/06/Phaladipika_Shri-Mantreswara.pdf#page=12' },
  { name: 'Phaladīpikā · 大運、宮主與子運', url: 'https://www.panchanga.lv/wp-content/uploads/2020/06/Phaladipika_Shri-Mantreswara.pdf#page=174' },
  { name: 'Bṛhat Jātaka · Vargottama', url: 'https://www.wisdomlib.org/hinduism/book/brihat-jataka-by-varahamihira-sanskrit-english/d/doc1501577.html' },
  { name: 'United Astrology Conference · Vimshottari 與月宿', url: 'https://static.sched.com/hosted_files/uac2018/83/Mysteries%20of%20the%20Vedic%20Dasha%20System_Handout_5.28.2018.pdf' },
];
