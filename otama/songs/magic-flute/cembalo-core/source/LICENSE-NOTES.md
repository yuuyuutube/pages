# 來源與授權紀錄：MAGIC FLUTE — CEMBALO CORE（大鍵琴 J-core，180 BPM，合成小提琴主奏）

## 原曲

- Wolfgang Amadeus Mozart（1756–1791），歌劇《魔笛》（Die Zauberflöte）K. 620，第 14 曲詠嘆調〈Der Hölle Rache kocht in meinem Herzen〉，1791 年。
- 作曲者過世已超過 70 年，作品屬於公有領域。本改編沒有使用歌詞。

## 樂譜

| 項目 | 內容 |
|---|---|
| 來源 | The Mutopia Project，<https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=266> |
| 編號 | Mutopia-2013/03/24-266 |
| 製譜 | Deborah Lowrey（LilyPond 2.14.2） |
| 依據版本 | J. L. Peters 1875、C. F. Peters（年份不明，檔頭寫 18??）、Lee & Walker 1870、North & Co. 1879 |
| 授權 | Public Domain（檔頭 `copyright = "Public Domain"`，<http://creativecommons.org/licenses/publicdomain>） |
| 下載日期 | 2026-12-23 |
| 本套件收錄 | `original-score.mid`：下載壓縮檔內的 `MF14-ArieScore.mid`（管弦樂與女高音），未修改 |

使用方式：`queen.mjs` 每次渲染時從 `original-score.mid` 讀出女高音、第一小提琴應答與低音提琴動機，與寫死的逐音檢查碼比對；
逐拍和聲表也與管弦樂各聲部的音和低音比對。任何一項不一致就停止渲染。

## 使用的小節與改動

- 使用（依樂曲順序）：第 1–2（兩次）、3–10、13–16、22–23、24–32、52–53、58–61、64–68、69–72、73–79、80–82、85–87、88–91、34、35–43、92–99 小節，共 80 小節。
- 順序：照原曲，只把第二次斷奏花腔（第 34–43 小節）移到第 91 小節之後當高潮。
- 移調：全曲低大三度（D 小調 → Bb 小調），主旋律 C#4–C#6。
- 節奏：第 80–82 小節時值加倍；第 90 小節的長音縮短，接到第 34 小節；第 61 小節最後的弱起音刪除（後面改接第 64 小節）。
- 和聲：第 43 小節後半由 F 大調改為 D 小調（原調）；其餘和弦取自原曲管弦樂。
- 新寫：最後一小節的主音 Bb4 長音；鼓組、銅管對位、大鍵琴音型。
- 倚音（acciaccatura）放在拍點前的 32 分音符，與 MIDI 相同位置（11.54 整理為 11.5 個十六分音符）。

## 校訂：第 31 小節第一個音（A5 → C6，原調）

Mutopia 的 MIDI 與 LilyPond 檔為 A5。以下兩份公有領域的鋼琴聲樂譜都印成 **C6**，也與平行的第 42 小節相同，因此本編曲採用 C6。

| 版本 | 位置 | 判讀 |
|---|---|---|
| Collection Litolff No. 11，Henry Litolff's Verlag（Braunschweig）；館藏著錄 1896 年。Internet Archive `diezauberflteope00moza` | 樂譜第 100 頁（影像 n101），放大檢視 | 第 30 小節 A5 F5 A5 C6…；第 31 小節 **C6** F5 A5 C6…，伴奏同為 F–A–C |
| Edition Peters 7794；館藏著錄 1893 年。Internet Archive `diezauberflteilf00moza` | 樂譜第 97 頁（影像 n104），放大檢視 | 第 31、42 小節第一個音皆為 **C6**；第 30、41 小節為 A5 |

- 只在瀏覽器上檢視掃描頁，沒有下載，也沒有把影像放進套件。兩份都是後世的鋼琴聲樂譜，不是作曲者手稿或原典版；兩者是否同源未查證。
- `original-score.mid` 維持原檔。校訂寫在 `queen.mjs` 的 `CORRECTIONS`，會先確認原音是 A5 才套用。三份草稿仍是 A5。
- 其他花腔小節只以整頁檢視抽查（第 24–29、35–40 小節），沒有發現不同；未逐音核對。
- 製譜者在檔案註解中說明，所依據的舊版印刷有錯誤與缺漏，她已盡量修正。

## 音訊與音色

- 全部音訊由 Repository 內的合成引擎（`tools/remix`，音色引擎 `tools/remix/vendor/wc-audio.js`）以 Web Audio 離線合成。
- 沒有使用任何錄音、人聲取樣、SoundFont、Loop、AI 音樂生成工具、商業 MIDI 或其他音樂遊戲的音樂。
- 音色：專案自有配方、本曲 `source/arrangement.mjs` 與 `source/violin.mjs`（主奏小提琴）內的自訂配方，與使用者自有的 WILD COMPOSER 音色庫。完整清單見 `credits.json`。
