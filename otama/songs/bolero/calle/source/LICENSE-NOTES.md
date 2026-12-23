# 來源與授權紀錄：BOLÉRO — CALLE（完整版）

## 原曲

- Maurice Ravel（1875–1937），〈波麗露〉（Boléro）M. 81，1928 年作曲，1929 年由 Durand 出版。
- 著作權狀態（整理自 `music-kit/SOURCES.md`，不是法律意見）：
  - 作曲者過世超過 70 年，在採「死後 70 年」的地區（台灣為死後 50 年）屬於公有領域。
  - 法國：2016 年進入公有領域。2024 年 6 月南泰爾法院判定拉威爾是唯一作者，駁回舞台設計師 Benois 後人主張的共同著作；
    該判決可上訴，SOURCES.md 勘查時沒查到上訴報導，本次製作沒有重新查證。
  - 美國：1929 年出版，依「出版後 95 年」推算已於 2025 年進入公有領域。
  - **正式發行前請維護者確認**：少數國家的保護期是死後 80 年或更長（例如西班牙對 1987 年以前過世的作者採 80 年、哥倫比亞 80 年、墨西哥 100 年），
    各國對舊作品的適用規則不同。以上國家只是舉例，本次沒有逐國查證。

## 樂譜

| 項目 | 內容 |
|---|---|
| 來源 | <https://github.com/nsceaux/Ravel_Bolero>，commit `e46e0da5b2518ac9c2521308351ce02c30a4b0da` |
| 製譜 | **Nicolas Sceaux**，2015–2016，LilyPond 打譜的管弦樂總譜（原編制，不是改編版） |
| 授權 | repo 的 `LICENSE` 是 Creative Commons Zero 1.0（<https://creativecommons.org/publicdomain/zero/1.0/>）。IMSLP 上同一版本標示 CC BY 4.0（<https://creativecommons.org/licenses/by/4.0/>），因此無論如何都標示打譜者，兩種授權都符合 |
| 下載日期 | 2026-12-23 |
| 本套件收錄 | `source/lilypond/`：`LICENSE`、`common.ily` 與用到的 11 個聲部 `.ily`，內容未修改 |

如需標示：樂譜打譜 Nicolas Sceaux（CC BY 4.0／CC0 1.0），經改編。

## 讀譜方式與檢查

- 電腦上沒有 LilyPond，因此寫了只處理這份打譜檔語法的小型讀取器（`lilypond-reader.mjs`），由 `extract-bolero.mjs` 抽出 `bolero-score.mjs`。
- 收錄的每個聲部都從頭讀到尾，所有小節線都落在 3/4 小節邊界，全曲 340 小節（降 E 調單簧管的檔案只到第 192 小節）。
- 主題 B：低音管、降 E 調單簧管（移調）、次中音薩克斯風（移調）換成實際音高後逐音相同（單簧管高八度）；終段另外輸入的旋律前 12 小節也相同。
- 主題 A：長笛與小號 I 逐音相同。這兩個聲部在打譜檔裡引用同一個巨集，所以只能證明移調與位置正確；另外輸入的五度平行聲部，每個起音位置都相同。
- 旋律與小鼓節奏有寫死的檢查碼，資料被改動時渲染會停止。重新檢查：`node songs/bolero/calle/source/extract-bolero.mjs`
- 沒有與 Durand 1929 年初版掃描譜逐音核對；打譜檔若有錯，這裡會跟著錯。

## 用了原曲的哪些部分、改了什麼

- 速度：開頭 ♩=72 是打譜檔 `notes/global.ily`（只讀取，未收錄在套件）標示的 Tempo di Bolero moderato assai；其後 83、95、109、126、144 的階梯加速是編曲者的設計，原曲沒有加速。
- 拍號：Solo 用原曲的 3/4，從 Barrio 第一拍（第 10 小節，0 起算）起改為 4/4。`song.json` 的 `timeSignature` 只能寫一個，填起始的 3/4；實際換拍以 `arrangement.mid` 與 `tempo-map.json` 為準。
- Solo：小鼓固定節奏（原曲第 1–2 小節）與主題 A 第 1–8 小節（原曲第 5–12 小節），音高、節奏、原音域都照原曲，沒有插入任何一拍。
- Barrio：主題 A 第 9–12、15–16 小節（原曲第 13–16、19–20 小節），高八度；略過原曲第 17–18 小節。
- Dembow：主題 B 第 1–8 小節（原曲第 41–48 小節，低音管的音移高八度）。
- Metales：主題 B 第 9–16 小節（原曲第 49–56 小節），再高八度。
- Calle 與 Breath：主題 A 第 1–6、7–8 小節（原曲第 5–12 小節），高八度。
- Mambo：終段第 327–334 小節（E 大調），照打譜檔的音高；開頭加上第 326 小節最後的 B5 當弱起。
- Derrumbe：第 335–336 小節長號 I 的滑音（原音高），第 339 小節第一小提琴的下行，第 340 小節收尾；略過第 337–338 小節（原曲為反覆）。
- Barrio 起的 4/4 段落：每小節只在較長的音裡插入一拍（插入點寫在 arrangement.mjs 每段 recast 的第二個參數），其他音的長度、先後與音高都未改。
- 小鼓三連音取自原曲小鼓第 1–2 小節，與 Dembow 節奏合併；Mambo 段把兩小節的原節奏時值放大一倍。
- 和聲：編曲者重新配置（見 arrangement.mjs 的和弦表），不是拉威爾的和聲；Mambo 段的 E–E–Bm 與第八小節的 G 參考原曲。第 339 小節簡化成 F 小三和弦。
- 低音、吉他、鋼鼓應答、鋼琴 Montuno、銅管切分與打擊樂型為編曲者新寫。

## 音訊與音色

- 全部音訊由 Repository 內的合成引擎（`tools/remix`，音色引擎 `tools/remix/vendor/wc-audio.js`）以 Web Audio 即時合成。
- 沒有使用任何錄音、取樣、SoundFont、Loop、AI 音樂生成工具、商業 MIDI 或其他人的〈波麗露〉改編。
- 音色：本曲自訂配方（`bo.` 開頭，寫在 `arrangement.mjs`）、專案音色與使用者自有的 WILD COMPOSER 音色庫。完整清單見 `credits.json`。

## 重新渲染

`tools/remix/export.mjs` 匯出的 MIDI 固定寫 4/4，`midi-to-data.mjs` 也只用第一個拍號算小節線。因此渲染後要再執行 `node songs/bolero/calle/source/fix-metre.mjs`，把 3/4 → 4/4 寫進 MIDI，並改正 tempo-map 與段落的小節編號。單獨重跑 `midi-to-data.mjs` 之後也要再執行一次。
