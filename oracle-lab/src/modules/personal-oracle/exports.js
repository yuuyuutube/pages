import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { displayDate } from '../../core/profiles-model.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { auditLabel, statusLabel } from './labels.js';
import { sharedLimit } from './topics.js';

/** @typedef {import('./model.js').Overview} Overview */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} Privacy */

const basisLabel = { tradition: '傳統定義', count: '計數', calc: '計算結果' };

/** 匯出內容：只有引擎結果、映射與理由。生辰資料依勾選才放入。
 * @param {Overview} overview @param {Profile} profile @param {Privacy} privacy */
export function makeOracleShare(overview, profile, privacy) {
  const { birth } = profile;
  return {
    format: 'oracle-lab.personal-oracle', version: overview.version, mappingVersion: overview.mappingVersion,
    includedBirthDetails: {
      ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
      ...(privacy.includeBirthDate ? { date: birth.date } : {}),
      ...(privacy.includeBirthTime ? { time: birth.time } : {}),
      ...(privacy.includeBirthPlace ? { place: birth.place } : {}),
    },
    inputs: { timePrecision: birth.time.precision, coordinates: !overview.missing.place, traditionalParameter: Boolean(birth.traditionalParameter) },
    systems: overview.entries.map(({ id, name, system, reading }) => ({
      id, name, status: reading.status, statusLabel: statusLabel[reading.status],
      audit: { status: system.audit, label: auditLabel[system.audit], note: system.auditNote },
      ruleset: reading.ruleset ? { id: reading.ruleset.id, version: reading.ruleset.version } : null,
      facts: reading.facts.map(({ label, value, basis, note, pending }) => ({ label, value, basis: basisLabel[basis], ...(note ? { note } : {}), ...(pending ? { pending: '待對照' } : {}) })),
      notes: reading.notes, sources: reading.sources,
    })),
    topics: overview.topics.map(({ label, coverage, items }) => ({ label, coverage,
      items: items.map(({ systemName, label: concept, value, reason, source }) => ({ system: systemName, concept, value, reason, source: source.url })) })),
    topicLimit: sharedLimit,
    lineages: overview.lineages.map(({ label, note, systems }) => ({ label, note, systems })),
    candidates: overview.sensitivity,
  };
}
/** @typedef {ReturnType<typeof makeOracleShare>} Share */

/** @param {Share} share */
export function markdown(share) {
  const details = share.includedBirthDetails;
  const lines = ['# 個人命理總覽', '', `ORACLE LAB 個人命理總覽 v${share.version} · 主題映射 v${share.mappingVersion}`,
    '各體系並列，不給總分、不合併結論。', ''];
  if (Object.keys(details).length) lines.push('## 經允許匯出的生辰資料', '', '    ' + JSON.stringify(details), '');
  lines.push('## 各體系本命事實', '');
  for (const system of share.systems) {
    lines.push(`### ${system.name}（${system.statusLabel} · ${system.audit.label}）`, '');
    if (system.ruleset) lines.push(`規則 ${system.ruleset.id} ${system.ruleset.version}`, '');
    lines.push(...system.facts.map(({ label, value, basis, note, pending }) => `- ${label}：${value}（${basis}${pending ? '，待對照' : ''}）${note ? ' · ' + note : ''}`));
    lines.push(...system.notes.map((note) => `- 註：${note}`), '');
  }
  lines.push('## 主題索引', '', share.topicLimit, '');
  for (const topic of share.topics) {
    lines.push(`### ${topic.label}`, '');
    if (!topic.items.length) lines.push('- 這張生辰卡目前沒有體系談到這個主題。');
    lines.push(...topic.items.map(({ system, concept, value, reason, source }) => `- ${system} · ${concept}：${value}。${reason} ${source}`), '');
  }
  if (share.lineages.length) {
    lines.push('## 同源標記', '');
    lines.push(...share.lineages.map(({ label, note, systems }) => `- ${label}：${systems.join('、')}。${note}`), '');
  }
  if (share.candidates.length) {
    lines.push('## 有候選的項目', '');
    lines.push(...share.candidates.flatMap(({ name, facts }) => facts.map(({ label, values }) => `- ${name} · ${label}：${values.join('／')}`)), '');
  }
  lines.push('## 參考資料', '');
  lines.push(...[...new Map(share.systems.flatMap(({ sources }) => sources).map((source) => [source.url, source])).values()].map(({ title, url }) => `- ${title} ${url}`), '');
  return lines.join('\n');
}

/** @param {Share} share */
export const aiContext = (share, question = '') => [
  '以下是 ORACLE LAB 依各命理體系原有規則算出的本命資料。請分別依各體系自己的傳統解說，不要把不同體系的概念視為等價，也不要把同源體系的一致當成互相印證；有候選的項目請保留候選。',
  question ? '我的問題：' + question : '', '', markdown(share)].filter((line, i) => i !== 1 || line).join('\n');

/** @param {CanvasRenderingContext2D} ctx @param {string} text @param {number} width */
function wrap(ctx, text, width) {
  const lines = [];
  let line = '';
  for (const char of text) {
    if (ctx.measureText(line + char).width > width && line) { lines.push(line); line = char; } else line += char;
  }
  if (line) lines.push(line);
  return lines;
}

/** 總覽板 PNG：每個體系一格，列主要事實。 @param {Share} share */
async function png(share) {
  const canvas = document.createElement('canvas');
  const columns = 2;
  const cell = { width: 510, height: 200 };
  const rows = Math.ceil(share.systems.length / columns);
  canvas.width = 1200;
  canvas.height = 230 + rows * (cell.height + 20) + 90;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.fillStyle = '#e3e1d7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#faf9f3';
  ctx.fillRect(26, 26, canvas.width - 52, canvas.height - 52);
  ctx.fillStyle = '#27372e';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('個人命理總覽', 80, 115);
  ctx.font = 'bold 25px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ORACLE LAB', 1120, 107);
  ctx.textAlign = 'left';
  ctx.font = '24px sans-serif';
  const details = share.includedBirthDetails;
  const birthInfo = [details.nickname, details.date ? displayDate(details.date) : '', details.time?.precision === 'unknown' ? '時間不詳' : details.time?.value,
    details.place ? placeLabel(details.place) : ''].filter(Boolean).join('　·　');
  ctx.fillText(birthInfo || `${share.systems.length} 個體系並列 · 不合併結論`, 80, 165, 1040);
  share.systems.forEach((system, i) => {
    const x = 80 + (i % columns) * (cell.width + 20);
    const y = 200 + Math.floor(i / columns) * (cell.height + 20);
    ctx.fillStyle = system.status === 'unavailable' ? '#eeede8' : '#eef0e8';
    ctx.fillRect(x, y, cell.width, cell.height);
    ctx.fillStyle = '#27372e';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(system.name, x + 22, y + 44, cell.width - 150);
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(system.statusLabel, x + cell.width - 22, y + 42);
    ctx.textAlign = 'left';
    ctx.font = '22px sans-serif';
    const text = system.facts.length ? system.facts.slice(0, 3).map(({ label, value }) => `${label} ${value}`) : system.notes.slice(0, 1);
    let line = 0;
    for (const item of text) {
      for (const part of wrap(ctx, item, cell.width - 44)) {
        if (line >= 4) break;
        ctx.fillText(part, x + 22, y + 84 + line * 30);
        line += 1;
      }
    }
  });
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#56604f';
  ctx.fillText('各體系尺度不同，不相加、不排名。同源體系一致是必然，不代表互相印證。', 80, canvas.height - 60, 1040);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png');
  }));
}

/** @param {Overview} overview @param {Profile} profile @param {AbortSignal} signal */
export function openOracleExport(overview, profile, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const choices = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'], ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地'],
  ]);
  const formats = /** @type {const} */ ([['png', '總覽板 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料']]);
  const topic = field('想問的問題', { type: 'text', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const actions = formats.map(([format, label]) => {
    const trigger = button(label, 'outline', async () => {
      error.hidden = true;
      trigger.disabled = true;
      try {
        const share = makeOracleShare(overview, profile, privacy);
        if (format === 'ai') await navigator.clipboard.writeText(aiContext(share, topic.input.value.trim()));
        else {
          const payload = format === 'png' ? await png(share) : new Blob([format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(payload, `oracle-lab-personal-oracle.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '跨體系解盤資料已複製。' : '個人命理總覽已匯出。');
      } catch (issue) {
        if (!dialog.open) return;
        error.textContent = issue instanceof Error ? issue.message : '匯出未完成，請再試一次。';
        error.hidden = false;
      } finally {
        trigger.disabled = false;
      }
    });
    return trigger;
  });
  const dialog = openDialog({ title: '匯出個人命理總覽', signal, content: el('div', { class: 'dialog-body oracle-export' },
    el('p', { class: 'field-hint' }, '暱稱與完整生辰預設不放入匯出。'),
    ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
    topic.node, error, el('div', { class: 'inline-tools' }, ...actions)) });
}
