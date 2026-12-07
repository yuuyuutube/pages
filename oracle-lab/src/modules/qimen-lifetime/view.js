import { button } from '../../ui/buttons.js';
import { diagramMotion } from '../../ui/diagram-motion.js';
import { el } from '../../ui/dom.js';
import { segments } from '../../ui/fields.js';
import { trigramNotes } from '../directions/knowledge.js';
import { references, ruleset } from './engine.js';
import { doorMeaning, doorRelation, doors, godMeaning, gods, starMeaning, stars, stemMeaning } from './knowledge.js';
import { branchPalace, palaceName } from './plate.js';
import { palaceAnalysis, patternNotes } from './analysis.js';

/** @typedef {import('./engine.js').Candidate} Candidate */
/** @typedef {Candidate['plate']['cells'][number]} Cell */

export const southUp = [4, 9, 2, 3, 5, 7, 8, 1, 6];
const layerNames = [{ value: 'all', label: '全盤' }, { value: 'earth', label: '地盤' }, { value: 'sky', label: '天盤' },
  { value: 'door', label: '人盤' }, { value: 'god', label: '神盤' }];

/** @param {string} title @param {string} copy */
const note = (title, copy) => el('div', {}, el('dt', {}, title), el('dd', {}, copy));

/** @param {Candidate} chart @param {Cell} cell */
function cellNotes(chart, cell) {
  const { sky, skyGuest, earth, earthGuest, star, door, god, starHome, doorHome } = cell;
  const facts = palaceAnalysis(cell, chart.plate, chart.pillars[3]);
  const dayVoids = chart.dayMarks.voidBranches.filter((branch) => branchPalace(branch) === cell.number);
  const house = trigramNotes[/** @type {keyof typeof trigramNotes} */ (cell.trigram)] ?? '洛書中央五宮保留原地盤干。';
  return el('dl', { class: 'qimen-cell-notes' },
    note('宮位 · ' + cell.element, house),
    note('地盤 · ' + earth, stemMeaning(earth) + (earthGuest ? ` 中五${earthGuest}寄在這一宮。` : '')),
    sky ? note('天盤 · ' + sky + (skyGuest ? '／' + skyGuest : ''), stemMeaning(sky)
      + (skyGuest ? ` ${skyGuest}為隨天芮轉來的寄干。` : ''))
      : note('寄宮', `天禽及中五干 ${earth} 隨天芮來到${palaceName(chart.plate.centerGuest)}。`),
    star && starHome ? note(`九星 · ${star}${cell.hosted ? '、天禽' : ''}`,
      `本位${palaceName(starHome)} · 屬${starMeaning(star)[0]}。 ${starMeaning(star)[1]}`) : null,
    door && doorHome ? note('八門 · ' + door, `本位${palaceName(doorHome)} · ${doorRelation(door, cell.element)}。 ${doorMeaning(door)[1]}`) : null,
    god ? note('八神 · ' + god, godMeaning(god)) : null,
    ...facts.stems.map(({ stem, earth, relation }) => note('天地盤干 · ' + relation, `天盤${stem}與地盤${earth}的五行方向。`)),
    facts.starRelation ? note('星宮五行', facts.starRelation) : null,
    ...facts.patterns.map(({ name, evidence, note: detail }) => note(name, evidence + '。' + (detail ?? patternNotes[name] ?? ''))),
    dayVoids.length ? note('日旬空 · ' + dayVoids.join('、'), '由日柱旬首查出兩個未配到的地支。') : null,
    chart.dayMarks.horse.palace === cell.number ? note('日馬 · ' + chart.dayMarks.horse.branch, '以日支的三合局取馬，和時馬分別標示。') : null,
    cell.voids.length ? note('時旬空 · ' + cell.voids.join('、'), '由時柱旬首推算，標出該旬未配到的兩個地支。') : null,
    cell.horse ? note('時馬 · ' + chart.plate.horse.branch, '由時支三合局查得，傳統用來辨識動與移的象意。') : null);
}

/** @param {Candidate} chart @param {Cell} cell @param {boolean} event */
function inCell(chart, cell, event) {
  const plate = chart.plate;
  const n = cell.number;
  const badges = [
    [chart.yearLife.sky === n, '年', event ? '年干落宮' : '年命落宮'], [chart.dayLife.sky === n, '日', '日干落宮'],
    [plate.leadingStar.palace === n, '符', '值符星'], [plate.leadingDoor.palace === n, '使', '值使門'],
    [cell.voids.length > 0, '時空', '時旬空'], [cell.horse, '時馬', '時馬'],
    [chart.dayMarks.voidBranches.some((branch) => branchPalace(branch) === n), '日空', '日旬空'],
    [chart.dayMarks.horse.palace === n, '日馬', '日馬'],
  ];
  return el('span', { class: 'qimen-badges' }, ...badges.filter(([active]) => active).map(([, label, title]) =>
    el('small', { title: String(title), 'aria-label': String(title) }, String(label))),
  el('small', { class: 'qimen-flow-badge', hidden: true, 'aria-label': '所選歲運' }, '運'));
}

/** @param {string} layer @param {...(string | HTMLElement | null)} content */
const piece = (layer, ...content) => el('span', { class: 'qimen-piece', 'data-piece': layer }, ...content);

/** @param {Candidate} chart @param {AbortSignal} signal */
export function boardView(chart, signal, event = false) {
  const board = el('div', { class: 'qimen-board', 'data-layer': 'all', role: 'group', 'aria-label': '奇門九宮，南方在上' });
  const side = el('aside', { class: 'qimen-readout', 'aria-label': '宮位解說' });
  const status = el('p', { class: 'sr-only', role: 'status' });
  const controls = southUp.map((number) => {
    const cell = chart.plate.cells[number - 1];
    const node = button('', 'qimen-cell', () => inspect(number));
    node.dataset.palace = String(number);
    node.setAttribute('aria-label', palaceName(number));
    node.append(el('span', { class: 'qimen-cell-heading' }, el('b', {}, cell.trigram + number), el('small', {}, cell.direction)),
      piece('sky', cell.star ? el('b', {}, cell.star + (cell.hosted ? '・禽' : '')) : '天禽寄出',
        cell.sky ? el('small', {}, '天 ' + cell.sky + (cell.skyGuest ? '＋' + cell.skyGuest : '')) : null),
      piece('door', cell.door ?? '無門'),
      piece('god', cell.god ?? '無神'),
      piece('earth', el('small', {}, '地 ' + cell.earth + (cell.earthGuest ? '＋' + cell.earthGuest : ''))),
      inCell(chart, cell, event));
    return node;
  });
  board.append(...controls);
  const layers = ['earth', 'sky', 'door', 'god'].flatMap((layer) =>
    [...board.querySelectorAll(`[data-piece="${layer}"]`)]);
  const motion = diagramMotion(layers, signal, { replay: '重播奇門布盤', skip: '跳過奇門布盤動畫' },
    (node, index) => node.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
      { delay: Math.floor(index / 9) * 185 + index % 9 * 12, duration: 220, fill: 'backwards', easing: 'ease-out' }));

  /** @param {number} number */
  function inspect(number) {
    controls.forEach((node) => node.setAttribute('aria-pressed', String(Number(node.dataset.palace) === number)));
    const cell = chart.plate.cells[number - 1];
    side.replaceChildren(el('h4', {}, palaceName(number) + ' · ' + cell.direction), cellNotes(chart, cell));
    status.textContent = `${palaceName(number)}，${[cell.star, cell.door, cell.god].filter(Boolean).join('，')}`;
  }

  /** @param {number} number */
  function markOrbit(number) {
    for (const node of controls) {
      const badge = node.querySelector('.qimen-flow-badge');
      if (badge) badge.toggleAttribute('hidden', Number(node.dataset.palace) !== number);
    }
  }

  inspect(event ? chart.dayLife.sky : chart.yearLife.sky);
  return { inspect, markOrbit, play: motion.start, node: el('section', { class: 'paper qimen-card' },
    el('div', { class: 'qimen-heading' }, el('h3', {}, event ? '事件九宮' : '本命九宮'), motion.controls),
    segments('盤面圖層', layerNames, 'all', (next) => { board.dataset.layer = next; }),
    el('div', { class: 'qimen-board-layout' }, el('div', {}, board, status,
      el('p', { class: 'qimen-meta' }, `南上北下 · 年 ${event ? '年干' : '年命'} · 日 日干 · 符 值符 · 使 值使 · 日空與時空各依日柱、時柱${event ? '' : ' · 運 所選歲運'}`)),
    side)) };
}

/** @param {Candidate} chart */
export function diagramFacts(chart, event = false) {
  const { plate } = chart;
  const facts = [
    ['節氣與定局', `${chart.term} · ${chart.yuan} · ${plate.dun}${plate.ju}局`],
    ['值符星', `${plate.leadingStar.name} · ${palaceName(plate.leadingStar.palace)}`],
    ['值使門', `${plate.leadingDoor.name} · ${palaceName(plate.leadingDoor.palace)}`],
    ['月干落宮', `${chart.monthLife.stem} · ${palaceName(chart.monthLife.sky)}`],
    [event ? '年干落宮' : '年命落宮', `${chart.pillars[0][0] === '甲' ? '甲遁' : ''}${chart.yearLife.stem} · ${palaceName(chart.yearLife.sky)}`],
  ];
  return el('dl', { class: 'paper qimen-card qimen-facts' }, ...facts.map(([title, value]) => note(title, value)));
}

/** @param {Candidate} chart */
export function methodDetails(chart) {
  const { plate, pillars } = chart;
  /** @param {number} number */
  const raw = (number) => number === 5 && !chart.flying ? '中5宮寄坤2宮' : palaceName(number);
  return el('details', { class: 'paper qimen-card qimen-method' }, el('summary', {}, '這張盤怎麼起'),
    el('p', {}, `${chart.comparison ? '真太陽時' : 'UTC+8'} 核對時點 ${chart.clock}。實際節氣${chart.actualTerm}由 ${chart.termStart}（UTC+8）起，日符頭 ${chart.dayHead} 屬${chart.yuan}。`),
    chart.termNote ? el('p', {}, `定局採${chart.term} · ${chart.termNote}`) : null,
    chart.comparison ? el('p', {}, `出生地鐘錶 ${chart.comparison.local} → 真太陽時 ${chart.comparison.apparent}（修正 ${chart.comparison.correction} 分鐘）。年月與交節取真實瞬時。`) : null,
    el('p', {}, `四柱 ${pillars.join(' · ')}。時柱 ${pillars[3]} 屬${plate.head}旬，${plate.head}遁${plate.instrument}在${raw(plate.headRaw)}。`),
    el('p', {}, `值符星移到時干所在的${raw(plate.hourRaw)}。值使門自旬首原宮沿洛書宮數走 ${plate.position} 步至${raw(plate.doorRaw)}。`),
    el('p', {}, `日旬空 ${chart.dayMarks.voidBranches.join('、')}，日馬 ${chart.dayMarks.horse.branch}在${palaceName(chart.dayMarks.horse.palace)}。時旬空 ${plate.voidBranches.join('、')}，時馬 ${plate.horse.branch}在${palaceName(plate.horse.palace)}。`
      + [plate.starAlignment && '星盤' + plate.starAlignment, plate.doorAlignment && '門盤' + plate.doorAlignment].filter(Boolean).map((alignment) => alignment + '。').join('')));
}

export function guideView() {
  return el('section', { class: 'paper qimen-card qimen-guide' }, el('h2', {}, '奇門終身局怎麼看'),
    el('details', {}, el('summary', {}, '四盤、定局與年命'),
      el('p', {}, ruleset.clock, ' ', ruleset.calendar), el('p', {}, ruleset.layout),
      el('p', {}, '地盤定三奇六儀，天盤的九星攜原宮之干轉動。人盤轉八門，神盤從值符星所在宮起排。伏吟是星或門回本位，反吟是星或門轉到對宮。'),
      el('p', {}, '年命取年干在天盤的落宮，遇甲則代入本旬所遁的六儀。亦可看日干落宮和年命同宮或分宮。')),
    el('details', {}, el('summary', {}, '九星、八門與八神'),
      el('dl', { class: 'qimen-guide-list' },
        ...Object.entries(stars).map(([name, [phase, text]]) => note(`${name} · ${phase}`, text)),
        ...Object.entries(doors).map(([name, [phase, text]]) => note(`${name} · ${phase}`, text)),
        ...Object.entries(gods).map(([name, text]) => note(name, text)))),
    el('details', {}, el('summary', {}, '歲運定位與資料來源'),
      el('p', {}, ruleset.life),
      el('p', {}, '流年的虛歲由出生節年起算。十二地支循環時，地支依後天方位落宮。十年大運使用生辰卡的傳統排盤參數，先依八字排定交運區間，再查入本命盤的天盤干、地盤干及地支宮。'),
      el('ul', {}, ...references.map(({ name, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name))))));
}
