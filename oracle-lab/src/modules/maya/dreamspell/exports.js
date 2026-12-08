import { saveExport } from '../../../core/result-export.js';
import { button } from '../../../ui/buttons.js';
import { openDialog } from '../../../ui/dialog.js';
import { el } from '../../../ui/dom.js';
import { checkbox, field } from '../../../ui/fields.js';
import { announce } from '../../../ui/feedback.js';
import { kinLabel, oracleFor, wavespell } from './engine.js';
import { oracleRoles, references } from './knowledge.js';

/** @typedef {import('./engine.js').Kin} Kin */
/** @typedef {import('./engine.js').NatalCandidate} Candidate */
/** @typedef {import('../../../core/contracts.js').Profile} Profile */
/** @typedef {{ day: ReturnType<typeof import('./engine.js').dailyFor>; person: Candidate | null; merged: Kin | null;
 * annual: ReturnType<typeof import('./engine.js').personalYear>;
 * pairing: { second: Candidate; signature: Kin; notes: string[] } | null; primary?: Profile; partner?: Profile }} Snapshot */
/** @typedef {{ includeDate: boolean; includeNames: boolean }} Choices */

const ruleset = {
  id: 'maya-modern-dreamspell', version: '1.0.0',
  anchor: '1987-07-26 = Kin 34。2 月 29 日的每日 Kin 沿用 2 月 28 日。',
  leapBirth: '2 月 29 日出生，以當地正午為界，取 2 月 28 日或 3 月 1 日的出生 Kin。',
  annual: '從生日或閏日替代日期換年，每年加 105 Kin。',
  combination: '兩筆 Kin 相加，折回 1–260。',
  sources: references.map(({ url }) => url),
};

/** @param {Snapshot} snapshot @param {Choices} choices */
export function makeDreamspellShare({ day, person, merged, annual, pairing, primary, partner }, { includeDate, includeNames }) {
  const main = person?.signature ?? day.signature;
  return { schemaVersion: 1, ruleset,
    ...(includeNames && person && primary ? { nickname: primary.nickname } : {}),
    natal: Boolean(person), main, wave: wavespell(main), oracle: oracleFor(main),
    day: { signature: day.signature, merged, moon: day.calendar.moon, special: day.calendar.special,
      yearBearer: day.calendar.yearBearer,
      ...(includeDate ? { date: day.date, yearStart: day.calendar.yearStart } : {}) },
    annual: annual ? { signature: annual.signature, cycleYear: annual.cycleYear, isReturn: annual.isReturn,
      ...(includeDate ? { start: annual.start } : {}) } : null,
    pair: pairing ? { second: pairing.second.signature, combined: pairing.signature, notes: pairing.notes,
      ...(includeNames && partner ? { nickname: partner.nickname } : {}) } : null,
  };
}

/** @typedef {ReturnType<typeof makeDreamspellShare>} Share */

/** @param {Share} share */
function markdown(share) {
  const { main, wave, oracle, day, annual, pair } = share;
  const moon = day.moon ? `${day.moon.name} · 第 ${day.moon.day} 日` : day.special;
  return ['# Dreamspell', '', ...(share.nickname ? [share.nickname] : []),
    `- ${share.natal ? '出生 Kin' : '當日 Kin'} · ${kinLabel(main)}`,
    `- ${wave.name}波符 · 第 ${wave.day} 日`,
    ...oracleRoles.map(({ id, name }) => `- ${name} · ${kinLabel(oracle[id])}`),
    '', '## 十三月亮曆與每日 Kin', '',
    `- ${moon} · ${kinLabel(day.signature)}${day.date ? ' · ' + day.date : ''}`,
    `- 年主 · ${kinLabel(day.yearBearer)}${day.yearStart ? ' · 自 ' + day.yearStart + ' 起' : ''}`,
    ...(day.merged ? [`- 出生與查詢日合 Kin · ${kinLabel(day.merged)}`] : []),
    ...(annual ? ['', '## 個人年', '', `- ${kinLabel(annual.signature)} · 52 年循環的第 ${annual.cycleYear} 年`,
      ...(annual.start ? ['- 自 ' + annual.start + ' 起'] : []), ...(annual.isReturn ? ['- 銀河回歸'] : [])] : []),
    ...(pair ? ['', '## 雙人合 Kin', '',
      `- ${pair.nickname ?? '第二人'} · ${kinLabel(pair.second)}`,
      `- 合 Kin · ${kinLabel(pair.combined)}`, ...pair.notes.map((note) => '- ' + note)] : []),
    '', '## 計算口徑與來源', '', ruleset.anchor, ruleset.leapBirth, ruleset.annual, ruleset.combination, ...ruleset.sources,
  ].join('\n');
}

const tints = { red: '#efdcd8', white: '#eeeae2', blue: '#d9e6ef', yellow: '#f1e5bd' };

/** @param {Share} share */
function png(share) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器無法產生圖片。');
  ctx.fillStyle = '#e7dfcd';
  ctx.fillRect(0, 0, 1200, 900);
  ctx.fillStyle = '#fbf8ef';
  ctx.fillRect(24, 24, 1152, 852);
  ctx.fillStyle = '#284336';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText('Dreamspell', 76, 114);
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('ORACLE LAB', 969, 106);
  ctx.font = '25px sans-serif';
  ctx.fillText(share.nickname ?? (share.natal ? '出生印記' : '當日印記'), 77, 157, 1046);
  ctx.fillStyle = tints[share.main.color];
  ctx.fillRect(76, 193, 1048, 170);
  ctx.fillStyle = '#284336';
  ctx.font = 'bold 51px sans-serif';
  ctx.fillText(kinLabel(share.main), 104, 272, 1000);
  ctx.font = '26px sans-serif';
  ctx.fillText(`${share.wave.name}波符 · 第 ${share.wave.day} 日`, 105, 322);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('五方神諭', 77, 425);
  oracleRoles.forEach(({ id, name }, index) => {
    const node = share.oracle[id];
    const x = 77 + index * 211;
    ctx.fillStyle = tints[node.color];
    ctx.fillRect(x, 451, 201, 135);
    ctx.fillStyle = '#284336';
    ctx.font = '21px sans-serif';
    ctx.fillText(name, x + 14, 485);
    ctx.font = 'bold 27px sans-serif';
    ctx.fillText('Kin ' + node.kin, x + 14, 528);
    ctx.font = '19px sans-serif';
    ctx.fillText(node.label, x + 14, 561, 174);
  });
  const moon = share.day.moon ? `${share.day.moon.name} · 第 ${share.day.moon.day} 日` : share.day.special;
  ctx.fillStyle = '#284336';
  ctx.font = '25px sans-serif';
  ctx.fillText(`十三月亮曆 · ${moon}${share.day.date ? ' · ' + share.day.date : ''}`, 77, 650, 1047);
  ctx.fillText(`查詢日 ${kinLabel(share.day.signature)} · 年主 ${kinLabel(share.day.yearBearer)}`, 77, 701, 1047);
  if (share.annual) ctx.fillText('個人年 ' + kinLabel(share.annual.signature), 77, 752, 1047);
  if (share.pair) ctx.fillText('雙人合 Kin · ' + kinLabel(share.pair.combined), 77, 803, 1047);
  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** @param {Snapshot} snapshot @param {AbortSignal} signal */
export function openDreamspellExport(snapshot, signal) {
  const choices = { includeDate: false, includeNames: false };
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
        const share = makeDreamspellShare(snapshot, choices);
        if (format === 'ai') {
          const question = topic.input.value.trim();
          await navigator.clipboard.writeText('請依這份現代 Dreamspell 資料解說印記、波符、五方神諭及已選的歲運或雙人對照。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const payload = format === 'png' ? await png(share) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(payload, `oracle-lab-dreamspell.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? 'Dreamspell 解說資料已複製。' : 'Dreamspell 資料已匯出。');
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
  const dialog = openDialog({ title: '匯出 Dreamspell', signal, content: el('div', { class: 'dialog-body maya-export' },
    checkbox('包含查詢日期及起算日期', false, (checked) => { choices.includeDate = checked; }),
    snapshot.person ? checkbox('包含生辰卡暱稱', false, (checked) => { choices.includeNames = checked; }) : null,
    topic.node, error, el('div', { class: 'inline-tools' }, ...actions)) });
}
