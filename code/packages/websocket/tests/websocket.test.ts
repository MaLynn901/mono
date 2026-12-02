import { afterEach, expect, it, vi } from 'vitest'
import { openWebSocket } from '@repo/websocket'

afterEach(() => vi.unstubAllGlobals())

it('以 URL 與子協定建立原生 WebSocket 並回傳連線', () => {
  const socket = { close: vi.fn() }
  const constructor = vi.fn(function () { return socket })
  vi.stubGlobal('WebSocket', constructor)
  const result = openWebSocket('wss://example.com/socket', ['chat'])
  expect(constructor).toHaveBeenCalledWith('wss://example.com/socket', ['chat'])
  expect(result).toBe(socket)
  result.close()
  expect(socket.close).toHaveBeenCalledOnce()
})

it('未指定子協定時只傳入 URL', () => {
  const constructor = vi.fn(function () { return {} })
  vi.stubGlobal('WebSocket', constructor)
  openWebSocket('wss://example.com/socket')
  expect(constructor).toHaveBeenCalledWith('wss://example.com/socket')
})
