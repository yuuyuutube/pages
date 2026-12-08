import { placeLabel } from '../../core/places.js';
import { saveExport } from '../../core/result-export.js';
import { button } from '../../ui/buttons.js';
import { openDialog } from '../../ui/dialog.js';
import { el } from '../../ui/dom.js';
import { checkbox, field } from '../../ui/fields.js';
import { announce } from '../../ui/feedback.js';
import { paintBodygraph } from './bodygraph.js';
import { authorities, bodyNames, centerData, definitions, profileLines, streams, types } from './data.js';

/** @typedef {import('../../core/contracts.js').Profile} Profile */
/** @typedef {import('../../core/contracts.js').ExportPrivacy} ExportPrivacy */
/** @typedef {import('./engine.js').HumanDesignResult} HumanDesignResult */
/** @typedef {ReturnType<typeof makeShare>} Share */

/** @param {HumanDesignResult} result @param {number} selected @param {Profile} profile @param {ExportPrivacy} flags */
export function makeShare(result, selected, profile, flags) {
  const { solar, range, candidates, ...metadata } = result;
  const original = profile.birth;
  const includeInstants = flags.includeBirthDate && flags.includeBirthTime && flags.includeBirthPlace;
  return {
    ...metadata, selected: selected + 1,
    includedBirthDetails: {
      ...(flags.includeNickname ? { nickname: profile.nickname } : {}),
      ...(flags.includeBirthDate ? { date: original.date, solar } : {}),
      ...(flags.includeBirthTime ? { time: original.time, ...(range ? { range } : {}) } : {}),
      ...(flags.includeBirthPlace ? { place: original.place } : {}),
    },
    charts: candidates.map(({ example, chart, sampleCount }) => {
      const { designEpoch, ...data } = chart;
      return {
        ...data, sampleCount,
        ...(includeInstants ? { birthUtc: new Date(example).toISOString(), designUtc: new Date(designEpoch).toISOString() } : {}),
      };
    }),
  };
}

/** @param {Share} share */
function markdown(share) {
  return [
    '# 人類圖', '', `- ${share.ruleset.zodiac} · ${share.ruleset.lunarNodes}`, `- ${share.ruleset.design}`, `- ${share.ruleset.mandala}`,
    `- 引擎 ${share.engine.version} · ${share.ephemeris.id} ${share.ephemeris.version}`, '',
    '## 經允許匯出的生辰欄位', '', '    ' + JSON.stringify(share.includedBirthDetails), '',
    ...share.charts.flatMap((chart, index) => {
      const type = types[chart.type];
      const authority = authorities[chart.authority];
      return [
        `## ${share.completeness === 'complete' ? '人類圖' : '候選圖 ' + (index + 1)}${index + 1 === share.selected ? '（目前查看）' : ''}`, '',
        `- 類型 ${type.name} · 策略 ${type.strategy}`, `- 權威 ${authority.name} · ${authority.text}`,
        `- 人生角色 ${chart.profile.join('/')} · ${chart.profile.map((line) => profileLines[line - 1]).join('／')}`,
        `- 定義 ${definitions[chart.groups.length]}`,
        `- 非自己主題 ${chart.notSelfTheme} · 標誌 ${chart.signature}`,
        `- 輪迴交叉 ${chart.incarnationCross.name}（${chart.incarnationCross.gateCode}）`,
        `- 已定義中心 ${chart.definedCenters.map((id) => centerData[id].name).join('、') || '無'}`,
        `- 已定義通道 ${chart.definedChannels.map(({ key }) => key).join('、') || '無'}`,
        ...(chart.birthUtc && chart.designUtc ? [`- 出生 UTC ${chart.birthUtc} · 設計 UTC ${chart.designUtc}`] : []),
        '', ...(['personality', 'design']).flatMap((key) => {
          const stream = /** @type {'personality' | 'design'} */ (key);
          return [`### ${streams[stream]}`, '', ...chart[stream].map(({ id, gate, line, longitude, nearBoundary }) =>
            `- ${bodyNames[id]} · 閘門 ${gate}.${line} · 黃經 ${longitude.toFixed(4)}°${nearBoundary ? ' · 接近爻界' : ''}`), ''];
        }),
      ];
    }),
    '## 注意事項', '', ...share.warnings.map((warning) => '- ' + warning), '- 解說屬人類圖體系中的詮釋。', '',
    '## 來源', '', ...share.ruleset.sources, '',
  ].join('\n');
}

/** @param {Share} share @param {HumanDesignResult} result */
function png(share, result) {
  const chart = result.candidates[share.selected - 1].chart;
  const output = /** @type {HTMLCanvasElement} */ (document.createElement('canvas'));
  output.width = 1800;
  output.height = 1660;
  const ctx = output.getContext('2d');
  if (!ctx) throw new Error('這個瀏覽器暫時無法產生圖片。');
  ctx.scale(2, 2);
  ctx.fillStyle = '#e8e4dc';
  ctx.fillRect(0, 0, 900, 830);
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(16, 16, 868, 798);
  ctx.fillStyle = '#403330';
  ctx.font = 'bold 37px sans-serif';
  ctx.fillText('人類圖', 38, 70);
  ctx.font = '18px sans-serif';
  ctx.fillText(`${types[chart.type].name} · ${authorities[chart.authority].name} · ${chart.profile.join('/')} · ${definitions[chart.groups.length]}`, 40, 105);
  const { nickname, solar, time, place } = share.includedBirthDetails;
  const details = [nickname, solar, time && time.precision !== 'unknown' ? time.value : '',
    placeLabel(place)].filter(Boolean);
  if (details.length) ctx.fillText(details.join('　/　'), 40, 135, 825);
  ctx.save();
  ctx.translate(58, 145);
  ctx.scale(.89, .89);
  paintBodygraph(ctx, chart);
  ctx.restore();

  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#51446f';
  ctx.fillText('人格', 645, 172);
  ctx.fillStyle = '#a3534b';
  ctx.fillText('設計', 767, 172);
  for (const [index, personal] of chart.personality.entries()) {
    const design = chart.design[index];
    const y = 206 + 36 * index;
    ctx.fillStyle = index % 2 ? '#fbfaf6' : '#f1eae0';
    ctx.fillRect(518, y - 22, 340, 30);
    ctx.fillStyle = '#403330';
    ctx.font = '16px sans-serif';
    ctx.fillText(bodyNames[personal.id], 530, y);
    ctx.fillText(`${personal.gate}.${personal.line}`, 645, y);
    ctx.fillText(`${design.gate}.${design.line}`, 767, y);
  }
  ctx.font = '16px sans-serif';
  ctx.fillText(`策略 · ${types[chart.type].strategy}`, 526, 682);
  ctx.fillText(`已定義通道 · ${chart.definedChannels.length}`, 737, 682);
  ctx.fillText(`非自己主題 · ${chart.notSelfTheme}　　標誌 · ${chart.signature}`, 526, 705, 332);
  ctx.fillText(`輪迴交叉 · ${chart.incarnationCross.name}`, 526, 728, 332);
  ctx.fillText(chart.incarnationCross.gateCode, 526, 750);
  const caption = share.completeness === 'candidates' ? `候選圖 ${share.selected}／${share.charts.length}` : share.ruleset.zodiac;
  ctx.fillText(`${caption} · ${share.ruleset.lunarNodes}`, 40, 778);
  ctx.fillText('ORACLE LAB', 727, 778);

  return /** @type {Promise<Blob>} */ (new Promise((resolve, reject) =>
    output.toBlob((blob) => blob ? resolve(blob) : reject(new Error('分享圖片產生失敗。')), 'image/png')));
}

/** @param {HumanDesignResult} result @param {number} selected @param {Profile} profile @param {AbortSignal} signal */
export function openHumanDesignExport(result, selected, profile, signal) {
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
          await navigator.clipboard.writeText('請根據以下人類圖資料說明它在該體系中的含義，保留出生時間取樣與閘線臨界的不確定性。'
            + (question ? '\n我的問題：' + question : '') + '\n\n' + markdown(share));
        } else {
          const blob = format === 'png' ? await png(share, result) : new Blob(
            [format === 'md' ? markdown(share) : JSON.stringify(share, null, 2)],
            { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'application/json' });
          if (signal.aborted || !dialog.open) return;
          await saveExport(blob, `oracle-lab-human-design.${format}`);
        }
        if (!dialog.open) return;
        dialog.close();
        announce(format === 'ai' ? '人類圖解盤資料已複製。' : '人類圖資料已匯出。');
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
  const dialog = openDialog({ title: '匯出人類圖', signal,
    content: el('div', { class: 'dialog-body hd-export' },
      el('p', { class: 'hd-meta' }, '星體黃經仍可能用來推算生辰。分享前可先查看會包含的資料。'),
      ...choices.map(([key, label]) => checkbox(label, false, (checked) => { privacy[key] = checked; })),
      topic.node, error, el('div', { class: 'inline-tools' }, ...actions)) });
}
