# 來源與授權紀錄：SWAN LAKE — SWAN TRANCE

## 原曲

- Pyotr Ilyich Tchaikovsky（1840–1893），芭蕾舞劇《天鵝湖》Op. 20（1875–76）；組曲 Op. 20a 第 1 曲〈場景〉（Scène）。
- 作曲者過世已超過 70 年，作品屬於公有領域。

## 樂譜

| 項目 | 內容 |
|---|---|
| 來源 | IMSLP，<https://imslp.org/wiki/Swan_Lake_(suite),_Op.20a_(Tchaikovsky,_Pyotr)> |
| 檔案 | IMSLP917974：`PMLP59697-Swan_Lake_Suite_Op20a.zip`（Engraving files, .XML, Dorico），上傳日期 2024/6/6 |
| 製譜 | Eugene Gajewski，2024（Dorico 新打譜的組曲總譜） |
| 授權 | Creative Commons Zero 1.0（<https://creativecommons.org/publicdomain/zero/1.0/>）；MusicXML 檔內 `<rights>` 為「Public Domain CC0」 |
| 下載日期 | 2026-12-14（由使用者手動下載，IMSLP 下載需要人機驗證） |
| 本套件收錄 | `original-scene.mxl`：zip 內的「01 Flow 1」（第 1 曲〈場景〉），未修改 |

使用方式：`swan.mjs` 在每次渲染時用 `tools/remix/musicxml.mjs` 讀取 `original-scene.mxl` 的雙簧管 I，取出第 2–9 小節（主題 A）
與第 10–19 小節（主題 B），並與寫死的檢查碼逐音比對，不一致就停止。
和聲（每拍一個和弦）由打譜檔各聲部的音整理，寫在 `swan.mjs`。

## 音訊與音色

- 全部音訊由 Repository 內的合成引擎（`tools/remix`，音色引擎 `tools/remix/vendor/wc-audio.js`）以 Web Audio 即時合成。
- 沒有使用任何錄音、取樣、SoundFont、Loop、AI 音樂生成工具、商業 MIDI 或其他音樂遊戲的音樂。
- 音色：專案自有配方（`tools/remix/instruments.mjs`）與使用者自有的 WILD COMPOSER 音色庫。完整清單見 `credits.json`。
