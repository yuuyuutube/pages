# Wild Composer 公開網站

公開入口：https://yuuyuutube.github.io/pages/wild-composer/

本目錄完整保留 `yuuyuutube/wild-composer` 的 `gh-pages` 已發布產物（來源 commit：`3508809cfaf84af49b9ec52f231fc00c59a070aa`），包含根目錄入口、Claude、Codex、Codex Lite、Academy 與試聽資產。分享網址與舊站絕對路徑已改為 `/pages/wild-composer/`。

不依賴原 repo 的可見度，來源 repo 改為私密後仍可使用本網站。此發布沒有修改來源 repo、目前開發分支或 pages 首頁。

## 後續更新

先在來源 repo 產生／確認新的正式發布產物，再將完整公開檔案同步到此目錄，保留目錄結構、音檔、作品資料與 `.nojekyll`。重新將 `https://yuuyuutube.github.io/wild-composer/` 及根相對路徑 `/wild-composer/` 改成此站新網址；檢查主入口與各作品、試聽頁後 commit、push pages main。不要直接把尚未建置的開發分支覆蓋到這裡。

此次遷移核對全部 35 個 HTML 頁面的本地引用，沒有缺漏。瀏覽器存檔仍依各作品原有機制運作；發布檔不包含使用者本機存檔。

## CLAUDE LITE

`claude-lite/` 是 `yuuyuutube/wild-composer` 的 `claude/lite` 建置結果（`npm run build` 的 `dist/`）。來源 commit 與共用程式的雜湊記在 `claude-lite/build-info.json`。更新時整個資料夾換成新的 `dist/`。

2026-12-25 起是從頭重做的 v2，素材試聽室在 `claude-lite/lab.html`。作品存在新的瀏覽器資料庫，舊版作品沒有搬移，也沒有刪除。

## CLAUDE 05 MELODY GARDEN

`claude/05-melody-garden/` 自 2026-12-25 起是從頭重做的 v2（wild-composer `fdc6358` 的 `claude/05-melody-garden`，`npm run build` 的 `dist/`）。新版用自己的瀏覽器資料庫，舊版作品沒有搬移，也沒有刪除。

## CLAUDE 06 SOUND SCULPTURE、07 BASS WEAVER、08 MELODIC DIALOGUE

`claude/06-sound-sculpture/`、`claude/07-bass-weaver/`、`claude/08-melodic-dialogue/` 是 wild-composer `a2723bb` 各工具 `npm run build` 的 `dist/`。同一次也更新了 01–05 與 CLAUDE LITE，因為它們共用 01 的聲音程式。

聽測包與測試報告留在來源 repo，沒有放到公開網站。更新 01–05 時，請保留各資料夾裡的 `evaluation/`。
