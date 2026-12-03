import { useEffect, useRef, useState } from 'react'
import { openWebSocket } from '@repo/websocket'
import { connect } from '@repo/mqtt'
import type { MqttClient } from '@repo/mqtt'
import { connectRabbitMqtt } from '@repo/rabbitmq-mqtt'

function WebSocketDemo() {
  const socketRef = useRef<WebSocket | null>(null)
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('hello')
  const [status, setStatus] = useState('尚未連線')
  const [received, setReceived] = useState('尚未收到訊息')
  const [connected, setConnected] = useState(false)
  useEffect(() => () => { socketRef.current?.close() }, [])
  function start() {
    try {
      const parsed = new URL(url)
      if (!['ws:', 'wss:'].includes(parsed.protocol)) throw new Error('invalid')
      socketRef.current?.close()
      const socket = openWebSocket(url)
      socketRef.current = socket
      setStatus('連線中…')
      setConnected(false)
      socket.onopen = () => { if (socketRef.current === socket) { setConnected(true); setStatus('已連線') } }
      socket.onmessage = (event) => { if (socketRef.current === socket) setReceived(String(event.data)) }
      socket.onerror = () => { if (socketRef.current === socket) setStatus('連線失敗，請確認網址與服務狀態') }
      socket.onclose = () => { if (socketRef.current === socket) { setConnected(false); setStatus('連線已關閉') } }
    } catch { setStatus('請輸入有效的 ws:// 或 wss:// 網址') }
  }
  function stop() { socketRef.current?.close() }
  function send() { if (socketRef.current?.readyState === WebSocket.OPEN) socketRef.current.send(message) }
  return <div className="demo-body connection-form">
    <label htmlFor="ws-url">WebSocket 網址</label><input id="ws-url" placeholder="wss://example.com/socket" value={url} onChange={(event) => setUrl(event.target.value)} />
    <div className="actions"><button className="secondary" onClick={start}>連線</button><button className="text-button" onClick={stop}>中斷</button><span className="connection-status" role="status">{status}</span></div>
    <label htmlFor="ws-message">傳送訊息</label><div className="input-row"><input id="ws-message" value={message} onChange={(event) => setMessage(event.target.value)} /><button className="secondary" onClick={send} disabled={!connected}>傳送</button></div>
    <div className="result"><span>最近訊息</span><strong>{received}</strong></div>
  </div>
}

function MqttDemo({ rabbit }: { rabbit?: boolean }) {
  const clientRef = useRef<MqttClient | null>(null)
  const [url, setUrl] = useState('')
  const [topic, setTopic] = useState('demo/status')
  const [message, setMessage] = useState('hello')
  const [status, setStatus] = useState('尚未連線')
  const [received, setReceived] = useState('尚未收到訊息')
  const [connected, setConnected] = useState(false)
  const prefix = rabbit ? 'rabbit' : 'mqtt'
  useEffect(() => () => { clientRef.current?.end(true) }, [])
  function start() {
    try {
      const parsed = new URL(url)
      if (!['ws:', 'wss:'].includes(parsed.protocol)) throw new Error('invalid')
      clientRef.current?.end(true)
      const options = { reconnectPeriod: 0, connectTimeout: 10000 }
      const client = rabbit ? connectRabbitMqtt(url, options) : connect(url, options)
      clientRef.current = client
      setConnected(false)
      setStatus('連線中…')
      client.on('connect', () => { if (clientRef.current === client) { setConnected(true); setStatus('已連線') } })
      client.on('message', (name, payload) => { if (clientRef.current === client) setReceived(`${name}: ${payload.toString()}`) })
      client.on('error', () => { if (clientRef.current === client) setStatus('連線失敗，請確認網址與服務狀態') })
      client.on('close', () => { if (clientRef.current === client) { setConnected(false); setStatus('連線已關閉') } })
    } catch { setStatus('請輸入有效的 ws:// 或 wss:// 網址') }
  }
  function subscribe() {
    if (!clientRef.current || !topic.trim()) return
    clientRef.current.subscribe(topic, (error) => setStatus(error ? '訂閱失敗' : `已訂閱 ${topic}`))
  }
  function publish() {
    if (!clientRef.current || !topic.trim()) return
    clientRef.current.publish(topic, message, (error) => { if (error) setStatus('發布失敗') })
  }
  return <div className="demo-body connection-form">
    <label htmlFor={`${prefix}-url`}>{rabbit ? 'RabbitMQ Web MQTT 網址' : 'MQTT over WebSocket 網址'}</label><input id={`${prefix}-url`} placeholder={rabbit ? 'wss://example.com/ws' : 'wss://example.com/mqtt'} value={url} onChange={(event) => setUrl(event.target.value)} />
    <div className="actions"><button className="secondary" onClick={start}>連線</button><button className="text-button" onClick={() => clientRef.current?.end(true)}>中斷</button><span className="connection-status" role="status">{status}</span></div>
    <label htmlFor={`${prefix}-topic`}>Topic</label><div className="input-row"><input id={`${prefix}-topic`} value={topic} onChange={(event) => setTopic(event.target.value)} /><button className="secondary" onClick={subscribe} disabled={!connected || !topic.trim()}>訂閱</button></div>
    <label htmlFor={`${prefix}-message`}>發布訊息</label><div className="input-row"><input id={`${prefix}-message`} value={message} onChange={(event) => setMessage(event.target.value)} /><button className="secondary" onClick={publish} disabled={!connected || !topic.trim()}>發布</button></div>
    <div className="result"><span>最近訊息</span><strong>{received}</strong></div>
  </div>
}

export function Connections() {
  return <section id="realtime" className="section"><div className="section-heading"><div><p className="eyebrow">02 / REALTIME</p><h2>讓資料動起來</h2></div><p>輸入你自己的服務網址，<br />試試即時收發。</p></div>
    <div className="notice"><span>↗</span><p>連線由你啟動。瀏覽器需要支援 WebSocket 的服務；若網站使用 HTTPS，請使用 <strong>wss://</strong>。此範例不提供帳密輸入。</p></div>
    <div className="grid three"><article className="card"><div className="card-head"><span className="icon blue">↔</span><span className="index">05</span></div><div className="tags"><span>WEBSOCKET</span></div><h3>雙向連線</h3><p className="card-desc">連接 WebSocket 服務，傳送並接收文字訊息。</p><WebSocketDemo /></article>
      <article className="card"><div className="card-head"><span className="icon peach">◎</span><span className="index">06</span></div><div className="tags"><span>MQTT</span></div><h3>發布與訂閱</h3><p className="card-desc">連接 MQTT over WebSocket broker，測試 topic 訂閱。</p><MqttDemo /></article>
      <article className="card"><div className="card-head"><span className="icon mint">≋</span><span className="index">07</span></div><div className="tags"><span>RABBITMQ</span><span>MQTT</span></div><h3>RabbitMQ 即時資料</h3><p className="card-desc">使用 RabbitMQ Web MQTT 端點收發訊息。</p><MqttDemo rabbit /></article></div>
  </section>
}
