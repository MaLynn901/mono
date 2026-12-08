import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@repo/ui'
import { useQuery } from '@repo/query'
import { z } from '@repo/validation'
import { refreshRemoteTranslations, useTranslation } from '@repo/i18n'
import { Connections } from './Connections'
import { Maps } from './Maps'
import { IndexedDBDemo } from './IndexedDBDemo'

const emailSchema = z.email()
const dataSchema = z.object({ status: z.string(), source: z.string() })

function QueryDemo() {
  const query = useQuery({
    queryKey: ['demo-status'],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.BASE_URL}demo-data.json`)
      if (!response.ok) throw new Error('無法讀取範例資料')
      return dataSchema.parse(await response.json())
    },
    enabled: false,
    retry: false,
  })
  return <div className="demo-body">
    <p>手動取得範例資料，觀察載入狀態與快取。</p>
    <button className="secondary" onClick={() => void query.refetch()} disabled={query.isFetching}>{query.isFetching ? '讀取中…' : '讀取資料'}</button>
    <div className="result" aria-live="polite">{query.isError ? '讀取失敗，請再試一次。' : query.data ? `${query.data.status} · ${query.data.source}` : '尚未讀取資料'}</div>
  </div>
}

function I18nDemo() {
  const { t, i18n } = useTranslation()
  const [url, setUrl] = useState(`${import.meta.env.BASE_URL}locales/zh-TW.json`)
  const [status, setStatus] = useState('目前顯示本地翻譯')
  const [busy, setBusy] = useState(false)
  async function refresh() {
    setBusy(true)
    try {
      await refreshRemoteTranslations(i18n, { url, language: i18n.language })
      setStatus('翻譯更新成功')
    } catch {
      setStatus('更新失敗，已保留現有翻譯')
    } finally { setBusy(false) }
  }
  function changeLanguage(language: string) {
    void i18n.changeLanguage(language)
    setUrl(`${import.meta.env.BASE_URL}locales/${language}.json`)
    setStatus('已切換語言')
  }
  return <div className="demo-body">
    <div className="language-row" role="group" aria-label="選擇語言">
      <button type="button" className={i18n.language === 'zh-TW' ? 'selected' : ''} aria-pressed={i18n.language === 'zh-TW'} onClick={() => changeLanguage('zh-TW')}>繁體中文</button>
      <button type="button" className={i18n.language === 'en' ? 'selected' : ''} aria-pressed={i18n.language === 'en'} onClick={() => changeLanguage('en')}>English</button>
    </div>
    <div className="translation"><strong>{t('greeting')}</strong><span>{t('description')}</span></div>
    <label htmlFor="translation-url">翻譯 JSON 網址</label>
    <div className="input-row"><input id="translation-url" value={url} onChange={(event) => setUrl(event.target.value)} /><button className="secondary" onClick={() => void refresh()} disabled={busy}>{busy ? '更新中…' : '更新翻譯'}</button></div>
    <p className="hint" role="status">{status}。範例網址指向本機檔案，也可填入允許跨來源讀取的網址。</p>
  </div>
}

function ValidationDemo() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('輸入電子郵件後進行驗證。')
  function validate(event: FormEvent) {
    event.preventDefault()
    setMessage(emailSchema.safeParse(email).success ? '格式正確' : '請輸入有效的電子郵件地址')
  }
  return <form className="demo-body" onSubmit={validate} noValidate>
    <label htmlFor="email">電子郵件</label>
    <div className="input-row"><input id="email" type="email" placeholder="hello@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /><button className="secondary" type="submit">驗證</button></div>
    <p className="hint" role="status">{message}</p>
  </form>
}

export function App() {
  const [count, setCount] = useState(0)
  return <div className="shell">
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark">◈</span><span>MONO <small> / LAB</small></span></a><span className="top-note"><span className="status-dot" /> 共用套件展示</span></header>
    <main id="top" className="mx-auto">
      <section className="hero"><div className="hero-copy"><p className="eyebrow">DEVELOPER PLAYGROUND <span> / 01</span></p><h1>共用套件，<br /><em>實際操作。</em></h1><p className="lead">從元件、資料到即時連線。每一個範例，都是一個可以動手試試的起點。</p></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><span className="art-core">✳</span><span className="art-label art-a">BUILD</span><span className="art-label art-b">EXPLORE</span><span className="art-label art-c">CONNECT</span></div></section>
      <nav className="section-nav" aria-label="套件導覽"><a href="#basics">基礎功能</a><a href="#realtime">即時通訊</a><a href="#maps">地圖服務</a><span>探索套件 ↓</span></nav>
      <section id="basics" className="section"><div className="section-heading"><div><p className="eyebrow">01 / ESSENTIALS</p><h2>從基礎開始</h2></div><p>常用功能，開箱即用。<br />點擊、輸入，看看它們如何運作。</p></div>
        <div className="grid"><article className="card"><div className="card-head"><span className="icon peach">↗</span><span className="index">01</span></div><div className="tags"><span>UI</span><span>MUI + TAILWIND</span></div><h3>互動元件</h3><p className="card-desc">共用按鈕搭配樣式，建立一致的操作體驗。</p><div className="demo-body"><Button onClick={() => setCount((value) => value + 1)}>已點擊 {count} 次</Button><p className="hint">點擊按鈕，更新上方計數。</p></div></article>
          <article className="card"><div className="card-head"><span className="icon mint">⌁</span><span className="index">02</span></div><div className="tags"><span>QUERY</span><span>VALIDATION</span></div><h3>資料查詢</h3><p className="card-desc">用 Query 管理非同步資料，並以 Zod 驗證回應。</p><QueryDemo /></article>
          <article className="card"><div className="card-head"><span className="icon lilac">✓</span><span className="index">03</span></div><div className="tags"><span>VALIDATION</span><span>ZOD</span></div><h3>資料驗證</h3><p className="card-desc">在資料送出之前，先確認格式是否正確。</p><ValidationDemo /></article>
          <article className="card"><div className="card-head"><span className="icon lemon">文</span><span className="index">04</span></div><div className="tags"><span>I18N</span><span>REMOTE JSON</span></div><h3>多語系翻譯</h3><p className="card-desc">切換語言，或載入翻譯 JSON 更新內容。</p><I18nDemo /></article>
          <article className="card"><div className="card-head"><span className="icon mint">▣</span><span className="index">05</span></div><div className="tags"><span>INDEXEDDB</span><span>LOCAL</span></div><h3>瀏覽器儲存</h3><p className="card-desc">將筆記保存在此瀏覽器，重新載入後仍可讀取。</p><IndexedDBDemo /></article></div></section>
      <Connections />
      <Maps />
    </main>
    <footer><span>◈ &nbsp; MONO / LAB</span><span>為探索而建，為實作而用。</span><a href="#top">回到頂部 ↑</a></footer>
  </div>
}
