import { createInstance } from 'i18next'
import type { i18n, InitOptions, ResourceKey } from 'i18next'
import { initReactI18next } from 'react-i18next'

export { I18nextProvider, Trans, useTranslation } from 'react-i18next'
export type { i18n, InitOptions, Resource } from 'i18next'

/** Create an isolated i18next instance for one application. */
export async function createI18n(options: InitOptions = {}): Promise<i18n> {
  const instance = createInstance()
  instance.use(initReactI18next)
  await instance.init({
    fallbackLng: 'en',
    ...options,
    interpolation: { escapeValue: false, ...options.interpolation },
    react: { useSuspense: false, bindI18nStore: 'added removed', ...options.react },
  })
  return instance
}

const pending = new WeakMap<i18n, Map<string, number>>()
const forbiddenKeys = new Set(['__proto__', 'prototype', 'constructor'])

function validateKeys(value: unknown): void {
  if (value === null || typeof value !== 'object') return
  for (const [key, child] of Object.entries(value)) {
    if (forbiddenKeys.has(key)) throw new TypeError('Unsafe translation key')
    validateKeys(child)
  }
}

export interface RemoteTranslationOptions {
  url: string
  language: string
  namespace?: string
  signal?: AbortSignal
}

/** Fetch and merge a translation JSON object; failures leave existing resources intact. */
export async function refreshRemoteTranslations(instance: i18n, options: RemoteTranslationOptions): Promise<void> {
  const namespace = options.namespace ?? 'translation'
  const key = JSON.stringify([options.language, namespace])
  let requests = pending.get(instance)
  if (!requests) {
    requests = new Map()
    pending.set(instance, requests)
  }
  const sequence = (requests.get(key) ?? 0) + 1
  requests.set(key, sequence)

  const response = await fetch(options.url, { cache: 'no-store', signal: options.signal })
  if (!response.ok) throw new Error(`Translation request failed: HTTP ${response.status}`)
  const value: unknown = await response.json()
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('Translations must be a JSON object')
  }
  validateKeys(value)
  if (requests.get(key) !== sequence) throw new Error('Translation request superseded')
  instance.addResourceBundle(options.language, namespace, value as ResourceKey, true, true)
}
