import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

it('可在 Vite 中匯入三個地圖入口和 CSS', () => {
  const output = mkdtempSync(resolve(tmpdir(), 'repo-map-test-'))
  try {
    execFileSync('pnpm', ['exec', 'vite', 'build', resolve(import.meta.dirname, 'fixture'), '--outDir', output], {
      cwd: resolve(import.meta.dirname, '../../../apps/web'),
      stdio: 'pipe',
    })
    const files = readdirSync(resolve(output, 'assets'))
    const cssFile = files.find((file) => file.endsWith('.css'))
    expect(cssFile).toBeDefined()
    const css = readFileSync(resolve(output, 'assets', cssFile!), 'utf8')
    expect(css).toContain('.leaflet-container')
    expect(css).toContain('.maplibregl-map')
    expect(css).toContain('.cesium-widget')
  } finally {
    rmSync(output, { recursive: true, force: true })
  }
}, 60000)
