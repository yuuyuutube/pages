import { button } from '../../ui/buttons.js';
import { el, idFor } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { lifeTimeline } from '../../ui/life-timeline.js';
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { library } from '../../core/chinese-calendar.js';
import { tenGod } from './analysis.js';
import { calculateBazi } from './engine.js';
import { detectors, highlightVersion } from './highlights.js';
import { describePillar, sexagenaryName } from './knowledge.js';
import { natalContacts } from './periods.js';
import { rarityTable } from './rarity.js';

/** @typedef {import('./engine.js').BaziResult} BaziResult */
/** @typedef {import('./engine.js').ZiRule} ZiRule */
/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** 頁面提供的跳轉：選柱位或捲到某一區。 @typedef {{ pillar: (index: number) => void; section: (key: string) => void }} Jump */

const positionNames = ['年柱', '月柱', '日柱', '時柱'];
const godOrder = ['比肩', '劫財', '食神', '傷官', '偏財', '正財', '七殺', '正官', '偏印', '正印'];
/** 十神依五類上色，比例條只看類別。 */
const godGroup = { 比肩: 0, 劫財: 0, 食神: 1, 傷官: 1, 偏財: 2, 正財: 2, 七殺: 3, 正官: 3, 偏印: 4, 正印: 4 };

/** @param {string} heading @param {...(HTMLElement | null)} content */
function panel(heading, ...content) {
  return el('section', { class: 'paper bazi-panel' }, el('h2', {}, heading), ...content);
}

/** 命盤骨架：日主、月令格局、三項定性檢核、年命納音、五行明面有無缺。
 * @param {BaziResult} result @param {Jump} jump */
export function baziHeadline(result, jump) {
  const { data } = result;
  const day = data.pillars[2];
  const year = data.pillars[0];
  const { strength, pattern } = data.analysis;
  const missing = data.counts.filter(({ count }) => count === 0).map(({ element }) => element);
  const total = data.counts.reduce((sum, { count }) => sum + count, 0);
  /** @type {import('../../ui/highlights.js').Fact[]} */
  const facts = [
    { label: '日主', primary: true, basis: 'tradition', value: day ? `${day.stem} · ${day.stemElement}` : '未確定',
      note: day ? `日柱 ${day.ganzhi}，十神都以這個天干為參照` : '日柱跨換日界線，請看排盤警告', action: day ? () => jump.pillar(2) : undefined },
    { label: '月令格局', basis: 'tradition', value: pattern ? pattern.name : '未確定',
      note: pattern ? `子平取格，只看月令${pattern.complete ? '' : '；年柱或時柱未確定，透干只看已知天干'}` : '需要確定的月柱與日柱',
      action: pattern ? () => jump.section('analysis') : undefined },
    { label: '得令', basis: 'tradition', value: strength?.season ? (strength.season.gained ? '得令' : '不得令') : '未確定',
      note: strength?.season ? `月令${strength.season.branch}本氣${strength.season.main}，對日主屬${strength.season.category}` : undefined },
    { label: '通根', basis: 'count', value: strength ? `${strength.roots.length} 處` : '未確定',
      note: strength?.roots.length ? strength.roots.map(({ label }) => label).join('、') : strength ? '地支藏干不見日主同類五行' : undefined },
    { label: '天干生扶', basis: 'count', value: strength ? `${strength.helpers.length} 個` : '未確定',
      note: strength?.helpers.length ? strength.helpers.map(({ label }) => label).join('、') : strength ? '年、月、時干不見印或比劫' : undefined },
    { label: '年命納音', basis: 'tradition', value: year ? year.nayin : '未確定', note: year ? `年柱 ${year.ganzhi}` : undefined,
      action: year ? () => jump.pillar(0) : undefined },
    { label: '五行明面', basis: 'count', value: total ? (missing.length ? `缺${missing.join('、')}` : '五行俱見') : '未確定',
      note: total ? `${data.counts.map(({ element, count }) => `${element}${count}`).join(' ')}，只數已確定的 ${total} 個干支字` : undefined,
      action: total ? () => jump.section('elements') : undefined },
  ];
  return headlineCard({ facts, className: 'bazi-headline',
    lead: '得令、通根、天干生扶是子平判斷旺衰的三項傳統檢核，這裡只列有無與出處，不換算成分數。' });
}

/** 十神分布：明面天干與地支藏干分兩排，純計數。點十神跳到第一個出現的柱位。
 * @param {BaziResult} result @param {Jump} jump */
export function tenGodPanel(result, jump) {
  const { pillars, dayMaster } = result.data;
  if (!dayMaster) return panel('十神分布', el('p', {}, '需要確定的日柱才能分十神。'));
  /** @type {{ row: '天干' | '藏干'; god: string; position: number }[]} */
  const items = [];
  pillars.forEach((pillar, position) => {
    if (!pillar) return;
    if (position !== 2) items.push({ row: '天干', god: tenGod(dayMaster, pillar.stem), position });
    for (const stem of library.LunarUtil.ZHI_HIDE_GAN[pillar.branch]) items.push({ row: '藏干', god: tenGod(dayMaster, stem), position });
  });
  const rows = /** @type {const} */ (['天干', '藏干']).map((row) => {
    const list = items.filter((item) => item.row === row);
    const gods = godOrder.flatMap((god) => {
      const hits = list.filter((item) => item.god === god);
      return hits.length ? [{ god, hits }] : [];
    });
    const bar = el('span', { class: 'bazi-god-bar', 'aria-hidden': 'true' }, ...gods.map(({ god, hits }) =>
      el('i', { 'data-group': String(godGroup[/** @type {keyof typeof godGroup} */ (god)]), style: `flex-grow: ${hits.length}` })));
    const chips = gods.map(({ god, hits }) => {
      const where = [...new Set(hits.map(({ position }) => positionNames[position]))];
      const chip = el('button', { type: 'button', class: 'bazi-god-chip', 'data-group': String(godGroup[/** @type {keyof typeof godGroup} */ (god)]),
        'aria-label': `${row}${god} ${hits.length} 個，見於${where.join('、')}` }, el('span', {}, god), el('strong', { class: 'data-text' }, hits.length));
      chip.addEventListener('click', () => jump.pillar(hits[0].position));
      return el('li', {}, chip);
    });
    return el('div', { class: 'bazi-god-row' },
      el('h3', {}, row === '天干' ? `明面天干 · ${list.length} 字` : `地支藏干 · ${list.length} 字`), bar,
      el('ul', { class: 'bazi-god-chips' }, ...chips));
  });
  return panel('十神分布', ...rows,
    el('p', { class: 'bazi-clock' }, '只數字數：明面天干不含日主本身，藏干每個都算一次，不分本氣、中氣、餘氣的輕重。點十神可跳到它所在的柱位。'));
}

/** 亮點：依抽樣比例由低到高取前三則。 @param {BaziResult} result @param {Jump} jump */
export function baziHighlights(result, jump) {
  const picked = pickChartHighlights(result.data, detectors, rarityTable, highlightVersion, 3);
  return highlightSection({
    title: '八字亮點', unit: '張', className: 'bazi-highlights',
    items: picked.map(({ detector, found, rarity }) => ({
      name: detector.name, title: found.title, rarity,
      onShow: found.target ? () => {
        const target = /** @type {string} */ (found.target);
        if (target.startsWith('pillar:')) jump.pillar(Number(target.slice(7)));
        else jump.section(target);
      } : undefined,
    })),
    empty: '這張盤沒有抽樣比例低於 35% 的亮點結構，可以從下方各區逐項查看。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, `${samplingNote}抽樣用午夜換日，四柱未全部確定的樣本不計。`, '張'),
  });
}

/** 晚子時差異：同一張生辰卡換另一種換日設定，比對柱位與格局。 @param {BirthInput} birth @param {ZiRule} zi */
export function ziDifference(birth, zi) {
  const other = zi === 'same' ? 'next' : 'same';
  let alt;
  let base;
  try {
    base = calculateBazi(birth, zi).data;
    alt = calculateBazi(birth, other).data;
  } catch {
    return '';
  }
  const label = other === 'next' ? '改用 23:00 換日' : '改用午夜換日';
  const changed = base.pillars.flatMap((pillar, i) => {
    const next = alt.pillars[i];
    const a = pillar?.ganzhi ?? base.candidates[i].join('／');
    const b = next?.ganzhi ?? alt.candidates[i].join('／');
    return a === b ? [] : [`${positionNames[i]} ${a || '未定'}→${b || '未定'}`];
  });
  const pattern = base.analysis.pattern?.name !== alt.analysis.pattern?.name
    ? [`格局 ${base.analysis.pattern?.name ?? '未定'}→${alt.analysis.pattern?.name ?? '未定'}`] : [];
  const all = [...changed, ...pattern];
  return all.length ? `${label}：${all.join('、')}。` : `${label}，這張盤的四柱與格局都不變。`;
}

/** 現在的西元年（UTC+8），帶小數方便標在時間軸上。 */
function nowYear() {
  const now = new Date(Date.now() + 8 * 3600_000);
  const start = Date.UTC(now.getUTCFullYear(), 0, 1);
  return now.getUTCFullYear() + (now.getTime() - start) / (365.25 * 86400_000);
}

/** 行運時間軸：小運接大運，同一條年份軸。點一段列出該段每個流年，可帶入下方流年區。
 * @param {BaziResult} result @param {(year: number) => void} onYear @param {AbortSignal} signal */
export function fortuneTimeline(result, onYear, signal) {
  const { cycles, minorCycles: minor, dayMaster } = result.data;
  if (!cycles.length) return panel('行運時間軸', el('p', {}, '交運未確定，暫時無法畫出時間軸。請查看排盤警告。'));
  /** @type {import('../../ui/life-timeline.js').Segment[]} */
  const segments = [
    ...minor.map((item) => ({ key: `minor:${item.age}`, start: item.year, end: item.year + 1, label: item.ganzhi, sub: `小運 · ${item.age} 歲`, tone: 3 })),
    ...cycles.map((cycle, i) => ({ key: `cycle:${i}`, start: Number(cycle.startBeijing.slice(0, 4)), end: Number(cycle.endBeijing.slice(0, 4)),
      label: cycle.ganzhi, sub: '大運', tone: i % 2, detail: `交運 ${cycle.startBeijing.slice(0, 10)}（UTC+8）` })),
  ];
  const detail = el('div', { class: 'bazi-timeline-detail', 'aria-live': 'polite' });
  /** @param {import('../../ui/life-timeline.js').Segment} segment */
  function show(segment) {
    const pillar = describePillar(segment.label, dayMaster ?? undefined);
    const contacts = natalContacts(result, pillar);
    const years = Array.from({ length: Math.max(0, segment.end - segment.start) }, (_, i) => segment.start + i);
    detail.replaceChildren(
      el('p', {}, `${segment.label}${segment.sub ? `（${segment.sub}）` : ''}天干對日主是${pillar.tenGod ?? '未確定'}。`,
        contacts.length ? `與本命四柱：${contacts.map(({ kind, chars, with: at }) => `${at}${chars}${kind}`).join('、')}。` : '與已確定的本命柱位沒有查到合、沖、刑、害、破。'),
      el('ul', { class: 'bazi-timeline-years', 'aria-label': `${segment.label}期間的流年` }, ...years.map((year) => {
        const ganzhi = sexagenaryName(year - 4);
        const chip = button(`${year} · ${ganzhi}`, 'outline', () => onYear(year));
        chip.setAttribute('aria-label', `帶入流年 ${year} ${ganzhi}`);
        return el('li', {}, chip);
      })));
  }
  const now = nowYear();
  const timeline = lifeTimeline({
    label: '小運、大運與流年', segments, unit: '年', now, nowLabel: `今年 ${Math.floor(now)}`, signal,
    markers: [{ at: Number(cycles[0].startBeijing.slice(0, 4)), label: '交大運' }],
    onSelect: show,
  });
  const current = segments.find(({ start, end }) => now >= start && now < end) ?? segments[0];
  timeline.select(current.key);
  show(current);
  return panel('行運時間軸', timeline.node, detail,
    el('p', { class: 'bazi-clock' }, '分段邊界取交運所在的西元年；精確交運時刻見下方大運區。年份按鈕會帶入下方流年區，流年以立春換年。'));
}

/** 頁內章節列：黏在頁面上方，點了捲到對應區塊。 @param {{ label: string; target: () => HTMLElement | null }[]} items */
export function sectionNav(items) {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const id = idFor('bazi-nav');
  return el('nav', { class: 'bazi-section-nav', 'aria-labelledby': id },
    el('span', { class: 'field-label', id }, '章節'),
    el('ul', {}, ...items.map(({ label, target }) => {
      const go = button(label, 'ghost', () => {
        const node = target();
        if (!node) return;
        node.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' });
        const heading = node.querySelector('h2');
        if (heading instanceof HTMLElement) {
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
        }
      });
      go.setAttribute('aria-label', `跳到${label}`);
      return el('li', {}, go);
    })));
}
