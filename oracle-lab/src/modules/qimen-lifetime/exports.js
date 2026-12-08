import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { palaceAnalysis } from './analysis.js';
import { projectPeriod } from './engine.js';
import { palaceName } from './plate.js';
import { southUp } from './view.js';

/** @typedef {import('./engine.js').Result} Result */
/** @typedef {ReturnType<typeof import('./engine.js').annualProjection>} Annual */
/** @typedef {Result['data']['periods'][number]} Period */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} Privacy */

/** @param {Result} result @param {number} active @param {Annual} annual @param {Period | undefined} period @param {Profile} profile @param {Privacy} privacy */
export function makeQimenShare(result, active, annual, period, profile, privacy) {
  const { original, normalized, data, ...metadata } = result;
  const selected = data.candidates[active];
  const { clock, pillars, plate, yearLife, dayLife, term, yuan } = selected;
  const { age, year, ganzhi, stem, sky, earth, branch } = annual;
  const completeBirth = privacy.includeBirthDate && privacy.includeBirthTime;
  return {
    ...metadata, candidate: active + 1, candidateCount: data.candidates.length, zi: normalized.zi, timeBasis: !privacy.includeBirthTime && normalized.timeBasis.includes('自訂時段') ? '出生地自訂時段' : normalized.timeBasis,
    includedBirthDetails: {
      ...(privacy.includeNickname ? { nickname: profile.nickname } : {}),
      ...(privacy.includeBirthDate ? { date: original.date, solarDate: normalized.solarDate, lunarDate: normalized.lunarDate } : {}),
      ...(privacy.includeBirthTime ? { time: original.time } : {}),
      ...(privacy.includeBirthPlace ? { place: original.place } : {}),
      ...(completeBirth ? { pillars, chartClock: clock } : {}),
    },
    term, yuan, plate, dayMarks: selected.dayMarks, monthLife: { stem: selected.monthLife.stem, palace: selected.monthLife.sky },
    patterns: plate.cells.map((cell) => {
      const facts = palaceAnalysis(cell, plate, pillars[3]);
      return { palace: cell.number, ...facts, patterns: facts.patterns.map((pattern) =>
        pattern.name === '時干入墓' && !privacy.includeBirthTime ? { name: pattern.name, evidence: '時柱查表命中' } : pattern) };
    }),
    yearLife: { stem: yearLife.stem, palace: yearLife.sky },
    dayLife: { stem: dayLife.stem, palace: dayLife.sky },
    annual: { age, stem, sky, earth, branch, ...(privacy.includeBirthDate ? { year, ganzhi } : {}) },
    ...(period ? { period: { ...projectPeriod(selected, period.ganzhi),
      ...(completeBirth ? { startBeijing: period.startBeijing, endBeijing: period.endBeijing } : {}) } } : {}),
  };
}

/** @typedef {ReturnType<typeof makeQimenShare>} Share */

/** @param {Share} share */
function markdown(share) {
  const { plate, term, yuan, yearLife, dayLife, annual } = share;
  const annualDate = annual.year === undefined ? '' : ` · ${annual.year} 節年 ${annual.ganzhi}`;
  return ['# 奇門終身局', '', `${term} · ${yuan} · ${plate.dun}${plate.ju}局 · 候選 ${share.candidate} / ${share.candidateCount}`,
    `時間口徑 ${share.timeBasis} · ${share.zi === 'same' ? '午夜換日' : '23:00 換日'}`,
    `值符 ${plate.leadingStar.name} ${palaceName(plate.leadingStar.palace)} · 值使 ${plate.leadingDoor.name} ${palaceName(plate.leadingDoor.palace)}`,
    `年命 ${yearLife.stem} ${palaceName(yearLife.palace)} · 日干 ${dayLife.stem} ${palaceName(dayLife.palace)}`,
    '', '## 本命九宮', '', ...southUp.map((number) => {
      const cell = plate.cells[number - 1];
      return `- ${palaceName(number)} · 地盤 ${cell.earth}${cell.earthGuest ? '＋' + cell.earthGuest : ''} · ${[cell.star,
        cell.hosted ? '天禽' : null, cell.sky, cell.skyGuest, cell.door, cell.god].filter(Boolean).join(' · ')}`;
    }),
    '', '## 格局與五行', '', ...share.patterns.flatMap(({ palace, patterns, stems, starRelation }) =>
      patterns.length || stems.length ? [`- ${palaceName(palace)} · ${[starRelation, ...stems.map(({ stem, earth, relation }) =>
        `天${stem}／地${earth} ${relation}`), ...patterns.map(({ name, evidence }) => `${name}（${evidence}）`)].filter(Boolean).join(' · ')}`] : []),
    '', '## 歲運對照', '', `- 虛歲 ${annual.age}${annualDate} · 地支 ${palaceName(annual.branch)} · 天 ${palaceName(annual.sky)}／地 ${palaceName(annual.earth)}`,
    ...(share.period ? [`- 八字大運 ${share.period.ganzhi} · 天 ${palaceName(share.period.sky)}／地 ${palaceName(share.period.earth)} · 地支 ${palaceName(share.period.branch)}`] : []),
    '', '## 經允許匯出的生辰資料', '', '    ' + JSON.stringify(share.includedBirthDetails),
    '', share.ruleset.clock, share.ruleset.calendar, share.ruleset.layout, share.ruleset.life,
    ...share.warnings.map(({ message }) => '- ' + message), '', '## 參考資料', '', ...share.ruleset.sources, '',
  ].join('\n');
}

/** @param {Share} share */
function png(share) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.fillStyle = '#e4e0d8';
  ctx.fillRect(0, 0, 1200, 1080);
  ctx.fillStyle = '#faf8f0';
  ctx.fillRect(24, 24, 1152, 1032);
  ctx.fillStyle = '#382d43';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('奇門終身局', 79, 113);
  ctx.textAlign = 'right';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('ORACLE LAB', 1120, 100);
  ctx.textAlign = 'left';
  const { plate, yearLife } = share;
  ctx.font = '28px sans-serif';
  ctx.fillText(`${share.term} · ${share.yuan} · ${plate.dun}${plate.ju}局 · 年命 ${palaceName(yearLife.palace)}`, 80, 169);
  ctx.font = '22px sans-serif';
  const data = share.includedBirthDetails;
  const extra = [data.nickname, data.solarDate, data.time?.precision === 'unknown' ? '時間不詳' : data.time?.value,
    placeLabel(data.place)].filter(Boolean).join('　·　');
  ctx.fillText(extra || '時家轉盤 · 拆補法 · 南上北下', 80, 212, 1040);
  southUp.forEach((number, index) => {
    const cell = plate.cells[number - 1];
    const x = 80 + (index % 3) * 348;
    const y = 247 + Math.floor(index / 3) * 231;
    ctx.fillStyle = yearLife.palace === number ? '#e3d8ea' : number === 5 ? '#e9e2d4' : '#eee9e4';
    ctx.fillRect(x, y, 340, 222);
    ctx.fillStyle = '#382d43';
    ctx.font = 'bold 31px sans-serif';
    ctx.fillText(palaceName(number), x + 21, y + 51);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(cell.star ? cell.star + (cell.hosted ? '・天禽' : '') : '中五寄坤', x + 21, y + 102);
    ctx.font = '23px sans-serif';
    ctx.fillText([cell.door, cell.god].filter(Boolean).join(' · '), x + 21, y + 142);
    const stems = [cell.sky ? '天 ' + cell.sky + (cell.skyGuest ? '＋' + cell.skyGuest : '') : '',
      '地 ' + cell.earth + (cell.earthGuest ? '＋' + cell.earthGuest : '')].filter(Boolean);
    ctx.fillText(stems.join(' · '), x + 21, y + 187);
  });
  ctx.fillStyle = '#382d43';
  ctx.font = '26px sans-serif';
  ctx.fillText(`值符 ${plate.leadingStar.name} ${palaceName(plate.leadingStar.palace)} · 值使 ${plate.leadingDoor.name} ${palaceName(plate.leadingDoor.palace)}`, 80, 994);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** @param {Result} result @param {number} active @param {Annual} annual @param {Period | undefined} period @param {Profile} person @param {AbortSignal} signal */
export function openQimenExport(result, active, annual, period, person, signal) {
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
    const control = button(label, 'outline', async () => {
      error.hidden = true;
      control.disabled = true;
      try {
        const share = makeQimenShare(result, active, annual, period, person, privacy);
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請依下方奇門終身局說明九宮、年命、值符值使和所選歲運的傳統取象，保留時家轉盤與歲運對照口徑。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const payload = format === 'png' ? await png(share) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(payload, `oracle-lab-qimen-lifetime.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '奇門解盤資料已複製。' : '奇門終身局資料已匯出。');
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
  const dialog = openDialog({ title: '匯出奇門終身局', signal, content: el('div', { class: 'dialog-body qimen-export' },
    ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
    topic.node, error, el('div', { class: 'inline-tools' }, ...actions)) });
}
