import { download } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { describeReduction, reduceNumber } from './engine.js';
import { birthdayNotes, cycleNotes, digits, lineThemes, numberNotes, profiles } from './knowledge.js';
import { numerologySharePng } from './share-card.js';

/** @typedef {import('./engine.js').NumerologyResult} NumerologyResult */
/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {ReturnType<typeof makeShare>} Share */

/** @param {NumerologyResult} result @param {Profile} profile @param {ExportPrivacy} options */
export function makeShare(result, profile, options) {
  const { solar, components, lifePath, birthday, grid, personalYear, personalMonth, months, ...data } = result;
  const { name, hex } = digits[reduceNumber(lifePath.value).value];
  return {
    ...data,
    includedBirthDetails: {
      ...(options.includeNickname ? { nickname: profile.nickname } : {}),
      ...(options.includeBirthDate ? { date: profile.birth.date, solar } : {}),
      ...(options.includeBirthTime ? { time: profile.birth.time } : {}),
      ...(options.includeBirthPlace ? { place: profile.birth.place } : {}),
    },
    lifePath: { value: lifePath.value, master: lifePath.master, ...numberNotes[lifePath.value],
      ...profiles[lifePath.value], color: { name, hex } },
    birthday: { value: birthday.value, root: birthday.root.value, text: birthdayNotes[birthday.value - 1] },
    personalYear: { value: personalYear.value, text: cycleNotes[personalYear.value] },
    personalMonth: { value: personalMonth.value, text: cycleNotes[personalMonth.value] },
    months: months.map(({ month, number }) => ({ month, value: number.value })),
    ...(options.includeBirthDate ? { grid, calculation: { components, lifePath, personalYear, personalMonth } } : {}),
  };
}

/** @param {Share} share */
function markdown(share) {
  const { year, month, lifePath, birthday, grid, personalYear, personalMonth, calculation, includedBirthDetails } = share;
  return [
    '# 生命靈數', '', `- 查詢時間 ${year} 年 ${month} 月`,
    `- 生命數 ${lifePath.value} · ${lifePath.title}。 ${lifePath.text}`,
    `- 生日數 ${birthday.value} · 根數 ${birthday.root}。 ${birthday.text}`,
    `- 個人年 ${personalYear.value}。 ${personalYear.text}`, `- 個人月 ${personalMonth.value}。 ${personalMonth.text}`,
    '', '## 關鍵輪廓', '', `- 代表色 ${lifePath.color.name}`, `- 性格與優勢 · ${lifePath.strengths}`, `- 容易遇到的課題 · ${lifePath.challenge}`,
    ...(grid ? ['', '## 九宮命盤', '', ...grid.rows.map((row) => '- ' + row.map(({ digit, count }) => `${digit} ×${count}`).join(' / ')),
      `- 缺數 ${grid.missing.join('、')}`, ...grid.lines.map((line) => {
        const info = lineThemes[line.join('-')];
        return `- 完整連線 ${line.join('–')} · ${info.title}。${info.text}`;
      })] : []),
    '', '## 年度個人月', '', ...share.months.map(({ month, value }) => `- ${month} 月 · ${value}`),
    ...(calculation ? ['', '## 計算過程', '',
      ...calculation.components.map((value, i) => `- 出生${['年', '月', '日'][i]} · ${describeReduction(value)}`),
      `- 生命數合計 · ${describeReduction(calculation.lifePath)}`,
      `- 個人年合計 · ${describeReduction(calculation.personalYear)}`,
      `- 個人月合計 · ${describeReduction(calculation.personalMonth)}`] : []),
    '', '## 經允許匯出的生辰欄位', '', '    ' + JSON.stringify(includedBirthDetails),
    '', '## 計算口徑', '', ...Object.entries(share.ruleset).filter(([key, value]) =>
      key !== 'id' && key !== 'version' && typeof value === 'string').map(([, value]) => '- ' + value),
    '', '## 來源', ...share.ruleset.sources, '',
  ].join('\n');
}

/** @param {NumerologyResult} result @param {Profile} profile @param {AbortSignal} signal */
export function openNumerologyExport(result, profile, signal) {
  const privacy = { includeNickname: false, includeBirthDate: false, includeBirthTime: false, includeBirthPlace: false };
  const flags = /** @type {const} */ ([
    ['includeNickname', '包含暱稱'], ['includeBirthDate', '包含完整出生日期與相應算式'], ['includeBirthTime', '包含出生時間'], ['includeBirthPlace', '包含出生地'],
  ]);
  const topic = field('想問的問題', { type: 'text', placeholder: '選填', maxlength: 120 });
  const error = el('p', { class: 'form-error', role: 'alert', hidden: true });
  const formats = /** @type {const} */ ([
    ['grid', '下載含九宮命盤 PNG', 'primary'], ['png', '下載精簡版 PNG', 'outline'],
    ['md', 'Markdown', 'outline'], ['json', 'JSON', 'outline'], ['ai', '複製 AI 解盤資料', 'outline'],
  ]);
  const actions = formats.map(([format, label, variant]) => button(label, variant, async () => {
    actions.forEach((action) => { action.disabled = true; });
    error.hidden = true;
    try {
      const share = makeShare(result, profile, privacy);
      if (format === 'ai') {
        const question = topic.input.value.trim();
        await navigator.clipboard.writeText('請用繁體中文解說這份生命靈數結果，保留採用的公曆和主數歸約口徑。'
          + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
      } else {
        const isImage = format === 'grid' || format === 'png';
        const blob = isImage ? await numerologySharePng(share, format === 'grid' ? result.grid : undefined) :
          new Blob([format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
        if (signal.aborted || !dialog.open) return;
        download(blob, format === 'grid' ? 'oracle-lab-numerology-grid.png' : `oracle-lab-numerology.${format}`);
      }
      if (dialog.open) {
        dialog.close();
        announce(format === 'ai' ? '生命靈數解盤資料已複製。' : '生命靈數資料已匯出。');
      }
    } catch (issue) {
      if (!dialog.open) return;
      error.textContent = issue instanceof Error ? issue.message : '匯出未完成。';
      error.hidden = false;
    } finally {
      actions.forEach((action) => { action.disabled = false; });
    }
  }));
  const [gridImage, compactImage, ...textActions] = actions;
  const dialog = openDialog({ title: '匯出生命靈數', signal,
    content: el('div', { class: 'dialog-body' },
      ...flags.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
      el('p', { class: 'num-export-note' }, '九宮命盤會呈現生日各數字的出現次數。'),
      el('div', { class: 'inline-tools num-export-actions', role: 'group', 'aria-label': '下載分享圖' }, gridImage, compactImage),
      topic.node, error, el('div', { class: 'inline-tools num-export-actions' }, ...textActions)) });
}
