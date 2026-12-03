import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { QueryClient, QueryClientProvider } from '@repo/query'
import { createI18n, I18nextProvider } from '@repo/i18n'
import './styles.css'

const queryClient = new QueryClient()

const root = createRoot(document.getElementById('root')!)

void createI18n({
  lng: 'zh-TW', fallbackLng: 'en',
  resources: {
    'zh-TW': { translation: { greeting: '你好，世界', description: '這是一段本地翻譯。' } },
    en: { translation: { greeting: 'Hello, world', description: 'This is a local translation.' } },
  },
}).then((i18n) => {
  root.render(
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={queryClient}><App /></QueryClientProvider>
      </I18nextProvider>
    </StrictMode>,
  )
}).catch(() => root.render(<p>初始化失敗，請重新整理頁面。</p>))
