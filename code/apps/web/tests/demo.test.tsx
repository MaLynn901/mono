import React from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import 'fake-indexeddb/auto'
import { QueryClient, QueryClientProvider } from '@repo/query'
import { createI18n, I18nextProvider } from '@repo/i18n'
import { App } from '../src/App'
import { Connections } from '../src/Connections'
import { Maps } from '../src/Maps'

const mocks = vi.hoisted(() => ({ connect: vi.fn(), rabbit: vi.fn(), openWebSocket: vi.fn(), remove: vi.fn(), destroy: vi.fn(), ion: vi.fn() }))
vi.mock('@repo/mqtt', () => ({ connect: mocks.connect }))
vi.mock('@repo/rabbitmq-mqtt', () => ({ connectRabbitMqtt: mocks.rabbit }))
vi.mock('@repo/websocket', () => ({ openWebSocket: mocks.openWebSocket }))
vi.mock('@repo/map/leaflet', () => ({
  map: () => ({ setView: () => ({ remove: mocks.remove }) }),
  tileLayer: () => ({ addTo: vi.fn() }),
  circleMarker: () => ({ addTo: () => ({ bindPopup: vi.fn() }) }),
  createTextPopupContent: (text: string) => document.createTextNode(text),
}))
vi.mock('@repo/map/maptiler/vite-worker', () => ({}))
vi.mock('@repo/map/maptiler', () => ({ config: {}, Map: class { remove = mocks.remove; on = vi.fn() } }))
vi.mock('@repo/map/cesium', () => ({
  IonImageryProvider: { fromAssetId: mocks.ion },
  ImageryLayer: class {},
  Viewer: class { destroy = mocks.destroy; scene = { globe: { baseColor: null } }; camera = { setView: vi.fn() } },
  Color: { fromCssColorString: vi.fn() },
  Cartesian3: { fromDegrees: vi.fn() },
}))

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.clearAllMocks() })

it('操作按鈕、查詢、驗證、翻譯與本機筆記', async () => {
  const i18n = await createI18n({ lng: 'zh-TW', resources: {
    'zh-TW': { translation: { greeting: '你好', description: '說明' } },
    en: { translation: { greeting: 'Hello', description: 'Description' } },
  } })
  vi.stubGlobal('fetch', vi.fn().mockImplementation(async (url: string) =>
    new Response(JSON.stringify(url.includes('demo-data') ? { status: '正常', source: '測試' } : { greeting: 'Updated' }), { status: 200 })))
  render(<I18nextProvider i18n={i18n}><QueryClientProvider client={new QueryClient()}><App /></QueryClientProvider></I18nextProvider>)
  fireEvent.click(screen.getByRole('button', { name: '已點擊 0 次' }))
  expect(screen.getByRole('button', { name: '已點擊 1 次' })).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: '讀取資料' }))
  expect(await screen.findByText('正常 · 測試')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('電子郵件'), { target: { value: 'bad' } })
  fireEvent.click(screen.getByRole('button', { name: '驗證' }))
  expect(screen.getByText('請輸入有效的電子郵件地址')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('電子郵件'), { target: { value: 'ok@example.com' } })
  fireEvent.click(screen.getByRole('button', { name: '驗證' }))
  expect(screen.getByText('格式正確')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: 'English' }))
  await screen.findByText('Hello')
  fireEvent.click(screen.getByRole('button', { name: '更新翻譯' }))
  await screen.findByText('Updated')
  const note = screen.getByLabelText('本機筆記') as HTMLInputElement
  fireEvent.change(note, { target: { value: '測試筆記' } })
  fireEvent.click(screen.getByRole('button', { name: '儲存筆記' }))
  await screen.findByText(/已儲存至瀏覽器/)
  fireEvent.change(note, { target: { value: '' } })
  fireEvent.click(screen.getByRole('button', { name: '讀取筆記' }))
  await waitFor(() => expect(note.value).toBe('測試筆記'))
  fireEvent.click(screen.getByRole('button', { name: '刪除筆記' }))
  await screen.findByText(/已刪除儲存的內容/)
})

it('WebSocket、MQTT 和 RabbitMQ 範例驗證網址並收發資料', async () => {
  const listeners: Record<string, () => void> = {}
  const client = { on: vi.fn((name, cb) => { listeners[name] = cb }), end: vi.fn(), subscribe: vi.fn((_topic, cb) => cb()), publish: vi.fn((_topic, _message, cb) => cb()) }
  mocks.connect.mockReturnValue(client); mocks.rabbit.mockReturnValue(client)
  const socket = { close: vi.fn(), send: vi.fn(), readyState: WebSocket.OPEN, onopen: null, onmessage: null, onclose: null, onerror: null }
  mocks.openWebSocket.mockReturnValue(socket)
  render(<Connections />)
  const cards = screen.getAllByRole('button', { name: '連線' }).map((button) => button.closest('article')!)
  fireEvent.click(within(cards[0]).getByRole('button', { name: '連線' }))
  expect(within(cards[0]).getByText('請輸入有效的 ws:// 或 wss:// 網址')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('WebSocket 網址'), { target: { value: 'wss://example.test' } })
  fireEvent.click(within(cards[0]).getByRole('button', { name: '連線' }))
  act(() => { (socket.onopen as unknown as () => void)() })
  await waitFor(() => expect(within(cards[0]).getByText('已連線')).toBeTruthy())
  fireEvent.click(within(cards[0]).getByRole('button', { name: '傳送' }))
  expect(socket.send).toHaveBeenCalledWith('hello')
  for (const [index, label] of [[1, 'MQTT over WebSocket 網址'], [2, 'RabbitMQ Web MQTT 網址']] as const) {
    fireEvent.change(screen.getByLabelText(label), { target: { value: 'wss://example.test' } })
    fireEvent.click(within(cards[index]).getByRole('button', { name: '連線' }))
    act(() => { listeners.connect() })
    await waitFor(() => expect(within(cards[index]).getByText('已連線')).toBeTruthy())
    fireEvent.click(within(cards[index]).getByRole('button', { name: '訂閱' }))
    expect(within(cards[index]).getByText('已訂閱 demo/status')).toBeTruthy()
    fireEvent.click(within(cards[index]).getByRole('button', { name: '發布' }))
    expect(client.publish).toHaveBeenCalledWith('demo/status', 'hello', expect.any(Function))
  }
})

it('地圖選擇器驗證金鑰並載入及關閉不同地圖', async () => {
  render(<Maps />)
  fireEvent.click(screen.getByRole('button', { name: /MapTiler.*向量地圖與樣式/ }))
  fireEvent.click(screen.getByRole('button', { name: /載入地圖/ }))
  expect(screen.getByText('請先輸入 MapTiler API key。')).toBeTruthy()
  fireEvent.change(screen.getByLabelText('MapTiler API key'), { target: { value: 'test-key' } })
  fireEvent.click(screen.getByRole('button', { name: /載入地圖/ }))
  await waitFor(() => expect(screen.queryByText('正在載入地圖…')).toBeNull())
  expect(screen.getByLabelText('maptiler 地圖')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: /Cesium.*互動式 3D 地球/ }))
  fireEvent.change(screen.getByLabelText('Cesium ion access token（選填）'), { target: { value: 'test-token' } })
  mocks.ion.mockResolvedValue({ errorEvent: { addEventListener: vi.fn() } })
  fireEvent.click(screen.getByRole('button', { name: /載入地圖/ }))
  await waitFor(() => expect(screen.queryByText('正在載入地圖…')).toBeNull())
  expect(mocks.ion).toHaveBeenCalledWith(2, { accessToken: 'test-token' })
  expect(mocks.remove).toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: '關閉地圖' }))
  expect(mocks.destroy).toHaveBeenCalled()
  fireEvent.click(screen.getByRole('button', { name: /Leaflet.*輕巧的 2D 地圖/ }))
  fireEvent.click(screen.getByRole('button', { name: /載入地圖/ }))
  await waitFor(() => expect(screen.queryByText('正在載入地圖…')).toBeNull())
  expect(screen.getByLabelText('leaflet 地圖')).toBeTruthy()
})
