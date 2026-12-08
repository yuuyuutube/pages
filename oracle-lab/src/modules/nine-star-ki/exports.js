import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { starBoard } from './engine.js';
import { tiltPalace } from './travel.js';
import { japanClock, star } from './knowledge.js';

export const boardTitle = { birthYear: '本命年盤', birthMonth: '本命月盤', birthDay: '本命日盤', queryYear: '查詢年盤', queryMonth: '查詢月盤', queryDay: '查詢日盤' };

/** @typedef {ReturnType<typeof import('./engine.js').calculateNineStarKi>} Result */
/** @typedef {ReturnType<typeof import('./engine.js').calculateQuery>} Query */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} Privacy */
/** @typedef {keyof typeof boardTitle} Layer */

/** @param {Result} result @param {number} active @param {Query} query @param {Layer} layer @param {Profile} profile @param {Privacy} privacy */
export function makeNineStarShare(result, active, query, layer, profile, privacy) {
  const { data, original, normalized, ...metadata } = result;
  const candidates = data.candidates.map(({ annual, monthly, year, branch, term, start, end }) => ({
    annual: star(annual).name, monthly: star(monthly).name, tilt: tiltPalace(annual, monthly)?.trigram,
    ...(privacy.includeBirthDate ? { year, branch, term, startJst: japanClock(start), endJst: japanClock(end) } : {}),
  }));
  const { annual, monthly } = layer === 'birthYear' || layer === 'birthMonth' ? data.candidates[active] : query.period;
  const day = layer === 'birthDay' ? data.day : layer === 'queryDay' ? query.day : null;
  const center = day?.star ?? (layer === 'birthYear' || layer === 'queryYear' ? annual : monthly);
  return {
    ...metadata, activeCandidate: active + 1, candidates, birthDay: star(data.day.star).name, timeBasis: normalized.timeBasis,
    includedBirthDetails: {
      ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
      ...(privacy.includeBirthDate ? { date: original.date, solarDate: normalized.solarDate, lunarDate: normalized.lunarDate } : {}),
      ...(privacy.includeBirthTime ? { time: original.time } : {}),
      ...(privacy.includeBirthPlace ? { place: original.place } : {}),
    },
    query: { date: query.date, time: query.clock, timeZone: query.timeZone,
      annual: star(query.period.annual).name, monthly: star(query.period.monthly).name,
      year: query.period.year, branch: query.period.branch, day: star(query.day.star).name },
    board: { type: layer, title: boardTitle[layer], center, orientation: '北方在上',
      palaces: starBoard(center).map((palace) => ({ ...palace, incoming: star(palace.star) })) },
  };
}

/** @typedef {ReturnType<typeof makeNineStarShare>} Share */

/** @param {Share} share */
function markdown(share) {
  const { board, query, candidates, ruleset, includedBirthDetails } = share;
  return ['# 九星氣學', '', `規則 ${ruleset.id} ${ruleset.version}`, '', ruleset.yearBoundary, ruleset.monthBoundary, ruleset.board,
    ruleset.queryClock, ruleset.dayBoundary, '', `日命星 ${share.birthDay}`, `出生時間口徑 · ${share.timeBasis}`,
    ...candidates.map(({ annual, monthly, year, branch, startJst, endJst }, i) =>
      `- ${share.activeCandidate === i + 1 ? '目前候選' : '其他候選'} · 本命星 ${annual} · 月命星 ${monthly}`
      + (year === undefined ? '' : ` · ${year} 節年 · ${branch}月 · ${startJst} 至 ${endJst} 之前（JST）`)),
    '', `查詢 ${query.date} ${query.time} JST · 年星 ${query.annual} · 月星 ${query.monthly} · 日星 ${query.day}`, '',
    `## ${board.title} · ${board.orientation}`, '', ...board.palaces.map(({ label, trigram, incoming }) =>
      `- ${label} ${trigram}宮 · ${incoming.name} · ${incoming.text}`),
    '', '## 經允許匯出的生辰資料', '', '    ' + JSON.stringify(includedBirthDetails),
    ...share.warnings.map(({ message }) => '- ' + message),
    '', '## 參考資料', '', ...ruleset.sources, '',
  ].join('\n');
}

const fills = { 水: '#dce9ed', 土: '#ede1ca', 木: '#dce8d7', 金: '#e6e5e3', 火: '#efdad1' };

/** @param {Share} share */
function png(share) {
  const { board, candidates, activeCandidate, includedBirthDetails: details } = share;
  const { annual, monthly } = candidates[activeCandidate - 1];
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1160;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.fillStyle = '#e3e1d7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#faf9f3';
  ctx.fillRect(26, 26, 1148, 1108);
  ctx.fillStyle = '#27372e';
  ctx.font = 'bold 60px sans-serif';
  ctx.fillText('九星氣學', 80, 117);
  ctx.font = 'bold 25px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('ORACLE LAB', 1120, 107);
  ctx.textAlign = 'left';
  ctx.font = '30px sans-serif';
  ctx.fillText(`本命星 ${annual}　·　月命星 ${monthly}　·　日命星 ${share.birthDay}`, 80, 174);
  ctx.fillText(`${board.title}　·　北方在上`, 80, 249);
  if (board.type === 'queryYear' || board.type === 'queryMonth' || board.type === 'queryDay') {
    ctx.textAlign = 'right';
    ctx.font = '26px sans-serif';
    ctx.fillText(`${share.query.date} ${share.query.time} JST`, 1120, 249);
  }
  ctx.textAlign = 'center';
  board.palaces.forEach(({ label, trigram, star: number, incoming }, i) => {
    const x = 80 + (i % 3) * 350;
    const y = 280 + Math.floor(i / 3) * 248;
    ctx.fillStyle = fills[/** @type {keyof typeof fills} */ (incoming.element)];
    ctx.fillRect(x, y, 340, 236);
    ctx.fillStyle = '#27372e';
    if (i === 4) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#455c45';
      ctx.strokeRect(x + 3, y + 3, 334, 230);
    }
    ctx.font = '27px sans-serif';
    ctx.fillText(trigram === '中' ? '中宮' : `${label} · ${trigram}宮`, x + 170, y + 53);
    ctx.font = 'bold 78px sans-serif';
    ctx.fillText(String(number), x + 170, y + 144);
    ctx.font = '30px sans-serif';
    ctx.fillText(incoming.name, x + 170, y + 196);
  });
  ctx.textAlign = 'left';
  ctx.font = '24px sans-serif';
  const birthInfo = [details.nickname, details.solarDate, details.time?.precision === 'unknown' ? '時間不詳' : details.time?.value,
    placeLabel(details.place)].filter(Boolean).join('　·　');
  ctx.fillText(birthInfo || '立春換年 · 十二節換月', 80, 1081, 1040);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png');
  }));
}

/** @param {Result} result @param {number} active @param {Query} query @param {Layer} layer @param {Profile} profile @param {AbortSignal} signal */
export function openNineStarExport(result, active, query, layer, profile, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const choices = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含出生日期'], ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地'],
  ]);
  const formats = /** @type {const} */ ([
    ['png', '分享圖 PNG'], ['md', 'Markdown'], ['json', 'JSON'], ['ai', '複製 AI 解盤資料'],
  ]);
  const topic = field('想問的問題', { type: 'text', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const actions = formats.map(([format, label]) => {
    const trigger = button(label, 'outline', async () => {
      error.hidden = true;
      trigger.disabled = true;
      try {
        const share = makeNineStarShare(result, active, query, layer, profile, privacy);
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請根據下列九星氣學資料解說本命星、月命星與所選九宮盤的傳統取象，保留排盤口徑和候選結果。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const payload = format === 'png' ? await png(share) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(payload, `oracle-lab-nine-star-ki.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '九星解盤資料已複製。' : '九星資料已匯出。');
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
  const dialog = openDialog({ title: '匯出九星氣學', signal, content: el('div', { class: 'dialog-body ki-export' },
    ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
    topic.node, error, el('div', { class: 'inline-tools' }, ...actions)) });
}
