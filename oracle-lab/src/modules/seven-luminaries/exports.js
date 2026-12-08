import { saveExport, paintSvg } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { sevenChart } from './chart.js';
import { nodeNames } from './engine.js';
import { illuminationRelations, natalPatterns, transformsFor } from './relations.js';
import { bodies, references } from './knowledge.js';

/** @typedef {import('./engine.js').NatalResult} NatalResult */
/** @typedef {import('./engine.js').SevenChart} SevenChart */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {ReturnType<typeof makeShare>} Share */

/** @param {NatalResult} result @param {number} index @param {SevenChart | null} transits @param {Profile} profile @param {ExportPrivacy} privacy */
export function makeShare(result, index, transits, profile, privacy) {
  const birthplace = profile.birth.place;
  const includedBirthDetails = {
    ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
    ...(privacy.includeBirthDate ? { date: profile.birth.date, solar: result.solar } : {}),
    ...(privacy.includeBirthTime ? { time: profile.birth.time } : {}),
    ...(privacy.includeBirthPlace ? { place: birthplace } : {}),
  };
  const shared = { schemaVersion: 1, ruleset: result.ruleset, naming: result.naming, includedBirthDetails, references,
    ...(transits ? { transits } : {}) };
  if (result.kind === 'moon-candidates') return { ...shared, moonCandidates: result.moonCandidates };
  const selected = result.charts[index];
  const { utc, boundaries, ...chart } = selected;
  return { ...shared, candidate: index + 1, candidateCount: result.charts.length,
    interpretation: { transforms: transformsFor(selected), patterns: natalPatterns(selected), relations: illuminationRelations(selected),
      ...(transits ? { transitRelations: illuminationRelations(transits, selected) } : {}) },
    natal: { ...chart, ...(privacy.includeBirthDate ? { boundaries } : {}),
      ...(privacy.includeBirthDate && privacy.includeBirthTime && privacy.includeBirthPlace ? { utc } : {}) } };
}

/** @param {number} degrees */
const degreeText = (degrees) => `${degrees.toFixed(2)}°`;

/** @param {Share} share */
function markdown(share) {
  /** @param {SevenChart['positions']} positions */
  const listing = (positions) => positions.map(({ id, group, longitude, branch, sectorDegree, mansion, mansionDegree, house }) =>
    `- ${group} · ${bodies[id].name} · 真黃經 ${degreeText(longitude)} · ${branch}宮 ${degreeText(sectorDegree)} · ${mansion}宿 ${degreeText(mansionDegree)}${house ? ` · ${house}` : ''}。${bodies[id].text}`);
  const natal = 'natal' in share ? share.natal : undefined;
  return [
    '# 七政四餘', '', `- ${nodeNames[share.naming]}`,
    ...Object.values(share.ruleset).filter((value) => typeof value === 'string').map((value) => `- ${value}`),
    '', '## 生辰欄位', '', '    ' + JSON.stringify(share.includedBirthDetails),
    ...(natal ? ['', '## 本命', `- 命宮 ${natal.ascendant ? `${natal.ascendant.branch}宮` : '待定'}`, ...listing(natal.positions)] : []),
    ...('interpretation' in share && share.interpretation ? ['', '## 十干化曜與格局',
      ...share.interpretation.transforms.items.map(({ role, id, branch }) => `- ${role} · ${bodies[id].name} · ${branch}宮`),
      ...share.interpretation.patterns.map(({ name, text }) => `- ${name} · ${text}`), '', '## 本命吊照',
      ...share.interpretation.relations.map(({ moving, target, type, orb }) =>
        `- ${bodies[moving].name} · ${type} · ${bodies[target].name} · 偏離 ${degreeText(orb)}`)] : []),
    ...('moonCandidates' in share && share.moonCandidates ? ['', '## 當日月宿候選', ...share.moonCandidates.map((name) => `- ${name}宿`)] : []),
    ...(share.transits ? ['', '## 行運', `- ${share.transits.utc}`, ...listing(share.transits.positions)] : []),
    '', '## 參考', ...share.references.map(({ title, url }) => `- [${title}](${url})`), '',
  ].join('\n');
}

/** @param {Share} share @param {SevenChart | null} chart */
async function png(share, chart) {
  const canvas = document.createElement('canvas');
  const height = chart ? 715 : 352;
  canvas.width = 1320;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('瀏覽器暫時無法繪製分享圖。');
  ctx.scale(2, 2);
  ctx.fillStyle = '#e5dfe8';
  ctx.fillRect(0, 0, 660, height);
  ctx.fillStyle = '#fcfaf4';
  ctx.fillRect(16, 16, 628, height - 32);
  ctx.fillStyle = '#433551';
  ctx.font = 'bold 33px system-ui, sans-serif';
  ctx.fillText('七政四餘', 46, 73);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`真黃道 · ${nodeNames[share.naming]}`, 47, 107);
  const { nickname, solar, time, place } = share.includedBirthDetails;
  const data = [nickname, solar, time && time.precision !== 'unknown' ? time.value : '', place?.city].filter(Boolean);
  if (data.length) ctx.fillText(data.join('　/　'), 47, 135, 550);
  if (chart) {
    await paintSvg(ctx, sevenChart(chart, 'natal' in share ? '本命' : '行運').node, 88, 155, 484, 484);
    ctx.fillText(chart.ascendant ? `命宮 ${chart.ascendant.branch} · 命度 ${chart.ascendant.mansion}宿 ${degreeText(chart.ascendant.mansionDegree)}`
      : ('natal' in share ? '命宮待定' : `${chart.utc.slice(0, 16).replace('T', ' ')} UTC`), 47, 662);
  } else if ('moonCandidates' in share && share.moonCandidates) {
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('當日月宿候選', 47, 184);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(share.moonCandidates.map((name) => `${name}宿`).join('、'), 47, 221, 550);
  }
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('ORACLE LAB', 613, height - 46);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('無法建立分享 PNG。')), 'image/png')));
}

/** @param {NatalResult} result @param {number} index @param {SevenChart | null} transits @param {Profile} profile @param {AbortSignal} signal */
export function openSevenExport(result, index, transits, profile, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const flags = /** @type {const} */ ([['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'],
    ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地']]);
  const topic = field('想問的問題', { type: 'text', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const formats = /** @type {const} */ ([['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料']]);
  const actions = formats.map(([format, label]) => button(label, 'outline', async () => {
    actions.forEach((action) => { action.disabled = true; });
    error.hidden = true;
    try {
      const share = makeShare(result, index, transits, profile, privacy);
      if (format === 'ai') {
        const question = topic.input.value.trim();
        await navigator.clipboard.writeText('請以繁體中文解讀這份七政四餘資料，保留羅計命名和宿度口徑。'
          + (question ? `\n我的問題：${question}` : '') + '\n\n' + markdown(share));
      } else {
        const blob = format === 'png' ? await png(share, result.kind === 'chart' ? result.charts[index] : transits)
          : new Blob([format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
        if (signal.aborted || !dialog.open) return;
        await saveExport(blob, `oracle-lab-seven-luminaries.${format}`);
      }
      if (dialog.open) {
        dialog.close();
        announce(format === 'ai' ? '七政四餘解盤資料已複製。' : '七政四餘資料已匯出。');
      }
    } catch (issue) {
      if (!dialog.open) return;
      error.textContent = issue instanceof Error ? issue.message : '匯出未完成。';
      error.hidden = false;
    } finally {
      actions.forEach((action) => { action.disabled = false; });
    }
  }));
  const dialog = openDialog({ title: '匯出七政四餘', signal, content: el('div', { class: 'dialog-body' },
    ...flags.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })), topic.node, error,
    el('div', { class: 'dialog-actions seven-export-actions' }, ...actions)) });
}
