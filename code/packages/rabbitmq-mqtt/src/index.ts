import { connect } from '@repo/mqtt'
import type { IClientOptions, MqttClient } from '@repo/mqtt'

/** Connect to a RabbitMQ Web MQTT endpoint using MQTT over WebSocket. */
export function connectRabbitMqtt(url: string, options?: IClientOptions): MqttClient {
  const endpoint = new URL(url)
  if (endpoint.protocol !== 'ws:' && endpoint.protocol !== 'wss:') {
    throw new TypeError('RabbitMQ Web MQTT requires a ws:// or wss:// URL')
  }
  return connect(url, options)
}
