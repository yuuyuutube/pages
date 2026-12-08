import { href } from '../../../app/config.js';
import { button, iconButton } from '../../../ui/buttons.js';
import { datePicker } from '../../../ui/date-time-picker.js';
import { el } from '../../../ui/dom.js';
import { picker } from '../../../ui/fields.js';
import { combine, dailyFor, kinLabel, natalFor, pairNotes, personalYear } from './engine.js';
import { openDreamspellExport } from './exports.js';
import { annualCard, calendarCard, guide, kinFacts, pairSummary, signatureCard } from './view.js';
import { nextDateOfKin } from './jump.js';
import { announce } from '../../../ui/feedback.js';

/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {import('./engine.js').Natal} Natal */

/** @param {Profile | undefined} person */
function readProfile(person) {
  if (!person) return { natal: null, error: '' };
  try {
    return { natal: natalFor(person.birth), error: '' };
  } catch (issue) {
    return { natal: null, error: issue instanceof Error ? issue.message : '這張生辰卡無法換算。' };
  }
}

/** @param {import('../../../app/config.js').PageContext} context @param {() => string} today 每次讀取都取當下的本地日期，跨過午夜後「查今天」不會停在舊日期。 */
export function mountDreamspell({ store, signal }, today) {
  /** @type {Profile | undefined} */
  let primary;
  /** @type {Profile | undefined} */
  let partner;
  let primaryRead = readProfile(undefined);
  let partnerRead = readProfile(undefined);
  let primaryIndex = 0;
  let partnerIndex = 0;
  let motionRun = new AbortController();
  signal.addEventListener('abort', () => motionRun.abort(), { once: true });
  const date = datePicker('Dreamspell 查詢日期', { value: today(), signal, onChange: () => render() });
  const profile = el('div', { class: 'ds-profile' });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const result = el('div', { class: 'ds-stack' });
  const pair = el('div', { class: 'ds-pair-result' });
  const status = el('p', { class: 'sr-only', role: 'status' });

  const other = picker('選擇第二張生辰卡', [], '', (id) => {
    partner = store.current.profiles.find((person) => person.id === id);
    partnerRead = readProfile(partner);
    partnerIndex = 0;
    renderPair();
  }, signal);
  const natalChoice = picker('選擇出生 Kin 候選', [], '0', (value) => {
    primaryIndex = Number(value);
    render();
  }, signal);
  const partnerChoice = picker('選擇第二人的 Kin 候選', [], '0', (value) => {
    partnerIndex = Number(value);
    renderPair();
  }, signal);
  const otherMessage = el('p', { class: 'maya-meta' });
  const comparison = el('section', { class: 'paper maya-card ds-pair' }, el('h2', {}, '雙人合 Kin'),
    el('p', { class: 'maya-meta' }, '這裡只列合 Kin 摘要。兩人的指引、支持、挑戰等完整對照集中在緣分篇的銀河印記合盤。'),
    otherMessage, other.node, partnerChoice.node, pair);
  const share = iconButton('export', '匯出 Dreamspell', () => openDreamspellExport(readResult(), signal));
  const node = el('div', { class: 'ds-stack' },
    el('section', { class: 'paper maya-card ds-controls' },
      el('div', { class: 'maya-heading' }, el('h2', {}, 'Dreamspell'), share),
      profile, error, natalChoice.node, el('div', { class: 'ds-date-row' }, date.node,
        button('查今天', 'outline', () => { date.value = today(); }))), result, comparison, guide(), status);

  /** @param {ReturnType<typeof import('../../../ui/fields.js').picker>} control @param {Natal | null} natal @param {number} index */
  function updateChoices(control, natal, index) {
    const candidates = natal?.candidates ?? [];
    control.node.hidden = candidates.length < 2;
    control.setOptions(candidates.map(({ label, signature }, i) => ({ value: String(i), label: label + ' · ' + kinLabel(signature) })));
    control.setValue(String(index));
  }

  function readResult() {
    const day = dailyFor(date.value);
    const natal = primaryRead.natal;
    const person = natal?.candidates[primaryIndex] ?? null;
    const second = partnerRead.natal?.candidates[partnerIndex] ?? null;
    const merged = person ? combine(person.signature, day.signature) : null;
    const annual = natal && person ? personalYear(natal, person, date.value) : null;
    const pairing = person && second ? {
      second, signature: combine(person.signature, second.signature), notes: pairNotes(person.signature, second.signature),
    } : null;
    return { day, person, merged, annual, pairing, primary, partner };
  }

  function renderPair() {
    updateChoices(partnerChoice, partnerRead.natal, partnerIndex);
    const { person, pairing } = readResult();
    const reading = person && pairing ? pairSummary(person.signature, pairing.second.signature, pairing.signature, pairing.notes.length)
      : partnerRead.error ? el('p', { class: 'form-error', role: 'alert' }, partnerRead.error) : null;
    pair.replaceChildren(...(reading ? [reading] : []));
  }

  function render() {
    motionRun.abort();
    motionRun = new AbortController();
    const { day, person, merged, annual } = readResult();
    // 亮點列以真正的今天計算 52 年循環，與上方查詢日期無關。
    const thisYear = person && primaryRead.natal ? personalYear(primaryRead.natal, person, today()) : null;
    const signature = signatureCard(person?.signature ?? day.signature, person !== null, motionRun.signal, {
      extra: person ? kinFacts(person.signature, thisYear) : null,
      onJump: (kin) => {
        const next = nextDateOfKin(kin, date.value);
        if (next) {
          date.value = next;
          announce(`查詢日期移到 ${next}，當日 Kin ${kin}。`);
        }
      },
    });
    result.replaceChildren(signature.node, calendarCard(day, merged), ...(person ? [annualCard(annual)] : []));
    status.textContent = kinLabel(person?.signature ?? day.signature) + '。';
    renderPair();
    signature.start();
  }

  function syncProfiles() {
    const active = store.active;
    if (primary?.id !== active?.id || primary?.birth !== active?.birth) primaryIndex = 0;
    primary = active;
    primaryRead = readProfile(active);
    const options = store.current.profiles.filter(({ id }) => id !== primary?.id);
    const nextPartner = options.find(({ id }) => id === partner?.id);
    if (!primaryRead.natal) partner = undefined;
    else partner = nextPartner;
    if (partnerRead.natal && !nextPartner) partnerIndex = 0;
    partnerRead = readProfile(partner);
    if (!(partnerRead.natal?.candidates[partnerIndex])) partnerIndex = 0;
    const canCompare = Boolean(primaryRead.natal) && options.length > 0;
    other.setOptions([{ value: '', label: '請選擇' }, ...options.map(({ id, nickname }) => ({ value: id, label: nickname }))]);
    other.setValue(partner?.id ?? '');
    other.node.hidden = !canCompare;
    otherMessage.textContent = !primaryRead.natal ? '先選擇一張生辰卡，再挑第二人進行對照。'
      : options.length ? '' : '新增另一張生辰卡後即可比較兩人。';
    otherMessage.hidden = otherMessage.textContent === '';
    error.textContent = primaryRead.error;
    error.hidden = !primaryRead.error;
    updateChoices(natalChoice, primaryRead.natal, primaryIndex);
    const natal = primaryRead.natal;
    profile.replaceChildren(primary ? el('strong', {}, primary.nickname) : el('span', {}, '訪客可查每日 Kin。'),
      ...(natal?.leap ? [el('span', { class: 'maya-meta' }, '2 月 29 日出生')] : []),
      ...(natal?.leap && natal.candidates.length === 1 ? [el('span', { class: 'maya-meta' }, natal.candidates[0].label)] : []),
      natal ? button('查出生當日', 'outline', () => { date.value = natal.stamp; })
        : el('a', { class: 'button outline', href: href('profiles') + (store.current.profiles.length ? '' : '/new') },
          store.current.profiles.length ? '選擇生辰卡' : '新增生辰卡'));
    render();
  }

  store.addEventListener('change', syncProfiles, { signal });
  syncProfiles();
  return {
    node,
    /** 跨過午夜：查詢日期仍停在昨天時跟著換到今天。 @param {string} previous */
    newDay(previous) { if (date.value === previous) date.value = today(); else render(); },
  };
}
