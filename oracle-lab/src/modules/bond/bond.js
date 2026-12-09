import { bondApp, bondApps } from '../../app/bond-apps.js';
import { href } from '../../app/config.js';
import { bondTopics, chooseTopic } from '../../core/bond-model.js';
import { pairAvailability } from '../../core/bond-engines.js';
import { BondStore } from '../../core/bond-store.js';
import { personMark, relationLegend } from '../../ui/bond-visuals.js';
import { button, iconLink } from '../../ui/buttons.js';
import { el, idFor } from '../../ui/dom.js';
import { announce } from '../../ui/feedback.js';
import { picker } from '../../ui/fields.js';
import { highlightSection, rarityFootnote } from '../../ui/highlights.js';
import { icon } from '../../ui/icons.js';
import { openBondExport } from './export.js';
import { fictionalBackup, fictionalPeople } from './fixtures.js';
import { groupManager } from './groups.js';
import { pairSelector, precisionChips } from './pair-selector.js';
import { npcTip } from '../../ui/npc.js';

/** @typedef {import('../../app/bond-apps.js').BondApp} BondApp */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/profiles-store.js').ProfileStore} ProfileStore */

const stateText = { ready: '資料足夠', partial: '部分可用', blocked: '資料不足' };
const stateIcon = { ready: 'check', partial: 'info', blocked: 'lock' };
const fieldText = { time: '出生時間', place: '出生地', coordinates: '出生地經緯度', sex: '傳統排盤參數', 'gregorian-date': '國曆日期' };

/** @param {BondApp} app @param {{ a: Profile; b: Profile } | null} pair */
function availabilityOf(app, pair) {
  return pair && app.scope === 'pair' ? pairAvailability(app.requires, pair.a, pair.b) : null;
}

/** 應用清單：未完成的應用只顯示資料可用性與鎖，不顯示任何結果。已開放的應用可附上結果小標（只列結構名稱，不列分數）。
 * @param {BondStore} bond @param {string | undefined} active @param {Map<string, string[]>} [tags] */
function appList(bond, active, tags) {
  const pair = bond.pairProfiles;
  return el('ul', { class: 'bond-app-list' }, ...bondApps.map((app) => {
    const availability = availabilityOf(app, pair);
    const state = availability ? el('span', { class: `availability availability-${availability.state}` },
      icon(stateIcon[availability.state]), stateText[availability.state]) : null;
    return el('li', {}, el('a', { class: `bond-app bond-app-${app.scope}`, href: `${href('bond')}/${app.id}`,
      'aria-current': app.id === active ? 'page' : undefined },
      el('span', { class: 'chapter-glyph' }, icon(app.icon)),
      el('span', { class: 'bond-app-name' }, el('strong', {}, app.name),
        el('small', {}, app.scope === 'group' ? '以群組為單位' : app.system),
        tags?.get(app.id)?.length ? el('span', { class: 'bond-app-tags' }, ...(tags.get(app.id) ?? []).map((text) => el('span', {}, text))) : null),
      state, app.load ? el('span', { class: 'bond-app-lock', 'aria-hidden': 'true' }, icon('arrow'))
        : el('span', { class: 'bond-app-lock', title: '尚未開放', 'aria-label': '尚未開放', role: 'img' }, icon('lock'))));
  }));
}

/** 應用頁的切換列：已開放的應用排成會換行的小籤，一眼看完不必橫向捲動；未開放的收進「尚未開放」。
 * @param {BondStore} bond @param {string} active @param {{ open: boolean }} memory 重新繪製時保留展開狀態 */
function appSwitcher(bond, active, memory) {
  const pair = bond.pairProfiles;
  const chip = (/** @type {BondApp} */ app) => {
    const availability = availabilityOf(app, pair);
    const current = app.id === active;
    return el('li', {}, el('a', { class: `bond-chip bond-app-${app.scope}`, href: `${href('bond')}/${app.id}`,
      'aria-current': current ? 'page' : undefined },
      el('span', { class: 'bond-chip-glyph' }, icon(app.icon)),
      el('span', { class: 'bond-chip-name' }, app.name),
      availability ? el('span', { class: `bond-chip-state availability-${availability.state}`, role: 'img',
        'aria-label': stateText[availability.state], title: stateText[availability.state] },
        // 資料不足用 ×，不用鎖：鎖在這裡代表「尚未開放」。
        icon(availability.state === 'blocked' ? 'close' : stateIcon[availability.state])) : null));
  };
  const built = bondApps.filter((app) => app.load);
  const locked = bondApps.filter((app) => !app.load);
  const lockedList = el('details', { class: 'bond-chip-more' },
    el('summary', {}, icon('lock'), `尚未開放（${locked.length}）`, icon('chevron')),
    el('p', {}, '尚未開放的應用只檢查兩人的資料是否足夠。'),
    el('ul', { class: 'bond-chip-list' }, ...locked.map(chip)));
  lockedList.open = memory.open || locked.some((app) => app.id === active);
  lockedList.addEventListener('toggle', () => { memory.open = lockedList.open; });
  return [el('ul', { class: 'bond-chip-list' }, ...built.map(chip)), lockedList];
}

/** @param {BondApp} app @param {{ a: Profile; b: Profile } | null} pair */
function availabilityPanel(app, pair) {
  const heading = el('h2', { id: idFor('availability') }, '資料可用性');
  if (!pair) return el('section', { class: 'bond-availability paper', 'aria-labelledby': heading.id }, heading,
    el('p', {}, '選好人物 A 與 B 之後，這裡會列出兩人的資料是否足夠。'));
  const result = pairAvailability(app.requires, pair.a, pair.b);
  const byPerson = /** @type {const} */ (['a', 'b']).map((side) => {
    const profile = pair[side];
    const missing = result.missing.filter((item) => item.participant === side);
    return el('div', { class: `availability-person slot-${side}` }, personMark(side, profile.nickname), precisionChips(profile),
      missing.length ? el('ul', { class: 'availability-missing' }, ...missing.map((item) =>
        el('li', {}, el('strong', {}, `缺${fieldText[item.field]}`), item.effect)))
        : el('p', { class: 'availability-ok' }, icon('check'), '這個體系需要的資料都有。'));
  });
  return el('section', { class: 'bond-availability paper', 'aria-labelledby': heading.id }, heading,
    el('p', { class: `availability availability-${result.state}` }, icon(stateIcon[result.state]), stateText[result.state]),
    el('div', { class: 'availability-people' }, ...byPerson),
    result.approximate ? el('p', { class: 'availability-note' }, icon('info'), '約略時間會在邊界附近保留候選結果，不會挑一個冒充確定值。') : null,
    el('p', { class: 'availability-note' }, icon('info'), app.note));
}

/** @param {{ store: ProfileStore; bond: BondStore; signal: AbortSignal }} options @param {BondApp} app */
function groupPanel({ store, bond, signal }, app) {
  const heading = el('h2', { id: idFor('group-pick') }, '選擇群組');
  const body = el('div', {});
  let groupId = bond.current.groups[0]?.id ?? '';
  const render = () => {
    const groups = bond.current.groups;
    if (!groups.some(({ id }) => id === groupId)) groupId = groups[0]?.id ?? '';
    if (!groups.length) {
      body.replaceChildren(el('p', {}, '還沒有群組。到緣分篇首頁建立群組後再回來。'),
        el('a', { class: 'button outline', href: href('bond') }, '前往群組管理'));
      return;
    }
    const chooser = picker('群組', groups.map(({ id, name }) => ({ value: id, label: name })), groupId,
      (value) => { groupId = value; render(); }, signal);
    const group = groups.find(({ id }) => id === groupId);
    const byId = new Map(store.current.profiles.map((profile) => [profile.id, profile]));
    const members = (group?.memberIds ?? []).map((id) => byId.get(id)).filter((profile) => profile !== undefined);
    const pairs = members.length * (members.length - 1) / 2;
    body.replaceChildren(chooser.node,
      el('p', { class: `availability availability-${members.length >= 2 ? 'ready' : 'blocked'}` },
        icon(members.length >= 2 ? 'check' : 'lock'),
        members.length >= 2 ? `${members.length} 位成員，共 ${pairs} 組兩兩關係` : '群組至少需要兩位成員'),
      el('ul', { class: 'group-precision' }, ...members.map((profile) =>
        el('li', {}, el('strong', {}, profile.nickname), precisionChips(profile)))),
      el('p', { class: 'availability-note' }, icon('info'), app.note));
  };
  render();
  bond.addEventListener('change', render, { signal });
  store.addEventListener('change', render, { signal });
  return el('section', { class: 'bond-availability paper', 'aria-labelledby': heading.id }, heading, body);
}

/** 應用小標：各體系確定訊號命中的亮點結構名稱，每個體系最多兩則。總分類（例如 Ashtakoota 總分）不列，避免把分數當標籤。
 * @param {import('./red-thread/engine.js').Study} study @param {import('./red-thread/highlights.js').Detector[]} detectors */
export function resultTags(study, detectors) {
  /** @type {Map<string, string[]>} */
  const tags = new Map();
  for (const detector of detectors) {
    if (detector.id === 'vedic:total') continue;
    const hit = detector.find(study);
    if (!hit) continue;
    const list = tags.get(detector.systemId) ?? [];
    if (list.length < 2) list.push(detector.mode === 'flag' ? detector.name : hit.title);
    tags.set(detector.systemId, list);
  }
  return tags;
}

/** @param {{ bond: BondStore; signal: AbortSignal }} options @param {HTMLElement} opener @param {string} system @param {BondApp[]} apps */
function exportPair({ bond, signal }, opener, system, apps) {
  const pair = bond.pairProfiles;
  if (!pair) return;
  openBondExport({
    title: '匯出人物組合', filename: 'oracle-lab-bond', signal, returnFocus: opener,
    snapshot: () => {
      const current = bond.pairProfiles ?? pair;
      return { system, a: current.a, b: current.b, topic: bond.current.topic,
        relation: bond.current.saved.find((item) => item.aId === current.a.id && item.bId === current.b.id
          || item.aId === current.b.id && item.bId === current.a.id)?.relation ?? '',
        availability: apps.filter((app) => app.scope === 'pair').map((app) => ({ id: app.id, name: app.name, built: Boolean(app.load),
          ...pairAvailability(app.requires, current.a, current.b) })),
        limitations: ['本資料只包含人物組合與各應用的資料可用性；已開放應用的計算結果請在該應用內匯出。'] };
    },
  });
}

/** @param {import('../../app/config.js').PageContext} context */
export function mount({ store, signal, detail }) {
  const node = el('section', { class: 'content-wrap bond-page' });
  const app = bondApp(detail);
  const title = el('h1', {}, app ? app.name : '緣分篇');
  node.append(el('header', { class: 'page-heading bond-head' },
    app ? iconLink('back', '回到緣分篇', href('bond'), 'bond-back') : null, title,
    app && !app.load ? el('span', { class: 'status-chip' }, icon('lock'), '尚未開放') : null));
  const loading = el('div', { class: 'skeleton', 'aria-hidden': 'true' }, el('i'), el('i'));
  node.append(loading);

  void BondStore.open(store).then((bond) => {
    if (signal.aborted) return;
    loading.remove();
    const shared = { store, bond, signal };
    if (app) mountApp(node, shared, app);
    else mountHub(node, shared);
  }).catch(() => {
    loading.replaceWith(el('p', { class: 'form-error', role: 'alert' }, '緣分篇資料讀取失敗，請重新載入。'));
  });
  return { node, focus: title };
}

/** @param {HTMLElement} node @param {{ store: ProfileStore; bond: BondStore; signal: AbortSignal }} shared @param {BondApp} app */
function mountApp(node, shared, app) {
  const { bond, signal } = shared;
  const main = el('div', { class: 'bond-app-main' });
  const switcherHeading = el('h2', { id: idFor('bond-apps') }, '緣分篇應用');
  const switcherMemory = { open: false };
  const switcher = el('nav', { class: 'bond-switcher', 'aria-labelledby': switcherHeading.id }, switcherHeading, ...appSwitcher(bond, app.id, switcherMemory));
  const notice = el('p', { class: 'bond-closed' }, icon('lock'),
    `${app.name}將在後續階段開放。目前只檢查資料是否足夠，不顯示任何合盤結果。`);
  const load = app.load;
  if (load) {
    const loading = el('div', { class: 'skeleton', 'aria-hidden': 'true' }, el('i'), el('i'), el('i'));
    main.append(loading);
    load().then((module) => {
      if (!signal.aborted) loading.replaceWith(module.mountBondApp({ ...shared, app }));
    }).catch(() => {
      if (!signal.aborted) loading.replaceWith(el('p', { class: 'form-error', role: 'alert' }, '這個應用沒有載入成功，請重新載入。'));
    });
    bond.addEventListener('change', () => switcher.replaceChildren(switcherHeading, ...appSwitcher(bond, app.id, switcherMemory)), { signal });
    node.append(el('div', { class: 'bond-layout is-built' }, switcher, main));
    return;
  }
  if (app.scope === 'pair') {
    const selector = pairSelector({ ...shared, compact: true });
    const panel = el('div', {});
    const render = () => panel.replaceChildren(availabilityPanel(app, bond.pairProfiles));
    render();
    bond.addEventListener('change', render, { signal });
    shared.store.addEventListener('change', render, { signal });
    main.append(selector.node, panel, notice);
  } else {
    main.append(groupPanel(shared, app), notice);
  }
  bond.addEventListener('change', () => switcher.replaceChildren(switcherHeading, ...appSwitcher(bond, app.id, switcherMemory)), { signal });
  node.append(el('div', { class: 'bond-layout' }, main, switcher));
}

/** @param {HTMLElement} node @param {{ store: ProfileStore; bond: BondStore; signal: AbortSignal }} shared */
function mountHub(node, shared) {
  const { store, bond, signal } = shared;
  const selector = pairSelector(shared);
  const topic = picker('探索主題', bondTopics.map(({ value, label }) => ({ value, label })), bond.current.topic,
    (value) => { void bond.update((state) => chooseTopic(state, value)); }, signal);
  const exportButton = button('匯出組合資料', 'outline', () => exportPair(shared, exportButton, '緣分篇・人物組合', [...bondApps]));
  exportButton.prepend(icon('export'));
  const addFiction = button('加入研究用虛構人物', 'outline', async () => {
    addFiction.disabled = true;
    try {
      await store.import(fictionalBackup());
      announce(`已加入 ${fictionalPeople.length} 位虛構人物，都標記為虛構。`);
    } catch (cause) {
      announce(cause instanceof Error ? cause.message : '沒有加入成功，再試一次？');
    } finally {
      updateTools();
    }
  });
  addFiction.prepend(icon('fiction'));
  const updateTools = () => {
    const ids = new Set(store.current.profiles.map(({ id }) => id));
    addFiction.disabled = fictionalPeople.every(({ id }) => ids.has(id));
    exportButton.disabled = !bond.pairProfiles;
    topic.setValue(bond.current.topic);
  };
  updateTools();
  bond.addEventListener('change', updateTools, { signal });
  store.addEventListener('change', updateTools, { signal });

  const appsHeading = el('h2', { id: idFor('bond-apps') }, '緣分篇應用');
  const apps = el('section', { class: 'bond-apps', 'aria-labelledby': appsHeading.id }, appsHeading, appList(bond, undefined));
  const glance = el('div', { class: 'bond-glance' });
  /** 紅線速覽：選好兩人後延遲計算九個體系，取罕見度最低的 1 到 3 則亮點，並把各體系命中的結構當成應用小標。 */
  const preview = { key: '', tags: /** @type {Map<string, string[]>} */ (new Map()), running: /** @type {AbortController | null} */ (null), timer: 0 };
  const renderApps = () => apps.replaceChildren(appsHeading, appList(bond, undefined, preview.tags));
  const refreshGlance = () => {
    const pair = bond.pairProfiles;
    const key = pair ? `${pair.a.id}:${pair.b.id}:${pair.a.updatedAt}:${pair.b.updatedAt}` : '';
    if (key === preview.key) {
      renderApps();
      return;
    }
    preview.key = key;
    preview.running?.abort();
    clearTimeout(preview.timer);
    preview.tags = new Map();
    renderApps();
    if (!pair) {
      glance.replaceChildren();
      return;
    }
    const controller = new AbortController();
    preview.running = controller;
    signal.addEventListener('abort', () => controller.abort(), { once: true });
    glance.replaceChildren(el('section', { class: 'paper highlight-section bond-glance-loading', 'aria-busy': 'true' },
      el('h2', {}, '紅線速覽'), el('p', {}, '正在比對九個合盤體系…')));
    // 延遲到畫面穩定後才載入九個引擎，避免拖慢選人。
    preview.timer = window.setTimeout(() => { void studyGlance(pair, controller.signal); }, 600);
  };
  /** @param {{ a: Profile; b: Profile }} pair @param {AbortSignal} scope */
  async function studyGlance(pair, scope) {
    try {
      const [{ studyPair }, { detectors, pickHighlights, highlightVersion }, { rarityTable }] = await Promise.all([
        import('./red-thread/engine.js'), import('./red-thread/highlights.js'), import('./red-thread/rarity.js')]);
      const now = new Date();
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const study = await studyPair(pair.a, pair.b, today, scope);
      if (scope.aborted) return;
      preview.tags = resultTags(study, detectors);
      renderApps();
      if (rarityTable.version !== highlightVersion) console.warn(`紅線抽樣表 v${rarityTable.version} 與偵測器 v${highlightVersion} 不同，暫不顯示罕見度。`);
      const picked = pickHighlights(study, rarityTable, 3);
      const names = new Map(study.systems.map(({ id, name }) => [id, name]));
      const more = el('a', { class: 'button outline bond-glance-link', href: `${href('bond')}/red-thread` }, '看完整的紅線比對', icon('arrow'));
      glance.replaceChildren(highlightSection({
        title: '紅線速覽', unit: '對', className: 'bond-glance-section',
        items: picked.map(({ detector, hit, rarity }) => ({ system: names.get(detector.systemId), name: detector.name,
          title: hit.title, rarity, onShow: () => { location.hash = `#/bond/${detector.systemId}`; } })),
        footnote: rarityFootnote(highlightVersion, rarityTable.pairs, rarityTable.note, '對'),
      }), more);
    } catch {
      if (!scope.aborted) glance.replaceChildren(el('p', { class: 'form-error' }, '紅線速覽沒有算成功，可直接開啟各應用。'));
    }
  }
  refreshGlance();
  bond.addEventListener('change', refreshGlance, { signal });
  store.addEventListener('change', refreshGlance, { signal });
  signal.addEventListener('abort', () => clearTimeout(preview.timer), { once: true });

  const legend = el('details', { class: 'bond-legend' }, el('summary', {}, '人物標記與關係線圖例', icon('chevron')),
    el('p', {}, personMark('a', '人物 A'), personMark('b', '人物 B'), '以形狀、線型與字母區分雙方，不只靠顏色。'),
    relationLegend());
  node.append(
    el('div', { class: 'bond-layout' },
      el('div', { class: 'bond-app-main' }, selector.node,
        npcTip('bond-direction', '有些體系裡，A 看 B 和 B 看 A 不一樣，例如宿曜的角色。中間的交換按鈕可以切換觀察方向。'),
        glance,
        el('div', { class: 'bond-tools' }, el('div', { class: 'bond-topic' }, topic.node,
          el('p', { class: 'bond-topic-note' }, icon('info'), '主題只寫進匯出資料與 AI 解盤提示，不改變各應用的計算與排序。')),
        el('div', { class: 'bond-tool-buttons' }, exportButton, addFiction)),
        apps),
      el('div', { class: 'bond-side' }, groupManager(shared).node, legend)));
}
