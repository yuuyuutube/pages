# 來源與授權紀錄：HALL OF THE MOUNTAIN KING — TROLL RUN

## 原曲

- Edvard Grieg（1843–1907），《皮爾金》（Peer Gynt）配樂，1875；第一號組曲 Op. 46 第 4 曲〈山大王的大廳〉。
- 作曲者過世已超過 70 年，作品屬於公有領域。

## 樂譜

| 項目 | 內容 |
|---|---|
| 來源 | The Mutopia Project，<https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1888> |
| 編號 | Mutopia-2013/12/07-1888（鋼琴版，作曲者自行改編） |
| 底本 | The University Society, 1918（IMSLP 掃描） |
| 製譜 | Coyau，LilyPond 2.16.1 |
| 授權 | Public Domain（<http://creativecommons.org/licenses/publicdomain/>） |
| 下載日期 | 2026-12-14 |
| 檔案 | `original.mid`、`original.ly`、`original-a4.pdf`、`mutopia-piece-info.html`（下載時的作品頁面） |

使用方式：主題（原曲第 1–4、9–12 小節）寫在 `grieg.mjs`，每次渲染時與 `original.mid` 的右手逐音比對，不一致就停止。
和聲、左手低音型（第 1–16 小節的 B–F# 斷奏、第 49 小節起的下行音階）與尾聲（第 73–88 小節）依原譜改編。

## 音訊與音色

- 全部音訊由 Repository 內的合成引擎（`tools/remix`，音色引擎 `tools/remix/vendor/wc-audio.js`）以 Web Audio 即時合成。
- 沒有使用任何錄音、取樣、SoundFont、Loop、AI 音樂生成工具、商業 MIDI 或其他音樂遊戲的音樂。
- 音色：專案自有配方（`tools/remix/instruments.mjs`）、使用者自有的 WILD COMPOSER 音色庫，以及本曲在 `arrangement.mjs` 新增的 Reese 低音配方。完整清單見 `credits.json`。
