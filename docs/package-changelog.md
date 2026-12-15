# 套件更新與漏洞修補紀錄

## 2026-12-15：新增測試覆蓋率工具

- 新增 `@vitest/coverage-v8` 5.1.2，並在根工作區加入既有 `fake-indexeddb` 6.2.9 供網頁測試使用；更新 lockfile。
- `pnpm audit --json` 查核 809 個相依套件，各嚴重程度均為 0；Snyk 依既定安排暫停，未執行掃描。
- 本機覆蓋率測試 31 項通過，產生 LCOV；SonarQube Quality Gate 以實際雲端分析結果為準。

## 2026-12-08：新增 IndexedDB 共用套件

- 新增 `@repo/indexeddb`，以 `idb` 8.0.4 提供 IndexedDB Promise API；新增 `fake-indexeddb` 6.2.9 作為開發測試相依，web 加入 workspace 套件與筆記範例。
- 更新 `pnpm-lock.yaml` 並執行 `pnpm audit --json`：801 個相依套件，各嚴重程度均為 0。Snyk 依既定安排暫停，未執行 Snyk 重查；既有 Snyk 風險持續追蹤。
- 本機 workspace Vitest、Jest、ESLint、型別檢查及建置均通過；Playwright 11 項通過，含筆記重新載入後讀取與刪除。原 Playwright 啟動流程遇到既有 Vite 開發程序鎖定，故重用該程序執行瀏覽器測試；未停止既有服務。

## 2026-12-08：更新 Babel core

- 根據 Dependabot PR #21，將 `@babel/core` 從 7.29.16 更新至 7.29.17，並同步 lockfile；確認安裝後的解析版本。
- pnpm 9.6.0 `pnpm audit --json` 回報 798 個相依套件，各嚴重程度均為 0；Snyk 依使用者要求暫停，未執行重查。更新後完整測試結果以 PR CI 為準。

## 2026-12-08：更新 Babel preset-env

- 根據 Dependabot PR #20，將 `@babel/preset-env` 從 7.29.14 更新至 7.29.17，並同步 lockfile；確認安裝後的解析版本。
- pnpm 9.6.0 `pnpm audit --json` 回報 806 個相依套件，各嚴重程度均為 0；Snyk 依使用者要求暫停，未執行重查。更新後完整測試結果以 PR CI 為準。

## 2026-12-08：更新 i18next

- 根據 Dependabot PR #19，將 `i18next` 從 27.2.10 更新至 27.2.11，並同步 lockfile；確認安裝後的解析版本。
- pnpm 9.6.0 `pnpm audit --json` 回報 811 個相依套件，各嚴重程度均為 0；Snyk 依使用者要求暫停，未執行重查。更新後完整測試結果以 PR CI 為準。

## 2026-12-08：更新 Cesium

- 根據 Dependabot PR #18，將 `cesium` 從 1.148.0 更新至 1.148.1，並同步 lockfile；確認安裝後的解析版本。
- pnpm 9.6.0 `pnpm audit --json` 回報 811 個相依套件，各嚴重程度均為 0；Snyk 依使用者要求暫停，未執行重查。更新後完整測試結果以 PR CI 為準。

## 2026-12-08：更新 Babel TypeScript preset

- 根據 Dependabot PR #17，將 `@babel/preset-typescript` 從 7.29.16 更新至 7.29.17，並同步 lockfile；重新安裝後確認解析版本。
- pnpm 9.6.0 `pnpm audit --json` 回報 811 個相依套件，各嚴重程度均為 0；Snyk 依使用者要求暫停，未執行重查。更新後完整測試結果以 PR CI 為準。

本紀錄保留套件變更、查核與修補歷程；目前的完整相依版本與最新查核結果見 [套件安全查核報告](./package.md)。日期均為台北時間。過去的操作未逐項保存時間，因此不推測具體時分。

## 2026-12-08：修補 undici 傳遞相依漏洞

- [修補前 Snyk CI](https://github.com/MaLynn901/mono/actions/runs/47977369047)在 `jsdom@31.0.1 → undici@8.14.0` 回報 3 項 Critical、8 項 High 和 3 項 Medium；來源為測試環境，未確認應用程式可利用路徑。
- 將 `jsdom>undici` 覆寫為 `^8.14.1`，更新 lockfile 至 8.14.1；此版本符合 jsdom 原宣告範圍。修補與公告詳見 [套件安全查核報告](./package.md)。
- 修補後 `pnpm audit --json` 查核 791 個相依套件，未回報漏洞；Snyk 及 CI 重查結果見 [PR #6](https://github.com/MaLynn901/mono/pull/6)。更新 jsdom 時應評估是否仍需保留覆寫。
- [Snyk 重查](https://github.com/MaLynn901/mono/actions/runs/47978237768)未再回報 undici，高與嚴重項目均為 0；剩餘 6 項 Medium（picomatch、Leaflet、protobufjs 各出現兩次）只發出警告。protobufjs 公告目前無修補版，後續措施見安全查核報告。
- 本機 workspace 測試、Jest、ESLint、型別檢查及建置通過；瀏覽器測試由 GitHub CI 驗證。

## 2026-12-03：本機 Snyk 重查與防護驗證

- 本機使用 Snyk CLI v1.1309.0 掃描 11 個專案（含 1 個本機建置產物），回報 4 項中度問題：picomatch 與 Leaflet 各重複出現在兩個專案。首次嘗試回傳 HTTP 400，登入後重試取得上述結果；查核未通過。
- 兩套件目前皆無 Snyk 所列的官方修補版本；維持 picomatch 的上游回補以及 Leaflet 的純文字 popup 防護，未隱藏掃描警告，也未變更套件版本。
- 擴充 picomatch 兩版本的快速／一般解析、各種換行字元和一般路徑測試；新增實際顯示 Leaflet popup 的惡意 HTML 與一般文字測試。地圖套件測試、Jest、地圖套件 ESLint 與型別檢查均通過。
- 後續追蹤上游發布，升級後重新掃描；直接使用 Leaflet 字串 HTML API 的呼叫端仍需自行確保內容安全。

## 2026-12-03：Snyk 修補後重查

- [GitHub Actions 掃描](https://github.com/MaLynn901/mono/actions/runs/47018399505)以修補後的套件清單、lockfile 與補丁為範圍，掃描 10 個專案，回報 4 項中度問題，分別是 picomatch 與 Leaflet 各在兩個專案出現。Snyk 步驟因發現問題而失敗。
- `uri-js` 的 3 則先前公告未再出現。picomatch 即使已回補上游補丁仍被標示；Leaflet 尚無官方修補版，應使用已新增的純文字 popup helper。追蹤兩者上游修補版本。
- 掃描快照不是完整工作目錄，其 CI 測試工作失敗不代表目前完整應用程式的測試結果；實際測試結果見下方修補紀錄。

## 2026-12-03：處理 Snyk 相依套件漏洞

- 將 `picomatch` 2.3.2 與 4.0.7 回補上游 globstar 換行修正，透過 pnpm patchedDependencies 套用，新增兩版本的攻擊字串與一般匹配測試；上游發版後應升級並移除補丁。套件版本號不變，Snyk 可能仍然回報。
- 將 AJV 使用的 `uri-js` 4.4.1 覆寫為 `fast-uri` 4.2.4；lockfile 已無 uri-js。驗證 ESLint 與相對 JSON Schema 參照，其他 URI 用法仍須留意相容性；後續應追蹤上游更新並評估移除覆寫。
- Leaflet 1.9.4 無官方修補版，新增純文字 popup helper 與 XSS 字串測試，web 範例已使用；Leaflet 原始字串 API 仍可能將不可信內容解析為 HTML。
- 更新 lockfile 並執行 `pnpm audit --json`：791 個相依套件、各嚴重程度均為 0；Snyk 資料庫不同，重查結果見上節。
- **驗證**：隔離副本以 frozen lockfile 安裝後執行 workspace Vitest、Jest（含新增安全測試）、ESLint、TypeScript 型別檢查與建置，均通過；替換 `uri-js` 後再次通過測試、ESLint、型別檢查及建置。建置仍提示部分輸出檔案大於 500 kB。

## 2026-12-03：web 套件實作展示

- `apps/web` 加入 `@repo/i18n`、`@repo/map`、`@repo/mqtt`、`@repo/rabbitmq-mqtt` 與 `@repo/websocket` workspace 相依，展示各套件功能。
- 新增開發工具 `vite-plugin-static-copy` 4.1.1，以供應 Cesium 所需資源。執行 `pnpm audit --json` 回報 791 個相依套件，各嚴重程度均為 0。

## 2026-12-02：新增 i18n 與遠端翻譯更新

- 新增 `@repo/i18n`，使用 i18next 27.2.10 與 react-i18next 18.0.3；支援本地翻譯、語言切換及從遠端 JSON 手動重新整理翻譯。
- `pnpm audit --json` 回報 780 個相依套件、各嚴重程度均為 0；測試涵蓋語言切換、React 更新、遠端失敗保留文字及並行請求順序。

## 2026-12-02：修補 glob 與 minimatch 漏洞

- **背景**：加入 Jest 與其 Babel 工具後，`pnpm audit` 回報 6 項中度漏洞，涉及 `glob`、`minimatch` 的 4 則公告；受影響套件經 Jest／babel-jest 的傳遞相依鏈引入。
- **版本變更**：以 `code/package.json` 的 pnpm overrides 將 `glob` 10.5.0、13.0.7 升至 14.0.6，並將 `minimatch` 9.0.9、10.2.6 升至 11.0.10；同步更新 `code/pnpm-lock.yaml`。這些是傳遞相依套件的版本覆寫，並非直接升級 Jest。
- **公告**：[GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249)、[GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)、[GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4)、[GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c)。
- **修補後查核**：`pnpm audit --json` 回報 776 個相依套件、各嚴重程度均為 0。這是查核當下的結果，並非對未知漏洞的保證。
- **驗證**：Vitest、Jest、Jest coverage、Playwright Chromium、ESLint、TypeScript 型別檢查、建置與 `pnpm install --frozen-lockfile --offline` 均通過；亦檢查 `minimatch` 的特殊字元及一般 glob 匹配行為。
- **後續**：兩項 overrides 跨主要版本，現有驗證無法涵蓋所有用法。更新 Jest 與上游依賴時，應重新檢查相容性、執行測試並評估移除 overrides。

## 2026-12-02：新增前端測試工具

- 新增 Jest 30.5.2、babel-jest 30.5.2、MSW 3.0.8、Playwright 1.65.2，以及 Jest 使用的 Babel 7 轉換套件；原有 Vitest、React Testing Library、user-event 和 jsdom 保留。
- 加入 Jest TypeScript、MSW API 模擬及 Playwright 瀏覽器互動範例，並在 CI 設定測試步驟。
- 新增後的查核回報 784 個相依套件、6 項中度漏洞；修補結果見本頁上一節。

## 2026-12-02：新增地圖套件

- 新增 `@repo/map`，使用 MapTiler SDK 5.0.0、Cesium 1.148.0、Leaflet 1.9.4 及 Leaflet 型別 1.9.23；加入各套件入口與測試。
- 新增後的查核回報 438 個相依套件，未回報已知漏洞。

## 2026-12-02：新增即時通訊套件

- 新增 `@repo/websocket`、使用 MQTT.js 5.17.0 的 `@repo/mqtt`，以及基於 MQTT over WebSocket 的 `@repo/rabbitmq-mqtt`。
- 完成三個 workspace 後的查核回報 378 個相依套件，未回報已知漏洞。測試採模擬或離線方式，未連接實際 RabbitMQ broker。

## 2026-12-02：新增 ESLint 與初始查核

- 初始化 Turborepo、Vite、React、TypeScript 與共用 UI 套件；初次查核回報 62 個相依套件，未回報已知漏洞。
- 新增 ESLint 與 React／TypeScript 規則後，查核回報 198 個相依套件，未回報已知漏洞。
- 後續加入 Tailwind CSS、MUI、TanStack Query 與 Zod，查核回報 282 個相依套件，未回報已知漏洞。
- 新增 Vitest、React Testing Library 與 jsdom 測試後，查核回報 336 個相依套件，未回報已知漏洞。
