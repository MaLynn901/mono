# 套件安全查核

查核日期：2026-12-02（台北時間）

完整歷程見 [套件更新與漏洞修補紀錄](./package-changelog.md)。

## Snyk 掃描紀錄：2026-12-03

獨立的 [Snyk CI 執行](https://github.com/MaLynn901/mono/actions/runs/47015829955)針對 PR #3 的 main 基礎提交掃描 9 個專案，回報 **6 項問題：1 項高、5 項中**。以下是 5 則不同公告；`picomatch` 在兩個專案各被回報一次。這是 Snyk 的結果，與下方 pnpm audit 採用不同公告資料，不能將兩者的計數直接合併；尚未對目前本機的未提交變更執行 Snyk 掃描。

| 公告 | 嚴重程度與版本 | 相依路徑及建議 |
| --- | --- | --- |
| [SNYK-JS-PICOMATCH-23050693](https://security.snyk.io/vuln/SNYK-JS-PICOMATCH-23050693) | 中；2.3.2、4.0.7 | Jest → anymatch → picomatch；web → Vite → picomatch。Snyk 稱修正已進上游但尚未發版；追蹤發版並更新，避免依賴不可信檔名的 glob 排除規則做安全判斷。 |
| [SNYK-JS-URIJS-19963963](https://security.snyk.io/vuln/SNYK-JS-URIJS-19963963) | 高；uri-js 4.4.1 | ESLint → ajv → uri-js。Snyk 稱尚無修補版本；避免將不可信 URI 用於相關解析流程，追蹤上游修補與依賴更新。 |
| [SNYK-JS-URIJS-19963961](https://security.snyk.io/vuln/SNYK-JS-URIJS-19963961) | 中；uri-js 4.4.1 | 同上相依路徑；Snyk 稱尚無修補版本。避免以受影響的解碼結果單獨作為安全判斷，並追蹤上游修補。 |
| [SNYK-JS-URIJS-20341609](https://security.snyk.io/vuln/SNYK-JS-URIJS-20341609) | 中；uri-js 4.4.1 | 同上相依路徑；Snyk 稱尚無修補版本。避免不可信或格式不正確的 mailto URI 進入解析流程，並追蹤上游修補。 |
| [SNYK-JS-LEAFLET-16427276](https://security.snyk.io/vuln/SNYK-JS-LEAFLET-16427276) | 中；leaflet 1.9.4 | `@repo/map` → leaflet。Snyk 稱尚無修補版本；不可信的 popup 內容應使用 `textContent` 建立 DOM 節點，或先以可靠的 HTML 清理工具處理。 |

目前只根據 Snyk 的相依路徑與公告提供建議，尚未完成各問題的實際可利用性評估；不應將其視為已修補。

## 範圍與結果

查核 `code` workspace 的九個 `package.json`，並以 `pnpm-lock.yaml` 中實際解析的版本執行 `pnpm audit --json`（pnpm 9.6.0）。查核包含直接與傳遞相依套件；工具回報總計 776 個相依套件。查核時 npm registry 回傳的已知漏洞數為：

| 嚴重程度 | 數量 |
| --- | ---: |
| Info | 0 |
| Low | 0 |
| Moderate | 0 |
| High | 0 |
| Critical | 0 |

**評估：已知漏洞查核通過。** 以下保留前次公告與修補記錄。結果只反映查核當下的資料庫及 lockfile 版本，也不代表不存在未知漏洞或其他風險。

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
| @babel/core | 7.29.16 | Jest TypeScript 轉換 |
| @babel/preset-env | 7.29.14 | Jest JavaScript 轉換 |
| @babel/preset-typescript | 7.29.16 | Jest TypeScript 轉換 |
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
| cesium | 1.148.0 | 3D 地球與地圖 |
| babel-jest | 30.5.2 | Jest 程式轉換 |
| eslint-plugin-react-hooks | 7.1.1 | React Hooks 規則 |
| eslint-plugin-react-refresh | 0.5.8 | React Refresh 規則 |
| globals | 17.15.0 | ESLint 全域變數設定 |
| jsdom | 31.0.1 | 測試用 DOM 環境 |
| jest | 30.5.2 | 單元測試執行器 |
| leaflet | 1.9.4 | 2D 地圖 |
| mqtt | 5.17.0 | MQTT 客戶端 |
| msw | 3.0.8 | API 請求模擬 |
| turbo | 2.11.13 | 開發工具 |
| typescript-eslint | 8.74.0 | TypeScript ESLint 規則 |
| react | 19.3.1 | 執行環境、UI peer dependency |
| react-dom | 19.3.1 | 執行環境 |
| tailwindcss | 4.3.5 | UI 樣式 |
| zod | 4.6.7 | 資料驗證 |
| @types/node | 24.19.4 | 開發型別 |
| @types/leaflet | 1.9.23 | Leaflet 型別 |
| @types/react | 19.3.3 | 開發型別 |
| @types/react-dom | 19.3.0 | 開發型別 |
| @vitejs/plugin-react | 6.3.0 | 開發工具 |
| typescript | 6.0.3 | 開發工具 |
| vite | 8.4.1 | 開發及建置工具 |
| vitest | 5.1.2 | 自動化測試 |

## 後續維護

在 `code` 目錄執行 `pnpm audit` 定期重查，並在任何 workspace 的 `package.json` 變更後再次查核、更新本報告。出現公告時，先評估影響路徑與修補版本，再更新並執行型別檢查和建置。相關指令及查核方式參考 [pnpm audit 官方文件](https://pnpm.io/cli/audit)。
