# 共用 packages 使用說明

本文件介紹 `code/packages` 中的三個 pnpm workspace 套件。所有指令均從 `mono/code` 執行；首次使用先執行 `pnpm install`，啟動現有應用程式則執行 `pnpm dev`。下列新增相依套件的指令會修改 `package.json`：完成後請依 `code/AGENTS.md` 重新執行套件安全查核並更新 `docs/package.md`。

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

## 驗證變更

從 `mono/code` 執行：

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm test` 使用 Vitest 執行各套件的自動化測試；可使用 `pnpm --filter @repo/ui test`、`pnpm --filter @repo/query test` 或 `pnpm --filter @repo/validation test` 個別執行。測試涵蓋按鈕互動、Vite 編譯 Tailwind 樣式、查詢及 mutation、資料驗證；範例中的真實 API 需由應用程式自行提供。三個共用套件各有 lint 和 typecheck 指令。套件用途與既有設定也可參考 `code/README.md`。
