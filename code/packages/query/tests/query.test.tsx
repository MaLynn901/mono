import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider, useMutation, useQuery } from '@repo/query'

afterEach(cleanup)

function createClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } } })
}

function Message({ load }: { load: () => Promise<string> }) {
  const query = useQuery({ queryKey: ['message'], queryFn: load })
  if (query.isPending) return <p>載入中…</p>
  if (query.isError) return <p>載入失敗：{query.error.message}</p>
  return <p>{query.data}</p>
}

describe('TanStack Query 共用 API', () => {
  it('顯示文件範例的載入與成功狀態', async () => {
    let resolve!: (message: string) => void
    const load = vi.fn(() => new Promise<string>((done) => { resolve = done }))
    const client = createClient()
    render(<QueryClientProvider client={client}><Message load={load} /></QueryClientProvider>)
    expect(screen.getByText('載入中…')).toBeTruthy()
    resolve('測試訊息')
    expect(await screen.findByText('測試訊息')).toBeTruthy()
    expect(load).toHaveBeenCalledOnce()
    expect(client.getQueryData(['message'])).toBe('測試訊息')
    client.clear()
  })

  it('顯示查詢失敗狀態', async () => {
    const client = createClient()
    render(<QueryClientProvider client={client}><Message load={async () => { throw new Error('無法取得訊息') }} /></QueryClientProvider>)
    expect(await screen.findByText('載入失敗：無法取得訊息')).toBeTruthy()
    client.clear()
  })

  it('可執行 mutation', async () => {
    const save = vi.fn(async (value: string) => value.toUpperCase())
    function Save() {
      const mutation = useMutation({ mutationFn: save })
      return <><button onClick={() => mutation.mutate('ok')}>儲存</button><p>{mutation.data}</p></>
    }
    const client = createClient()
    render(<QueryClientProvider client={client}><Save /></QueryClientProvider>)
    await userEvent.click(screen.getByRole('button', { name: '儲存' }))
    expect(await screen.findByText('OK')).toBeTruthy()
    expect(save).toHaveBeenCalledOnce()
    expect(save.mock.calls[0][0]).toBe('ok')
    client.clear()
  })
})
