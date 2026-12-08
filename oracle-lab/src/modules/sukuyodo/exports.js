import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { boundaries, roleFrom } from './engine.js';
import { mansions, roles } from './knowledge.js';
import { paintRing } from './ring.js';

/** @typedef {import('./engine.js').SukuyodoResult} SukuyodoResult */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {ReturnType<typeof makeShare>} Share */

/** @param {SukuyodoResult} result @param {number} selected @param {Profile} profile @param {ExportPrivacy} privacy */
export function makeShare(result, selected, profile, privacy) {
  const { original, candidates, days, ...metadata } = result;
  return {
    ...metadata, selected: selected + 1,
    includedBirthDetails: {
      ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
      ...(privacy.includeBirthDate ? { date: profile.birth.date, solar: original.solar, lunar: original.lunar } : {}),
      ...(privacy.includeBirthTime ? { time: profile.birth.time } : {}),
      ...(privacy.includeBirthPlace ? { place: profile.birth.place } : {}),
    },
    charts: candidates.map(({ index, name, solar, lunar }) => ({
      index, name, theme: mansions[index], ...(privacy.includeBirthDate ? { solar, lunar } : {}),
      cycle: days.map((day) => ({ ...day, ...roleFrom(index, day.index) })),
    })),
  };
}

/** @param {Share} share */
function markdown(share) {
  return [
    '# 宿曜占星', '', `- 農曆二十七宿 · 本命日界 ${boundaries[share.boundary]}`,
    `- ${share.ruleset.leapMonth}`, '', '## 經允許匯出的生辰欄位', '    ' + JSON.stringify(share.includedBirthDetails),
    ...(share.warning ? ['', share.warning] : []),
    ...share.charts.flatMap(({ name, theme, cycle }, index) => [
      '', `## 本命 ${name}宿${share.selected === index + 1 ? '（目前查看）' : ''}`,
      '', theme.text, '', '### 查詢日與後續日運',
      ...cycle.map(({ solar, name: day, role }, i) =>
        `- ${solar} · ${day}宿 · ${role}${i === 0 ? '。' + roles[role] : ''}`),
    ]),
    '', '## 參考來源', ...share.ruleset.sources, '',
  ].join('\n');
}

/** @param {Share} share */
async function png(share) {
  const active = share.charts[share.selected - 1];
  const day = active.cycle[0];
  const canvas = document.createElement('canvas');
  canvas.width = 1500;
  canvas.height = 1400;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('瀏覽器暫時無法繪製分享圖。');
  ctx.scale(2, 2);
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, 750, 700);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(17, 17, 716, 666);
  ctx.fillStyle = '#3c332e';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('宿曜占星', 52, 77);
  ctx.font = '17px sans-serif';
  ctx.fillText(`${day.solar} · 當日 ${day.name}宿 · 三九「${day.role}」`, 53, 110);
  const { nickname, solar, time, place } = share.includedBirthDetails;
  const details = [nickname, solar, time && time.precision !== 'unknown' ? time.value : '',
    placeLabel(place)].filter(Boolean);
  if (details.length) ctx.fillText(details.join('　/　'), 53, 140, 650);
  ctx.save();
  ctx.translate(375, 365);
  paintRing(ctx, active.index, day.index);
  ctx.restore();
  ctx.fillStyle = '#3c332e';
  ctx.font = '16px sans-serif';
  ctx.fillText(share.charts.length > 1 ? `本命候選 ${share.selected}／${share.charts.length}` : '農曆二十七宿', 53, 645);
  ctx.textAlign = 'right';
  ctx.fillText('ORACLE LAB', 695, 645);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('無法建立分享 PNG。')), 'image/png')));
}

/** @param {SukuyodoResult} result @param {number} selected @param {Profile} profile @param {AbortSignal} signal */
export function openSukuyodoExport(result, selected, profile, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const choices = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'], ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地'],
  ]);
  const topic = field('想問的問題', { type: 'text', placeholder: '選填', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const formats = /** @type {const} */ ([
    ['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料'],
  ]);
  const actions = formats.map(([format, label]) => {
    const action = button(label, 'outline', async () => {
      action.disabled = true;
      error.hidden = true;
      try {
        const share = makeShare(result, selected, profile, privacy);
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請用繁體中文解說這份宿曜資料的傳統取象，保留可能的本命宿及農曆查表口徑。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const blob = format === 'png' ? await png(share) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(blob, `oracle-lab-sukuyodo.${format}`);
        }
        if (dialog.open) {
          dialog.close();
          announce(format === 'ai' ? '宿曜解盤資料已複製。' : '宿曜資料已匯出。');
        }
      } catch (issue) {
        if (!dialog.open) return;
        error.textContent = issue instanceof Error ? issue.message : '匯出未完成，請再試一次。';
        error.hidden = false;
      } finally {
        action.disabled = false;
      }
    });
    return action;
  });
  const dialog = openDialog({ title: '匯出宿曜占星', signal,
    content: el('div', { class: 'dialog-body' },
      ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
      topic.node, error, el('div', { class: 'inline-tools suyao-export-actions' }, ...actions)) });
}
