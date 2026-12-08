// 人類圖首屏：概覽主次、亮點、中心摘要、差一點接上的通道、出生時間敏感度、人生角色 6×6 與人生週期時間軸。
import { angularDifference, circle } from '../../core/astronomy.js';
import { pickChartHighlights, samplingNote } from '../../core/rarity.js';
import { el } from '../../ui/dom.js';
import { headlineCard, highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { lifeTimeline } from '../../ui/life-timeline.js';
import { highlightUnavailable, spotlight } from '../astrology/view-tools.js';
import { lifeCycles } from './cycles.js';
import { authorities, bodyNames, centerData, centerIds, channels, definitions, profileLines, streams, types } from './data.js';
import { chartAt, transitAt } from './engine.js';
import { detectors, highlightVersion } from './highlights.js';
import { channelMeanings } from './knowledge.js';
import { chartGates } from './overlays.js';
import { rarityTable } from './rarity.js';

/** @typedef {import('./engine.js').Chart} Chart */
/** @typedef {import('./data.js').CenterId} CenterId */

const centerName = (/** @type {CenterId} */ id) => centerData[id].name;
const percent = (/** @type {number} */ hits) => `${(hits / rarityTable.pairs * 100).toFixed(1)}%`;
const angleNames = /** @type {Record<string, string>} */ ({ rightAngle: '右角度', juxtaposition: '並列', leftAngle: '左角度' });
/** 依引擎同一規則：人格爻小於設計爻為右角度，4/1 為並列，其餘為左角度。 @param {number} p @param {number} d */
const angleOf = (p, d) => p < d ? 'rightAngle' : p === 4 ? 'juxtaposition' : 'leftAngle';

/** 概覽：類型與權威放大，其餘縮小，每項標出依據。 @param {Chart} chart */
export function overviewCard(chart) {
  const type = types[chart.type];
  const authority = authorities[chart.authority];
  const share = (/** @type {string} */ id) => {
    const hits = rarityTable.counts[id];
    return rarityTable.version === highlightVersion && hits !== undefined ? `抽樣 ${rarityTable.pairs.toLocaleString('en-US')} 張中占 ${percent(hits)}` : '';
  };
  return headlineCard({ title: '人類圖概覽', className: 'hd-overview west-hd-overview', facts: [
    { label: '類型', value: type.name, note: [type.text, share(`type:${chart.type}`)].filter(Boolean).join(' '), basis: 'tradition', primary: true },
    { label: '內在權威', value: authority.name, note: [authority.text, share(`authority:${chart.authority}`)].filter(Boolean).join(' '), basis: 'tradition', primary: true },
    { label: '策略', value: type.strategy, note: '在人類圖中，策略是按類型歸納的互動方式。', basis: 'tradition' },
    { label: '人生角色', value: chart.profile.join('/'), note: `人格爻：${profileLines[chart.profile[0] - 1]}。設計爻：${profileLines[chart.profile[1] - 1]}。`, basis: 'calc' },
    { label: '定義', value: definitions[chart.groups.length], note: chart.groups.length
      ? chart.groups.map((ids) => ids.map(centerName).join('、')).join('／') : '目前沒有完整通道連接中心。', basis: 'count' },
    { label: '非自己主題', value: chart.notSelfTheme, note: '在人類圖中，用來留意日常遇到阻力時的感受。', basis: 'tradition' },
    { label: '標誌', value: chart.signature, note: '在人類圖中，表示順著自身策略與權威時可能感受到的狀態。', basis: 'tradition' },
    { label: '輪迴交叉', value: chart.incarnationCross.name, note: `${chart.incarnationCross.gateCode} · 人格與設計的太陽／地球閘門`, basis: 'tradition' },
  ] });
}

/** @param {Chart} chart @param {HTMLElement} root @param {boolean} certain */
export function highlightBlock(chart, root, certain) {
  if (!certain) return highlightUnavailable('人類圖亮點', '這是候選圖或出生分鐘內有閘線變化，亮點只用確定的圖計算。');
  const picked = pickChartHighlights(chart, detectors, rarityTable, highlightVersion, 3);
  const targets = { type: '類型', authority: '內在權威', profile: '人生角色' };
  return highlightSection({ title: '人類圖亮點', unit: '張', empty: '這張圖沒有抽樣比例低於 35% 的結構。',
    lead: '比例來自本站同一引擎的抽樣，不引用網路流傳的比例。',
    footnote: rarityFootnote(highlightVersion, rarityTable.pairs, samplingNote, '張'),
    items: picked.map(({ detector, found, rarity }) => ({ name: detector.name, title: found.title, rarity, onShow() {
      const target = found.target ?? '';
      if (target === 'centers') return spotlight(root.querySelector('.west-hd-centers'));
      if (target === 'profile') return spotlight(root.querySelector('.west-profile-grid'));
      const label = targets[/** @type {keyof typeof targets} */ (target)];
      spotlight([...root.querySelectorAll('.hd-overview .headline-fact')].find((node) => node.querySelector('dt')?.textContent === label));
    } })) });
}

/** 中心摘要：有定義、未定義、完全沒有閘門啟動。點選後在圖上選取該中心。
 * @param {Chart} chart @param {(id: CenterId) => void} select */
export function centerSummary(chart, select) {
  const active = chartGates(chart);
  const defined = centerIds.filter((id) => chart.definedCenters.includes(id));
  const open = centerIds.filter((id) => !chart.definedCenters.includes(id));
  const blank = open.filter((id) => centerData[id].gates.every((gate) => !active.has(gate)));
  const chip = (/** @type {CenterId} */ id) => {
    const lit = centerData[id].gates.filter((gate) => active.has(gate)).length;
    const control = el('button', { type: 'button', class: 'west-center-chip', 'data-defined': String(chart.definedCenters.includes(id)) },
      centerName(id), el('small', {}, `${lit}／${centerData[id].gates.length} 閘門`));
    control.addEventListener('click', () => select(id));
    return el('li', {}, control);
  };
  return el('section', { class: 'paper west-hd-centers', 'aria-label': '中心摘要' }, el('h2', {}, '中心摘要'),
    el('p', { class: 'hd-meta' }, `有定義 ${defined.length} 個 · 未定義 ${open.length} 個${blank.length ? `，其中 ${blank.length} 個沒有任何閘門啟動` : ''}。數字是該中心啟動的閘門數。`),
    el('div', { class: 'west-center-columns' },
      el('div', {}, el('h3', {}, `有定義 · ${defined.length}`), defined.length ? el('ul', {}, ...defined.map(chip)) : el('p', { class: 'hd-meta' }, '沒有')),
      el('div', {}, el('h3', {}, `未定義 · ${open.length}`), open.length ? el('ul', {}, ...open.map(chip)) : el('p', { class: 'hd-meta' }, '沒有'))));
}

/** 差一點接上的通道：只有一端啟動，並對照今天的行運是否補上另一端。 @param {Chart} chart */
export function nearChannels(chart) {
  const active = chartGates(chart);
  const now = Date.now();
  const transit = transitAt(now);
  const hanging = channels.flatMap((channel) => {
    const lit = channel.gates.filter((gate) => active.has(gate));
    if (lit.length !== 1) return [];
    const missing = /** @type {number} */ (channel.gates.find((gate) => !active.has(gate)));
    const helpers = transit.filter(({ gate }) => gate === missing).map(({ id }) => bodyNames[id]);
    return [{ channel, lit: lit[0], missing, helpers }];
  });
  const today = new Date(now).toLocaleDateString('sv-SE');
  const bridged = hanging.filter(({ helpers }) => helpers.length);
  return el('section', { class: 'paper west-hd-near', 'aria-label': '差一點接上的通道' }, el('h2', {}, '差一點接上的通道'),
    el('p', { class: 'hd-meta' }, `本命只有一端閘門啟動的通道共 ${hanging.length} 條。右欄對照 ${today} 此刻的行運閘門，看哪顆行運星正好補上另一端。`),
    hanging.length ? el('ul', { class: 'west-near-list' }, ...hanging.map(({ channel, lit, missing, helpers }) => el('li', { 'data-bridged': String(helpers.length > 0) },
      el('strong', {}, `${channel.key} · ${channelMeanings[/** @type {keyof typeof channelMeanings} */ (channel.key)]?.title ?? ''}`),
      el('span', {}, `已有 ${lit} · 差 ${missing}`),
      el('span', { class: 'west-near-transit' }, helpers.length ? `今天行運${helpers.join('、')}補上 ${missing}` : '今天沒有行運補上')))) : el('p', {}, '沒有只差一端的通道。'),
    bridged.length ? el('p', { class: 'hd-meta' }, `此刻共有 ${bridged.length} 條由行運暫時接通。可在下方「行運閘門疊圖」查看完整疊圖。`) : null);
}

const lineWidth = 360 / 64 / 6;
/** 距離最近爻界的角度。 @param {number} longitude */
const lineDistance = (longitude) => {
  const within = circle(longitude - 302) % lineWidth;
  return Math.min(within, lineWidth - within);
};

/** 出生時間敏感度：每個啟動點距爻界的角度與約略分鐘數，以及前後幾個時點是否改變主要結果。
 * @param {Chart} chart @param {number} birth */
export function sensitivityCard(chart, birth) {
  const hour = 3_600_000;
  const rate = (/** @type {number} */ instant) => {
    const before = transitAt(instant - hour);
    const after = transitAt(instant + hour);
    return before.map(({ longitude }, i) => Math.abs(angularDifference(after[i].longitude, longitude)) / 120);
  };
  const personalRates = rate(birth);
  const designRates = rate(chart.designEpoch);
  const rows = /** @type {const} */ (['personality', 'design']).flatMap((stream) => chart[stream].map((item, i) => {
    const speed = (stream === 'personality' ? personalRates : designRates)[i];
    const distance = lineDistance(item.longitude);
    return { stream, item, distance, minutes: speed > 0 ? distance / speed : Infinity };
  })).sort((a, b) => a.minutes - b.minutes).slice(0, 5);
  const key = (/** @type {Chart} */ other) => ({ 類型: types[other.type].name, 權威: authorities[other.authority].name,
    人生角色: other.profile.join('/'), 定義: definitions[other.groups.length], 輪迴交叉: other.incarnationCross.name });
  const base = key(chart);
  const shifts = [-30, -15, -5, 5, 15, 30].map((minutes) => {
    const other = key(chartAt(birth + minutes * 60_000));
    const changed = Object.entries(other).filter(([label, value]) => base[/** @type {keyof typeof base} */ (label)] !== value);
    return { minutes, changed };
  });
  return el('section', { class: 'paper west-hd-sensitivity', 'aria-label': '出生時間敏感度' }, el('h2', {}, '出生時間敏感度'),
    el('p', { class: 'hd-meta' }, '列出距爻界最近的五個啟動點。分鐘數以出生與設計時刻前後一小時的星體移動速度換算，月亮最快，通常最敏感。'),
    el('ol', { class: 'west-sensitivity-list' }, ...rows.map(({ stream, item, distance, minutes }) => el('li', {},
      el('strong', {}, `${streams[stream]} ${bodyNames[item.id]} ${item.gate}.${item.line}`),
      el('span', {}, `距爻界 ${distance.toFixed(3)}°`),
      el('span', { class: 'hd-meta' }, Number.isFinite(minutes) ? `約 ${minutes < 1 ? '不到 1' : Math.round(minutes)} 分鐘` : '移動極慢')))),
    el('h3', {}, '出生時間前後'),
    el('ul', { class: 'west-shift-list' }, ...shifts.map(({ minutes, changed }) => el('li', { 'data-changed': String(changed.length > 0) },
      el('strong', {}, `${minutes > 0 ? '晚' : '早'} ${Math.abs(minutes)} 分鐘`),
      el('span', {}, changed.length ? changed.map(([label, value]) => `${label}變為${value}`).join('、') : '類型、權威、人生角色、定義與輪迴交叉不變')))));
}

/** 人生角色 6×6：人格爻 × 設計爻，標出自己那格、交叉角度類別與抽樣比例。 @param {Chart} chart */
export function profileGrid(chart) {
  const mine = chart.profile.join('/');
  const usable = rarityTable.version === highlightVersion;
  const rows = [1, 2, 3, 4, 5, 6].map((p) => el('tr', {}, el('th', { scope: 'row' }, `人格 ${p}`), ...[1, 2, 3, 4, 5, 6].map((d) => {
    const key = `${p}/${d}`;
    const hits = rarityTable.counts[`profile:${key}`] ?? 0;
    const seen = usable && hits > 0;
    const angle = angleNames[angleOf(p, d)];
    return el('td', { 'data-seen': String(seen), 'data-angle': seen ? angleOf(p, d) : null, 'aria-current': key === mine ? 'true' : null,
      title: seen ? `${key} · ${angle} · 抽樣占 ${percent(hits)}` : `${key} · 抽樣中未出現` },
    el('strong', {}, key), seen ? el('small', {}, `${angle} · ${percent(hits)}`) : el('small', {}, '—'));
  })));
  return el('section', { class: 'paper west-profile-grid', 'aria-label': '人生角色 6×6' }, el('h2', {}, '人生角色 6×6'),
    el('p', { class: 'hd-meta' }, `列為人格太陽爻，欄為設計太陽爻。設計取太陽回推 88°，兩爻有固定關係，抽樣中只出現 12 種。你的人生角色是 ${mine}（${angleNames[angleOf(chart.profile[0], chart.profile[1])]}）。交叉角度依人生角色判定：人格爻小於設計爻為右角度，4/1 為並列，其餘為左角度。`),
    el('div', { class: 'west-profile-scroll' }, el('table', {},
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, ''), ...[1, 2, 3, 4, 5, 6].map((d) => el('th', { scope: 'col' }, `設計 ${d}`)))),
      el('tbody', {}, ...rows))),
    el('div', { class: 'west-angle-key' }, ...Object.entries(angleNames).map(([id, label]) => el('span', { 'data-angle': id }, label))));
}

/** 人生週期時間軸：土星回歸、天王星對分、凱龍回歸，以第一次精確交會分段。
 * @param {number} birth @param {AbortSignal} signal */
export function cycleTimeline(birth, signal) {
  const year = 365.24219 * 86_400_000;
  const holder = el('section', { class: 'paper west-hd-cycles', 'aria-label': '人生週期時間軸' }, el('p', { class: 'hd-meta' }, '正在計算人生週期…'));
  const age = (/** @type {number} */ instant) => Math.round((instant - birth) / year * 10) / 10;
  const short = { 第一次土星回歸: '土星回歸 1', 天王星對分: '天王星對分', 凱龍回歸: '凱龍回歸', 第二次土星回歸: '土星回歸 2' };
  void lifeCycles(birth, new Date().getUTCFullYear()).then((all) => {
    if (signal.aborted) return;
    const events = all.slice(1).filter(({ passes }) => passes.length).map(({ name, about, passes, estimated }) => ({
      name, about, estimated, first: age(passes[0].instant),
      dates: passes.map(({ instant, direction }) => `${new Date(instant).toISOString().slice(0, 10)} ${direction}`),
    })).sort((a, b) => a.first - b.first);
    const now = age(Date.now());
    const end = Math.max(62, Math.ceil(now) + 1);
    const cuts = [0, ...events.map(({ first }) => first), end];
    const segments = cuts.slice(0, -1).map((start, i) => {
      const event = events[i - 1];
      return { key: `cycle-${i}`, start, end: cuts[i + 1], tone: i % 4,
        label: event ? short[/** @type {keyof typeof short} */ (event.name)] ?? event.name : '出生',
        sub: event ? `${event.first} 歲起` : undefined,
        detail: event ? `${event.about} 精確交會：${event.dates.join('、')}${event.estimated ? '（凱龍以星曆估算）' : ''}。` : '出生到第一個週期之前。' };
    });
    const markers = events.map(({ first, name }) => ({ at: first, label: short[/** @type {keyof typeof short} */ (name)] ?? name }));
    const timeline = lifeTimeline({ label: '人生週期時間軸', segments, markers, now, nowLabel: `現在 ${now} 歲`, unit: '歲', signal });
    holder.replaceChildren(timeline.node, el('p', { class: 'hd-meta' }, '分段以各週期第一次精確交會的年齡為界（UTC 換算，取一位小數）。逆行可能讓同一週期交會多次，詳見下方「人生週期與回歸」。'));
  }).catch(() => {
    if (!signal.aborted) holder.replaceChildren(el('p', { class: 'form-error', role: 'alert' }, '人生週期暫時無法計算。'));
  });
  return holder;
}
