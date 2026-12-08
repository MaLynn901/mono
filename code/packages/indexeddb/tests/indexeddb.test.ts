import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it } from 'vitest'
import { deleteDB, openDB, type DBSchema, type IDBPDatabase } from '@repo/indexeddb'

interface NotesDB extends DBSchema {
  notes: { key: string, value: { id: string, text: string } }
  archive: { key: string, value: string }
}

const name = 'indexeddb-package-test'
let database: IDBPDatabase<NotesDB> | undefined

afterEach(async () => {
  database?.close()
  database = undefined
  await deleteDB(name)
})

describe('IndexedDB 文件範例', () => {
  it('建立資料表，寫入、重新開啟讀取及刪除資料', async () => {
    database = await openDB<NotesDB>(name, 1, {
      upgrade(db) { db.createObjectStore('notes', { keyPath: 'id' }) },
    })
    await database.put('notes', { id: 'welcome', text: '你好' })
    database.close()
    database = await openDB<NotesDB>(name, 1)
    expect(await database.get('notes', 'welcome')).toEqual({ id: 'welcome', text: '你好' })
    await database.delete('notes', 'welcome')
    expect(await database.get('notes', 'welcome')).toBeUndefined()
  })

  it('更新資料庫版本時可新增資料表並保留資料', async () => {
    database = await openDB<NotesDB>(name, 1, {
      upgrade(db) { db.createObjectStore('notes', { keyPath: 'id' }) },
    })
    await database.put('notes', { id: 'one', text: '保留' })
    database.close()
    database = await openDB<NotesDB>(name, 2, {
      upgrade(db) { db.createObjectStore('archive') },
    })
    expect(database.objectStoreNames.contains('archive')).toBe(true)
    expect((await database.get('notes', 'one'))?.text).toBe('保留')
  })
})
