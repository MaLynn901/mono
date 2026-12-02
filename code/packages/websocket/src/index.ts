/** Open a native WebSocket; callers manage events, reconnects and closing it. */
export function openWebSocket(url: string | URL, protocols?: string | string[]): WebSocket {
  return protocols === undefined ? new WebSocket(url) : new WebSocket(url, protocols)
}
