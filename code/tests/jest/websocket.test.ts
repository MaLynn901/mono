import { openWebSocket } from '../../packages/websocket/src/index'

describe('WebSocket through Jest', () => {
  afterEach(() => jest.restoreAllMocks())

  it('creates a connection using the requested URL', () => {
    const constructor = jest.spyOn(globalThis, 'WebSocket').mockImplementation(() => ({ close: jest.fn() }) as unknown as WebSocket)
    const connection = openWebSocket('wss://example.com/socket')
    expect(constructor).toHaveBeenCalledWith('wss://example.com/socket')
    connection.close()
    expect(connection.close).toHaveBeenCalledTimes(1)
  })
})
