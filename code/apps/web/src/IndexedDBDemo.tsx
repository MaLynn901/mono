import { useState } from 'react'
import { openDB, type DBSchema } from '@repo/indexeddb'

interface DemoDB extends DBSchema {
  notes: { key: string, value: { id: string, text: string } }
}

async function openNotes() {
  return openDB<DemoDB>('mono-indexeddb-demo', 1, {
    upgrade(db) { db.createObjectStore('notes', { keyPath: 'id' }) },
  })
}

export function IndexedDBDemo() {
  const [text, setText] = useState('')
  const [message, setMessage] = useState('尚未讀取資料')
  const [busy, setBusy] = useState(false)

  async function run(action: 'save' | 'load' | 'delete') {
    setBusy(true)
    try {
      const db = await openNotes()
      try {
        if (action === 'save') {
          await db.put('notes', { id: 'demo', text })
          setMessage('已儲存至瀏覽器')
        } else if (action === 'load') {
          const note = await db.get('notes', 'demo')
          setText(note?.text ?? '')
          setMessage(note ? '已讀取儲存的內容' : '沒有儲存的內容')
        } else {
          await db.delete('notes', 'demo')
          setText('')
          setMessage('已刪除儲存的內容')
        }
      } finally { db.close() }
    } catch {
      setMessage('無法使用瀏覽器儲存空間，請檢查瀏覽器設定。')
    } finally { setBusy(false) }
  }

  return <div className="demo-body">
    <label htmlFor="indexeddb-note">本機筆記</label>
    <input id="indexeddb-note" value={text} onChange={(event) => setText(event.target.value)} placeholder="輸入一則筆記" />
    <div className="actions">
      <button className="secondary" disabled={busy} onClick={() => void run('save')}>儲存筆記</button>
      <button className="secondary" disabled={busy} onClick={() => void run('load')}>讀取筆記</button>
      <button className="text-button" disabled={busy} onClick={() => void run('delete')}>刪除筆記</button>
    </div>
    <p className="hint" role="status">{message}。內容保存在此瀏覽器，請勿輸入敏感資料。</p>
  </div>
}
