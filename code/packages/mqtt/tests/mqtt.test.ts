import { describe, expect, it } from 'vitest'
import { connect, connectAsync, MqttClient } from '@repo/mqtt'

describe('MQTT 共用 API', () => {
  it('可建立不立即連線的 MQTT client', () => {
    const client = connect('ws://localhost:9001/mqtt', { manualConnect: true, reconnectPeriod: 0 })
    expect(client).toBeInstanceOf(MqttClient)
    expect(client.connected).toBe(false)
  })

  it('匯出非同步連線 API', () => {
    expect(connectAsync).toBeTypeOf('function')
  })
})
