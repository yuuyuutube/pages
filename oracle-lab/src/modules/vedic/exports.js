import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { grahas, nakshatras, signs, sources } from './knowledge.js';

/** @typedef {import('./engine.js').VedicResult} VedicResult */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {ReturnType<typeof makeShare>} Share */

/** @param {number} value */
const dateText = (value) => new Date(value).toISOString().slice(0, 10);

/** @param {VedicResult} result @param {number} index @param {Profile} profile @param {ExportPrivacy} privacy */
export function makeShare(result, index, profile, privacy) {
  const details = {
    ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
    ...(privacy.includeBirthDate ? { date: profile.birth.date, solar: result.solar } : {}),
    ...(privacy.includeBirthTime ? { time: profile.birth.time } : {}),
    ...(privacy.includeBirthPlace ? { place: profile.birth.place } : {}),
  };
  const metadata = { schemaVersion: result.schemaVersion, ruleset: result.ruleset, includedBirthDetails: details, sources };
  if (result.kind === 'moon-candidates') return { ...metadata, moonCandidates: result.moonCandidates };
  const { utc, ayanamsa, periods, ...placements } = result.charts[index];
  const datesAllowed = privacy.includeBirthDate;
  return { ...metadata, candidate: index + 1, charts: result.charts.length,
    chart: { ...placements,
      ...(datesAllowed ? { ayanamsa } : {}),
      ...(datesAllowed && privacy.includeBirthTime && privacy.includeBirthPlace ? { utc } : {}),
      periods: periods.map(({ lord, start, end, subperiods }) => ({ lord,
        ...(datesAllowed ? { start: dateText(start), end: dateText(end) } : {}),
        subperiods: subperiods.map((part) => ({ lord: part.lord,
          ...(datesAllowed ? { start: dateText(part.start), end: dateText(part.end) } : {}) })),
      })),
    } };
}

/** @param {Share} share */
function markdown(share) {
  const birth = JSON.stringify(share.includedBirthDetails);
  const chart = 'chart' in share ? share.chart : null;
  const planets = chart ? chart.positions.map((body) => `- ${grahas[body.id].name} · ${signs[body.sign]} ${body.longitude.toFixed(3)}° 恆星黃經 · ${body.house == null ? '宮位待定' : `第 ${body.house} 宮`} · ${nakshatras[body.nakshatra].name} 第 ${body.pada} 足 · D9 ${signs[body.navamsa]}。${grahas[body.id].theme}`) : [];
  const periods = chart ? chart.periods.map((period) =>
    `- ${grahas[period.lord].name}${period.start ? ` · ${period.start} 至 ${period.end} UTC` : ''}。子運 ${period.subperiods.map(({ lord }) => grahas[lord].name).join('、')}`) : [];
  return [
    '# 印度占星', '', '## 排盤口徑', '', ...Object.values(share.ruleset).filter((value) => typeof value === 'string').map((value) => `- ${value}`),
    '', '## 生辰欄位', '', '    ' + birth,
    ...(chart ? ['', `- 上升 ${chart.ascendant ? signs[chart.ascendant.sign] : '待定'}`, '', '## 九曜', ...planets, '', '## Vimshottari 大運', ...periods] : []),
    ...('moonCandidates' in share && share.moonCandidates ? ['', '## 當日月宿候選', ...share.moonCandidates.map(({ nakshatra, pada }) => `- ${nakshatras[nakshatra].name} 第 ${pada} 足`)] : []),
    '', '## 參考', ...share.sources.map(({ name, url }) => `- [${name}](${url})`), '',
  ].join('\n');
}

/** @param {Share} share */
async function png(share) {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('瀏覽器暫時無法繪製分享圖。');
  ctx.scale(2, 2);
  ctx.fillStyle = '#dfd9e8';
  ctx.fillRect(0, 0, 640, 640);
  ctx.fillStyle = '#fcf8ed';
  ctx.fillRect(18, 18, 604, 604);
  ctx.fillStyle = '#413451';
  ctx.font = 'bold 35px sans-serif';
  ctx.fillText('印度占星', 49, 75);
  ctx.font = '16px sans-serif';
  ctx.fillText('Lahiri 恆星黃道 · 整宮制', 50, 103);
  const { nickname, solar, time, place } = share.includedBirthDetails;
  const birth = [nickname, solar, time && time.precision !== 'unknown' ? time.value : '', place?.city].filter(Boolean).join('　/　');
  if (birth) ctx.fillText(birth, 50, 130, 530);
  if ('chart' in share && share.chart) {
    const { ascendant, positions } = share.chart;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`上升 ${ascendant == null ? '待定' : signs[ascendant.sign]}`, 50, 176);
    ctx.font = '16px sans-serif';
    ctx.fillText('星體', 50, 216);
    ctx.fillText('D1 本命盤', 158, 216);
    ctx.fillText('D9 九分盤', 300, 216);
    ctx.fillText('月宿', 429, 216);
    positions.forEach((body, index) => {
      const y = 251 + index * 35;
      ctx.fillStyle = index % 2 ? '#efe8f1' : '#f4eddf';
      ctx.fillRect(42, y - 21, 558, 32);
      ctx.fillStyle = '#413451';
      ctx.fillText(grahas[body.id].name, 50, y);
      ctx.fillText(`${signs[body.sign]}${body.house ? ` · ${body.house} 宮` : ''}`, 158, y);
      ctx.fillText(signs[body.navamsa], 300, y);
      ctx.fillText(`${nakshatras[body.nakshatra].name} · ${body.pada}`, 429, y, 161);
    });
  } else if ('moonCandidates' in share && share.moonCandidates) {
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('當日可能的月宿', 50, 176);
    ctx.font = '17px sans-serif';
    share.moonCandidates.forEach(({ nakshatra, pada }, index) =>
      ctx.fillText(`${nakshatras[nakshatra].name} · 第 ${pada} 足`, 50, 217 + index * 30));
  }
  ctx.fillStyle = '#413451';
  ctx.font = '14px sans-serif';
  ctx.fillText('ORACLE LAB', 50, 588);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('無法建立分享 PNG。')), 'image/png')));
}

/** @param {VedicResult} result @param {number} index @param {Profile} profile @param {AbortSignal} signal */
export function openVedicExport(result, index, profile, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const flags = /** @type {const} */ ([['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'],
    ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地']]);
  const topic = field('想問的問題', { type: 'text', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const formats = /** @type {const} */ ([['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料']]);
  const actions = formats.map(([format, label]) => {
    const action = button(label, 'outline', async () => {
      action.disabled = true;
      error.hidden = true;
      try {
        const share = makeShare(result, index, profile, privacy);
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請用繁體中文解說下列印度占星結果。保留 Lahiri、整宮制和出生時間的計算範圍。'
            + (question ? `\n我的問題：${question}` : '') + '\n\n' + markdown(share));
        } else {
          const blob = format === 'png' ? await png(share) : new Blob([format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (!dialog.open || signal.aborted) return;
          await saveExport(blob, `oracle-lab-vedic.${format}`);
        }
        if (dialog.open) {
          dialog.close();
          announce(format === 'ai' ? '印度占星解盤資料已複製。' : '印度占星資料已匯出。');
        }
      } catch (cause) {
        if (!dialog.open) return;
        error.textContent = cause instanceof Error ? cause.message : '匯出未完成。';
        error.hidden = false;
      } finally {
        action.disabled = false;
      }
    });
    return action;
  });
  const dialog = openDialog({ title: '匯出印度占星', signal, content: el('div', { class: 'dialog-body' },
    el('p', { class: 'vedic-muted' }, '選擇包含出生日期後，文字格式也會附上大運與子運日期。'),
    ...flags.map(([key, label]) => checkbox(label, false, (value) => { privacy[key] = value; })), topic.node, error,
    el('div', { class: 'dialog-actions vedic-export-actions' }, ...actions)) });
}
