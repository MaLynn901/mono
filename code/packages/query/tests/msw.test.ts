import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { QueryClient } from '@repo/query'

const server = setupServer(
  http.get('https://example.test/api/message', () => HttpResponse.json({ message: '即時資料' })),
)

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('使用 MSW 模擬 API', () => {
  it('透過 QueryClient 處理成功回應', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    try {
      const result = await client.fetchQuery({
        queryKey: ['message'],
        queryFn: async () => {
          const response = await fetch('https://example.test/api/message')
          if (!response.ok) throw new Error('API error')
          return response.json()
        },
      })
      expect(result).toEqual({ message: '即時資料' })
    } finally {
      client.clear()
    }
  })

  it('回傳 HTTP 失敗狀態', async () => {
    server.use(http.get('https://example.test/api/message', () => new HttpResponse(null, { status: 503 })))
    const response = await fetch('https://example.test/api/message')
    expect(response.status).toBe(503)
    expect(response.ok).toBe(false)
  })
})
