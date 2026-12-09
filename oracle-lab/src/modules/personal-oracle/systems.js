// Stage 06 個人命理總覽：各體系的本命 adapter。
// 只讀取既有引擎的計算結果與知識表，不新增任何命理規則。每個 adapter 獨立計算、獨立失敗。
import { calculateBazi } from '../bazi/engine.js';
import { calculateZiwei } from '../ziwei/engine.js';
import { calculateDirections } from '../directions/engine.js';
import { references as directionsReferences } from '../directions/knowledge.js';
import { calculateNatal } from '../astrology/engine.js';
import { signs as westSigns } from '../astrology/knowledge.js';
import { calculateHumanDesign } from '../human-design/engine.js';
import { authorities, definitions, types } from '../human-design/data.js';
import { knowledgeSources as humanDesignSources } from '../human-design/knowledge.js';
import { calculateSukuyodo } from '../sukuyodo/engine.js';
import { mansions, references as sukuyodoReferences } from '../sukuyodo/knowledge.js';
import { calculateNumerology } from '../numerology/engine.js';
import { references as numerologyReferences } from '../numerology/knowledge.js';
import { calculateVedic } from '../vedic/engine.js';
import { grahas, nakshatras, signs as vedicSigns, sources as vedicSources } from '../vedic/knowledge.js';
import { calculateSevenLuminaries } from '../seven-luminaries/engine.js';
import { references as sevenReferences } from '../seven-luminaries/knowledge.js';
import { calculateNineStarKi, sources as nineStarSources } from '../nine-star-ki/engine.js';
import { star as nineStar } from '../nine-star-ki/knowledge.js';
import { calculateHeLuo, references as heLuoReferences } from '../he-luo/engine.js';
import { fromBirthDate, references as mayaReferences } from '../maya/engine.js';
import { natalFor } from '../maya/dreamspell/engine.js';
import { references as dreamspellReferences } from '../maya/dreamspell/knowledge.js';
import { calculateQimen, references as qimenReferences } from '../qimen-lifetime/engine.js';
import { palaceName } from '../qimen-lifetime/plate.js';
import { convertDate } from '../../core/chinese-calendar.js';

/** @typedef {import('../../core/contracts.js').BirthInput} BirthInput */
/** @typedef {'tradition' | 'count' | 'calc'} Basis */
/** @typedef {{ label: string; value: string; basis: Basis; primary?: boolean; note?: string; pending?: boolean }} Fact */
/** @typedef {'ready' | 'partial' | 'candidates' | 'unavailable'} ReadingStatus */
/** @typedef {{ status: ReadingStatus; facts: Fact[]; concepts: Record<string, string>; notes: string[]; ruleset: { id: string; version: string } | null; sources: { title: string; url: string }[] }} Reading */
/** @typedef {'verified' | 'partial' | 'record'} AuditStatus */
/** @typedef {{ id: string; name: string; route: import('../../app/config.js').RouteId; lineage: string; audit: AuditStatus; auditNote: string; read: (birth: BirthInput) => Reading }} OracleSystem */

const join = (/** @type {string[]} */ values) => [...new Set(values.filter(Boolean))].join('／');
const several = (/** @type {unknown[]} */ values) => new Set(values.map((value) => JSON.stringify(value))).size > 1;
const solarOf = (/** @type {BirthInput} */ birth) => birth.date.calendar === 'gregorian' ? birth.date.date : convertDate(birth.date).solar;

/** @typedef {{ title: string; url: string }} SourceLink */
/** @param {unknown} source @returns {SourceLink | null} */
function sourceLink(source) {
  if (typeof source === 'string') return /^https?:/.test(source) ? { title: decodeURI(source.replace(/^https?:\/\//, '')).slice(0, 80), url: source } : null;
  if (!source || typeof source !== 'object') return null;
  const { title, name, label, url } = /** @type {{ title?: string; name?: string; label?: string; url?: string }} */ (source);
  return url ? { title: title ?? name ?? label ?? url, url } : null;
}

/** @param {Omit<Partial<Reading>, 'sources'> & { sources?: unknown[] }} input @returns {Reading} */
function reading({ sources = [], ...input }) {
  const facts = input.facts ?? [];
  /** @type {ReadingStatus} */
  const status = input.status === 'unavailable' ? 'unavailable'
    : facts.some(({ value }) => value.includes('／')) ? 'candidates'
    : facts.some(({ value }) => isMissing(value)) ? 'partial' : 'ready';
  return { facts: [], concepts: {}, notes: [], ruleset: null, ...input, status,
    sources: sources.map(sourceLink).reduce((list, link) => link && !list.some(({ url }) => url === link.url) ? [...list, link] : list,
      /** @type {SourceLink[]} */ ([])) };
}

/** 事實值是否代表「缺資料而不可算」。 @param {string} value */
export const isMissing = (value) => value === '未定' || value.startsWith('需要') || value.includes('未定');

/** @param {{ warnings?: ({ message: string } | string)[] }} result */
const notesOf = (result) => (result.warnings ?? []).map((item) => typeof item === 'string' ? item : item.message);

/** @type {OracleSystem[]} */
export const oracleSystems = [
  {
    id: 'bazi', name: '八字', route: 'bazi', lineage: 'ganzhi',
    audit: 'verified', auditNote: '四柱 500／500 與 Swiss Ephemeris 節氣及日柱公式一致。',
    read(birth) {
      const result = calculateBazi(birth, 'same');
      const { data } = result;
      const [year, month, day, hour] = data.candidates.map((list) => list.length ? join(list) : '未定');
      const pillars = data.pillars;
      const dayPillar = pillars[2];
      const multi = data.candidates.some((list) => list.length > 1);
      const missing = data.counts.filter(({ count }) => count === 0).map(({ element }) => element);
      const total = data.counts.reduce((sum, { count }) => sum + count, 0);
      return reading({
        status: multi ? 'candidates' : 'ready', ruleset: result.ruleset, sources: result.ruleset.sources, notes: notesOf(result),
        facts: [
          { label: '四柱', value: `${year} ${month} ${day} ${hour}`, basis: 'calc', primary: true },
          { label: '日主', value: dayPillar ? `${dayPillar.stem}・${dayPillar.stemElement}` : '未定', basis: 'tradition', primary: true },
          { label: '月令格局（候選）', value: data.analysis.pattern?.name ?? '未定', basis: 'tradition', note: '子平取格只列候選，不代表定論' },
          { label: '年命納音', value: pillars[0]?.nayin ?? '未定', basis: 'tradition' },
          { label: '五行明面', value: total ? (missing.length ? `缺${missing.join('、')}` : '五行俱見') : '未定', basis: 'count',
            note: total ? data.counts.map(({ element, count }) => `${element}${count}`).join(' ') : undefined },
        ],
        concepts: {
          ...(dayPillar ? { 'bazi:day-master': `${dayPillar.stem}${dayPillar.stemElement}` } : {}),
          ...(data.cycles.length ? { 'bazi:cycles': `${data.direction}・${data.cycles.length} 步大運` } : {}),
          ...(pillars[0] ? { 'bazi:year-pillar': pillars[0].ganzhi } : {}),
        },
      });
    },
  },
  {
    id: 'ziwei', name: '紫微斗數', route: 'ziwei', lineage: 'lunar',
    audit: 'verified', auditNote: '命身宮、五行局、宮干與十四主星 400／400 與 Mingyu 獨立實作一致。四化本輪未對照。',
    read(birth) {
      if (birth.time.precision === 'unknown') {
        return reading({ status: 'unavailable', notes: ['紫微需要出生時辰。時間不詳時可到紫微頁逐一查看十二時辰的候選盤。'] });
      }
      const { result } = calculateZiwei(birth);
      const { data } = result;
      const palace = (/** @type {string} */ name) => data.palaces.find((item) => item.name === name);
      const stars = (/** @type {ReturnType<typeof palace>} */ item) => item?.stars.filter(({ category }) => category === '主星').map(({ name }) => name).join('、') || '無主星';
      const soul = palace('命宮');
      const body = data.palaces.find((item) => item.isBody);
      return reading({
        ruleset: result.ruleset, sources: [result.ruleset.source, result.ruleset.sihua.source], notes: notesOf(result),
        facts: [
          { label: '命宮', value: `${data.soulBranch}宮・${stars(soul)}`, basis: 'calc', primary: true },
          { label: '身宮', value: `${data.bodyBranch}宮（${body?.name ?? ''}）・${stars(body)}`, basis: 'calc' },
          { label: '五行局', value: data.bureau, basis: 'tradition', primary: true },
          { label: '命主・身主', value: `${data.soulStar}・${data.bodyStar}`, basis: 'tradition' },
          { label: '大限方向', value: data.direction, basis: 'tradition' },
        ],
        concepts: {
          'ziwei:soul': stars(soul), 'ziwei:spouse': stars(palace('夫妻')), 'ziwei:wealth': stars(palace('財帛')),
          'ziwei:career': stars(palace('官祿')), 'ziwei:travel': stars(palace('遷移')), 'ziwei:decades': `大限${data.direction}`,
        },
      });
    },
  },
  {
    id: 'directions', name: '八宅命卦', route: 'directions', lineage: 'ganzhi',
    audit: 'verified', auditNote: '1901–2099 年男女共 398 組命卦與八方游年，與 fengshui.skill 一致。',
    read(birth) {
      const result = calculateDirections(birth);
      const charts = result.data.charts;
      const first = charts[0];
      const direction = (/** @type {string} */ name) => join(charts.map((chart) => chart.sectors.find(({ relation }) => relation.name === name)?.label ?? ''));
      return reading({
        status: charts.length > 1 ? 'candidates' : 'ready', ruleset: result.ruleset, sources: [...directionsReferences, ...result.ruleset.sources], notes: notesOf(result),
        facts: [
          { label: '命卦', value: join(charts.map(({ home }) => `${home.trigram}（${home.number}）`)), basis: 'tradition', primary: true },
          { label: '東西四命', value: join(charts.map(({ home }) => home.group)), basis: 'tradition' },
          { label: '生氣方', value: direction('生氣'), basis: 'tradition' },
          { label: '延年方', value: direction('延年'), basis: 'tradition' },
        ],
        concepts: first ? { 'directions:home': join(charts.map(({ home }) => home.trigram)), 'directions:best': direction('生氣') } : {},
      });
    },
  },
  {
    id: 'astrology', name: '西洋占星', route: 'astrology', lineage: 'ephemeris',
    audit: 'verified', auditNote: '十大行星與 Swiss Ephemeris 最大差 18.5″，上升、天頂與 Placidus 宮頭最大差 2.4″。',
    read(birth) {
      const result = calculateNatal(birth, 'placidus');
      const sign = (/** @type {number} */ index) => westSigns[index].name;
      if (result.kind === 'window') {
        const of = (/** @type {string} */ id) => join((result.placements.find((item) => item.id === id)?.signs ?? []).map(sign));
        return reading({
          status: 'candidates', ruleset: result.ruleset, sources: result.ruleset.references, notes: notesOf(result),
          facts: [
            { label: '太陽', value: of('Sun'), basis: 'calc', primary: true },
            { label: '月亮', value: of('Moon'), basis: 'calc', primary: true, note: '出生時間未定，列出當日可能的星座' },
            { label: '上升', value: '需要確切出生時間', basis: 'calc' },
          ],
          concepts: { 'astro:sun': of('Sun'), 'astro:moon': of('Moon'), 'astro:mercury': of('Mercury'), 'astro:venus': of('Venus'), 'astro:mars': of('Mars') },
        });
      }
      const charts = result.charts;
      const body = (/** @type {string} */ id) => join(charts.map((chart) => sign(chart.bodies.find((item) => item.id === id)?.sign ?? 0)));
      const ascendant = join(charts.map((chart) => chart.angles ? sign(Math.floor(chart.angles.ascendant / 30)) : ''));
      const dominant = charts[0] ? [...charts[0].elements].sort((a, b) => b.count - a.count)[0] : null;
      return reading({
        status: charts.length > 1 ? 'candidates' : 'ready', ruleset: result.ruleset, sources: result.ruleset.references, notes: notesOf(result),
        facts: [
          { label: '太陽', value: body('Sun'), basis: 'calc', primary: true },
          { label: '月亮', value: body('Moon'), basis: 'calc', primary: true },
          { label: '上升', value: ascendant || '需要出生地經緯度', basis: 'calc' },
          ...(dominant ? [{ label: '元素最多', value: `${dominant.name}・${dominant.count} 顆`, basis: /** @type {Basis} */ ('count'), note: '十顆星體的星座元素計數' }] : []),
        ],
        concepts: { 'astro:sun': body('Sun'), 'astro:moon': body('Moon'), 'astro:mercury': body('Mercury'), 'astro:venus': body('Venus'),
          'astro:mars': body('Mars'), ...(ascendant ? { 'astro:ascendant': ascendant } : {}) },
      });
    },
  },
  {
    id: 'human-design', name: '人類圖', route: 'human-design', lineage: 'ephemeris',
    audit: 'verified', auditNote: '26 個啟動點與 Swiss Ephemeris 差 1′ 內；13,000 個閘門與爻中有 14 處跨爻，全都已標為臨界。',
    read(birth) {
      const result = calculateHumanDesign(birth);
      const charts = result.candidates.map(({ chart }) => chart);
      return reading({
        status: charts.length > 1 ? 'candidates' : 'ready', ruleset: result.ruleset, sources: [...humanDesignSources, ...result.ruleset.sources], notes: notesOf(result),
        facts: [
          { label: '類型', value: join(charts.map((chart) => types[chart.type].name)), basis: 'tradition', primary: true },
          { label: '內在權威', value: join(charts.map((chart) => authorities[chart.authority].name)), basis: 'tradition', primary: true },
          { label: '人生角色', value: join(charts.map((chart) => chart.profile.join('/'))), basis: 'calc' },
          { label: '定義', value: join(charts.map((chart) => definitions[chart.groups.length] ?? `${chart.groups.length} 分`)), basis: 'count' },
          { label: '輪迴交叉', value: join(charts.map((chart) => chart.incarnationCross.name)), basis: 'tradition' },
        ],
        concepts: { 'hd:type': join(charts.map((chart) => types[chart.type].name)), 'hd:strategy': join(charts.map((chart) => types[chart.type].strategy)),
          'hd:authority': join(charts.map((chart) => authorities[chart.authority].name)), 'hd:profile': join(charts.map((chart) => chart.profile.join('/'))) },
      });
    },
  },
  {
    id: 'sukuyodo', name: '宿曜占星', route: 'sukuyodo', lineage: 'lunar',
    audit: 'verified', auditNote: '農曆日期與本命宿 500／500 與 sxtwl 及《宿曜經》月首宿表一致。',
    read(birth) {
      const result = calculateSukuyodo(birth, solarOf(birth));
      const names = result.candidates.map(({ name }) => name);
      const info = mansions.find(({ name }) => name === result.original.name);
      return reading({
        status: several(names) ? 'candidates' : 'ready', ruleset: result.ruleset, sources: [...sukuyodoReferences, ...result.ruleset.sources],
        notes: result.warning ? [result.warning] : [],
        facts: [
          { label: '本命宿', value: `${join(names)}宿`, basis: 'tradition', primary: true },
          { label: '宿分類', value: info ? `${info.group}宿` : '—', basis: 'tradition' },
          { label: '農曆', value: `${result.original.lunar.leap ? '閏' : ''}${result.original.lunar.month} 月 ${result.original.lunar.day} 日`, basis: 'calc' },
        ],
        concepts: { 'sukuyodo:natal': `${join(names)}宿` },
      });
    },
  },
  {
    id: 'numerology', name: '生命靈數', route: 'numerology', lineage: 'gregorian',
    audit: 'verified', auditNote: '1900–2100 共 24,472 日的生命數與個人年符合公開規則，並與 numerology.com 算例一致。',
    read(birth) {
      const today = new Date();
      const result = calculateNumerology(birth.date, today.getFullYear(), today.getMonth() + 1);
      return reading({
        ruleset: result.ruleset, sources: [...numerologyReferences, ...result.ruleset.sources],
        facts: [
          { label: '生命數', value: `${result.lifePath.value}${result.lifePath.master ? '・主數' : ''}`, basis: 'calc', primary: true },
          { label: '生日數', value: String(result.birthday.value), basis: 'calc' },
          { label: '九宮缺數', value: result.grid.missing.length ? result.grid.missing.join('、') : '沒有缺數', basis: 'count' },
        ],
        concepts: { 'numerology:life-path': String(result.lifePath.value), 'numerology:personal-year': `九年循環・今年 ${result.personalYear.value}` },
      });
    },
  },
  {
    id: 'vedic', name: '印度占星', route: 'vedic', lineage: 'ephemeris',
    audit: 'verified', auditNote: 'Lahiri 歲差差 18.6″；星座、月宿、Pada、D9 共 4,500 項與 Vimshottari 首運全一致。',
    read(birth) {
      const result = calculateVedic(birth);
      if (result.kind === 'moon-candidates') {
        const moon = result.moonCandidates;
        return reading({
          status: 'candidates', ruleset: result.ruleset, sources: vedicSources, notes: ['出生時間未定，只列出生當日月亮可能所在的星座與月宿。'],
          facts: [
            { label: '月亮星座', value: join(moon.map(({ sign }) => vedicSigns[sign])), basis: 'calc', primary: true },
            { label: '月宿', value: join(moon.map(({ nakshatra }) => nakshatras[nakshatra].name)), basis: 'tradition', primary: true },
            { label: '上升', value: '需要確切出生時間', basis: 'calc' },
          ],
          concepts: { 'vedic:moon': join(moon.map(({ sign }) => vedicSigns[sign])) },
        });
      }
      const charts = result.charts;
      const moonOf = (/** @type {typeof charts[number]} */ chart) => chart.positions.find(({ id }) => id === 'Moon');
      const lagna = join(charts.map(({ ascendant }) => ascendant ? vedicSigns[ascendant.sign] : ''));
      return reading({
        status: charts.length > 1 ? 'candidates' : 'ready', ruleset: result.ruleset, sources: vedicSources, notes: [],
        facts: [
          { label: '上升（Lagna）', value: lagna || '需要出生地經緯度', basis: 'calc', primary: true },
          { label: '月亮星座', value: join(charts.map((chart) => vedicSigns[moonOf(chart)?.sign ?? 0])), basis: 'calc', primary: true },
          { label: '月宿', value: join(charts.map((chart) => { const moon = moonOf(chart); return moon ? `${nakshatras[moon.nakshatra].name} 第 ${moon.pada} 足` : ''; })), basis: 'tradition' },
          { label: '出生大運', value: join(charts.map((chart) => grahas[/** @type {keyof typeof grahas} */ (chart.periods[0].lord)].name)), basis: 'tradition',
            note: 'Vimshottari，以出生月宿主星起運' },
        ],
        concepts: { ...(lagna ? { 'vedic:lagna': lagna } : {}), 'vedic:moon': join(charts.map((chart) => vedicSigns[moonOf(chart)?.sign ?? 0])),
          'vedic:dasha': join(charts.map((chart) => grahas[/** @type {keyof typeof grahas} */ (chart.periods[0].lord)].name)) },
      });
    },
  },
  {
    id: 'seven-luminaries', name: '七政四餘', route: 'seven-luminaries', lineage: 'ephemeris',
    audit: 'partial', auditNote: '行星位置、月孛、羅睺已對照；二十八宿距星宿界與紫氣待對照，因此宿度標為待對照。',
    read(birth) {
      const result = calculateSevenLuminaries(birth);
      if (result.kind === 'moon-candidates') {
        return reading({
          status: 'candidates', ruleset: result.ruleset, sources: sevenReferences, notes: ['出生時間未定，只列出生當日月亮可能經過的宿位。'],
          facts: [{ label: '身度候選', value: result.moonCandidates.map((name) => `${name}宿`).join('／'), basis: 'tradition', primary: true, pending: true }],
          concepts: {},
        });
      }
      const charts = result.charts;
      const moon = (/** @type {typeof charts[number]} */ chart) => chart.positions[1];
      return reading({
        status: charts.length > 1 ? 'candidates' : 'ready', ruleset: result.ruleset, sources: sevenReferences, notes: [],
        facts: [
          { label: '命宮', value: join(charts.map(({ ascendant }) => ascendant ? `${ascendant.branch}宮` : '')) || '需要出生地經緯度', basis: 'tradition', primary: true },
          { label: '命度', value: join(charts.map(({ ascendant }) => ascendant ? `${ascendant.mansion}宿` : '')) || '需要出生地經緯度', basis: 'tradition', pending: true },
          { label: '身宮', value: join(charts.map((chart) => `${moon(chart).branch}宮`)), basis: 'tradition', primary: true },
          { label: '身度', value: join(charts.map((chart) => `${moon(chart).mansion}宿`)), basis: 'tradition', pending: true },
        ],
        concepts: { 'seven:life': join(charts.map(({ ascendant }) => ascendant ? `${ascendant.branch}宮` : '')) },
      });
    },
  },
  {
    id: 'nine-star-ki', name: '九星氣學', route: 'nine-star-ki', lineage: 'ganzhi',
    audit: 'verified', auditNote: '本命星與月命星 500／500 與 Swiss Ephemeris 立春、各節一致。日盤待對照。',
    read(birth) {
      const result = calculateNineStarKi(birth);
      const list = result.data.candidates;
      return reading({
        status: list.length > 1 ? 'candidates' : 'ready', ruleset: result.ruleset, sources: [...nineStarSources, ...result.ruleset.sources], notes: notesOf(result),
        facts: [
          { label: '本命星', value: join(list.map(({ annual }) => nineStar(annual).name)), basis: 'tradition', primary: true },
          { label: '月命星', value: join(list.map(({ monthly }) => nineStar(monthly).name)), basis: 'tradition', primary: true },
        ],
        concepts: { 'nine-star:annual': join(list.map(({ annual }) => nineStar(annual).name)) },
      });
    },
  },
  {
    id: 'he-luo', name: '河洛理數', route: 'he-luo', lineage: 'ganzhi',
    audit: 'verified', auditNote: '先天卦、元堂 500／500，後天卦 499／500 與 Horosa 對照；差的一筆是預設關閉的三至尊卦選項。',
    read(birth) {
      const result = calculateHeLuo(birth);
      const list = result.data.candidates;
      return reading({
        status: list.length > 1 ? 'candidates' : 'ready', ruleset: result.ruleset, sources: [...heLuoReferences, ...result.ruleset.sources], notes: notesOf(result),
        facts: [
          { label: '先天卦', value: join(list.map(({ earlier }) => earlier.fullName)), basis: 'tradition', primary: true },
          { label: '元堂', value: join(list.map(({ earlier }) => `第 ${earlier.origin + 1} 爻`)), basis: 'tradition' },
          { label: '後天卦', value: join(list.map(({ later }) => later.fullName)), basis: 'tradition', primary: true },
        ],
        concepts: { 'he-luo:earlier': join(list.map(({ earlier }) => earlier.fullName)), 'he-luo:periods': '先後天各六爻大運' },
      });
    },
  },
  {
    id: 'maya', name: '瑪雅曆（史實）', route: 'maya', lineage: 'day-count',
    audit: 'verified', auditNote: '1800–2200 年 20,872 日依 GMT 584283 公式全一致。',
    read(birth) {
      const day = fromBirthDate(birth.date);
      return reading({
        sources: mayaReferences,
        facts: [
          { label: 'Tzolk’in', value: day.tzolkin.label, basis: 'calc', primary: true },
          { label: 'Haab’', value: day.haab.label, basis: 'calc' },
          { label: '長紀曆', value: day.countLabel, basis: 'calc' },
        ],
        concepts: {},
      });
    },
  },
  {
    id: 'dreamspell', name: 'Dreamspell 銀河印記', route: 'maya', lineage: 'gregorian',
    audit: 'verified', auditNote: '1987-07-26 Kin 34、2012-12-21 Kin 207、2013-07-26 Kin 164 等公認錨點一致。',
    read(birth) {
      const natal = natalFor(birth);
      const kins = natal.candidates.map(({ signature }) => signature);
      return reading({
        status: kins.length > 1 ? 'candidates' : 'ready',
        sources: dreamspellReferences,
        notes: ['Dreamspell 是 1987 年提出的現代系統，Kin 序與史實 Tzolk’in 不同。', ...(natal.leap ? ['2 月 29 日出生，依出生時間取 2 月 28 日或 3 月 1 日。'] : [])],
        facts: [
          { label: '銀河印記', value: join(kins.map(({ kin, label }) => `Kin ${kin}・${label}`)), basis: 'calc', primary: true },
        ],
        concepts: { 'dreamspell:kin': join(kins.map(({ label }) => label)) },
      });
    },
  },
  {
    id: 'qimen-lifetime', name: '奇門終身局', route: 'qimen-lifetime', lineage: 'ganzhi',
    audit: 'record', auditNote: '本輪沒有重跑，沿用 03J 對照 Numerologist_skills 的 432 張盤紀錄。',
    read(birth) {
      const result = calculateQimen(birth);
      const list = result.data.candidates.filter((chart) => !chart.comparison);
      return reading({
        status: list.length > 1 ? 'candidates' : 'ready', ruleset: result.ruleset, sources: [...qimenReferences, ...result.ruleset.sources], notes: notesOf(result),
        facts: [
          { label: '局數', value: join(list.map(({ plate }) => `${plate.dun}${plate.ju}局`)), basis: 'tradition', primary: true },
          { label: '年命宮', value: join(list.map(({ yearLife }) => palaceName(yearLife.sky))), basis: 'calc', primary: true },
          { label: '值符', value: join(list.map(({ plate }) => `${plate.leadingStar.name}・${palaceName(plate.leadingStar.palace)}`)), basis: 'calc' },
          { label: '值使', value: join(list.map(({ plate }) => `${plate.leadingDoor.name}・${palaceName(plate.leadingDoor.palace)}`)), basis: 'calc' },
        ],
        concepts: { 'qimen:year-life': join(list.map(({ yearLife }) => palaceName(yearLife.sky))) },
      });
    },
  },
];
