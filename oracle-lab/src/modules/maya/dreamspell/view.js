import { el, idFor } from '../../../ui/dom.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { kinLabel, oracleFor, wavespell } from './engine.js';
import { moonAnimals, oracleRoles, references, seals, tones } from './knowledge.js';
import { sealGlyph } from './seal-glyphs.js';

/** @typedef {import('./engine.js').Kin} Kin */
/** @typedef {ReturnType<typeof import('./engine.js').dailyFor>} Daily */
/** @typedef {NonNullable<ReturnType<typeof import('./engine.js').personalYear>>} PersonalYear */

/** @param {Kin} node @param {string} [label] */
export function kinTile(node, label) {
  return el('div', { class: 'ds-kin-tile', 'data-color': node.color },
    label ? el('small', {}, label) : null,
    el('span', { class: 'ds-kin-name' }, sealGlyph(node.seal), el('strong', {}, kinLabel(node))));
}

/** 五方神諭排成傳統十字：指引在上、挑戰在左、主印記居中、支持在右、隱藏推動在下。
 * 有 onJump 時每格附按鈕，跳到下一個出現該 Kin 的日期。
 * @param {Kin} node @param {(kin: number) => void} [onJump] */
function oracleGrid(node, onJump) {
  const oracle = oracleFor(node);
  return el('div', { class: 'ds-oracle ds-oracle-cross' }, ...oracleRoles.map(({ id, name, note }) => {
    const jump = onJump ? el('button', { type: 'button', class: 'button ghost ds-oracle-jump',
      'aria-label': `${name}：查詢下一個 Kin ${oracle[id].kin} 的日期` }, `下一個 Kin ${oracle[id].kin} 日`) : null;
    jump?.addEventListener('click', () => onJump?.(oracle[id].kin));
    return el('div', { class: 'ds-oracle-item', 'data-role': id },
      kinTile(oracle[id], name), el('p', { class: 'maya-meta' }, note), jump);
  }));
}

/** @param {Kin} node @param {boolean} natal @param {AbortSignal} signal
 * @param {{ extra?: Node | null; onJump?: (kin: number) => void }} [options] */
export function signatureCard(node, natal, signal, { extra = null, onJump } = {}) {
  const wave = wavespell(node);
  const seal = seals[node.seal - 1];
  const tone = tones[node.tone - 1];
  const waveList = el('ol', { class: 'ds-wavespell', 'aria-label': '波符的十三日' }, ...wave.days.map((day) =>
    el('li', { 'data-color': day.color, 'aria-current': day.kin === node.kin ? 'step' : null },
      el('small', {}, `${day.tone} 日`), sealGlyph(day.seal), el('b', {}, day.kin), el('span', { class: 'sr-only' }, day.label))));
  const oracle = oracleGrid(node, onJump);
  const heading = idFor('ds-signature');
  const pieces = [...waveList.children, ...oracle.children];
  const motion = diagramMotion(pieces, signal, { replay: '重播印記展開', skip: '跳過印記動畫' },
    (piece, index) => piece.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { delay: index * 26, duration: 280, fill: 'backwards', easing: 'ease-out' }));

  const marks = el('div', { class: 'ds-tone-mark', 'aria-hidden': 'true' },
    el('div', { class: 'ds-dots' }, ...Array.from({ length: node.tone % 5 }, () => el('i'))),
    ...Array.from({ length: Math.floor(node.tone / 5) }, () => el('i')));
  return { start: motion.start, node: el('section', { class: 'paper maya-card ds-signature', 'aria-labelledby': heading },
    el('div', { class: 'maya-heading' }, el('h2', { id: heading }, natal ? '出生 Kin' : '當日 Kin'), motion.controls),
    el('div', { class: 'ds-signature-banner', 'data-color': node.color }, marks, kinTile(node)),
    extra,
    el('dl', { class: 'ds-reading-grid' },
      el('div', {}, el('dt', {}, `太陽圖騰 ${node.seal} · ${seal.name}`),
        el('dd', {}, el('b', {}, seal.theme), el('p', {}, seal.note))),
      el('div', {}, el('dt', {}, `銀河音調 ${node.tone} · ${tone.name}`),
        el('dd', {}, el('b', {}, tone.theme), el('p', {}, tone.note)))),
    el('h3', {}, wave.name + '波符'),
    el('p', { class: 'maya-meta' }, `第 ${wave.order} 組波符 · Kin ${wave.days[0].kin}–${wave.days.at(-1)?.kin} · 位於第 ${wave.day} 日`),
    waveList,
    el('h3', {}, '五方神諭'),
    el('p', { class: 'maya-meta' }, onJump ? '十字排列沿用 Dreamspell 的神諭圖：指引在上、挑戰在左、支持在右、隱藏推動在下。按格內按鈕可把查詢日期移到下一個出現該 Kin 的日子。'
      : '十字排列沿用 Dreamspell 的神諭圖：指引在上、挑戰在左、支持在右、隱藏推動在下。'),
    oracle) };
}

const colorNames = { red: '紅', white: '白', blue: '藍', yellow: '黃' };

/** 出生 Kin 亮點列：色彩、波符位置、52 年循環位置與銀河回歸倒數，全是 Dreamspell 的結構計數。
 * @param {Kin} node @param {PersonalYear | null} annual */
export function kinFacts(node, annual) {
  const wave = wavespell(node);
  const facts = [
    ['色彩', `${colorNames[node.color]}色 · 四色依圖騰順序輪替`],
    ['波符', `${wave.name}波符第 ${wave.day}／13 日`],
    ...(annual ? [
      ['52 年循環', `今年是第 ${annual.cycleYear}／52 年`],
      ['銀河回歸', annual.isReturn ? '今年回到出生 Kin' : `再 ${52 - (annual.age % 52)} 年回到出生 Kin`],
    ] : []),
  ];
  return el('dl', { class: 'ds-kin-facts' }, ...facts.map(([label, value]) => el('div', {}, el('dt', {}, label), el('dd', {}, value))));
}

/** 雙人合 Kin 摘要：完整對照在緣分篇 B09。 @param {Kin} primary @param {Kin} other @param {Kin} result @param {number} notes */
export function pairSummary(primary, other, result, notes) {
  return el('div', { class: 'ds-pair-summary' },
    el('p', { class: 'maya-meta' }, `Kin ${primary.kin} ＋ Kin ${other.kin}，相加後折回 1–260 得 ${result.kin}。另有 ${notes} 則圖騰、音調結構關係。`),
    kinTile(result, '雙人合 Kin'),
    el('a', { class: 'button outline', href: '#/bond/galactic' }, '到銀河印記合盤看完整對照'));
}

/** @param {Daily} day @param {Kin | null} merged */
export function calendarCard(day, merged) {
  const { moon, special, yearStart, yearBearer } = day.calendar;
  const days = moon ? el('ol', { class: 'ds-moon-grid', 'aria-label': '目前月的 28 日' },
    ...Array.from({ length: 28 }, (_, i) =>
      el('li', { 'aria-current': i + 1 === moon.day ? 'date' : null, 'data-week': Math.floor(i / 7) + 1 }, i + 1))) : null;
  return el('section', { class: 'paper maya-card ds-calendar' },
    el('h2', {}, '十三月亮曆'),
    el('p', { class: 'ds-moon-day' }, moon ? `第 ${moon.number} 月 · ${moon.name} · 第 ${moon.day} 日` : special),
    moon ? el('p', { class: 'maya-meta' }, `第 ${moon.week} 週 · 每月四週，每週七日`)
      : el('p', { class: 'maya-meta' }, special.startsWith('0.0') ? '2 月 29 日在月序之外，當日 Kin 沿用 2 月 28 日。' : '7 月 25 日介於兩個十三月亮曆年之間。'),
    days,
    el('div', { class: 'ds-reading-grid' }, kinTile(day.signature, '查詢日 Kin'),
      kinTile(yearBearer, `年主 Kin · 自 ${yearStart} 起`),
      merged ? kinTile(merged, '出生 Kin ＋ 查詢日 Kin') : null));
}

/** @param {PersonalYear | null} annual */
export function annualCard(annual) {
  return el('section', { class: 'paper maya-card ds-annual' }, el('h2', {}, 'Dreamspell 個人年'),
    annual ? el('div', {}, kinTile(annual.signature), el('p', { class: 'maya-meta' },
      `${annual.start} 起 · ${annual.age} 歲 · 52 年循環中的第 ${annual.cycleYear} 年${annual.isReturn ? ' · 銀河回歸' : ''}`),
      el('p', {}, tones[annual.signature.tone - 1].note),
      el('details', {}, el('summary', {}, '查看個人年五方神諭'), oracleGrid(annual.signature)))
      : el('p', {}, '查詢日在出生之前，個人年尚未開始。'));
}

/** @param {Kin} primary @param {Kin} other @param {Kin} result @param {string[]} notes */
export function pairReading(primary, other, result, notes) {
  return el('div', {}, el('div', { class: 'ds-reading-grid' },
    kinTile(primary, '第一人的出生 Kin'), kinTile(other, '第二人的出生 Kin'), kinTile(result, '雙人合 Kin')),
  el('p', { class: 'maya-meta' }, `把兩人的 Kin 相加再折回 1–260。${primary.kin} ＋ ${other.kin} → ${result.kin}。`),
  el('p', {}, `合 Kin 的圖騰主題是「${seals[result.seal - 1].theme}」，音調側重「${tones[result.tone - 1].theme}」。`),
  notes.length ? el('ul', { class: 'ds-note-list' }, ...notes.map((note) => el('li', {}, note))) : null);
}

export function guide() {
  return el('section', { class: 'paper maya-card ds-guide' }, el('h2', {}, 'Dreamspell 怎麼看'),
    el('details', {}, el('summary', {}, '20 個太陽圖騰'), el('dl', { class: 'ds-glossary' }, ...seals.map(({ name, theme, note }, i) =>
      el('div', { 'data-color': ['red', 'white', 'blue', 'yellow'][i % 4] }, el('dt', {}, sealGlyph(i + 1), `${i + 1}. ${name} · ${theme}`), el('dd', {}, note))))),
    el('details', {}, el('summary', {}, '13 個銀河音調'), el('dl', { class: 'ds-glossary' }, ...tones.map(({ name, theme, note }, i) =>
      el('div', {}, el('dt', {}, `${i + 1}. ${name} · ${theme}`), el('dd', {}, note))))),
    el('details', {}, el('summary', {}, '十三月亮曆與波符'),
      el('p', {}, '十三月亮曆每年從 7 月 26 日起算。13 個月各 28 日，7 月 25 日是無時間之日。2 月 29 日獨立於月序，當日 Kin 沿用前一天。'),
      el('ol', { class: 'ds-moon-names' }, ...moonAnimals.map((animal, i) => el('li', {}, tones[i].name + animal + '之月'))),
      el('p', {}, '波符是從音調 1 到 13 的一組紀日。260 個 Kin 依次組成 20 組波符，波符以首日圖騰命名。')),
    el('details', {}, el('summary', {}, '日期口徑與資料來源'),
      el('p', {}, 'Dreamspell 採現代 260 Kin 循環，以 1987 年 7 月 26 日 Kin 34 為校準。每個 Kin 由一個圖騰和一個音調配成。歷史瑪雅曆使用另一套紀日及起算方式。'),
      el('p', {}, '出生 Kin 使用出生地的公曆日期。2 月 29 日出生依當地正午前後取 2 月 28 日或 3 月 1 日。約略出生時分取前後 30 分鐘，跨正午時可切換兩盤。個人年從生日換年，閏日出生沿用替代日。每年往後 105 Kin，52 年回到原 Kin。'),
      el('ul', { class: 'ds-note-list' }, ...references.map(({ name, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))))));
}
