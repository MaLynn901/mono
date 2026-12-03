import React from 'react'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createI18n, I18nextProvider, refreshRemoteTranslations, useTranslation } from '@repo/i18n'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

async function makeI18n() {
  return createI18n({
    lng: 'zh-TW',
    fallbackLng: 'en',
    resources: {
      'zh-TW': { translation: { greeting: '你好', localOnly: '保留' } },
      en: { translation: { greeting: 'Hello', fallback: 'Fallback' } },
    },
  })
}

describe('i18n 與遠端翻譯', () => {
  it('切換語言並使用備援翻譯', async () => {
    const i18n = await makeI18n()
    expect(i18n.t('greeting')).toBe('你好')
    expect(i18n.t('fallback')).toBe('Fallback')
    await i18n.changeLanguage('en')
    expect(i18n.t('greeting')).toBe('Hello')
  })

  it('載入遠端翻譯並更新 React 畫面，同時保留本地文字', async () => {
    const i18n = await makeI18n()
    function Greeting() {
      const { t } = useTranslation()
      return <p>{t('greeting')}</p>
    }
    render(<I18nextProvider i18n={i18n}><Greeting /></I18nextProvider>)
    expect(screen.getByText('你好')).toBeTruthy()
    const mockFetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ greeting: '遠端更新' }), { status: 200 }))
    vi.stubGlobal('fetch', mockFetch)
    await refreshRemoteTranslations(i18n, { url: 'https://example.test/zh-TW.json', language: 'zh-TW' })
    await waitFor(() => expect(screen.getByText('遠端更新')).toBeTruthy())
    expect(i18n.t('localOnly')).toBe('保留')
    expect(mockFetch).toHaveBeenCalledWith('https://example.test/zh-TW.json', { cache: 'no-store', signal: undefined })
  })

  it('HTTP 或 JSON 結構錯誤不會覆蓋現有翻譯', async () => {
    const i18n = await makeI18n()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(new Response('[]', { status: 200 }))
      .mockResolvedValueOnce(new Response('{"__proto__":{"polluted":"yes"}}', { status: 200 })))
    const options = { url: 'https://example.test/zh.json', language: 'zh-TW' }
    await expect(refreshRemoteTranslations(i18n, options)).rejects.toThrow('HTTP 503')
    await expect(refreshRemoteTranslations(i18n, options)).rejects.toThrow('JSON object')
    await expect(refreshRemoteTranslations(i18n, options)).rejects.toThrow('Unsafe translation key')
    expect(i18n.t('greeting')).toBe('你好')
    expect(Object.prototype).not.toHaveProperty('polluted')
  })

  it('較慢的舊請求不會覆蓋較新的結果', async () => {
    const i18n = await makeI18n()
    let resolveOld!: (response: Response) => void
    vi.stubGlobal('fetch', vi.fn().mockImplementationOnce(() => new Promise<Response>((resolve) => { resolveOld = resolve }))
      .mockResolvedValueOnce(new Response('{"greeting":"最新"}', { status: 200 })))
    const options = { url: 'https://example.test/zh.json', language: 'zh-TW' }
    const old = refreshRemoteTranslations(i18n, options)
    await refreshRemoteTranslations(i18n, options)
    resolveOld(new Response('{"greeting":"舊版"}', { status: 200 }))
    await expect(old).rejects.toThrow('superseded')
    expect(i18n.t('greeting')).toBe('最新')
  })
})
