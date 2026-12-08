import { makePairContext, pairAvailability, runPair } from '../../../core/bond-engines.js';
import { relationKinds } from '../../../core/bond-model.js';
import { personGlyph, personMark, standaloneSvg } from '../../../ui/bond-visuals.js';
import { button } from '../../../ui/buttons.js';
import { diagramMotion } from '../../../ui/diagram-motion.js';
import { el, idFor } from '../../../ui/dom.js';
import { picker, segments } from '../../../ui/fields.js';
import { icon } from '../../../ui/icons.js';
import { shouldPlay } from '../../../ui/pair-motion.js';
import { branchOrder, hourWindows, threeSidesAndOpposite } from '../../ziwei/engine.js';
import { palaceLabel, palaces as palaceReadings } from '../../ziwei/knowledge.js';
import { sihuaSchools } from '../../ziwei/sihua.js';
import { openBondExport } from '../export.js';
import { pairSelector } from '../pair-selector.js';
import { pairHeadline } from '../pair-headline.js';
import { pairHighlightStrip } from '../highlight-strip.js';
import { categories, hourScan, sharedBadges, sources, topics, ziweiPairEngine } from './engine.js';

/** @typedef {import('../../../app/bond-apps.js').BondAppContext} BondAppContext */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').ZiweiPairData} ZiweiPairData */
/** @typedef {import('./engine.js').ReadyNatal} ReadyNatal */
/** @typedef {import('../../../core/contracts.js').RelationshipResult<ZiweiPairData>} ZiweiResult */
/** @typedef {'a' | 'b'} Side */
/** @typedef {'name' | 'branch'} Mode */

/** 傳統盤面：巳午未申在上、寅丑子亥在下，依地支子到亥排列。 */
const grid = [[4, 3], [4, 2], [4, 1], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4]];
const ns = 'http://www.w3.org/2000/svg';

/** @param {string} tag @param {Record<string, string | number>} [attrs] @param {...(Node | string)} children */
function svg(tag, attrs = {}, ...children) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  node.append(...children);
  return node;
}

/** @param {string} type */
const mark = (type) => el('span', { class: 'zi-transform', 'data-transform': type }, type.slice(1));

/** @param {BondAppContext} context */
export function mountBondApp({ store, bond, signal, app }) {
  const settings = { sihua: sihuaSchools[0].id };
  /** 每位人物各自選的候選時辰，跟著人物走而不是跟著 A/B 位置。 @type {Map<string, number>} */
  const hourChoices = new Map();
  /** @type {Mode} */
  let mode = 'name';
  /** @type {string | null} */
  let topic = null;
  /** @type {{ side: Side; branch: string } | null} */
  let selected = null;
  /** @type {ZiweiResult | null} */
  let result = null;
  let pairKey = '';
  /** @type {AbortController | null} */
  let running = null;
  /** @type {AbortController | null} */
  let motionScope = null;

  const selector = pairSelector({ store, bond, signal, compact: true });
  const modePicker = segments('對照方式', [{ value: 'name', label: '同宮名' }, { value: 'branch', label: '同地支' }], mode, (value) => {
    mode = value === 'branch' ? 'branch' : 'name';
    render(false);
  });
  const topicPicker = segments('主題', [{ value: '', label: '全部' }, ...topics.map(({ id, label }) => ({ value: id, label }))], '', (value) => {
    topic = value || null;
    render(false);
  });
  const sihuaPicker = picker('四化表', sihuaSchools.map(({ id, label }) => ({ value: id, label })), settings.sihua, (value) => {
    settings.sihua = value;
    void compute();
  }, signal);
  const exportButton = button('匯出', 'outline', () => exportZiwei());
  exportButton.prepend(icon('export'));
  const motionSlot = el('div', { class: 'zodiac-motion' });
  const hourSlot = el('div', { class: 'zp-hours' });
  const summarySlot = el('div', { class: 'zp-summary' });
  /** 時辰掃描只存在記憶體：key 為人物組合與四化表。 @type {{ key: string; rows: ReturnType<typeof hourScan> } | null} */
  let scanCache = null;
  const toolbar = el('div', { class: 'zodiac-toolbar' }, modePicker, topicPicker, sihuaPicker.node,
    el('div', { class: 'zodiac-actions' }, motionSlot, exportButton));
  const charts = el('div', { class: 'zp-charts' });
  const panelHeading = el('h2', { id: idFor('ziwei-pair-panel') });
  const panelBody = el('div', { class: 'zodiac-panel-body' });
  const panel = el('section', { class: 'zodiac-panel zp-panel paper', 'aria-labelledby': panelHeading.id, 'aria-live': 'polite' }, panelHeading, panelBody);
  const root = el('div', { class: 'zodiac-app zp-app' }, selector.node, toolbar, hourSlot, summarySlot, charts, panel, reference());

  /** @param {Profile} profile */
  const hourOf = (profile) => hourChoices.get(profile.id) ?? null;

  async function compute() {
    running?.abort();
    const controller = new AbortController();
    running = controller;
    signal.addEventListener('abort', () => controller.abort(), { once: true });
    const pair = bond.pairProfiles;
    if (!pair) {
      result = null;
      pairKey = '';
      render(false);
      return;
    }
    const people = `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}`;
    const nextKey = `${people}:${hourOf(pair.a)}:${hourOf(pair.b)}:${settings.sihua}`;
    const newPeople = pairKey.split(':').slice(0, 4).join(':') !== people;
    try {
      const next = /** @type {ZiweiResult} */ (await runPair(ziweiPairEngine, pair.a, pair.b, makePairContext(pair.a, pair.b, {
        topic: bond.current.topic, rulesetId: ziweiPairEngine.ruleset.id,
        settings: { sihua: settings.sihua, hourA: hourOf(pair.a), hourB: hourOf(pair.b) },
      }), { signal: controller.signal }));
      if (controller.signal.aborted) return;
      result = next;
      const wasReady = Boolean(pairKey && result.data.comparison);
      if (newPeople) selected = null;
      pairKey = nextKey;
      render(Boolean(result.data.comparison) && (newPeople || !wasReady) && shouldPlay(`ziwei:${pair.a.id}:${pair.b.id}`));
    } catch {
      if (!controller.signal.aborted) {
        result = null;
        render(false);
      }
    }
  }

  /** 選取宮位在另一張盤上對應的地支。 @param {ZiweiPairData} data @param {{ side: Side; branch: string }} pick */
  function mappedBranch(data, pick) {
    if (mode === 'branch') return pick.branch;
    const own = /** @type {ReadyNatal} */ (data.people[pick.side]);
    const other = /** @type {ReadyNatal} */ (data.people[pick.side === 'a' ? 'b' : 'a']);
    const name = own.palaces.find(({ branch }) => branch === pick.branch)?.name;
    return other.palaces.find((palace) => palace.name === name)?.branch ?? null;
  }

  /** @param {boolean} animate */
  function render(animate) {
    const pair = bond.pairProfiles;
    const data = result?.data ?? null;
    exportButton.disabled = !data?.comparison;
    renderHours(pair, data);
    renderSummary(pair, data);
    /** @type {HTMLElement[][]} */
    const cells = [[], []];
    if (!pair || !data) {
      charts.replaceChildren(el('p', { class: 'zp-empty' }, pair ? '計算中…' : '選好人物 A 與 B 後，兩張十二宮命盤會並排顯示。'));
    } else {
      const focusKey = document.activeElement instanceof HTMLElement && root.contains(document.activeElement)
        ? document.activeElement.getAttribute('data-key') : null;
      const mapped = selected && data.comparison ? mappedBranch(data, selected) : null;
      const topicNames = topic ? topics.find(({ id }) => id === topic)?.palaces ?? [] : [];
      charts.replaceChildren(...(/** @type {const} */ (['a', 'b'])).map((side, column) => {
        const person = data.people[side];
        const head = el('header', { class: 'zp-chart-head' }, personMark(side, pair[side].nickname),
          person.status === 'ready'
            ? el('small', {}, `${person.bureau}・命主${person.soulStar}・身主${person.bodyStar}・${person.hour}${person.candidate ? '（候選）' : ''}`)
            : null);
        if (person.status !== 'ready') {
          return el('section', { class: `zp-chart-card person-${side}`, 'aria-label': `${pair[side].nickname}的命盤` }, head,
            el('p', { class: 'form-error zp-blocked' }, icon('lock'), person.message));
        }
        const highlight = selected?.side === side ? selected.branch : selected && data.comparison ? mapped : null;
        const near = highlight ? threeSidesAndOpposite(highlight) : null;
        const chart = el('div', { class: 'zi-chart zp-chart', role: 'group', 'aria-label': `${pair[side].nickname}十二宮` });
        for (const branch of branchOrder) {
          const palace = /** @type {ReadyNatal['palaces'][number]} */ (person.palaces.find((item) => item.branch === branch));
          const [row, col] = grid[branchOrder.indexOf(branch)];
          const majors = palace.stars.filter(({ category }) => category === '主星');
          const marks = palace.stars.flatMap(({ transformation }) => transformation ? [transformation] : []);
          const isSelected = selected?.side === side && selected.branch === branch;
          const isMapped = Boolean(selected && selected.side !== side && mapped === branch);
          const cell = el('button', {
            type: 'button', class: 'zi-palace zp-palace', style: `--row:${row};--column:${col}`, 'data-key': `palace:${side}:${branch}`,
            'aria-pressed': String(isSelected),
            'aria-label': `${pair[side].nickname} ${palaceLabel(palace.name)} ${palace.stem}${branch}，${majors.length ? majors.map(({ name }) => name).join('、') : '空宮'}${marks.length ? `，${marks.join('、')}` : ''}`,
            ...(isMapped ? { 'data-mapped': '' } : {}),
            ...(near && !isSelected && !isMapped && near.trines.includes(branch) ? { 'data-related': '' } : {}),
            ...(near && !isSelected && !isMapped && near.opposite === branch ? { 'data-opposite': '' } : {}),
            ...(topicNames.includes(palace.name) ? { 'data-topic': '' } : {}),
          },
          el('span', { class: 'zi-palace-head' }, el('strong', {}, palace.name), el('span', { class: 'zi-ganzhi' }, palace.stem + branch)),
          el('span', { class: 'zi-chart-badges' }, palace.isSoul ? el('span', {}, '命') : null, palace.isBody ? el('span', { class: 'zi-body' }, '身') : null),
          el('span', { class: 'zi-core-stars' }, ...(majors.length ? majors.map((star) => el('span', {}, star.name)) : [el('span', { class: 'zi-no-star' }, '空宮')])),
          el('span', { class: 'zi-chart-chem' }, ...marks.map(mark)));
          cell.addEventListener('click', () => {
            selected = isSelected ? null : { side, branch };
            render(false);
            if (selected) pulse(side === 'a' ? 'b' : 'a');
          });
          chart.append(cell);
          cells[column].push(cell);
        }
        chart.append(el('div', { class: 'zi-center zp-center' }, personGlyphNode(side),
          el('p', { class: 'zi-center-title' }, pair[side].nickname), el('p', { class: 'zi-center-label' }, `命宮 ${person.soulBranch}・身宮 ${person.bodyBranch}`)));
        return el('section', { class: `zp-chart-card person-${side}`, 'aria-label': `${pair[side].nickname}的命盤` }, head, chart);
      }));
      if (focusKey) /** @type {HTMLElement | null} */ (root.querySelector(`[data-key="${focusKey}"]`))?.focus();
    }
    renderPanel(pair, data);

    // 「雙宮映照」：A 的十二宮依序成形，接著 B；選宮時另一張盤的對應宮位以映照閃示。
    motionScope?.abort();
    motionScope = new AbortController();
    signal.addEventListener('abort', () => motionScope?.abort(), { once: true });
    const sequence = [...cells[0], ...cells[1]];
    const motion = diagramMotion(sequence, motionScope.signal, { replay: '重播雙宮映照', skip: '跳過雙宮映照' }, (node, index) =>
      node.animate([{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }],
        { delay: (index < 12 ? index : 12 * 1 + 4 + (index - 12)) * 55, duration: 300, fill: 'backwards', easing: 'cubic-bezier(.2, .9, .3, 1)' }));
    motionSlot.replaceChildren(motion.controls);
    if (animate) motion.start();
  }

  /** @param {Side} side */
  function personGlyphNode(side) {
    const holder = svg('svg', { viewBox: '0 0 28 28', width: 28, height: 28, 'aria-hidden': 'true' });
    holder.append(personGlyph(side, 28));
    return holder;
  }

  /** 選宮後，另一張盤的對應宮位短暫映照。 @param {Side} side */
  function pulse(side) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = root.querySelector(`.zp-chart-card.person-${side} [data-mapped]`);
    target?.animate([{ transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(255, 214, 0, .9)' },
      { transform: 'scale(1.04)', boxShadow: '0 0 0 6px rgba(255, 214, 0, .5)' }, { transform: 'none', boxShadow: '0 0 0 0 rgba(255, 214, 0, 0)' }],
    { duration: 620, easing: 'ease-out' });
  }

  /** 切到同地支對照並選取某一方的宮位，另一張盤同一地支的宮位隨之亮起。 @param {Side} side @param {string} branch */
  function showBranch(side, branch) {
    if (mode !== 'branch') /** @type {HTMLElement | null} */ (modePicker.querySelectorAll('[role="radio"]')[1])?.click();
    selected = { side, branch };
    render(false);
    pulse(side === 'a' ? 'b' : 'a');
    root.querySelector(`.zp-chart-card.person-${side}`)?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /** 亮點條的「查看依據」：依訊號代號回到對應宮位。 @param {string} signalId */
  function showSignal(signalId) {
    const data = result?.data;
    const comparison = data?.comparison;
    if (!data || !comparison) return;
    const anchor = /^ziwei:anchor:([ab]):(soul|body)$/.exec(signalId);
    if (anchor) {
      const side = /** @type {Side} */ (anchor[1]);
      showBranch(side, comparison.anchors[side][anchor[2] === 'soul' ? 'soul' : 'body'].branch);
      return;
    }
    const transform = /^ziwei:transform:([ab]):(.+)$/.exec(signalId);
    if (transform) {
      const side = /** @type {Side} */ (transform[1]);
      const item = comparison.transforms[side].find(({ type }) => type === transform[2]);
      if (item?.otherBranch) showBranch(side === 'a' ? 'b' : 'a', item.otherBranch);
    }
  }

  /** 一句話抬頭（命宮互落）、共有結構徽章、亮點條與時辰掃描。
   * @param {{ a: Profile; b: Profile } | null} pair @param {ZiweiPairData | null} data */
  function renderSummary(pair, data) {
    const comparison = data?.comparison;
    if (!pair || !data || !comparison || !result) {
      summarySlot.replaceChildren(...(pair && data ? scanSection(pair, data) : []));
      return;
    }
    const [pa, pb] = /** @type {[ReadyNatal, ReadyNatal]} */ ([data.people.a, data.people.b]);
    const name = (/** @type {Side} */ side) => pair[side].nickname;
    const other = (/** @type {Side} */ side) => side === 'a' ? 'b' : 'a';
    const soulLead = (/** @type {Side} */ side) => `${name(side)}的命宮落在${name(other(side))}的${palaceLabel(comparison.anchors[side].soul.lands)}`;
    /** @type {import('../../../ui/highlights.js').Fact[]} */
    const facts = (/** @type {const} */ (['a', 'b'])).flatMap((side) => {
      const anchor = comparison.anchors[side];
      const own = side === 'a' ? pa : pb;
      return [
        { label: `${name(side)}命宮 ${anchor.soul.branch} → ${name(other(side))}盤`, value: palaceLabel(anchor.soul.lands), basis: /** @type {const} */ ('calc'), primary: true,
          note: `命宮主星：${comparison.byName[0][side].majors.join('、') || '空宮'}`, action: () => showBranch(side, anchor.soul.branch) },
        { label: `${name(side)}身宮 ${anchor.body.branch} → ${name(other(side))}盤`, value: palaceLabel(anchor.body.lands), basis: /** @type {const} */ ('calc'),
          note: `身宮在自己盤的${palaceLabel(own.palaces.find(({ isBody }) => isBody)?.name ?? '')}`, action: () => showBranch(side, anchor.body.branch) },
      ];
    });
    const badges = sharedBadges(comparison);
    facts.push({ label: '兩人命宮地支', value: `${pa.soulBranch}・${pb.soulBranch}：${comparison.soul.label}`, basis: 'tradition' });
    const candidate = [pa, pb].some(({ candidate: guess }) => guess);
    summarySlot.replaceChildren(
      pairHeadline({ lead: `${soulLead('a')}；${soulLead('b')}。`, facts, className: 'zp-headline' }),
      badges.length ? el('ul', { class: 'zp-badges', 'aria-label': '共有結構' }, ...badges.map((text) => el('li', {}, icon('check'), text)))
        : el('p', { class: 'zp-badges-empty' }, '五行局、命主、身主與命宮主星都不相同。'),
      candidate ? el('p', { class: 'zodiac-symmetric' }, icon('info'), '命宮與身宮落點由所選候選時辰決定，換時辰後會改變。') : '',
      pairHighlightStrip({ systemId: 'ziwei', result, isDefault: data.sihua === sihuaSchools[0].id, onShow: showSignal }),
      ...scanSection(pair, data));
  }

  /** 時辰掃描：出生時間未知的一方逐一代入 13 個時辰，看命宮與兩向落點如何變化。只在記憶體計算。
   * @param {{ a: Profile; b: Profile }} pair @param {ZiweiPairData} data */
  function scanSection(pair, data) {
    const side = (/** @type {const} */ (['a', 'b'])).find((item) => pair[item].birth.time.precision === 'unknown' && pair[item].birth.traditionalParameter);
    if (!side) return [];
    const otherSide = side === 'a' ? 'b' : 'a';
    if (data.people[otherSide].status !== 'ready') return [];
    const key = `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}:${hourOf(pair[otherSide])}:${data.sihua}`;
    if (scanCache?.key !== key) scanCache = { key, rows: hourScan(pair, side, hourOf(pair[otherSide]), data.sihua) };
    const current = hourOf(pair[side]);
    const heading = el('h2', { id: idFor('zp-scan') }, `${pair[side].nickname}的時辰掃描`);
    return [el('section', { class: 'zp-scan paper', 'aria-labelledby': heading.id }, heading,
      el('p', {}, `${pair[side].nickname}的出生時間未知。下表把 13 個時辰逐一代入，列出命宮與兩向落點；點一列即改用該候選時辰。`),
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '時辰掃描，可橫向捲動' },
        el('table', { class: 'zodiac-table zp-scan-table' },
          el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '時辰'), el('th', { scope: 'col' }, '命宮'),
            el('th', { scope: 'col' }, `命宮落在${pair[otherSide].nickname}的`), el('th', { scope: 'col' }, `${pair[otherSide].nickname}命宮落在此盤的`))),
          el('tbody', {}, ...scanCache.rows.map((row) => {
            const pick = el('button', { type: 'button', class: 'zp-row-button', 'aria-pressed': String(current === row.index) }, row.label);
            pick.addEventListener('click', () => {
              hourChoices.set(pair[side].id, row.index);
              void compute();
            });
            return el('tr', { class: current === row.index ? 'is-shared' : '' }, el('th', { scope: 'row' }, pick),
              el('td', {}, row.soul ?? '—'), el('td', {}, row.lands ? palaceLabel(row.lands) : '—'), el('td', {}, row.back ? palaceLabel(row.back) : '—'));
          })))),
      el('p', { class: 'zodiac-symmetric' }, '掃描結果不儲存，也不放進匯出。'))];
  }

  /** @param {{ a: Profile; b: Profile } | null} pair @param {ZiweiPairData | null} data */
  function renderHours(pair, data) {
    if (!pair || !data) {
      hourSlot.replaceChildren();
      return;
    }
    const fields = /** @type {const} */ (['a', 'b']).flatMap((side) => {
      const profile = pair[side];
      if (profile.birth.time.precision !== 'unknown' || !profile.birth.traditionalParameter) return [];
      const choice = picker(`${profile.nickname}的候選時辰`, [{ value: '', label: '請選擇' },
        ...hourWindows.map(({ index, label }) => ({ value: String(index), label }))], String(hourChoices.get(profile.id) ?? ''), (value) => {
        if (value === '') hourChoices.delete(profile.id);
        else hourChoices.set(profile.id, Number(value));
        void compute();
      }, signal);
      return [choice.node];
    });
    hourSlot.replaceChildren(...fields, ...(fields.length ? [el('p', { class: 'zodiac-symmetric' }, icon('info'),
      '出生時間未知時，命宮與十二宮都由所選時辰決定。這是候選命盤，換時辰後結果會不同。')] : []));
  }

  /** @param {{ a: Profile; b: Profile } | null} pair @param {ZiweiPairData | null} data */
  function renderPanel(pair, data) {
    if (!pair || !data) {
      panelHeading.textContent = '紫微關係';
      panelBody.replaceChildren(el('p', {}, '兩張命盤並排後，可依同宮名或同地支對照，選取宮位時另一張盤的對應宮位會同步亮起。'));
      return;
    }
    const comparison = data.comparison;
    if (!comparison) {
      panelHeading.textContent = '命盤尚未就緒';
      panelBody.replaceChildren(...(/** @type {const} */ (['a', 'b'])).flatMap((side) => {
        const person = data.people[side];
        return person.status === 'ready' ? [] : [el('p', {}, personMark(side, pair[side].nickname), ' ', person.message)];
      }), el('p', { class: 'zodiac-symmetric' }, '紫微命盤需要出生時辰與傳統排盤參數，資料不足時不顯示任何比較結果。'));
      return;
    }
    const [pa, pb] = /** @type {[ReadyNatal, ReadyNatal]} */ ([data.people.a, data.people.b]);
    if (selected) {
      const pick = selected;
      const own = pick.side === 'a' ? pa : pb;
      const otherSide = pick.side === 'a' ? 'b' : 'a';
      const other = pick.side === 'a' ? pb : pa;
      const palace = /** @type {ReadyNatal['palaces'][number]} */ (own.palaces.find(({ branch }) => branch === pick.branch));
      const targetBranch = mappedBranch(data, pick);
      const target = other.palaces.find(({ branch }) => branch === targetBranch) ?? null;
      const category = mode === 'branch' ? categories.overlay : categories.data;
      /** @param {ReadyNatal['palaces'][number]} item */
      const starList = (item) => item.stars.length ? el('ul', { class: 'zp-stars' }, ...item.stars.map((star) =>
        el('li', {}, el('strong', {}, star.name), el('small', {}, star.brightness ?? star.category), star.transformation ? mark(star.transformation) : '')))
        : el('p', { class: 'zodiac-symmetric' }, '空宮');
      const ownMajors = palace.stars.filter(({ category: kind }) => kind === '主星').map(({ name }) => name);
      const otherMajors = target?.stars.filter(({ category: kind }) => kind === '主星').map(({ name }) => name) ?? [];
      const shared = ownMajors.filter((star) => otherMajors.includes(star));
      panelHeading.textContent = `${pair[pick.side].nickname}・${palaceLabel(palace.name)} ${palace.stem}${palace.branch}`;
      panelBody.replaceChildren(
        el('p', { class: 'zp-category' }, el('strong', {}, category.label), category.note),
        el('div', { class: 'zp-compare' },
          el('div', {}, el('h3', {}, personMark(pick.side, pair[pick.side].nickname), ` ${palaceLabel(palace.name)}・${palace.branch}`), starList(palace)),
          el('div', {}, el('h3', {}, personMark(otherSide, pair[otherSide].nickname),
            target ? ` ${palaceLabel(target.name)}・${target.branch}` : ' 無對應'), target ? starList(target) : '')),
        el('p', {}, mode === 'name'
          ? `同名宮位：${pair[pick.side].nickname}的${palaceLabel(palace.name)}在${palace.branch}，${pair[otherSide].nickname}的在${target?.branch ?? '—'}。${shared.length ? `主星相同：${shared.join('、')}。` : '主星不同。'}`
          : `同一地支${palace.branch}：${pair[pick.side].nickname}是${palaceLabel(palace.name)}，${pair[otherSide].nickname}是${target ? palaceLabel(target.name) : '—'}。`),
        el('details', { class: 'term' }, el('summary', {}, `${palaceLabel(palace.name)}的傳統取象`),
          el('p', {}, palaceReadings[/** @type {keyof typeof palaceReadings} */ (palace.name)] ?? ''),
          el('p', { class: 'zodiac-symmetric' }, '單盤的傳統說法，不是兩人的合盤判斷。')),
        button('回到總覽', 'outline', () => { selected = null; render(false); }));
      return;
    }
    panelHeading.textContent = topic ? `主題：${topics.find(({ id }) => id === topic)?.label}` : '兩張命盤的結構';
    const relationType = bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation;
    const names = topic ? topics.find(({ id }) => id === topic)?.palaces ?? [] : null;
    const rows = comparison.byName.filter(({ name }) => !names || names.includes(name));
    /** @param {string[]} list */
    const starsText = (list) => list.length ? list.join('、') : '空宮';
    panelBody.replaceChildren(
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '核心結構對照，可橫向捲動' },
        el('table', { class: 'zodiac-table' },
          el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '項目'), el('th', { scope: 'col' }, pair.a.nickname), el('th', { scope: 'col' }, pair.b.nickname))),
          el('tbody', {}, ...[
            ['命宮', `${pa.soulBranch}・${starsText(comparison.byName[0].a.majors)}`, `${pb.soulBranch}・${starsText(comparison.byName[0].b.majors)}`],
            ['身宮', `${pa.bodyBranch}・${palaceLabel(pa.palaces.find(({ isBody }) => isBody)?.name ?? '')}`, `${pb.bodyBranch}・${palaceLabel(pb.palaces.find(({ isBody }) => isBody)?.name ?? '')}`],
            ['五行局', pa.bureau, pb.bureau], ['命主', pa.soulStar, pb.soulStar], ['身主', pa.bodyStar, pb.bodyStar],
            ['生年四化', pa.transformations.map(({ type, star }) => `${star}${type}`).join('、'), pb.transformations.map(({ type, star }) => `${star}${type}`).join('、')],
          ].map(([label, x, y]) => el('tr', {}, el('th', { scope: 'row' }, label), el('td', {}, x), el('td', {}, y)))))),
      el('p', {}, `命宮位置：${pa.soulBranch}與${pb.soulBranch}${comparison.soul.label}。`, [
        comparison.shared.bureau && `兩人同為${comparison.shared.bureau}`, comparison.shared.soulStar && `命主同為${comparison.shared.soulStar}`,
        comparison.shared.bodyStar && `身主同為${comparison.shared.bodyStar}`].filter(Boolean).map((text) => `${text}。`).join('')),
      el('h3', {}, names ? '主題宮位對照' : '同宮名對照'),
      el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '同宮名主星對照，可橫向捲動' },
        el('table', { class: 'zodiac-table zp-table' },
          el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '宮位'), el('th', { scope: 'col' }, pair.a.nickname), el('th', { scope: 'col' }, pair.b.nickname),
            el('th', { scope: 'col' }, '同地支時對方是'))),
          el('tbody', {}, ...rows.map((row) => {
            const go = el('button', { type: 'button', class: 'zp-row-button' }, palaceLabel(row.name));
            go.addEventListener('click', () => { selected = { side: 'a', branch: row.a.branch }; render(false); pulse('b'); });
            return el('tr', { class: row.sharedMajors.length ? 'is-shared' : '' }, el('th', { scope: 'row' }, go),
              el('td', {}, `${row.a.branch}・${starsText(row.a.majors)}`), el('td', {}, `${row.b.branch}・${starsText(row.b.majors)}`),
              el('td', {}, `${pair.b.nickname}${palaceLabel(comparison.byBranch.find(({ branch }) => branch === row.a.branch)?.b ?? '')}`));
          })))),
      el('h3', {}, '四化對照'),
      el('ul', { class: 'zodiac-relations' }, ...(/** @type {const} */ (['a', 'b'])).flatMap((side) => {
        const other = side === 'a' ? 'b' : 'a';
        return comparison.transforms[side].map((item) => el('li', { class: 'zodiac-relation' },
          el('strong', {}, personMark(side, pair[side].nickname), ` ${item.star}`, mark(item.type)),
          el('p', {}, `在自己盤落${item.own ? palaceLabel(item.own) : '—'}；同一顆星在${pair[other].nickname}盤${item.other ? `落${palaceLabel(item.other)}` : '沒有安入'}。`)));
      })),
      el('p', { class: 'zodiac-symmetric' }, `四化落點屬${categories.overlay.label}：${categories.overlay.note}`),
      el('details', { class: 'term' }, el('summary', {}, '十四主星分布'),
        el('div', { class: 'zodiac-table-wrap', tabindex: 0, role: 'region', 'aria-label': '十四主星分布，可橫向捲動' },
          el('table', { class: 'zodiac-table' },
            el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, '主星'), el('th', { scope: 'col' }, pair.a.nickname), el('th', { scope: 'col' }, pair.b.nickname))),
            el('tbody', {}, ...comparison.stars.map(({ star, a, b }) => el('tr', { class: a && a === b ? 'is-shared' : '' }, el('th', { scope: 'row' }, star),
              el('td', {}, a ? palaceLabel(a) : '—'), el('td', {}, b ? palaceLabel(b) : '—'))))))),
      relationType ? el('p', { class: 'zodiac-symmetric' }, `已儲存的關係類型：${relationKinds.find(({ value }) => value === relationType)?.label ?? ''}。關係類型不影響計算。`) : '');
  }

  function exportZiwei() {
    const pair = bond.pairProfiles;
    if (!pair || !result?.data.comparison) return;
    const current = result;
    const data = current.data;
    openBondExport({
      title: '匯出紫微關係', filename: 'oracle-lab-ziwei-relationship', signal, returnFocus: exportButton,
      diagram: () => standaloneSvg(exportDiagram(data, pair)),
      snapshot: () => ({
        system: '紫微關係', a: pair.a, b: pair.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => (item.aId === pair.a.id && item.bId === pair.b.id) || (item.aId === pair.b.id && item.bId === pair.a.id))?.relation ?? '',
        result: current,
        summaries: { a: summary(/** @type {ReadyNatal} */ (data.people.a)), b: summary(/** @type {ReadyNatal} */ (data.people.b)) },
        availability: [{ id: app.id, name: app.name, built: true, ...pairAvailability(app.requires, pair.a, pair.b) }],
        limitations: scopeNotes(data),
      }),
    });
  }

  bond.addEventListener('change', () => { void compute(); }, { signal });
  store.addEventListener('change', () => { void compute(); }, { signal });
  render(false);
  void compute();
  return root;
}

/** @param {ReadyNatal} person */
export function summary(person) {
  const soul = person.palaces.find(({ isSoul }) => isSoul);
  const majors = soul?.stars.filter(({ category }) => category === '主星').map(({ name }) => name) ?? [];
  return `命宮${person.soulBranch}（${majors.length ? majors.join('、') : '空宮'}）・${person.bureau}・${person.hour}${person.candidate ? '（候選）' : ''}`;
}

/** @param {ZiweiPairData} data */
export function scopeNotes(data) {
  return [
    `四化表：${sihuaSchools.find(({ id }) => id === data.sihua)?.label ?? data.sihua}。`,
    `${categories.data.label}：${categories.data.note}`,
    `${categories.overlay.label}：${categories.overlay.note}`,
    '本頁沒有實作任何流派的正式合盤技法（例如以宮干飛化入對方命盤的論斷），也沒有合盤配對表：現有來源未完成授權與規則核對。',
    '出生時間未知時使用候選時辰，命盤只是候選之一。',
    '本頁不評分，也不代表兩人是否適合。',
  ];
}

/** 匯出用的雙盤圖：只畫宮名、干支、主星與生年四化。 @param {ZiweiPairData} data @param {{ a: Profile; b: Profile }} pair */
function exportDiagram(data, pair) {
  const cell = 128;
  const board = /** @type {SVGSVGElement} */ (svg('svg', { viewBox: `0 0 ${cell * 8 + 60} ${cell * 4 + 50}`, xmlns: ns }));
  board.append(svg('rect', { x: 0, y: 0, width: cell * 8 + 60, height: cell * 4 + 50, fill: '#fbf8f1' }));
  (/** @type {const} */ (['a', 'b'])).forEach((side, chartIndex) => {
    const person = /** @type {ReadyNatal} */ (data.people[side]);
    const left = 10 + chartIndex * (cell * 4 + 40);
    const glyph = personGlyph(side, 22);
    glyph.setAttribute('x', String(left));
    glyph.setAttribute('y', '6');
    board.append(glyph, svg('text', { x: left + 30, y: 23, 'font-size': 17, 'font-weight': 700, fill: '#1d1b18' }, `${pair[side].nickname}・${person.bureau}`));
    for (const palace of person.palaces) {
      const [row, column] = grid[branchOrder.indexOf(palace.branch)];
      const x = left + (column - 1) * cell;
      const y = 40 + (row - 1) * cell;
      const majors = palace.stars.filter(({ category }) => category === '主星').map(({ name }) => name);
      const marks = palace.stars.flatMap(({ name, transformation }) => transformation ? [`${name}${transformation}`] : []);
      board.append(svg('rect', { x: x + 2, y: y + 2, width: cell - 4, height: cell - 4, fill: palace.isSoul ? '#e3ecf1' : '#ffffff', stroke: side === 'a' ? '#3b3a8f' : '#a8326d', 'stroke-width': 1.5 }),
        svg('text', { x: x + 10, y: y + 24, 'font-size': 16, 'font-weight': 700, fill: '#1d1b18' }, palaceLabel(palace.name)),
        svg('text', { x: x + cell - 10, y: y + 24, 'font-size': 13, fill: '#6b6760', 'text-anchor': 'end' }, palace.stem + palace.branch),
        ...majors.map((star, index) => svg('text', { x: x + 10, y: y + 52 + index * 20, 'font-size': 15, 'font-weight': 650, fill: '#1d1b18' }, star)),
        ...marks.map((text, index) => svg('text', { x: x + 10, y: y + cell - 14 - index * 16, 'font-size': 12, fill: '#274b3a' }, text)));
    }
  });
  return board;
}

function reference() {
  const notes = [
    ['資料比較', categories.data.note],
    ['宮位疊圖', categories.overlay.note],
    ['傳統取象', '點選宮位時附上該宮的單盤傳統說法，只說明這個宮位常被拿來看什麼，不做兩人的判斷。'],
    ['流派合盤', '飛星派等流派有以一方宮干四化飛入另一方命盤的論法，各家規則與用語不一；本站尚未取得可核對授權的規則來源，因此不實作，也不把疊圖冒充正式合盤。'],
    ['候選時辰', '紫微命盤由出生時辰決定。時間未知時必須先選候選時辰，結果只代表該時辰的命盤。'],
  ];
  return el('div', { class: 'zodiac-reference' },
    el('details', { class: 'zodiac-encyclopedia paper' }, el('summary', {}, '比較方式與來源', icon('chevron')),
      el('dl', { class: 'zodiac-summary' }, ...notes.flatMap(([term, text]) => [el('dt', {}, term), el('dd', {}, text)])),
      el('ul', { class: 'zodiac-sources' }, ...sources.map(({ label, url }) =>
        el('li', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, label))))));
}

