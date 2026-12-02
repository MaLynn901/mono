import { Button } from '@repo/ui'
import { useState } from 'react'
import { z } from '@repo/validation'

const countSchema = z.number().int().nonnegative()

export function App() {
  const [count, setCount] = useState(0)

  return (
    <main className="mx-auto">
      <p className="eyebrow">Turborepo starter</p>
      <h1>Vite + React + TypeScript</h1>
      <p>這個應用程式位於 <code>apps/web</code>，並使用 <code>packages/ui</code> 的共用元件。</p>
      <Button onClick={() => setCount((value) => value + 1)}>
        已點擊 {countSchema.parse(count)} 次
      </Button>
    </main>
  )
}
