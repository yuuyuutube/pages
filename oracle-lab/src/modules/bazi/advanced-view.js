import { button } from '../../ui/buttons.js';
import { el } from '../../ui/dom.js';
import { picker } from '../../ui/fields.js';
import { schoolSources } from './analysis.js';
import { positions } from './exports.js';
import { flowDays, flowMonths } from './periods.js';
import { explanation, pillarFacts, readingSource } from './result-details.js';
import { pillarConsistency, reverseSearch, sexagenaryOptions } from './reverse.js';
import { bladeSource, shenshaSource } from './shensha.js';
import { noaaSource, solarTimeComparison } from './solar-time.js';

/** @typedef {import('./engine.js').BaziResult} BaziResult */
/** @typedef {import('./engine.js').ZiRule} ZiRule */
/** @typedef {import('./knowledge.js').Pillar} Pillar */
/** @typedef {(pillar: Pillar, period: string) => HTMLElement} RelationView */
/** @typedef {(title: string, pillar: Pillar) => HTMLElement | null} FortuneView */

/** @param {string} heading @param {...HTMLElement} content */
function panel(heading, ...content) {
  return el('section', { class: 'paper bazi-panel' }, el('h2', {}, heading), ...content);
}

/** @param {{ kind: string; chars: string; with: string }[]} contacts */
const contactText = (contacts) => contacts.map(({ kind, chars, with: position }) => `${position}${chars}${kind}`).join('、');

/** 一列可點選的干支按鈕，點選後更新下方內容。
 * @template T
 * @param {T[]} items @param {(item: T) => [string, string]} label @param {(item: T, index: number) => void} show @param {string} name */
function choiceRow(items, label, show, name) {
  const buttons = items.map((item, index) => {
    const [main, sub] = label(item);
    const node = el('button', { type: 'button', 'aria-pressed': 'false' }, el('strong', {}, main), el('small', {}, sub));
    node.addEventListener('click', () => select(index));
    return node;
  });
  /** @param {number} index */
  function select(index) {
    buttons.forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
    show(items[index], index);
  }
  return { node: el('ol', { class: 'bazi-cycles', 'aria-label': name }, ...buttons.map((item) => el('li', {}, item))), select };
}

/** @param {BaziResult} result @param {FortuneView} fortune @param {RelationView} relations */
export function minorPanel(result, fortune, relations) {
  const { minorCycles: minor, cycles } = result.data;
  const info = explanation('小運怎麼排',
    el('p', {}, '小運補足交大運以前的年份。本站從時柱起排，一歲一柱，順逆和大運相同：陽年男命、陰年女命順排，陰年男命、陽年女命逆排。'),
    el('p', {}, '1 歲是出生的公曆年，排到交大運的前一年為止。另有一種從丙寅、壬申起算的「行年」，和這裡的小運是不同的系統。'),
    readingSource('lunar-javascript 小運實作', 'https://github.com/6tail/lunar-javascript/tree/v1.7.8'));
  if (!minor.length) {
    return panel('小運', el('p', {}, cycles.length ? '交大運在出生當年，沒有需要補上的小運年份。' : '小運需要確定的時柱和交運時點。請查看排盤警告。'), info);
  }
  const reading = el('div', { class: 'bazi-year-content', 'aria-live': 'polite' });
  const row = choiceRow(minor, (item) => [item.ganzhi, `${item.age} 歲`], (item) => {
    const theme = fortune(`${item.age} 歲小運取象`, item.pillar);
    reading.replaceChildren(el('p', { class: 'bazi-clock' }, `${item.age} 歲（${item.year} 年）小運 ${item.ganzhi}，天干對日主是${item.pillar.tenGod ?? '未確定'}。`),
      ...(theme ? [theme] : []), relations(item.pillar, '小運'));
  }, '小運');
  row.select(0);
  return panel('小運', el('p', { class: 'bazi-clock' }, `${result.data.direction} · 從時柱 ${result.data.pillars[3]?.ganzhi ?? ''} 起`), row.node, reading, info);
}

/** @param {BaziResult} result @param {() => ZiRule} zi @param {FortuneView} fortune @param {RelationView} relations */
export function flowMonthPanel(result, zi, fortune, relations) {
  const body = el('div', { class: 'bazi-year-content' });
  const days = el('div', { class: 'bazi-year-content', 'aria-live': 'polite' });
  const detail = el('div', { class: 'bazi-year-content', 'aria-live': 'polite' });
  /** @param {number} year */
  function setYear(year) {
    const months = flowMonths(year, result);
    const row = choiceRow(months, (month) => [month.ganzhi, `${month.term} ${month.startBeijing.slice(5, 10)}`], (month) => {
      const theme = fortune(`${month.ganzhi}流月取象`, month.pillar);
      detail.replaceChildren(pillarFacts(month.pillar, `${month.term}起 · ${month.ganzhi}月`),
        el('p', { class: 'bazi-clock' }, `從 ${month.startBeijing} 交${month.term}起，到 ${month.endBeijing} 交下一節（UTC+8）。`),
        el('p', {}, month.contacts.length ? `和本命的配對：${contactText(month.contacts)}。` : '這個月的干支和已確定的本命柱位沒有查到合、沖、刑、害、破。'),
        ...(theme ? [theme] : []), relations(month.pillar, '流月'));
      renderDays(month);
    }, `${year} 流月`);
    body.replaceChildren(el('h3', {}, `${year} 立春年的十二個月`), row.node);
    const now = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 19).replace('T', ' ');
    const current = months.findIndex((month) => now >= month.startBeijing && now < month.endBeijing);
    row.select(Math.max(current, 0));
  }
  /** @param {ReturnType<typeof flowMonths>[number]} month */
  function renderDays(month) {
    const list = flowDays(month, result, zi());
    const reading = el('div', { 'aria-live': 'polite' });
    const row = choiceRow(list, (day) => [day.ganzhi, day.date.slice(5)], (day) => {
      reading.replaceChildren(
        el('h4', {}, `${day.date} · ${day.ganzhi}日 · ${day.pillar.tenGod ?? '十神未確定'}`),
        el('p', { class: 'bazi-clock' }, `依目前的換日設定，這組日柱涵蓋 ${day.window}。${day.termAt ? `當天 ${day.termAt}（UTC+8）交${month.term}，交節前仍屬上一個月。` : ''}`),
        el('p', {}, day.contacts.length ? `和本命的配對：${contactText(day.contacts)}。` : '這一天的干支和已確定的本命柱位沒有查到合、沖、刑、害、破。'),
        explanation('這一日的干支與十神', pillarFacts(day.pillar, `${day.date} · ${day.ganzhi}`)));
    }, `${month.term}月流日`);
    const today = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 10);
    const index = list.findIndex((day) => day.date === today);
    days.replaceChildren(el('h3', {}, `${month.term}月流日`), row.node, reading);
    row.select(Math.max(index, 0));
  }
  const node = panel('流月與流日', body, detail, days,
    explanation('流月與流日怎麼看',
      el('p', {}, '流月以十二節分月：立春起寅月，驚蟄起卯月，一直到小寒起丑月。月干由流年天干依五虎遁推出，交節時刻用 UTC+8。'),
      el('p', {}, '流日用民用日期的日干支，換日依上方的晚子時設定。每天列出天干對日主的十神，以及和本命柱位的合、沖、刑、害、破。'),
      el('p', {}, '流月、流日是更細的時間標記，傳統讀法會和大運、流年一起看。')));
  return { node, setYear };
}

/** @param {BaziResult} result */
export function starsPanel(result) {
  const stars = result.data.advancedStars;
  const list = stars.map((star) => el('details', { class: 'bazi-field-reading' },
    el('summary', {}, `${star.name} · ${star.labels.join('、')}`),
    el('div', { class: 'bazi-field-copy' },
      el('p', {}, star.rule),
      ...star.lookups.map((lookup) => el('p', {}, `以${lookup.basis}${lookup.char}查${lookup.targetKind}：${lookup.targets.join('、')}${lookup.hits.length
        ? `，見於${lookup.hits.map((hit) => `${positions[hit.position]}${hit.char}`).join('、')}。` : '，命盤沒有出現。'}`)),
      star.name === '羊刃' ? readingSource('《三命通會》卷三', bladeSource) : readingSource('bazi-skill 神煞表', shenshaSource))));
  return panel('進階神煞', el('p', { class: 'bazi-reading-summary' }, stars.length
    ? `已確定的柱位對到 ${stars.length} 項。每項標出起查的干支，以及命中的柱位。` : '已確定的柱位沒有對到這些神煞。'),
  el('div', { class: 'bazi-matches' }, ...list),
  explanation('查法與口徑',
    el('p', {}, '天乙貴人、文昌用年干和日干各查一次；學堂、祿神、羊刃、金輿只用日干；天德、月德、天醫用月支；將星、華蓋、驛馬、咸池、劫煞、災煞、亡神用年支和日支各查一次；孤辰、寡宿用年支。'),
    el('p', {}, '上方「神煞」區保留只用日支查的驛馬、咸池與日柱旬空。這裡的驛馬、咸池多加年支起查，兩邊會分開列。'),
    el('p', {}, '羊刃採《三命通會》「祿前一位」，陰干也取祿的下一支，例如乙祿在卯、辰為刃。bazi-skill 的陰干改取帝旺，兩種口徑結果不同。'),
    el('p', {}, '神煞是傳統的輔助標記，讀盤時以日主、月令和整體配置為主，單一神煞不代表結果。')));
}

/** @param {string[]} items */
const listText = (items) => items.length ? items.join('、') : '無';

/** @param {BaziResult} result */
export function analysisPanel(result) {
  const { strength, pattern, climate, useful } = result.data.analysis;
  const notice = el('p', { class: 'bazi-reading-summary' }, '以下皆是單一口徑的候選，附上判斷時用到的干支。其他流派的計分與取格方式不同，結論也可能不同。');
  const school = explanation('本站採用的口徑',
    el('p', {}, '旺衰：參照子平「得令、得地、得勢」，給月支 30 分、日支與時支各 15 分、年支 10 分，年、月、時干各 10 分；地支依藏干本氣、中氣、餘氣分配。印與比劫算生扶，生扶占 60 分以上列偏強候選，40 分以下列偏弱候選，其餘為中和。這套權重是本站自訂的。'),
    el('p', {}, '格局：依《子平真詮》專看月令。月支是日干祿位為建祿格，陽干月支為羊刃為月刃格；其餘按本氣、中氣、餘氣找透出年、月、時干者，都不透時取本氣。雜氣、從化與外格未自動判斷。'),
    el('p', {}, '調候：依日干與月支查《窮通寶鑑》各月所用的天干，先後照原文。98 格取自 Mingyu 整理的無附加條件規則，22 格由本站依原文各月首段補列，表中會註明。'),
    el('p', {}, '喜用神：扶抑法與調候法分開列，彼此不合併成單一答案。《滴天髓》、盲派、新派等的判法和這裡不同。'),
    el('p', {}, readingSource('《子平真詮》', schoolSources.ziping), ' · ', readingSource('《窮通寶鑑》原文', schoolSources.climate), ' · ', readingSource('Mingyu 調候規則', schoolSources.mingyu)));
  if (!strength) return panel('旺衰、格局與調候', el('p', {}, '需要確定的日柱才能判斷。請查看排盤警告。'), school);
  const parts = [notice,
    // 主文只放子平的三項定性檢核；百分比是本站自訂權重，降到說明裡，避免讀成傳統分數。
    el('div', { class: 'bazi-tradition' }, el('h3', {}, `日主旺衰候選 · ${strength.verdict}`),
      el('p', {}, strength.season ? `得令：月令${strength.season.branch}本氣${strength.season.main}，對日主屬${strength.season.category}，${strength.season.gained ? '得令' : '不得令'}。` : '得令：月柱未確定，無法判斷。'),
      el('p', {}, `通根：${listText(strength.roots.map((root) => root.label))}。`),
      el('p', {}, `天干生扶：${listText(strength.helpers.map((helper) => helper.label))}。`),
      explanation('本站加權比例（不是傳統分數）',
        el('p', {}, `候選「${strength.verdict}」來自本站自訂的權重：日主${strength.dayStem}的生扶（印、比劫）合計 ${strength.support} 分，占已確定部分 ${strength.total} 分的 ${strength.score}%，60 以上列偏強、40 以下列偏弱。${strength.complete ? '' : '時柱或其他柱位未確定，只計已知部分。'}`),
        el('p', {}, '子平典籍只講得令、得地、得勢，沒有規定分數。這個比例方便比較，不宜當成量表解讀；其他流派的判法不同。')))];
  if (pattern) {
    parts.push(el('div', { class: 'bazi-tradition' }, el('h3', {}, `格局候選 · ${pattern.name}`),
      el('p', {}, pattern.basis),
      el('p', {}, `月令藏干：${pattern.evidence.map((item) => `${item.stem}（${item.level}・${item.tenGod}${item.shown.length ? `・透${item.shown.join('、')}` : ''}）`).join('、')}。`),
      pattern.complete ? null : el('p', { class: 'bazi-clock' }, '年柱或時柱未確定，透干只看已知的天干。')));
  }
  if (climate) {
    parts.push(el('div', { class: 'bazi-tradition' }, el('h3', {}, `調候 · ${climate.dayStem}日${climate.monthBranch}月`),
      el('p', {}, `《窮通寶鑑》這一格依序取 ${climate.stems.join('、')}。${climate.supplemented ? '這格由本站依原文補列。' : ''}`),
      el('ul', { class: 'bazi-notes' }, ...climate.items.map((item) => el('li', {}, `${item.stem}${item.element}（${item.tenGod}）：${item.shown.length ? `透於${item.shown.join('、')}` : '天干未見'}${item.hidden.length ? `，藏於${item.hidden.join('、')}` : ''}。`)))));
  }
  if (useful) {
    parts.push(el('div', { class: 'bazi-tradition' }, el('h3', {}, '喜用神候選'),
      el('p', {}, `扶抑法：${useful.supportReason}${useful.support.length ? `對應五行 ${useful.support.map((item) => `${item.category}${item.element}`).join('、')}。` : ''}`),
      el('p', {}, `調候法：${useful.climate.length ? useful.climate.map((item) => `${item.stem}${item.element}`).join('、') : '未查到'}。`),
      el('p', { class: 'bazi-clock' }, '兩種方法取的字不一定相同。傳統讀盤會再看格局成敗、行運與全局配合，這裡只列出可討論的起點。')));
  }
  return panel('旺衰、格局與調候', ...parts, school);
}

/** @param {BaziResult} result @param {number | null} longitude @param {ZiRule} zi */
export function solarPanel(result, longitude, zi) {
  const info = explanation('真太陽時怎麼算',
    el('p', {}, '真太陽時以太陽實際過子午線為正午。先把出生時刻換成 UTC，再加上經度 × 4 分鐘與當天的均時差。均時差採 NOAA 的近似公式。'),
    el('p', {}, '本站主盤沿用出生地鐘錶時間，這裡只並列對照，不會改寫上方四柱。年柱與月柱依交節的絕對時刻，不受真太陽時影響。'),
    readingSource('NOAA 太陽位置公式', noaaSource));
  if (longitude == null) return panel('真太陽時對照', el('p', {}, '生辰卡補上出生地經度後，就能對照真太陽時。'), info);
  const comparison = solarTimeComparison(result, longitude, zi);
  if (!comparison) return panel('真太陽時對照', el('p', {}, '需要確切的出生時間與唯一的時點才能對照。遇到時鐘回撥或時間未知時，這裡暫不計算。'), info);
  const row = (/** @type {string} */ name, /** @type {string} */ time, /** @type {{ day: string; hour: string }} */ pillars) =>
    el('tr', {}, el('th', { scope: 'row' }, name), el('td', { class: 'data-text' }, time), el('td', {}, pillars.day), el('td', {}, pillars.hour));
  const sign = (/** @type {number} */ value) => `${value >= 0 ? '+' : '−'}${Math.abs(value)}`;
  return panel('真太陽時對照',
    el('table', { class: 'bazi-solar-table' },
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '口徑'), el('th', { scope: 'col' }, '時間'), el('th', { scope: 'col' }, '日柱'), el('th', { scope: 'col' }, '時柱'))),
      el('tbody', {}, row('出生地鐘錶', comparison.clock, comparison.before), row('真太陽時', comparison.apparent, comparison.after))),
    el('p', {}, `經度 ${comparison.longitude}° 相對 UTC 為 ${sign(comparison.longitudeMinutes)} 分，當天均時差 ${sign(comparison.equation)} 分，合計比鐘錶時間${comparison.offset >= 0 ? '快' : '慢'} ${Math.abs(comparison.offset)} 分。`),
    el('p', { class: 'bazi-reading-summary' }, comparison.hourChanged || comparison.dayChanged
      ? `改用真太陽時，${[comparison.dayChanged ? '日柱' : '', comparison.hourChanged ? '時柱' : ''].filter(Boolean).join('和')}會不同。上方主盤仍保留鐘錶時間的結果。`
      : '改用真太陽時，日柱與時柱都不變。'),
    info);
}

/** @param {AbortSignal} signal @param {() => ZiRule} zi */
export function reversePanel(signal, zi) {
  const chosen = ['甲子', '丙寅', '甲子', '甲子'];
  const options = sexagenaryOptions.map((value) => ({ value, label: value }));
  const pickers = positions.map((name, i) => picker(`反查${name}`, options, chosen[i], (value) => { chosen[i] = value; }, signal));
  const output = el('div', { class: 'bazi-year-content', 'aria-live': 'polite' });
  function search() {
    const problems = pillarConsistency(chosen);
    if (problems.length) {
      output.replaceChildren(el('p', { class: 'form-error' }, problems.join(' ')));
      return;
    }
    const windows = reverseSearch(chosen, zi());
    output.replaceChildren(
      el('p', { class: 'bazi-reading-summary' }, windows.length
        ? `${chosen.join(' ')} 在 1901–2099 年間有 ${windows.length} 個時段（UTC+8 鐘錶時間，${zi() === 'next' ? '23:00' : '午夜'}換日）。`
        : `${chosen.join(' ')} 在 1901–2099 年間沒有對應的時段。`),
      el('ul', { class: 'bazi-notes' }, ...windows.map((item) => el('li', {}, `${item.start} 至 ${item.end}${item.cut ? '（一端落在交節，交節那一分鐘可能屬於前後兩月）' : ''}`))));
  }
  const node = panel('四柱反查出生時段',
    el('div', { class: 'inline-tools bazi-reverse-fields' }, ...pickers.map((item) => item.node), button('反查時段', 'outline', search)),
    output,
    explanation('反查怎麼運作',
      el('p', {}, '先用年柱找出 1901–2099 年間的立春年，再用十二節切出月份，逐日比對日柱，最後套上時辰。四柱要彼此相容：月干要合五虎遁，時干要合五鼠遁。'),
      el('p', {}, '時段以 UTC+8 鐘錶時間表示，換日方式跟上方的晚子時設定一致。出生在其他時區時，請把時段換算成當地時間再比對；歷史夏令時間不在這裡處理。')));
  return {
    node,
    /** @param {(Pillar | null)[]} pillars */
    fill(pillars) {
      if (!pillars.every(Boolean)) return;
      pillars.forEach((pillar, i) => {
        chosen[i] = /** @type {Pillar} */ (pillar).ganzhi;
        pickers[i].setValue(chosen[i]);
      });
      output.replaceChildren();
    },
  };
}
