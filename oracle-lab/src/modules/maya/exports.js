import { saveExport, paintSvg } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { cycles, fromKin, maxKin, ruleset } from './engine.js';
import { calendarWheel } from './wheel.js';

/** @typedef {import('./engine.js').MayaDay} MayaDay */
/** @typedef {import('../../core/contracts.js').Profile} Profile */

/** @param {MayaDay} day @param {{ includeExact: boolean; nickname?: string }} choices */
export function makeMayaShare(day, { includeExact, nickname }) {
  return { schemaVersion: 1, engine: { id: 'oracle-lab.maya', version: '1.0.0' }, ruleset,
    ...(nickname ? { nickname } : {}),
    tzolkin: { number: day.tzolkin.number, name: day.tzolkin.name, label: day.tzolkin.label },
    haab: { day: day.haab.day, month: day.haab.month, label: day.haab.label },
    calendarRound: { label: `${day.tzolkin.label} · ${day.haab.label}`, days: 18_980 },
    ...(includeExact ? { dates: { civil: day.gregorian, label: day.stamp, jdn: day.jdn, longCount: day.countLabel,
      kin: day.kin, returns: cycles.map(({ label, length }) => ({ label, date: day.kin + length <= maxKin
        ? fromKin(day.kin + length).stamp : null })) } } : {}),
  };
}

/** @typedef {ReturnType<typeof makeMayaShare>} Share */

/** @param {Share} share */
function markdown(share) {
  return ['# 瑪雅曆', '',
    ...(share.nickname ? ['生辰卡 · ' + share.nickname] : []),
    ...(share.dates ? [`公曆 ${share.dates.label} · 長紀曆 ${share.dates.longCount}`,
      `儒略日數 ${share.dates.jdn} · 距換算起點 ${share.dates.kin} 日`, ''] : []),
    `- Tzolk’in ${share.tzolkin.label}（260 日）`, `- Haab’ ${share.haab.label}（365 日）`,
    `- 曆輪 ${share.calendarRound.label}（18,980 日）`,
    ...(share.dates ? share.dates.returns.map(({ label, date }) => `- 下次${label} ${date ?? '超出範圍'}`) : []),
    '', share.ruleset.dayBoundary, share.ruleset.origin, `GMT 對接常數 ${share.ruleset.correlation}`,
    '', '## 參考資料', '', ...share.ruleset.sources, '',
  ].join('\n');
}

/** @param {Share} share @param {MayaDay} day */
async function png(share, day) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 870;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.fillStyle = '#e8decd';
  ctx.fillRect(0, 0, 1200, 870);
  ctx.fillStyle = '#fbf8ef';
  ctx.fillRect(26, 26, 1148, 818);
  ctx.fillStyle = '#284336';
  ctx.font = 'bold 60px sans-serif';
  ctx.fillText('瑪雅曆', 78, 118);
  ctx.textAlign = 'right';
  ctx.font = 'bold 25px sans-serif';
  ctx.fillText('ORACLE LAB', 1122, 106);
  ctx.textAlign = 'start';
  ctx.font = '27px sans-serif';
  if (share.nickname) ctx.fillText(share.nickname, 81, 160, 650);
  const { node } = calendarWheel(day);
  await paintSvg(ctx, node, 72, 170, 618, 618);
  const blocks = [['Tzolk’in', share.tzolkin.label, '#dce6d9'], ['Haab’', share.haab.label, '#efe1cb']];
  if (share.dates) blocks.push(['長紀曆', share.dates.longCount, '#e9ece1']);
  const top = share.dates ? 206 : 280;
  blocks.forEach(([label, value, tint], i) => {
    const y = top + i * 147;
    ctx.fillStyle = tint;
    ctx.fillRect(727, y, 394, 126);
    ctx.fillStyle = '#284336';
    ctx.font = '25px sans-serif';
    ctx.fillText(label, 747, y + 36);
    ctx.font = 'bold 40px sans-serif';
    ctx.fillText(value, 747, y + 92, 356);
  });
  ctx.fillStyle = '#434d40';
  ctx.font = '25px sans-serif';
  ctx.fillText(share.dates?.label ?? '曆輪週期 · 18,980 日', 730, share.dates ? 688 : 640, 385);
  ctx.font = '20px sans-serif';
  ctx.fillText('GMT 584283', 731, share.dates ? 728 : 680);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** @param {MayaDay} day @param {Profile | undefined} profile @param {AbortSignal} signal */
export function openMayaExport(day, profile, signal) {
  let includeExact = false;
  let includeNickname = false;
  const topic = field('想問的問題', { type: 'text', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const formats = /** @type {const} */ ([
    ['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料'],
  ]);
  const actions = formats.map(([format, label]) => {
    const control = button(label, 'outline', async () => {
      error.hidden = true;
      control.disabled = true;
      try {
        const share = makeMayaShare(day, { includeExact, nickname: includeNickname ? profile?.nickname : undefined });
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請說明這個歷史瑪雅曆結果的 Tzolk’in、Haab’ 和曆輪口徑，並解釋有提供的長紀曆。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const payload = format === 'png' ? await png(share, day) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(payload, `oracle-lab-maya.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '瑪雅曆解說資料已複製。' : '瑪雅曆資料已匯出。');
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
  const dialog = openDialog({ title: '匯出瑪雅曆', signal, content: el('div', { class: 'dialog-body maya-export' },
    checkbox('包含公曆日期與長紀曆', false, (checked) => { includeExact = checked; }),
    profile ? checkbox('包含暱稱', false, (checked) => { includeNickname = checked; }) : null,
    el('p', { class: 'maya-meta' }, '長紀曆可以換回公曆日期。曆輪組合約每 52 年重複。'),
    topic.node, error, el('div', { class: 'inline-tools' }, ...actions)) });
}
