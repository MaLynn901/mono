import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createRequire } from 'node:module'
import { dirname, join, relative } from 'node:path'
import { viteStaticCopy } from 'vite-plugin-static-copy'

const require = createRequire(import.meta.url)
const mapRequire = createRequire(require.resolve('@repo/map/cesium'))
const cesiumDir = join(dirname(mapRequire.resolve('cesium/package.json')), 'Build/Cesium')
const cesiumPrefix = relative(process.cwd(), cesiumDir).replaceAll('\\', '/').replace(/^(?:\.\.\/)+/, '').split('/').filter(Boolean).length

export default defineConfig({
  plugins: [react(), tailwindcss(), viteStaticCopy({
    targets: ['Workers', 'ThirdParty', 'Assets', 'Widgets'].map((name) => ({
      src: join(cesiumDir, name).replaceAll('\\', '/'),
      dest: 'cesium',
      rename: { stripBase: cesiumPrefix },
    })),
  })],
  define: { CESIUM_BASE_URL: JSON.stringify('/cesium/') },
  resolve: { alias: [{ find: /^leaflet$/, replacement: mapRequire.resolve('leaflet/dist/leaflet-src.esm.js') }] },
  optimizeDeps: { exclude: ['@repo/map/maptiler/vite-worker', '@maptiler/sdk/vite-worker'] },
})
