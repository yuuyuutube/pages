// 報告範例：用虛構人物的生辰，以本站引擎即時算出命盤事實，再套固定的示範段落。
// 不呼叫 AI；示範段落只引用引擎算出的事實，正式報告由 AI 依購買者的命盤撰寫。
import { calculateBazi } from '../modules/bazi/engine.js';

/** 虛構的示範生辰，不對應任何真實人物。 */
export const sampleBirth = /** @type {import('../core/contracts.js').BirthInput} */ ({
  date: { calendar: 'gregorian', date: '1992-03-18' }, time: { precision: 'exact', value: '09:40' },
  place: { country: '台灣', city: '臺北市', timeZone: 'Asia/Taipei', latitude: 25.0375, longitude: 121.5637 },
  traditionalParameter: 'female',
});

/** @typedef {{ heading: string; body: string[] }} SampleSection */

/** @returns {{ title: string; person: string; facts: { label: string; value: string }[]; sections: SampleSection[] }} */
export function baziSample() {
  const { data } = calculateBazi(sampleBirth, 'same');
  const pillars = data.pillars.map((pillar) => pillar?.ganzhi ?? '未定');
  const day = data.pillars[2];
  const pattern = data.analysis.pattern?.name ?? '未定';
  const counts = data.counts.map(({ element, count }) => `${element}${count}`).join('・');
  const missing = data.counts.filter(({ count }) => count === 0).map(({ element }) => element);
  const first = data.cycles[0];
  return {
    title: '八字本命解盤報告（範例）',
    person: '範例人物 A（虛構）',
    facts: [
      { label: '四柱', value: pillars.join(' ') },
      { label: '日主', value: day ? `${day.stem}・${day.stemElement}` : '未定' },
      { label: '月令格局候選', value: pattern },
      { label: '五行明面計數', value: counts },
    ],
    sections: [
      { heading: '第一章　命盤結構', body: [
        `這張命盤的日主是${day ? `${day.stem}${day.stemElement}` : '（未定）'}。子平法以日柱天干作為「我」，其他七個字都以它為參照，分出十神。`,
        `四柱依序是 ${pillars.join('、')}。報告會先說明每一柱在傳統上代表的範圍，再逐字標出它和日主的關係。`,
      ] },
      { heading: '第二章　五行與月令', body: [
        `明面的天干與地支共八字，五行計數為 ${counts}${missing.length ? `，沒有出現${missing.join('、')}` : ''}。這只是計數，報告會另外說明藏干與月令如何影響傳統的強弱判讀。`,
        `月令格局的候選是「${pattern}」。子平取格有不同流派，報告會列出取格的依據，不把它當成唯一定論。`,
      ] },
      { heading: '第三章　大運的階段主題', body: [
        first ? `第一步大運是 ${first.ganzhi}。報告會依每一步大運干支和原局的關係，整理各階段在傳統上被留意的主題。` : '這份範例沒有大運資料。',
        '每一段解讀都會附上依據的干支與規則，方便你回頭對照命盤。',
      ] },
    ],
  };
}
