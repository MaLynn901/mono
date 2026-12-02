import { describe, expect, it, vi } from 'vitest'

vi.mock('@repo/mqtt', () => ({ connect: vi.fn(() => ({ connected: false })) }))

import { connect } from '@repo/mqtt'
import { connectRabbitMqtt } from '@repo/rabbitmq-mqtt'

describe('RabbitMQ Web MQTT', () => {
  it('將 WebSocket URL 與連線選項傳給 MQTT client', () => {
    const options = { clientId: 'test-client', reconnectPeriod: 2000 }
    const client = connectRabbitMqtt('wss://example.com/ws', options)
    expect(connect).toHaveBeenCalledWith('wss://example.com/ws', options)
    expect(client.connected).toBe(false)
  })

  it('拒絕非 WebSocket 傳輸', () => {
    expect(() => connectRabbitMqtt('mqtt://localhost:1883')).toThrow(TypeError)
    expect(() => connectRabbitMqtt('not a URL')).toThrow(TypeError)
  })
})
