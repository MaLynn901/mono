# 套件更新與漏洞修補紀錄

本紀錄保留套件變更、查核與修補歷程；目前的完整相依版本與最新查核結果見 [套件安全查核報告](./package.md)。日期均為台北時間。過去的操作未逐項保存時間，因此不推測具體時分。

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
