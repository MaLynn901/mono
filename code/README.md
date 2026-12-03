# Vite + React + TypeScript Turborepo

這是一個以 pnpm workspaces 和 Turborepo 建置的 monorepo。

```sh
pnpm install
pnpm dev
```

`apps/web` 提供各共用套件的互動展示。WebSocket 與 MQTT 需由使用者輸入服務網址後才連線；MapTiler 需輸入瀏覽器用 API key，Cesium 可輸入 Cesium ion access token 載入衛星底圖，未輸入時顯示純色地球。多語系的遠端更新預設讀取本機範例 JSON，也可輸入允許跨來源讀取的網址。

- `apps/web`：Vite + React + TypeScript 前端應用程式
- `packages/ui`：共用 React 元件、MUI 及 Tailwind CSS v4 樣式入口
- `packages/query`：共用 TanStack Query API
- `packages/validation`：共用 Zod 資料驗證 API
- `packages/websocket`：原生 WebSocket 連線入口
- `packages/mqtt`：共用 MQTT.js 客戶端 API
- `packages/rabbitmq-mqtt`：RabbitMQ Web MQTT 連線入口
- `packages/map`：MapTiler、Cesium 與 Leaflet 地圖 API
- `packages/i18n`：React 多語系與遠端翻譯更新

`apps/web` 已設定 Tailwind Vite 插件、QueryClientProvider，並透過 `packages/ui` 使用 MUI。新增應用程式時，需安裝並設定 `@tailwindcss/vite`，匯入 `@repo/ui/styles.css`，設定掃描該應用程式的 Tailwind 類別，並透過 `QueryClientProvider` 提供 QueryClient。

常用指令：`pnpm build`、`pnpm typecheck`、`pnpm lint`、`pnpm test`（Vitest 各套件測試）、`pnpm test:jest`、`pnpm test:e2e`（Playwright；首次執行前需 `pnpm exec playwright install chromium`）。
