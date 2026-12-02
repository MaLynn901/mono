# Vite + React + TypeScript Turborepo

這是一個以 pnpm workspaces 和 Turborepo 建置的 monorepo。

```sh
pnpm install
pnpm dev
```

- `apps/web`：Vite + React + TypeScript 前端應用程式
- `packages/ui`：共用 React 元件、MUI 及 Tailwind CSS v4 樣式入口
- `packages/query`：共用 TanStack Query API
- `packages/validation`：共用 Zod 資料驗證 API

`apps/web` 已設定 Tailwind Vite 插件、QueryClientProvider，並透過 `packages/ui` 使用 MUI。新增應用程式時，需安裝並設定 `@tailwindcss/vite`，匯入 `@repo/ui/styles.css`，設定掃描該應用程式的 Tailwind 類別，並透過 `QueryClientProvider` 提供 QueryClient。

常用指令：`pnpm build`、`pnpm typecheck`、`pnpm lint`（使用 ESLint 檢查所有 workspace）、`pnpm test`（執行各套件測試）。
