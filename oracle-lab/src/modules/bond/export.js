import { bondTopics, relationKinds } from '../../core/bond-model.js';
import { displayDate } from '../../core/profiles-model.js';
import { saveExport, paintSvg } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { announce } from '../../ui/feedback.js';
import { checkbox, field } from '../../ui/fields.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').RelationshipResult} RelationshipResult */
/** @typedef {import('../../core/contracts.js').MissingInput} MissingInput */
/** @typedef {{ showNames: boolean; showBirthDate: boolean; showBirthPlace: boolean; resultsOnly: boolean }} BondPrivacy */
/** @typedef {{ id: string; name: string; state: 'ready' | 'partial' | 'blocked'; missing: MissingInput[]; built: boolean }} AppAvailability */
/** @typedef {{ system: string; a: Profile; b: Profile; topic: string; relation?: string; result?: RelationshipResult | null;
 * research?: { data: object; markdown: string[] }; availability: AppAvailability[]; limitations?: string[]; summaries?: { a: string; b: string } }} BondSnapshot */

/** 預設最保守：不含暱稱、日期與地點。 @type {BondPrivacy} */
export const defaultPrivacy = { showNames: false, showBirthDate: false, showBirthPlace: false, resultsOnly: false };

const stateLabel = { ready: '資料足夠', partial: '部分可用', blocked: '資料不足' };
const fieldLabel = { time: '出生時間', place: '出生地', coordinates: '出生地經緯度', sex: '傳統排盤參數', 'gregorian-date': '國曆日期' };

/** @param {Profile} profile @param {'a' | 'b'} side @param {BondPrivacy} privacy @param {string} [summary] */
function person(profile, side, privacy, summary) {
  const label = privacy.showNames ? profile.nickname : side === 'a' ? '人物 A' : '人物 B';
  const fictional = profile.tags.includes('fiction');
  const chart = summary ? { summary } : {};
  if (privacy.resultsOnly) return { label, fictional, ...chart };
  const { date, time, place } = profile.birth;
  return {
    label, fictional, ...chart,
    birth: {
      ...(privacy.showBirthDate ? { date: displayDate(date), calendar: date.calendar,
        time: time.precision === 'unknown' ? null : time.value } : {}),
      timePrecision: time.precision,
      ...(privacy.showBirthPlace ? { place: [place.country, place.city].filter(Boolean).join(' '), timeZone: place.timeZone } : {}),
    },
  };
}

/** 這些欄位直接記錄出生時刻（或可由它反推），未勾選「包含出生日期與時間」時不匯出。 */
const birthMomentKeys = new Set(['utc', 'designEpoch', 'birthEpoch']);
const clockText = /^\d{2}:\d{2}$/;
const clockRange = /\s?\d{2}:\d{2}[–-]\d{2}:\d{2}/g;

/** 移除結果中的出生時刻與鐘點範圍；時辰名稱、命盤結構保留（它們本身就是計算結果）。
 * @template T @param {T} value @returns {T} */
export function withoutBirthMoments(value) {
  if (Array.isArray(value)) return /** @type {T} */ (value.map(withoutBirthMoments));
  if (value && typeof value === 'object') {
    return /** @type {T} */ (Object.fromEntries(Object.entries(value)
      .filter(([key, item]) => !birthMomentKeys.has(key) && !((key === 'from' || key === 'to') && typeof item === 'string' && clockText.test(item)))
      .map(([key, item]) => [key, withoutBirthMoments(item)])));
  }
  return typeof value === 'string' ? /** @type {T} */ (value.replace(clockRange, '')) : value;
}

/** 結構化匯出資料。結果與訊號原樣保留，不另外摘要或合併體系。
 * @param {BondSnapshot} snapshot @param {BondPrivacy} privacy @param {string} [exportedAt] */
export function makeBondPacket(snapshot, privacy, exportedAt = new Date().toISOString()) {
  const { system, a, b, topic, relation = '', availability, limitations = [] } = snapshot;
  const hideMoments = !privacy.showBirthDate || privacy.resultsOnly;
  const result = snapshot.result && hideMoments ? withoutBirthMoments(snapshot.result) : snapshot.result ?? null;
  const summaries = snapshot.summaries && hideMoments ? withoutBirthMoments(snapshot.summaries) : snapshot.summaries;
  return {
    format: 'oracle-lab.bond', schemaVersion: 1, exportedAt, system,
    topic: { id: topic, label: bondTopics.find(({ value }) => value === topic)?.label ?? topic },
    relation: relation ? relationKinds.find(({ value }) => value === relation)?.label ?? relation : null,
    perspective: 'A → B',
    people: { a: person(a, 'a', privacy, summaries?.a), b: person(b, 'b', privacy, summaries?.b) },
    availability: availability.map(({ id, name, state, missing, built }) => ({ id, name, built, state, missing })),
    result: result ? { engine: result.engine, ruleset: result.ruleset, data: result.data, signals: result.signals,
      missing: result.missing, warnings: result.warnings, sources: result.sources } : null,
    ...(snapshot.research ? { research: snapshot.research.data } : {}),
    limitations: [...limitations,
      '資料完整度只描述輸入與計算狀態，不是預測準確率。',
      ...(result || snapshot.research ? [] : ['此資料包不含任何合盤計算結果。']),
      ...(privacy.showNames && privacy.showBirthDate ? [] : ['即使隱藏姓名與日期，命盤結構仍可能透露出生資訊，此資料不是完全匿名。'])],
  };
}

/** @typedef {ReturnType<typeof makeBondPacket>} BondPacket */

/** @type {Record<string, string>} */
const directionLabel = { 'a-to-b': 'A → B', 'b-to-a': 'B → A', mutual: '雙向', shared: '共有', none: '無方向' };

/** 只在部分候選中成立的訊號標「（候選）」；名稱已說明時不重複。 @param {{ type: string; completeness?: string }} signal */
const candidateMark = (signal) => signal.completeness === 'candidates' && !/候選|部分/.test(signal.type) ? '（候選）' : '';

/** @param {BondPacket} packet @param {string[]} [research] */
export function bondMarkdown(packet, research = []) {
  const { a, b } = packet.people;
  /** @param {ReturnType<typeof person>} item */
  const birth = (item) => 'birth' in item && item.birth ? [
    ...('date' in item.birth ? [`出生日期 ${item.birth.date}${item.birth.time ? ' ' + item.birth.time : ''}`] : []),
    `時間精確度 ${{ exact: '精確', approximate: '約略', unknown: '未知' }[item.birth.timePrecision]}`,
    ...('place' in item.birth ? [`出生地 ${item.birth.place}`] : []),
  ].join('・') : '';
  return [`# ${packet.system}`, '',
    `- 人物 A：${a.label}${a.fictional ? '（虛構）' : ''}${'summary' in a ? '・' + a.summary : ''}${birth(a) ? '・' + birth(a) : ''}`,
    `- 人物 B：${b.label}${b.fictional ? '（虛構）' : ''}${'summary' in b ? '・' + b.summary : ''}${birth(b) ? '・' + birth(b) : ''}`,
    `- 探索主題：${packet.topic.label}`, ...(packet.relation ? [`- 關係類型：${packet.relation}`] : []),
    '', '## 資料可用性', '',
    ...packet.availability.flatMap(({ name, state, missing, built }) => [
      `- ${name}：${stateLabel[state]}${built ? '' : '（應用尚未開放）'}`,
      ...missing.map((item) => `  - 人物 ${item.participant.toUpperCase()} 缺${fieldLabel[item.field]}：${item.effect}`)]),
    ...(packet.result ? ['', '## 合盤結果', '',
      `- 引擎 ${packet.result.engine.id} ${packet.result.engine.version}・規則 ${packet.result.ruleset.id} ${packet.result.ruleset.version}`,
      ...packet.result.signals.map((signal) => `- ${signal.type}${candidateMark(signal)}（${signal.symmetric ? '對稱' : directionLabel[signal.direction] ?? signal.direction}）・${signal.basis}`),
      '', '## 來源', '', ...packet.result.sources.map((source) => `- ${source}`)] : []),
    ...research, '', '## 限制', '', ...packet.limitations.map((item) => `- ${item}`)].join('\n');
}

/** 給使用者自己的 AI 助手：要求保留原始結構、不虛構命盤、不作絕對預言。 @param {BondPacket} packet @param {string} question */
export function bondAiContext(packet, question) {
  return ['以下是 ORACLE LAB 緣分篇匯出的關係資料。請遵守：',
    '1. 不要重新排盤或虛構任何命盤結構，只使用資料中已有的結果。',
    '2. 不要修改計算結果，也不要把不同命理體系強行合併成單一分數。',
    '3. 每個推論都說明依據的是哪一筆結構化訊號或原始資料。',
    '4. 明確區分傳統象徵解讀與可客觀核對的計算事實。',
    '5. 不做絕對的命運預言；資料不足或標示不可用的部分請直接說明不足。',
    ...(packet.research ? ['6. 跨體系主題映射僅用於並列研究，保留各自的規則版本、不同口徑、候選與方向。'] : []),
    `探索主題：${packet.topic.label}`, ...(question ? [`我的問題：${question}`] : []),
    '', '```json', JSON.stringify(packet, compactNumber), '```'].join('\n');
}

/** AI 貼上用：不縮排、小數取到 0.01，內容與 JSON 檔相同但約小一半。 @param {string} _key @param {unknown} value */
function compactNumber(_key, value) {
  return typeof value === 'number' && !Number.isInteger(value) ? Math.round(value * 100) / 100 : value;
}

/** 可獨立閱讀的 PNG：體系、雙方識別、主圖（若有）、可用性與限制。
 * @param {BondPacket} packet @param {SVGSVGElement | null} [diagram] */
export async function bondPng(packet, diagram = null) {
  const width = 1200;
  const signals = packet.result?.signals ?? [];
  const measure = document.createElement('canvas').getContext('2d');
  if (!measure) throw new Error('這個瀏覽器無法產生圖片。');
  /** @param {string} font @param {string} text @param {number} max */
  const wrap = (font, text, max) => {
    measure.font = font;
    /** @type {string[]} */
    const lines = [];
    let line = '';
    for (const char of text) {
      if (line && measure.measureText(line + char).width > max) {
        lines.push(line);
        line = '';
      }
      line += char;
    }
    return line ? [...lines, line] : lines;
  };
  const people = /** @type {const} */ (['a', 'b']).map((side) => {
    const item = packet.people[side];
    return wrap('27px sans-serif', item.label + (item.fictional ? '（虛構）' : '') + ('summary' in item && item.summary ? '・' + item.summary : ''), 470);
  });
  const headHeight = Math.max(...people.map((lines) => lines.length)) * 36;
  const topicLines = wrap('23px sans-serif', `觀察視角 A → B・主題 ${packet.topic.label}${packet.relation ? '・' + packet.relation : ''}`, 1056);
  const signalLines = signals.map((signal) => wrap('22px sans-serif', `${signal.type}${candidateMark(signal)}`, 1056));
  const availabilityLines = packet.availability.map((item) => wrap('22px sans-serif',
    `${item.name}　${stateLabel[item.state]}${item.missing.length ? '・' + item.missing.map((entry) => `${entry.participant.toUpperCase()} 缺${fieldLabel[entry.field]}`).join('、') : ''}`, 1056));
  const limitationLines = packet.limitations.map((item) => wrap('19px sans-serif', item, 1056));
  const count = (/** @type {string[][]} */ groups) => groups.reduce((sum, lines) => sum + lines.length, 0);
  const diagramHeight = diagram ? 620 : 0;
  const signalHeight = packet.result ? 44 + (signals.length ? count(signalLines) * 32 + signals.length * 8 + 16 : 56) : 0;
  const top = 224 + headHeight + topicLines.length * 30;
  const height = top + diagramHeight + signalHeight + 44 + count(availabilityLines) * 32 + availabilityLines.length * 14
    + 10 + count(limitationLines) * 27 + limitationLines.length * 7 + 60;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(24, 24, width - 48, height - 48);
  ctx.fillStyle = '#24221f';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText(packet.system, 72, 110, 860);
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('ORACLE LAB', 980, 104);
  const mark = (/** @type {'a' | 'b'} */ side, /** @type {number} */ x) => {
    ctx.lineWidth = 3;
    ctx.strokeStyle = side === 'a' ? '#3b3a8f' : '#a8326d';
    ctx.fillStyle = side === 'a' ? '#3b3a8f' : '#fbfaf6';
    ctx.beginPath();
    if (side === 'a') ctx.arc(x + 18, 168, 16, 0, Math.PI * 2);
    else { ctx.moveTo(x + 18, 150); ctx.lineTo(x + 36, 168); ctx.lineTo(x + 18, 186); ctx.lineTo(x, 168); ctx.closePath(); }
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = side === 'a' ? '#fbfaf6' : '#a8326d';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(side.toUpperCase(), x + 18, 174);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#24221f';
    ctx.font = '27px sans-serif';
    people[side === 'a' ? 0 : 1].forEach((line, index) => ctx.fillText(line, x + 50, 178 + index * 36));
  };
  mark('a', 72);
  mark('b', 620);
  ctx.font = '23px sans-serif';
  ctx.fillStyle = '#6b6760';
  topicLines.forEach((line, index) => ctx.fillText(line, 72, 204 + headHeight + index * 30));
  let y = top;
  if (diagram) {
    // 依 viewBox 等比縮放置中，避免圖形被拉伸或裁切。
    const box = diagram.viewBox.baseVal;
    const scale = Math.min(1056 / (box.width || 1056), 600 / (box.height || 600));
    const [w, h] = [(box.width || 1056) * scale, (box.height || 600) * scale];
    await paintSvg(ctx, diagram, 72 + (1056 - w) / 2, y, w, h);
    y += diagramHeight;
  }
  if (packet.result) {
    ctx.fillStyle = '#24221f';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('計算出的關係', 72, y);
    y += 44;
    ctx.font = '22px sans-serif';
    if (!signals.length) ctx.fillText('沒有成立的傳統關係。', 72, y);
    for (const lines of signalLines) {
      for (const line of lines) {
        ctx.fillText(line, 72, y);
        y += 32;
      }
      y += 8;
    }
    y += signals.length ? 16 : 56;
  }
  ctx.fillStyle = '#24221f';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('資料可用性', 72, y);
  y += 44;
  ctx.font = '22px sans-serif';
  packet.availability.forEach((item, index) => {
    ctx.fillStyle = item.state === 'ready' ? '#24221f' : item.state === 'partial' ? '#8a5a00' : '#a8326d';
    for (const line of availabilityLines[index]) {
      ctx.fillText(line, 72, y);
      y += 32;
    }
    y += 14;
  });
  y += 10;
  ctx.fillStyle = '#6b6760';
  ctx.font = '19px sans-serif';
  for (const lines of limitationLines) {
    for (const line of lines) {
      ctx.fillText(line, 72, y);
      y += 27;
    }
    y += 7;
  }
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** 未勾選「包含人物暱稱」時，把圖上的暱稱換成 A／B（文字、標題與無障礙標籤都換）。
 * @param {SVGSVGElement} svg @param {BondSnapshot} snapshot */
export function maskNames(svg, { a, b }) {
  const names = /** @type {[string, string][]} */ ([[a.nickname, 'A'], [b.nickname, 'B']]).filter(([name]) => name).sort((x, y) => y[0].length - x[0].length);
  /** @param {string} text */
  const mask = (text) => names.reduce((value, [name, side]) => value.split(name).join(side), text);
  const walker = document.createTreeWalker(svg, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) node.nodeValue = mask(node.nodeValue ?? '');
  for (const node of [svg, ...svg.querySelectorAll('[aria-label]')]) {
    const label = node.getAttribute('aria-label');
    if (label) node.setAttribute('aria-label', mask(label));
  }
}

/** 緣分篇共用匯出對話框。所有隱私選項預設關閉，並提醒他人資料需取得同意。
 * @param {{ title: string; filename: string; snapshot: () => BondSnapshot; diagram?: () => SVGSVGElement | null;
 * signal: AbortSignal; returnFocus: HTMLElement }} options */
export function openBondExport({ title, filename, snapshot, diagram, signal, returnFocus }) {
  const privacy = { ...defaultPrivacy };
  const question = field('想問 AI 的問題', { type: 'text', maxlength: 160 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const options = el('div', { class: 'export-options', role: 'group', 'aria-label': '隱私選項' },
    checkbox('包含人物暱稱', privacy.showNames, (value) => { privacy.showNames = value; }),
    checkbox('包含出生日期與時間', privacy.showBirthDate, (value) => { privacy.showBirthDate = value; }),
    checkbox('包含出生地點', privacy.showBirthPlace, (value) => { privacy.showBirthPlace = value; }),
    checkbox('僅匯出計算結果', privacy.resultsOnly, (value) => { privacy.resultsOnly = value; }));
  const formats = /** @type {const} */ ([['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料']]);
  const actions = formats.map(([format, label]) => {
    const control = button(label, 'outline', async () => {
      error.hidden = true;
      control.disabled = true;
      try {
        const source = snapshot();
        const packet = makeBondPacket(source, privacy);
        if (format === 'ai') await navigator.clipboard.writeText(bondAiContext(packet, question.input.value.trim()));
        else {
          const shot = format === 'png' ? source : null;
          const picture = shot && diagram ? diagram() : null;
          if (picture && shot && !privacy.showNames) maskNames(picture, shot);
          const payload = format === 'png' ? await bondPng(packet, picture) : new Blob(
            [format === 'md' ? bondMarkdown(packet, source.research?.markdown) : JSON.stringify(packet, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(payload, `${filename}.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '關係資料已複製。' : '關係資料已匯出。');
      } catch (issue) {
        if (!dialog.open) return;
        error.textContent = issue instanceof Error ? issue.message : '匯出未完成，請再試一次。';
        error.hidden = false;
      } finally {
        control.disabled = false;
      }
    });
    return control;
  });
  const content = el('div', { class: 'dialog-body bond-export' },
    el('p', { class: 'dialog-copy' }, '這份資料包含另一個人的出生資訊。分享前請先取得對方同意；即使隱藏姓名與日期，命盤結構仍可能透露出生資訊。'),
    options, question.node, error, el('div', { class: 'export-actions' }, ...actions));
  const dialog = openDialog({ title, content, signal, returnFocus });
  return dialog;
}
