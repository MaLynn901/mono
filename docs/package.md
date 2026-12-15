# 套件安全查核

pnpm audit 查核日期：2026-12-15（台北時間）

完整歷程見 [套件更新與漏洞修補紀錄](./package-changelog.md)。

CI 的 `pnpm dependency audit` 根據 npm registry 回傳的漏洞資料掃描 lockfile，Moderate 顯示警戒、High／Critical 或工具失敗使工作失敗。它使用的資料與 Snyk 不同，不能視為 Snyk 重查；詳細操作見 [CI 說明](./ci.md)，追蹤與修補流程見 [修補管理](./patch-management.md)。此工作不自動更新本報告。

## Dependabot 更新查核快照：2026-12-08

以下各 PR 以當時 main 為基礎分別套用變更後的 lockfile，執行 pnpm 9.6.0 `pnpm audit --json`；各嚴重程度均為 0。這些是互相獨立、查核時尚未合併的快照，不代表多個更新合併後的結果；PR 更新或合併後須重新查核、確認直接版本並更新本報告與更新紀錄。各 PR 的套件測試、ESLint、型別檢查、建置和 CodeQL 當時皆通過，Snyk GitHub 整合因私人額度用盡取消，並未完成掃描。

| PR | 更新 | 查核時 PR commit |
| --- | --- | --- |
| [#17](https://github.com/MaLynn901/mono/pull/17) | @babel/preset-typescript 7.29.16 → 7.29.17 | `db1f0b75` |
| [#18](https://github.com/MaLynn901/mono/pull/18) | cesium 1.148.0 → 1.148.1 | `1581e5a1` |
| [#19](https://github.com/MaLynn901/mono/pull/19) | i18next 27.2.10 → 27.2.11 | `a04f79cc` |
| [#20](https://github.com/MaLynn901/mono/pull/20) | @babel/preset-env 7.29.14 → 7.29.17 | `48824a73` |
| [#21](https://github.com/MaLynn901/mono/pull/21) | @babel/core 7.29.16 → 7.29.17 | `950e44cb` |

## undici 漏洞修補：2026-12-08

[PR #6 修補前的 Snyk 掃描](https://github.com/MaLynn901/mono/actions/runs/47977369047)在 `jsdom@31.0.1 → undici@8.14.0` 回報 3 項 Critical、8 項 High 及 3 項 Medium；例如 [TLS 憑證驗證公告](https://security.snyk.io/vuln/SNYK-JS-UNDICI-23775807)與[跨來源驗證公告](https://security.snyk.io/vuln/SNYK-JS-UNDICI-23775810)。此路徑由開發測試環境引入，並未確認應用程式中可利用的呼叫路徑。

已將 `jsdom>undici` 限定為 `^8.14.1`，lockfile 解析至 8.14.1，符合 jsdom 原本的 `^8.12.3` 範圍及上述 Snyk 公告的修補版本；將來更新 jsdom 時應評估移除覆寫。修補後 `pnpm audit --json` 回報 791 個相依套件、各嚴重程度均為 0；Snyk 重查與各項 CI 結果以 [PR #6](https://github.com/MaLynn901/mono/pull/6) 最新執行為準。Snyk 與 pnpm 使用不同的漏洞資料，不能以 pnpm 的結果取代 Snyk 驗證。

[修補後 GitHub Snyk 重查](https://github.com/MaLynn901/mono/actions/runs/47978237768)未再回報 undici，回報 **0 Critical、0 High、6 Medium**；6 項為以下 3 則公告各在不同專案出現 2 次。Medium 警戒步驟發出警告，High／Critical 阻擋步驟通過。

- [picomatch](https://security.snyk.io/vuln/SNYK-JS-PICOMATCH-23050693)：已回補上游修正，版本號未變，Snyk 仍回報；持續追蹤正式修補版本。
- [Leaflet](https://security.snyk.io/vuln/SNYK-JS-LEAFLET-16427276)：使用純文字 popup helper 緩解不可信文字的風險；持續追蹤官方修補。
- [protobufjs](https://security.snyk.io/vuln/SNYK-JS-PROTOBUFJS-23786811)：`@repo/map → cesium → @cesium/engine → protobufjs@8.8.1`；公告稱目前沒有修補版。應避免使用不可信 JSON descriptor，追蹤上游修補並升級；尚未確認本專案存在該公告的可利用路徑。

## 本機 Snyk 重查與防護驗證：2026-12-03

使用已登入的本機 Snyk CLI v1.1309.0，在 `code` 執行 `snyk test --all-projects --dev --fail-fast`。掃描 11 個專案（包含本機建置產物中的 `apps/web/dist/cesium/ThirdParty/Workers/package.json`），回報 **4 項中度、0 項高或嚴重問題**；其中 picomatch 和 Leaflet 各在兩個專案出現。執行狀態碼為 1，Snyk 查核未通過；工具資料庫仍將這些版本列為受影響。第一次本機嘗試收到 HTTP 400、未產生掃描結果，登入後重試得到上述結果。

- `picomatch`：已使用 pnpm patchedDependencies 回補 [上游修正](https://github.com/micromatch/picomatch/commit/838c9d791cbd0e7c92e858f71ae38f6597416c09)，但版本號未變，Snyk 繼續回報。新增兩個版本的快速及一般解析測試，涵蓋 LF、CR、U+2028、U+2029、一般路徑及隱藏路徑；上游發布修補版本後應升級、移除補丁並重查。
- `leaflet`：1.9.4 無官方修補版。既有 `createTextPopupContent` 以 `textContent` 處理不可信文字；新增實際開啟 Leaflet popup 的測試，確認惡意標籤被顯示為文字且一般文字正常。這是特定呼叫端的緩解措施；Leaflet 原始 HTML 字串介面仍可被誤用，須持續追蹤上游並對其他呼叫端採用純文字或可信的 HTML 清理方式。

地圖套件測試、Jest 安全測試、地圖套件 ESLint 與型別檢查均通過；本次未變更套件版本。Snyk 未忽略任何問題，以上測試不代表掃描結果已清除。

## Snyk 修補後 GitHub 重查：2026-12-03

以目前的套件清單、lockfile 與補丁建立暫時掃描快照，使用 Snyk CLI v1.1309.0 的 `snyk test --all-projects --dev --fail-fast` 執行 [GitHub Actions 掃描](https://github.com/MaLynn901/mono/actions/runs/47018399505)。掃描 10 個專案，回報 **4 項中度問題、0 項高或嚴重問題**；4 項是以下 2 則公告在不同專案重複出現。由於仍有問題，Snyk 步驟以狀態碼 1 結束，未通過。

| 公告 | 專案中的回報 | 處理狀態 |
| --- | --- | --- |
| [SNYK-JS-PICOMATCH-23050693](https://security.snyk.io/vuln/SNYK-JS-PICOMATCH-23050693) | 根專案及 `@repo/web` 各 1 項 | 已回補上游修正，但版本號仍為 2.3.2／4.0.7，Snyk 繼續標示；追蹤上游正式發版。 |
| [SNYK-JS-LEAFLET-16427276](https://security.snyk.io/vuln/SNYK-JS-LEAFLET-16427276) | `@repo/web` 及 `@repo/map` 各 1 項 | Leaflet 1.9.4 尚無官方修補版；使用 `createTextPopupContent` 將不可信內容當作純文字顯示，直接使用 Leaflet HTML 字串 API 仍有風險。 |

先前的 3 則 `uri-js` 公告在此次掃描結果中未再出現；目前 lockfile 將該相依替換為 `fast-uri` 4.2.4。掃描針對套件依賴，並未驗證應用程式原始碼或判斷補丁能否消除所有可利用路徑。暫時快照僅包含套件清單、lockfile 和補丁，並非完整應用程式；該快照的其他 CI 測試工作失敗，不能用來判斷目前工作目錄的測試結果。

## 先前 Snyk 掃描紀錄：2026-12-03

先前的 [Snyk CI 執行](https://github.com/MaLynn901/mono/actions/runs/47015829955)針對 PR #3 的 main 基礎提交掃描 9 個專案，回報 **6 項問題：1 項高、5 項中**。以下是 5 則不同公告；`picomatch` 在兩個專案各被回報一次。這是歷史結果，與下方 pnpm audit 採用不同公告資料，不能將兩者的計數直接合併。

| 公告 | 嚴重程度與版本 | 相依路徑及建議 |
| --- | --- | --- |
| [SNYK-JS-PICOMATCH-23050693](https://security.snyk.io/vuln/SNYK-JS-PICOMATCH-23050693) | 中；2.3.2、4.0.7 | Jest → anymatch → picomatch；web → Vite → picomatch。已回補[上游修正](https://github.com/micromatch/picomatch/commit/838c9d791cbd0e7c92e858f71ae38f6597416c09)並驗證換行路徑與一般比對；版本號不變，Snyk 仍可能回報。追蹤正式版本後升級並移除補丁。 |
| [SNYK-JS-URIJS-19963963](https://security.snyk.io/vuln/SNYK-JS-URIJS-19963963) | 高；uri-js 4.4.1 | 原路徑 ESLint → ajv → uri-js；已覆寫為 fast-uri 4.2.4，lockfile 不再包含 uri-js，此次重查未回報。 |
| [SNYK-JS-URIJS-19963961](https://security.snyk.io/vuln/SNYK-JS-URIJS-19963961) | 中；uri-js 4.4.1 | 同上相依路徑；此次重查未回報。 |
| [SNYK-JS-URIJS-20341609](https://security.snyk.io/vuln/SNYK-JS-URIJS-20341609) | 中；uri-js 4.4.1 | 同上相依路徑；此次重查未回報。 |
| [SNYK-JS-LEAFLET-16427276](https://security.snyk.io/vuln/SNYK-JS-LEAFLET-16427276) | 中；leaflet 1.9.4 | `@repo/map` → leaflet；無官方修補版本。已提供 `createTextPopupContent` 以純文字顯示不可信內容，並將 web 範例改用它；直接使用 Leaflet 字串 API 仍有風險，須清理 HTML 或使用此 helper。 |

`uri-js` 覆寫屬於跨套件替換：已驗證 ESLint 與 AJV 的相對 JSON Schema 參照，無法保證所有 URI 用法均相容；更新 ESLint 或 AJV 時應重新驗證並評估移除覆寫。Leaflet 的 helper 是呼叫端緩解措施，並未修補 Leaflet 本身。

## 範圍與結果

2026-12-15 以 `pnpm-lock.yaml` 執行 `pnpm audit --json`（pnpm 9.6.0），並以 `pnpm list -r --depth 0 --json` 核對直接相依套件版本，版本與下表相符。查核包含直接與傳遞相依套件；工具回報總計 809 個相依套件。查核時 npm registry 回傳的已知漏洞數為：

| 嚴重程度 | 數量 |
| --- | ---: |
| Info | 0 |
| Low | 0 |
| Moderate | 0 |
| High | 0 |
| Critical | 0 |

**評估：pnpm audit 未回報漏洞。** Snyk 的公告與尚未完全解決的項目請見上節。結果只反映查核當下的資料庫及 lockfile 版本，也不代表不存在未知漏洞或其他風險。

## 已修補漏洞

| 公告 | 受影響版本 | 公告修補版本 | 主要相依路徑 |
| --- | --- | --- | --- |
| [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) | minimatch 9.0.9、10.2.6 | 11.0.1 以上 | Jest／babel-jest → glob／test-exclude → minimatch |
| [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) | minimatch 9.0.9、10.2.6 | 11.0.8 以上 | Jest／babel-jest → glob／test-exclude → minimatch |
| [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) | glob 10.5.0 | 13.0.7 以上 | babel-jest → babel-plugin-istanbul → test-exclude → glob |
| [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c) | glob 13.0.7 | 14.0.6 以上 | jest → @jest/core → @jest/reporters → glob |

已以 pnpm overrides 將受影響版本統一至 `glob` 14.0.6 和 `minimatch` 11.0.10，重新查核後未回報上述公告。兩者為跨主要版本覆寫，已驗證 Jest（包含 coverage）、Vitest、Playwright、ESLint、型別檢查與建置；未來升級上游套件時應重新檢查相容性並評估移除覆寫。這些依賴原先由開發／測試工具引入；未針對應用程式建立實際可利用路徑。

## 直接相依套件

以下為目前已安裝的解析版本；同一套件若供多個 workspace 使用，只列一次。`@repo/*` 是 workspace 內部套件。

| 套件 | 版本 | 用途 |
| --- | --- | --- |
| @eslint/js | 10.0.1 | ESLint 規則 |
| @babel/core | 7.29.17 | Jest TypeScript 轉換 |
| @babel/preset-env | 7.29.17 | Jest JavaScript 轉換 |
| @babel/preset-typescript | 7.29.17 | Jest TypeScript 轉換 |
| @playwright/test | 1.65.2 | 瀏覽器測試 |
| @testing-library/dom | 10.4.2 | DOM 測試 |
| @testing-library/react | 16.3.3 | React 元件測試 |
| @testing-library/user-event | 14.6.14 | 使用者互動測試 |
| @emotion/react | 11.14.0 | MUI 樣式引擎 |
| @emotion/styled | 11.14.1 | MUI 樣式引擎 |
| @mui/material | 9.6.0 | UI 元件 |
| @maptiler/sdk | 5.0.0 | MapTiler 地圖 SDK |
| @tailwindcss/vite | 4.3.5 | Tailwind Vite 插件 |
| @tanstack/react-query | 5.108.4 | 非同步資料管理 |
| eslint | 10.16.0 | 程式碼檢查 |
| cesium | 1.148.1 | 3D 地球與地圖 |
| babel-jest | 30.5.2 | Jest 程式轉換 |
| eslint-plugin-react-hooks | 7.1.1 | React Hooks 規則 |
| eslint-plugin-react-refresh | 0.5.8 | React Refresh 規則 |
| fake-indexeddb | 6.2.9 | IndexedDB 單元測試替身 |
| globals | 17.15.0 | ESLint 全域變數設定 |
| jsdom | 31.0.1 | 測試用 DOM 環境 |
| i18next | 27.2.11 | 國際化 |
| idb | 8.0.4 | IndexedDB Promise API |
| jest | 30.5.2 | 單元測試執行器 |
| leaflet | 1.9.4 | 2D 地圖 |
| mqtt | 5.17.0 | MQTT 客戶端 |
| msw | 3.0.8 | API 請求模擬 |
| turbo | 2.11.13 | 開發工具 |
| typescript-eslint | 8.74.0 | TypeScript ESLint 規則 |
| react | 19.3.1 | 執行環境、UI peer dependency |
| react-dom | 19.3.1 | 執行環境 |
| react-i18next | 18.0.3 | React 國際化整合 |
| tailwindcss | 4.3.5 | UI 樣式 |
| zod | 4.6.7 | 資料驗證 |
| @types/node | 24.19.4 | 開發型別 |
| @types/leaflet | 1.9.23 | Leaflet 型別 |
| @types/react | 19.3.3 | 開發型別 |
| @types/react-dom | 19.3.0 | 開發型別 |
| @vitejs/plugin-react | 6.3.0 | 開發工具 |
| @vitest/coverage-v8 | 5.1.2 | Vitest V8 覆蓋率報告 |
| typescript | 6.0.3 | 開發工具 |
| vite | 8.4.1 | 開發及建置工具 |
| vite-plugin-static-copy | 4.1.1 | Cesium 靜態資源 |
| vitest | 5.1.2 | 自動化測試 |

## 後續維護

在 `code` 目錄執行 `pnpm audit` 定期重查，並在任何 workspace 的 `package.json` 變更後再次查核、更新本報告。出現公告時，先評估影響路徑與修補版本，再更新並執行型別檢查和建置。相關指令及查核方式參考 [pnpm audit 官方文件](https://pnpm.io/cli/audit)。
