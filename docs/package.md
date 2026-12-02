# 套件安全查核

查核日期：2026-12-02（台北時間）

## 範圍與結果

查核 `code` workspace 的五個 `package.json`，並以 `pnpm-lock.yaml` 中實際解析的版本執行 `pnpm audit --json`（pnpm 9.6.0）。本次查核包含 CI 設定時新增的根目錄 TypeScript 相依與各套件指令調整。查核包含直接與傳遞相依套件；工具回報總計 336 個相依套件。查核時 npm registry 回傳的已知漏洞數為：

| 嚴重程度 | 數量 |
| --- | ---: |
| Info | 0 |
| Low | 0 |
| Moderate | 0 |
| High | 0 |
| Critical | 0 |

**評估：已知漏洞查核通過。** 這不是量化的安全分數，也不代表套件或應用程式不存在未知漏洞、惡意程式碼或其他風險。結果只反映查核當下的資料庫及 lockfile 版本。

## 直接相依套件

以下為目前已安裝的解析版本；同一套件若供多個 workspace 使用，只列一次。`@repo/ui`、`@repo/query` 和 `@repo/validation` 是 workspace 內部套件。

| 套件 | 版本 | 用途 |
| --- | --- | --- |
| @eslint/js | 10.0.1 | ESLint 規則 |
| @testing-library/dom | 10.4.2 | DOM 測試 |
| @testing-library/react | 16.3.3 | React 元件測試 |
| @testing-library/user-event | 14.6.14 | 使用者互動測試 |
| @emotion/react | 11.14.0 | MUI 樣式引擎 |
| @emotion/styled | 11.14.1 | MUI 樣式引擎 |
| @mui/material | 9.6.0 | UI 元件 |
| @tailwindcss/vite | 4.3.5 | Tailwind Vite 插件 |
| @tanstack/react-query | 5.108.4 | 非同步資料管理 |
| eslint | 10.16.0 | 程式碼檢查 |
| eslint-plugin-react-hooks | 7.1.1 | React Hooks 規則 |
| eslint-plugin-react-refresh | 0.5.8 | React Refresh 規則 |
| globals | 17.15.0 | ESLint 全域變數設定 |
| jsdom | 31.0.1 | 測試用 DOM 環境 |
| turbo | 2.11.13 | 開發工具 |
| typescript-eslint | 8.74.0 | TypeScript ESLint 規則 |
| react | 19.3.1 | 執行環境、UI peer dependency |
| react-dom | 19.3.1 | 執行環境 |
| tailwindcss | 4.3.5 | UI 樣式 |
| zod | 4.6.7 | 資料驗證 |
| @types/node | 24.19.4 | 開發型別 |
| @types/react | 19.3.3 | 開發型別 |
| @types/react-dom | 19.3.0 | 開發型別 |
| @vitejs/plugin-react | 6.3.0 | 開發工具 |
| typescript | 6.0.3 | 開發工具 |
| vite | 8.4.1 | 開發及建置工具 |
| vitest | 5.1.2 | 自動化測試 |

## 後續維護

在 `code` 目錄執行 `pnpm audit` 定期重查，並在任何 workspace 的 `package.json` 變更後再次查核、更新本報告。出現公告時，先評估影響路徑與修補版本，再更新並執行型別檢查和建置。相關指令及查核方式參考 [pnpm audit 官方文件](https://pnpm.io/cli/audit)。
