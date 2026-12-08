# 共用 packages 使用說明

本文件介紹 `code/packages` 中的 pnpm workspace 套件。所有指令均從 `mono/code` 執行；首次使用先執行 `pnpm install`，啟動現有應用程式則執行 `pnpm dev`。下列新增相依套件的指令會修改 `package.json`：完成後請依 `code/AGENTS.md` 重新執行套件安全查核並更新 `docs/package.md`。

`apps/web` 的單頁展示提供各套件的互動範例：查詢與翻譯預設讀取本機 JSON，IndexedDB 範例將筆記儲存在瀏覽器；WebSocket、MQTT 與 RabbitMQ 需要自行填入支援 WebSocket 的服務網址；MapTiler 需要 API key，Leaflet 圖磚來自 OpenStreetMap，Cesium 可輸入 ion access token 載入衛星底圖，或留空顯示純色地球。地圖與通訊連線僅在使用者操作後啟動。

## @repo/ui：共用元件、MUI 與 Tailwind CSS v4

`packages/ui` 目前匯出 `Button` 元件與 `@repo/ui/styles.css` 樣式入口。`Button` 使用 MUI 的 Button，預設為 `contained` 樣式；其他 MUI 元件目前沒有從 `@repo/ui` 匯出。若應用程式需要直接匯入其他 MUI 元件，應在該應用程式明確宣告相關相依套件。

現有 `apps/web` 已加入 `@repo/ui`。其他 workspace 可用自己的套件名稱加入：

```sh
pnpm --filter <應用程式套件名稱> add '@repo/ui@workspace:*'
```

元件使用範例：

```tsx
import { Button } from '@repo/ui'

export function SaveButton() {
  return <Button onClick={() => alert('已儲存')}>儲存</Button>
}
```

### Tailwind CSS

現有 `apps/web` 已在 `vite.config.ts` 設定 `@tailwindcss/vite`，並在樣式檔匯入共用入口。新的 Vite 應用程式需要安裝 Vite 插件並設定：

```sh
pnpm --filter <應用程式套件名稱> add -D '@tailwindcss/vite@^4'
```

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [react(), tailwindcss()] })
```

```css
/* 應用程式的 CSS 入口，例如 src/styles.css */
@import '@repo/ui/styles.css';

/* 當這個 CSS 位於 src/ 時，明確掃描此應用程式的原始碼。 */
@source './';
```

在 React 入口匯入該 CSS 後即可使用 Tailwind，例如：

```tsx
<div className="rounded-lg bg-blue-600 p-4 text-white">你好，Tailwind！</div>
```

共用樣式目前明確掃描 `packages/ui/src` 與 `apps/web/src`。新增其他應用程式時，應依其 CSS 位置調整 `@source` 路徑。Tailwind 的基礎樣式和 MUI 樣式同時使用時，請在實際畫面確認樣式優先順序。

## @repo/query：TanStack Query

`packages/query` 目前匯出 `QueryClient`、`QueryClientProvider`、`useQuery` 和 `useMutation`。現有 `apps/web` 已建立 `QueryClient` 並在根元件外層設定 provider。其他應用程式可先加入套件：

```sh
pnpm --filter <應用程式套件名稱> add '@repo/query@workspace:*'
```

在應用程式入口建立一次 client 並提供給元件樹：

```tsx
import { QueryClient, QueryClientProvider } from '@repo/query'
import { App } from './App'

const queryClient = new QueryClient()

export function Root() {
  return <QueryClientProvider client={queryClient}><App /></QueryClientProvider>
}
```

查詢範例（將 `/api/message` 替換為自己的 API）：

```tsx
import { useQuery } from '@repo/query'

export function Message() {
  const query = useQuery({
    queryKey: ['message'],
    queryFn: async (): Promise<string> => {
      const response = await fetch('/api/message')
      if (!response.ok) throw new Error('無法取得訊息')
      return response.text()
    },
  })

  if (query.isPending) return <p>載入中…</p>
  if (query.isError) return <p>載入失敗：{query.error.message}</p>
  return <p>{query.data}</p>
}
```

專案目前沒有提供上述 API；範例需搭配自己的服務使用。其他 TanStack Query API 尚未由 `@repo/query` 匯出。

## @repo/indexeddb：瀏覽器 IndexedDB

`packages/indexeddb` 透過 [idb](https://github.com/jakearchibald/idb) 匯出 Promise 形式的 IndexedDB API 和 TypeScript 型別。資料儲存在使用者瀏覽器的同源空間，不會自動同步至伺服器或其他裝置；使用者清除網站資料、瀏覽器的儲存政策或配額限制都可能影響資料。不要將密碼、token 等敏感資訊放入此範例。`apps/web` 的「瀏覽器儲存」卡片可寫入、讀取及刪除一則本機筆記。

其他 workspace 可執行 `pnpm --filter <應用程式套件名稱> add '@repo/indexeddb@workspace:*'`。以下範例可自行指定資料庫名稱、版本、資料表及資料結構：

```ts
import { openDB, type DBSchema, type IDBPDatabase } from '@repo/indexeddb'

interface NotesDB extends DBSchema {
  notes: { key: string; value: { id: string; text: string } }
}

const db: IDBPDatabase<NotesDB> = await openDB<NotesDB>('my-notes', 1, {
  upgrade(database) {
    database.createObjectStore('notes', { keyPath: 'id' })
  },
  blocking() {
    // 其他分頁要求升級時，關閉此連線以避免阻擋升級。
    db.close()
  },
})

try {
  await db.put('notes', { id: 'welcome', text: '你好' })
  const note = await db.get('notes', 'welcome')
  console.log(note?.text)
  await db.delete('notes', 'welcome')
} finally {
  db.close()
}
```

需要修改資料表時，遞增版本並在 `upgrade` 中依 `oldVersion` 執行遷移；多分頁可能阻擋升級，應處理 `blocked`／`blocking`。資料表操作及開啟資料庫可能因權限、隱私模式或配額而失敗，應在呼叫端處理錯誤。IndexedDB 是瀏覽器 API，伺服器端渲染時不要在伺服器初始化；清除資料需明確呼叫 `delete`、`clear` 或 `deleteDB`。`fake-indexeddb` 僅供單元測試，並不提供真實瀏覽器持久化。

## @repo/validation：Zod

`packages/validation` 重新匯出 Zod API，可用於檢查外部資料及推導 TypeScript 型別。現有 `apps/web` 已加入；其他 workspace 可執行：

```sh
pnpm --filter <應用程式套件名稱> add '@repo/validation@workspace:*'
```

```ts
import { z } from '@repo/validation'

const userSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
})

type User = z.infer<typeof userSchema>

export function validateUser(input: unknown): User | null {
  const result = userSchema.safeParse(input)
  if (!result.success) {
    console.error(result.error.issues)
    return null
  }
  return result.data
}

const user = validateUser({ name: '小明', email: 'ming@example.com' })
console.log(user)
```

`safeParse` 適合處理可能不合法的輸入；如希望失敗時直接拋出例外，可使用 `userSchema.parse(input)`。

## @repo/websocket：原生 WebSocket

```sh
pnpm --filter <應用程式套件名稱> add '@repo/websocket@workspace:*'
```

```ts
import { openWebSocket } from '@repo/websocket'

const socket = openWebSocket('wss://example.com/socket')
socket.addEventListener('open', () => socket.send('hello'))
socket.addEventListener('message', (event) => console.log(event.data))
socket.addEventListener('error', () => console.error('連線失敗'))
// 不再使用時：socket.close()
```

使用執行環境提供的原生 WebSocket；需由呼叫端管理事件、重連與關閉。範例 URL 請換成實際服務，正式環境使用 `wss://`。

## @repo/mqtt：MQTT.js

```sh
pnpm --filter <應用程式套件名稱> add '@repo/mqtt@workspace:*'
```

```ts
import { connect } from '@repo/mqtt'

const client = connect('wss://example.com/mqtt')
client.on('connect', () => {
  client.subscribe('demo/status', (error) => {
    if (error) console.error(error)
    else client.publish('demo/status', 'hello')
  })
})
client.on('message', (topic, payload) => console.log(topic, payload.toString()))
client.on('error', (error) => console.error(error))
// 不再使用時：client.end()
```

瀏覽器必須使用支援 MQTT over WebSocket 的 broker；Node.js 也可使用 MQTT.js 支援的其他傳輸方式。請使用自己的 broker URL 和授權，不要在前端原始碼放置密碼或私鑰。`connect`、`connectAsync`、`MqttClient` 與 `IClientOptions` 由此套件匯出。

## @repo/rabbitmq-mqtt：RabbitMQ 即時資料

此套件使用 `@repo/mqtt` 連接 RabbitMQ 的 Web MQTT 端點；RabbitMQ 伺服器需啟用 `rabbitmq_web_mqtt` 外掛。以下為本機開發範例，請依實際設定提供使用者授權：

```sh
pnpm --filter <應用程式套件名稱> add '@repo/rabbitmq-mqtt@workspace:*'
```

```ts
import { connectRabbitMqtt } from '@repo/rabbitmq-mqtt'

const client = connectRabbitMqtt('ws://localhost:15675/ws', {
  reconnectPeriod: 3000,
})
client.on('connect', () => {
  client.subscribe('devices/+/status', { qos: 1 }, (error) => {
    if (error) console.error('訂閱失敗', error)
  })
})
client.on('message', (topic, payload) => console.log(topic, payload.toString()))
client.on('error', (error) => console.error('連線失敗', error))
// 元件卸載或不再使用時：client.end()
```

正式環境應使用 `wss://`、適當的驗證與權限，不要在前端程式碼內硬編碼密碼。`/ws` 與 `15675` 是 RabbitMQ Web MQTT 的預設開發端點，正式部署可能不同。RabbitMQ MQTT 不支援 QoS 2；連線、重新連線、訊息及清理皆由 MQTT.js client 管理。詳見 [RabbitMQ Web MQTT 文件](https://www.rabbitmq.com/docs/web-mqtt)及 [MQTT 限制](https://www.rabbitmq.com/docs/mqtt#limitations)。

## @repo/map：MapTiler、Leaflet 和 Cesium

三個地圖套件各有獨立匯入入口，可依需求選擇；`@repo/map` 本身不自動初始化地圖。先將它加入使用的應用程式：

```sh
pnpm --filter @repo/web add '@repo/map@workspace:*'
```

### Leaflet

Leaflet 將傳入 popup 的字串視為 HTML。若內容來自使用者或其他不可信來源，請使用 `createTextPopupContent` 建立純文字節點：

```ts
import { circleMarker, createTextPopupContent, map, tileLayer } from '@repo/map/leaflet'
import '@repo/map/leaflet.css'

const leafletMap = map('map').setView([25.033, 121.5654], 13)
tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors',
}).addTo(leafletMap)
const untrustedText = '<img src=x onerror=alert(1)>'
circleMarker([25.033, 121.5654]).addTo(leafletMap).bindPopup(createTextPopupContent(untrustedText))
// 不再使用時：leafletMap.remove()
```

若需要顯示 HTML，必須先使用可信的 HTML 清理工具。這個 helper 不會改變 Leaflet 原有的字串 API；其他直接呼叫仍須自行處理。

頁面需有 `<div id="map"></div>`，並設定容器高度；正式服務應遵守所使用圖磚供應商的使用政策。

### MapTiler

```ts
import '@repo/map/maptiler/vite-worker' // Vite 專案使用本地 worker
import { Map, config } from '@repo/map/maptiler'
import '@repo/map/maptiler.css'

config.apiKey = import.meta.env.VITE_MAPTILER_KEY
const maptilerMap = new Map({
  container: 'map',
  center: [121.5654, 25.033], // 經度、緯度
  zoom: 12,
})
// 不再使用時：maptilerMap.remove()
```

MapTiler 需要 API key。`VITE_` 變數會包含在瀏覽器程式碼中，不是秘密；應在供應商後台限制允許的來源及使用額度，不要提交含 key 的 `.env`。MapTiler SDK v5 預設可從 CDN 載入 worker，以上 Vite helper 則讓 worker 由應用程式打包。

### Cesium

Cesium 除了 CSS，還需要部署 `Workers`、`ThirdParty`、`Assets` 和 `Widgets` 靜態資料夾。以 `apps/web` 為例，安裝相依套件後可從 `mono/code` 手動複製至 Vite 的 public 目錄：

```sh
mkdir -p apps/web/public/cesium
cp -R packages/map/node_modules/cesium/Build/Cesium/Workers packages/map/node_modules/cesium/Build/Cesium/ThirdParty packages/map/node_modules/cesium/Build/Cesium/Assets packages/map/node_modules/cesium/Build/Cesium/Widgets apps/web/public/cesium/
```

每次升級 Cesium 後需重新同步這些資源；部署於子路徑時也要調整 base URL。也可使用複製靜態資源的 Vite 外掛自動處理。依 [Cesium 官方說明](https://cesium.com/blog/2024/02/13/configuring-vite-or-webpack-for-cesiumjs/)，在 `vite.config.ts` 設定：

```ts
define: { CESIUM_BASE_URL: JSON.stringify('/cesium/') },
```

```ts
import { ImageryLayer, IonImageryProvider, Viewer } from '@repo/map/cesium'
import '@repo/map/cesium.css'

const accessToken = import.meta.env.VITE_CESIUM_ION_TOKEN
const imagery = await IonImageryProvider.fromAssetId(2, { accessToken })
const viewer = new Viewer('map', { baseLayer: new ImageryLayer(imagery), baseLayerPicker: false })
// 不再使用時：viewer.destroy()
```

要顯示 Cesium ion 衛星底圖，請在 [Cesium ion](https://ion.cesium.com/tokens) 取得有權存取該圖資的 access token，並在網頁的 Cesium 欄位輸入。範例使用 ion 影像資產 `2`；不輸入 token 時只顯示純色地球。token 只保存在當前頁面記憶體，但瀏覽器使用的 token 並非秘密，請在 Cesium ion 限制可存取的資源與允許的網址。使用其他圖資時請依資料供應商設定；地圖容器需要明確高度，並確認瀏覽器支援 WebGL。

## @repo/i18n：多語系與遠端翻譯

```sh
pnpm --filter @repo/web add '@repo/i18n@workspace:*'
```

先建立每個應用程式自己的 instance，再用 provider 提供給元件：

```tsx
import { createI18n, I18nextProvider, useTranslation } from '@repo/i18n'
import { createRoot } from 'react-dom/client'

const i18n = await createI18n({
  lng: 'zh-TW',
  fallbackLng: 'en',
  resources: {
    'zh-TW': { translation: { greeting: '你好' } },
    en: { translation: { greeting: 'Hello' } },
  },
})

function Greeting() {
  const { t, i18n: instance } = useTranslation()
  return <button onClick={() => void instance.changeLanguage('en')}>{t('greeting')}</button>
}

createRoot(document.getElementById('root')!).render(
  <I18nextProvider i18n={i18n}><Greeting /></I18nextProvider>,
)
```

需要時可從可信任的 JSON 端點手動載入或更新特定語言與 namespace：

```ts
import { refreshRemoteTranslations } from '@repo/i18n'

try {
  await refreshRemoteTranslations(i18n, {
    url: 'https://example.com/locales/zh-TW.json',
    language: 'zh-TW',
    namespace: 'translation', // 預設值
  })
} catch (error) {
  console.error('翻譯更新失敗，繼續使用現有文字', error)
}
```

JSON 範例為 `{"greeting":"遠端更新的文字"}`；遠端必須允許瀏覽器跨來源請求（CORS）。請求使用 `cache: 'no-store'`，需由應用程式自行決定何時再次呼叫，並非自動輪詢。新的翻譯會深層合併並覆蓋同名 key；遠端刪除的 key 不會自動從現有資源移除。失敗或 JSON 不合法時保留原有翻譯，並拋出錯誤供呼叫端處理。相同 instance、語言與 namespace 的並行請求以較新發起的請求為準，較舊的請求會被拒絕。可傳入 `signal` 取消請求。

僅載入可信任的翻譯來源；React 一般文字輸出會跳脫內容，但不要把不可信翻譯直接當作 HTML 插入頁面。套件未提供遠端翻譯編輯或寫回功能。

## 驗證變更

從 `mono/code` 執行：

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm test:jest
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

`pnpm test` 使用 Vitest 執行各套件的自動化測試；可使用 `pnpm --filter @repo/indexeddb test` 等指令個別執行。測試涵蓋按鈕互動、Tailwind 樣式、查詢、資料驗證、IndexedDB 資料操作及連線介面；IndexedDB 單元測試使用記憶體替身，重新載入保存由 Playwright 的真實瀏覽器測試驗證。WebSocket 和 RabbitMQ 測試採模擬，尚未連接實際服務。各共用套件均有 lint 和 typecheck 指令。套件用途與既有設定也可參考 `code/README.md`。

Jest 範例位於 `code/tests/jest`，使用 Babel 轉換 TypeScript，測試環境為 Node；Babel 轉換不取代 `pnpm typecheck`。MSW 的 Node 測試範例位於 `code/packages/query/tests/msw.test.ts`，以攔截器模擬成功與錯誤回應，不需真實伺服器。Playwright 測試位於 `code/tests/e2e`，首次執行前需安裝 Chromium，測試時會啟動本機 Vite 伺服器。CI 會安裝 Chromium 並執行這三類測試。
