import { elements, elementOf } from '../bazi/knowledge.js';

export const stars = {
  天蓬: ['水', '取象於夜色、水流和探索，常用來理解風險、流動與邊界。'],
  天芮: ['土', '取象於承載、累積及需要照料的事物，可從維護與修整來看。'],
  天沖: ['木', '取象於雷動和快速起步，常用來理解行動、推進與反應速度。'],
  天輔: ['木', '取象於輔佐、學習與傳承，重在累積方法及從旁支持。'],
  天禽: ['土', '原居中五，帶有居中統合的取象。轉盤中與天芮同宮，並攜中五的地盤干。'],
  天心: ['金', '取象於整頓、辨別與技藝，著重在有條理地分析和處置。'],
  天柱: ['金', '有立柱、言語與阻隔的取象。可對照宮內的門，閱讀規則與衝突如何顯現。'],
  天任: ['土', '取象於土地與堅持，常用來理解承擔、耕耘與可維持的步調。'],
  天英: ['火', '取象於光、表現與文采，常用來理解可見度、展現及事物被辨識的方式。'],
};

export const doors = {
  中門: ['土', '全飛盤的中門由中五宮起，取象於承載、居中及調整。'],
  休門: ['水', '休息、調整節奏、整理關係。偏向收回注意力，保留後續行動的空間。'],
  生門: ['土', '生長與資源增加。可以從培養條件、照料存量和讓事情持續著手。'],
  傷門: ['木', '力量向外推進，有競爭或碰撞的取象。可留意做法是否太急。'],
  杜門: ['木', '閉藏、保留與阻隔。常用來理解需要界線、保密或暫緩對外的事。'],
  景門: ['火', '表達、看見與形象。偏向文字、訊息、光亮和展現的方式。'],
  死門: ['土', '終止、靜止或收束。可用來閱讀一件事收尾、歸檔或停止擴張的取象。'],
  驚門: ['金', '提醒、驚動與變化。可留意讓人改變警覺的聲音、訊息與爭議。'],
  開門: ['金', '開展、進入與開放。常用來理解出入口、開始接觸與對外辦事。'],
};

export const gods = {
  值符: '神盤由此起排，與當時值符星同宮。傳統象意著重主導、秩序與統整。',
  螣蛇: '以繞行、多變和反覆取象，常用來理解疑慮、曲折或難以一次說清的事。',
  太陰: '有細緻、隱伏和幕後的象意，常指向私下安排與需要留意的細節。',
  六合: '取象於會合與連結，可用來理解協調、結伴與彼此配合。',
  白虎: '以剛烈和直接取象，常指向施力、競爭與需要處理的衝突。',
  太常: '全飛盤的第六神，取象於常規、儀節與日常秩序。',
  玄武: '以流動、未明與隱蔽取象，可用來留意資訊不完整或往來有落差的地方。',
  九地: '偏向收藏、扎根和低處。常用來理解積蓄與穩步維持。',
  九天: '偏向向上與遠處。常用來理解擴展、外展和提高能見度。',
};

export const stems = {
  乙: '日奇，傳統取象偏柔和、協調與循序進入。',
  丙: '月奇，傳統取象偏明朗、可見與主動展開。',
  丁: '星奇，傳統取象偏細緻、照明與辨識線索。',
  戊: '六儀之一，甲子旬遁於戊。以陽土取象，常用承載與基礎來理解。',
  己: '六儀之一，甲戌旬遁於己。以陰土取象，常用整理與蓄養來理解。',
  庚: '六儀之一，甲申旬遁於庚。以陽金取象，常用決斷或變革來理解。',
  辛: '六儀之一，甲午旬遁於辛。以陰金取象，常用細部、加工與界線來理解。',
  壬: '六儀之一，甲辰旬遁於壬。以陽水取象，常用流通與向外移動來理解。',
  癸: '六儀之一，甲寅旬遁於癸。以陰水取象，常用細流、隱藏與逐步滲入來理解。',
};

/** @param {string} name */
export const starMeaning = (name) => stars[/** @type {keyof typeof stars} */ (name)];

/** @param {string} name */
export const doorMeaning = (name) => doors[/** @type {keyof typeof doors} */ (name)];

/** @param {string} name */
export const godMeaning = (name) => gods[/** @type {keyof typeof gods} */ (name)];

/** @param {string} name */
export function stemMeaning(name) {
  const text = stems[/** @type {keyof typeof stems} */ (name)];
  return text ? `${name} · 五行${elementOf(name)} · ${text}` : '';
}

/** @param {string} door @param {string} palace */
export function doorRelation(door, palace) {
  const [element] = doorMeaning(door);
  const phase = (elements.indexOf(/** @type {typeof elements[number]} */ (palace))
    - elements.indexOf(/** @type {typeof elements[number]} */ (element)) + 5) % 5;
  return [
    `門宮比和 · 同屬${element}`, `門生宮 · ${element}生${palace}`, `門迫 · ${element}門剋${palace}宮`,
    `門受制 · ${palace}宮剋${element}門`, `宮生門 · ${palace}生${element}`,
  ][phase];
}
