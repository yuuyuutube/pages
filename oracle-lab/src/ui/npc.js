import { config } from '../app/config.js';
import { birdFace, face } from './art.js';
import { el, idFor } from './dom.js';

/** @param {string} text */
export function speech(text) {
  return el('div', { class: 'npc-line' }, face(), el('p', { class: 'bubble' }, text));
}

/** 洗牌後依序輪播，全部講完才重新洗，避免同一句連續出現。 @template T @param {T[]} items */
function deck(items) {
  /** @type {T[]} */
  let pile = [];
  /** @type {T | undefined} */
  let last;
  return () => {
    if (!pile.length) {
      pile = [...items];
      for (let i = pile.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [pile[i], pile[j]] = [pile[j], pile[i]];
      }
      const end = pile.length - 1;
      if (end > 0 && pile[end] === last) [pile[0], pile[end]] = [pile[end], pile[0]];
    }
    last = /** @type {T} */ (pile.pop());
    return last;
  };
}

/**
 * @param {(string | (() => string))[]} lines 函式會在每次說話時重新產生台詞。
 * @param {SVGSVGElement} art
 * @param {AbortSignal} signal
 * @param {{ tidbits?: { tag: string, text: string }[], bird?: string[] }} [extras]
 */
export function stageNpc(lines, art, signal, extras = {}) {
  const tag = el('span', { class: 'bubble-tag', hidden: true });
  const line = (/** @type {number} */ at) => { const item = lines[at]; return typeof item === 'function' ? item() : item; };
  const words = el('span', {}, line(0));
  const bubble = el('button', { class: 'bubble npc-speech', type: 'button', title: '下一句' }, tag, words);
  const clerk = el('button', { class: 'stage-clerk', type: 'button', 'aria-label': '和櫃台員說話' });
  // 對話框旁的頭像：誰說話就顯示誰。
  const clerkFace = face();
  const birdAvatar = birdFace();
  birdAvatar.setAttribute('hidden', '');
  let index = 0;
  let intro = true;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let idle;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let talking;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let chirping;
  /** @param {string} text @param {string} [label] @param {'clerk' | 'bird'} [speaker] */
  function say(text, label = '', speaker = 'clerk') {
    intro = false;
    tag.textContent = label;
    tag.hidden = !label;
    words.textContent = text;
    bubble.dataset.speaker = speaker;
    clerkFace.toggleAttribute('hidden', speaker === 'bird');
    birdAvatar.toggleAttribute('hidden', speaker !== 'bird');
    if (speaker === 'bird') {
      delete art.dataset.bird;
      void art.getBoundingClientRect();
      art.dataset.bird = 'chirp';
      clearTimeout(chirping);
      chirping = setTimeout(() => { delete art.dataset.bird; }, 520);
      if (art.dataset.mood === 'talking') art.dataset.mood = 'awake';
    } else {
      art.dataset.mood = 'talking';
      clearTimeout(talking);
      talking = setTimeout(() => { art.dataset.mood = 'awake'; }, 520);
    }
    resetIdle();
  }
  const advance = () => {
    index = (index + 1) % lines.length;
    say(line(index));
  };
  function resetIdle() {
    clearTimeout(idle);
    if (art.dataset.mood === 'idle') art.dataset.mood = 'awake';
    idle = setTimeout(() => { art.dataset.mood = 'idle'; }, config.motion.idleMs);
  }
  bubble.addEventListener('click', advance);
  clerk.addEventListener('click', advance);

  /** @type {HTMLButtonElement | null} */
  let books = null;
  if (extras.tidbits?.length) {
    const nextTidbit = deck(extras.tidbits);
    books = el('button', { class: 'stage-books', type: 'button', 'aria-label': '翻翻書堆，聽一則小知識', title: '小知識' });
    books.addEventListener('click', () => {
      const { tag: label, text } = nextTidbit();
      say(text, `小知識・${label}`);
    });
  }
  /** @type {HTMLButtonElement | null} */
  let bird = null;
  if (extras.bird?.length) {
    const nextChirp = deck(extras.bird);
    bird = el('button', { class: 'stage-bird', type: 'button', 'aria-label': '摸摸小鳥', title: '小鳥' });
    bird.addEventListener('click', () => say(nextChirp(), '', 'bird'));
  }

  const welcome = setTimeout(() => { if (intro && document.activeElement !== bubble) advance(); }, config.motion.speechMs);
  resetIdle();
  signal.addEventListener('abort', () => {
    clearTimeout(idle);
    clearTimeout(talking);
    clearTimeout(chirping);
    clearTimeout(welcome);
  }, { once: true });
  return { bubble, clerk, books, bird, faces: [clerkFace, birdAvatar] };
}

const tipKey = 'oracle-lab.tips.collapsed';

/** @returns {string[]} */
function collapsedTips() {
  try {
    const list = JSON.parse(globalThis.localStorage?.getItem(tipKey) ?? '[]');
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

/** @param {string} id @param {boolean} collapsed */
function rememberTip(id, collapsed) {
  try {
    const list = collapsedTips().filter((item) => item !== id);
    globalThis.localStorage?.setItem(tipKey, JSON.stringify(collapsed ? [...list, id] : list));
  } catch {
    // 無法寫入時只影響下次是否展開。
  }
}

/**
 * 常駐的 NPC 說明泡泡：店員（或小鳥）在需要的地方補一句說明。可以收起，收起後下次也保持收起；
 * 同一個 id 在各頁共用收起狀態。
 * @param {string} id @param {string} text @param {{ speaker?: 'clerk' | 'bird' }} [options]
 */
export function npcTip(id, text, { speaker = 'clerk' } = {}) {
  const who = speaker === 'bird' ? '小鳥' : '店員';
  const body = el('p', { class: 'npc-tip-text', id: idFor('tip') }, text);
  const toggle = el('button', { type: 'button', class: 'npc-tip-toggle', 'aria-controls': body.id });
  const node = el('aside', { class: 'npc-tip', 'data-tip': id, 'data-speaker': speaker, 'aria-label': `${who}的小提示` },
    speaker === 'bird' ? birdFace() : face(), el('div', { class: 'npc-tip-main' }, el('span', { class: 'npc-tip-label' }, `${who}的小提示`), body), toggle);
  /** @param {boolean} collapsed */
  const render = (collapsed) => {
    node.toggleAttribute('data-collapsed', collapsed);
    body.hidden = collapsed;
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.textContent = collapsed ? '展開' : '收起';
  };
  render(collapsedTips().includes(id));
  toggle.addEventListener('click', () => {
    const collapsed = !node.hasAttribute('data-collapsed');
    render(collapsed);
    rememberTip(id, collapsed);
  });
  return node;
}
