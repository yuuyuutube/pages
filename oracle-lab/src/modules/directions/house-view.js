import { href } from '../../app/config.js';
import { directions } from '../../core/directions.js';
import { button } from '../../ui/buttons.js';
import { directionCompass } from '../../ui/compass.js';
import { el, idFor } from '../../ui/dom.js';
import { checkbox, field, picker, segments } from '../../ui/fields.js';
import { firstPeriodYear, flyingStarChart, flyingStarRuleset, lastPeriodYear, periodOfYear, starNames } from './flying-stars.js';
import { dragonLabels, houseChart, houseRuleset, houseTitle, mountainAt, mountainNamed, overlayHouse, palaceMountains } from './house.js';
import { toneLabels } from './knowledge.js';
import { familyRings, mountainPatternTable } from './house-extras.js';
import { toneFootnote } from './engagement-view.js';

/** @typedef {import('../../core/directions.js').DirectionId} DirectionId */
/** @typedef {import('../../core/profiles-store.js').ProfileStore} Store */
/** @typedef {ReturnType<typeof flyingStarChart>} FlyingStarChart */

const maxPeople = 6;
const chineseNumbers = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

const patternNotes = {
  旺山旺向: '當運的山星到坐山、向星到向首，傳統視為山星與向星各得其位。',
  上山下水: '當運的山星到向首、向星到坐山，兩星位置互換。傳統常配合周邊的山水形勢再作安排。',
  雙星到向: '當運的山星與向星同到向首。傳統會看向首一方的空間與形勢來取用。',
  雙星到坐: '當運的山星與向星同到坐山。傳統會看坐山一方的空間與形勢來取用。',
};

/** @param {DirectionId | 'C'} id */
const palaceName = (id) => {
  const found = directions.find((direction) => direction.id === id);
  return found ? `${found.label} · ${found.trigram}` : '中宮';
};

/** @param {{ name: string; tone: string }} relation @param {string} [label] */
const relationTag = (relation, label) =>
  el('span', { class: 'directions-house-tag', 'data-tone': relation.tone }, label ? `${label} ` : '', el('strong', {}, relation.name));

/**
 * 住宅坐向、宅卦游年、多人疊圖與玄空飛星。住宅資料只留在這一頁，不寫入生辰卡。
 * @param {Store} store @param {AbortSignal} signal
 */
export function housePanel(store, signal) {
  /** @type {DirectionId} */
  let sitting = 'N';
  /** @type {string | null} */
  let mountain = null;
  let year = '';
  /** @type {Set<string>} */
  const chosen = new Set(store.active ? [store.active.id] : []);
  /** @type {ReturnType<typeof mountainAt> | null} */
  let measured = null;

  const hubMark = el('span', { class: 'direction-compass-mark' });
  const hubName = el('strong', {});
  const compass = directionCompass(directions.map(({ id, label, trigram }) => ({ id, heading: label, detail: `坐${trigram}` })),
    el('div', {}, hubMark, hubName), sitting, (id) => {
      sitting = id;
      mountain = null;
      measured = null;
      degreeStatus.textContent = '';
      render();
    });
  compass.node.setAttribute('aria-label', '住宅坐方羅盤，北方在上');
  const hintId = idFor('house-hint');
  compass.node.setAttribute('aria-describedby', hintId);

  const mountainSlot = el('div', {});
  const degree = field('坐山度數', { type: 'number', min: '0', max: '359.9', step: 'any', inputmode: 'decimal' });
  const degreeStatus = el('p', { class: 'directions-meta', 'aria-live': 'polite' });
  const apply = button('換算坐山', 'outline', () => {
    try {
      measured = mountainAt(Number(degree.input.value.trim() === '' ? NaN : degree.input.value));
      sitting = measured.mountain.palace;
      mountain = measured.mountain.name;
      compass.points.forEach((point) => {
        const active = point.dataset.direction === sitting;
        point.setAttribute('aria-pressed', String(active));
        point.tabIndex = active ? 0 : -1;
      });
      const bearing = directions.find(({ id }) => id === sitting)?.degrees ?? 0;
      compass.needle.style.transform = `rotate(${bearing}deg)`;
      render();
    } catch (issue) {
      measured = null;
      degreeStatus.textContent = issue instanceof Error ? issue.message : '請填入坐山度數。';
    }
  });
  const summary = el('div', { class: 'directions-house-summary', 'aria-live': 'polite' });
  const peopleSlot = el('div', { class: 'directions-house-people', role: 'group', 'aria-label': '對照的生辰卡' });
  const tableSlot = el('div', { class: 'directions-house-table-wrap' });
  const yearPicker = picker('入住或完工年（立春換年）', Array.from({ length: lastPeriodYear - firstPeriodYear + 1 }, (_, i) => {
    const value = String(lastPeriodYear - i);
    return { value, label: `${value} 年` };
  }), year, (value) => { year = value; renderFlying(); }, signal, { searchAround: String(new Date().getFullYear()) });
  const flyingSlot = el('div', { class: 'directions-flying-output', 'aria-live': 'polite' });
  const ringSlot = el('div', {});
  const patternSlot = el('div', {});

  const node = el('section', { class: 'paper directions-house', 'aria-labelledby': 'directions-house-title' },
    el('h2', { id: 'directions-house-title' }, '住宅坐向與宅卦'),
    el('p', { class: 'directions-meta', id: hintId }, '坐方是房屋背後的方向，向方是正面朝向的方向。點羅盤選坐方，也可以填入實測的坐山度數。'),
    el('div', { class: 'directions-house-setup' },
      el('div', { class: 'directions-house-compass' }, compass.node),
      el('div', { class: 'directions-house-controls' }, mountainSlot,
        el('div', { class: 'directions-house-degree' }, degree.node, apply), degreeStatus, summary)),
    el('section', { class: 'directions-house-compare' }, el('h3', {}, '這一方對人、對宅'),
      el('p', { class: 'directions-meta' }, `勾選最多 ${maxPeople} 張生辰卡，與宅卦的八方游年並列。命卦與宅卦使用同一套大游年規則。`),
      peopleSlot,
      el('div', { class: 'directions-legend' },
        el('span', { 'data-tone': 'support' }, toneLabels.support), el('span', { 'data-tone': 'caution' }, toneLabels.caution)),
      el('p', { class: 'directions-meta directions-tone-note' }, toneFootnote),
      tableSlot, ringSlot),
    el('section', { class: 'directions-flying' }, el('h3', {}, '玄空飛星盤'),
      el('p', { class: 'directions-meta' }, `${flyingStarRuleset.period}${flyingStarRuleset.replacement}`),
      yearPicker.node, flyingSlot, patternSlot));

  /** 從格局表帶入一座山：同步坐方羅盤與二十四山選項。 @param {string} name */
  function loadMountain(name) {
    const entry = mountainNamed(name);
    sitting = entry.palace;
    mountain = entry.name;
    measured = null;
    degreeStatus.textContent = '';
    compass.points.forEach((point) => {
      const active = point.dataset.direction === sitting;
      point.setAttribute('aria-pressed', String(active));
      point.tabIndex = active ? 0 : -1;
    });
    const bearing = directions.find(({ id }) => id === sitting)?.degrees ?? 0;
    compass.needle.style.transform = `rotate(${bearing}deg)`;
    render();
  }

  function renderPatterns() {
    // 未選年份時以今年所屬元運列表，並在標題寫明。
    const chosenYear = year ? Number(year) : Math.min(lastPeriodYear, Math.max(firstPeriodYear, new Date().getFullYear()));
    const { period, start, end, era } = periodOfYear(chosenYear);
    const previous = patternSlot.querySelector('details');
    const focused = previous?.contains(document.activeElement) ? document.activeElement?.closest('tr')?.getAttribute('data-mountain') : null;
    const table = mountainPatternTable(period, `${era}${chineseNumbers[period]}運 ${start}–${end}${year ? '' : '（今年所屬）'}`, mountain, loadMountain);
    // 重繪時保留展開狀態與鍵盤焦點。
    table.open = previous?.open ?? false;
    patternSlot.replaceChildren(table);
    if (focused) /** @type {HTMLButtonElement | null} */ (table.querySelector(`tr[data-mountain="${focused}"] button`))?.focus({ preventScroll: true });
  }

  function renderMountains() {
    const options = [{ value: '', label: '只取八方' },
      ...palaceMountains(sitting).map((entry) => ({ value: entry.name, label: `${entry.name}山` }))];
    mountainSlot.replaceChildren(segments('二十四山', options, mountain ?? '', (value) => {
      mountain = value || null;
      measured = null;
      degreeStatus.textContent = '';
      render(false);
    }));
  }

  function house() {
    return houseChart(sitting, mountain);
  }

  function renderSummary() {
    const chart = house();
    hubMark.textContent = chart.home.glyph;
    hubName.textContent = chart.home.trigram + '宅';
    summary.replaceChildren(el('h3', {}, houseTitle(chart)),
      el('p', { class: 'directions-meta' }, `${chart.group} · 坐${chart.home.label}向${chart.facing.label}${chart.mountain
        ? ` · ${dragonLabels[mountainNamed(chart.mountain).dragon]}` : ''} · 宅卦方位為伏位`));
    if (measured) {
      const distance = Math.abs(measured.offset).toFixed(1);
      const side = measured.offset > 0 ? '順時針' : '逆時針';
      degreeStatus.textContent = `${degree.input.value}° 落在${measured.mountain.name}山，往${side}偏離山中線 ${distance}°。`
        + (measured.level === 'edge' ? `已接近${measured.neighbor.name}山的分界${measured.crossesPalace ? '，也是八卦的分界' : ''}，建議再量一次。`
          : measured.level === 'outer' ? '超過 4.5°，部分玄空流派會改用替卦，本頁仍按下卦。' : '');
    }
  }

  function renderPeople() {
    const profiles = store.current.profiles;
    for (const id of [...chosen]) if (!profiles.some((person) => person.id === id)) chosen.delete(id);
    if (!profiles.length) {
      peopleSlot.replaceChildren(el('p', { class: 'directions-meta' }, '還沒有生辰卡。可以先看宅卦，之後再加入人物。 ',
        el('a', { href: href('profiles') + '/new' }, '新增生辰卡')));
      return;
    }
    /** @type {HTMLButtonElement[]} */
    const boxes = profiles.map((person) => {
      const box = checkbox(person.nickname, chosen.has(person.id), (checked) => {
        if (checked) chosen.add(person.id); else chosen.delete(person.id);
        sync();
        renderTable();
      });
      box.dataset.profile = person.id;
      return box;
    });
    function sync() {
      const full = chosen.size >= maxPeople;
      boxes.forEach((box) => { box.disabled = full && box.getAttribute('aria-checked') !== 'true'; });
    }
    sync();
    peopleSlot.replaceChildren(...boxes);
  }

  function renderTable() {
    const chart = house();
    const people = store.current.profiles.filter((person) => chosen.has(person.id));
    const { persons, rows } = overlayHouse(chart, people);
    const notes = persons.map(({ nickname, candidates, error }) => el('li', {}, el('strong', {}, nickname), ' ',
      error ? el('span', { class: 'form-error' }, error) : candidates.map(({ label, home, group, sameGroup }, i) =>
        `${i ? '；' : ''}${candidates.length > 1 ? label + ' ' : ''}${home.trigram}命 · ${group} · ${sameGroup
          ? `與${chart.home.trigram}宅同屬${chart.group.slice(0, 2)}組` : `與${chart.home.trigram}宅分屬東西四組`}`).join('')));
    const table = el('table', { class: 'directions-house-table' },
      el('caption', { class: 'sr-only' }, `${houseTitle(chart)}與所選生辰卡的八方游年`),
      el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '方位'), el('th', { scope: 'col' }, `${chart.home.trigram}宅`),
        ...persons.map(({ nickname }) => el('th', { scope: 'col' }, nickname)))),
      el('tbody', {}, ...rows.map((row) => el('tr', { 'data-bearing': row.id },
        el('th', { scope: 'row' }, `${row.label} · ${row.trigram}`),
        el('td', {}, relationTag(row.house)),
        ...row.persons.map((cells) => {
          const names = new Set(cells.map(({ relation }) => relation.name));
          return el('td', {}, ...(names.size <= 1 ? cells.slice(0, 1).map(({ relation }) => relationTag(relation))
            : cells.map(({ label, relation }) => relationTag(relation, label))));
        })))));
    ringSlot.replaceChildren(...[persons.length ? familyRings(chart, { persons, rows }) : null].filter((child) => child !== null));
    tableSlot.replaceChildren(...[
      persons.length ? el('ul', { class: 'directions-house-notes' }, ...notes)
        : el('p', { class: 'directions-meta' }, '尚未勾選生辰卡，下表只列宅卦的八方游年。'),
      persons.some(({ candidates }) => candidates.length > 1)
        ? el('p', { class: 'directions-meta' }, '生辰卡的立春年或傳統排盤參數未定時，各候選分開標示。') : null,
      table,
      persons.some(({ candidates }) => candidates.some(({ sameGroup }) => !sameGroup))
        ? el('p', { class: 'directions-meta' }, '命卦和宅卦分屬東西四組時，傳統會再看大門、主房和灶的位置來配合。這張表只並列方位，不代表住宅好壞。') : null,
    ].filter((child) => child !== null));
  }

  function renderFlying() {
    renderPatterns();
    if (!mountain) {
      flyingSlot.replaceChildren(el('p', { class: 'directions-meta' }, '玄空飛星以二十四山排盤，請先在上方選定坐山。'));
      return;
    }
    if (!year) {
      flyingSlot.replaceChildren(el('p', { class: 'directions-meta' }, '選擇入住或完工的年份，以該年所屬的元運排盤。各派取入住或完工年不一。'));
      return;
    }
    try {
      const { period, start, end, era } = periodOfYear(Number(year));
      flyingSlot.replaceChildren(...flyingView(flyingStarChart(period, mountain), `${era}${chineseNumbers[period]}運 · ${start}–${end}`));
    } catch (issue) {
      flyingSlot.replaceChildren(el('p', { class: 'form-error', role: 'alert' }, issue instanceof Error ? issue.message : '這個坐山暫時排不出飛星盤。'));
    }
  }

  /** @param {boolean} [rebuildMountains] */
  function render(rebuildMountains = true) {
    if (rebuildMountains) renderMountains();
    renderSummary();
    renderTable();
    renderFlying();
  }

  store.addEventListener('change', () => { renderPeople(); renderTable(); }, { signal });
  renderPeople();
  render();

  return {
    node,
    /** 匯出時使用的住宅快照，不含人物資料。 */
    snapshot() {
      const chart = house();
      const stars = mountain && year ? (() => {
        const { period } = periodOfYear(Number(year));
        const { pattern, palaces, mountainEntry, facingEntry, notes } = flyingStarChart(period, mountain);
        return { year: Number(year), period, pattern, palaces, mountainEntry, facingEntry, notes, ruleset: flyingStarRuleset };
      })() : null;
      return { title: houseTitle(chart), sitting: chart.home.label, facing: chart.facing.label, mountain: chart.mountain,
        facingMountain: chart.facingMountain, gua: chart.home.trigram, group: chart.group, ruleset: houseRuleset,
        sectors: chart.sectors.map(({ label, degrees, trigram, relation }) => ({ label, degrees, trigram, relation: relation.name, tone: relation.tone })),
        flyingStars: stars };
    },
  };
}

/** @param {FlyingStarChart} chart @param {string} periodLabel */
function flyingView(chart, periodLabel) {
  const { period, sitting, facing, palaces, pattern, notes, mountainEntry, facingEntry } = chart;
  const order = (/** @type {{ forward: boolean }} */ { forward }) => forward ? '陽，順飛' : '陰，逆飛';
  return /** @type {HTMLElement[]} */ ([
    el('p', { class: 'directions-flying-pattern' }, el('strong', {}, `${periodLabel} · ${sitting}山${facing}向${pattern ? ' · ' + pattern : ''}`)),
    pattern ? el('p', {}, patternNotes[pattern]) : null,
    el('div', { class: 'directions-flying-grid', role: 'list', 'aria-label': '玄空飛星九宮，北方在上' },
      ...palaces.map(({ id, base, mountain, facing: toward, role }) => el('div', {
        class: 'directions-flying-cell', role: 'listitem', 'data-role': role, 'data-palace': id,
        'aria-label': `${palaceName(id)}${role === 'sitting' ? ' 坐' : role === 'facing' ? ' 向' : ''} · 山星${mountain} 向星${toward} 運星${base}`,
      },
      el('span', { class: 'directions-flying-name' }, palaceName(id), role === 'sitting' ? ' · 坐' : role === 'facing' ? ' · 向' : ''),
      el('span', { class: 'directions-flying-stars', 'aria-hidden': 'true' },
        el('span', { 'data-kind': 'mountain', 'data-current': mountain === period ? '' : null }, `山${mountain}`),
        el('span', { 'data-kind': 'facing', 'data-current': toward === period ? '' : null }, `向${toward}`)),
      el('span', { class: 'directions-flying-base', 'aria-hidden': 'true' }, `運${base}`)))),
    ...notes.map((note) => el('p', { class: 'directions-meta' }, note)),
    el('details', { class: 'directions-method' }, el('summary', {}, '這張飛星盤怎麼排'),
      el('p', {}, `${flyingStarRuleset.base}${starNames[period]}入中。`),
      el('p', {}, `山星：坐宮運星 ${mountainEntry.star}，看${mountainEntry.by}山為${order(mountainEntry)}。`),
      el('p', {}, `向星：向宮運星 ${facingEntry.star}，看${facingEntry.by}山為${order(facingEntry)}。`),
      el('p', {}, flyingStarRuleset.stars),
      el('p', { class: 'directions-meta' }, '玄空看的是時運與空間的對應，實際使用仍要配合巒頭形勢和現場量測。')),
  ].filter(Boolean));
}
