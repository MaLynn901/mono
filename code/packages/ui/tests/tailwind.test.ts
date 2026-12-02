import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

it('透過現有 Vite 應用程式編譯共用 Tailwind 樣式', () => {
  const output = mkdtempSync(resolve(tmpdir(), 'repo-tailwind-test-'))
  try {
    execFileSync('pnpm', ['exec', 'vite', 'build', '--outDir', output], {
      cwd: resolve(import.meta.dirname, '../../../apps/web'),
      stdio: 'pipe',
    })
    const cssFile = readdirSync(resolve(output, 'assets')).find((file) => file.endsWith('.css'))
    expect(cssFile).toBeDefined()
    const css = readFileSync(resolve(output, 'assets', cssFile!), 'utf8')
    expect(css).toContain('.mx-auto')
  } finally {
    rmSync(output, { recursive: true, force: true })
  }
}, 30000)
