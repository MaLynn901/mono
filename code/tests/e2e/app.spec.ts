import { expect, test } from '@playwright/test'

test('首頁的共用按鈕可更新次數', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /共用套件，\s*實際操作。/ })).toBeVisible()
  const button = page.getByRole('button', { name: '已點擊 0 次' })
  await button.click()
  await expect(page.getByRole('button', { name: '已點擊 1 次' })).toBeVisible()
})

test('手機版可正常呈現且沒有水平溢出', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /共用套件，\s*實際操作。/ })).toBeVisible()
  const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }))
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width)
})

test('查詢、驗證與多語系範例可互動', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: '讀取資料' }).click()
  await expect(page.getByText('系統運作正常 · 本機範例資料')).toBeVisible()
  await page.getByLabel('電子郵件').fill('bad-address')
  await page.getByRole('button', { name: '驗證', exact: true }).click()
  await expect(page.getByText('請輸入有效的電子郵件地址')).toBeVisible()
  await page.getByLabel('電子郵件').fill('test@example.com')
  await page.getByRole('button', { name: '驗證', exact: true }).click()
  await expect(page.getByText('格式正確')).toBeVisible()
  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.getByText('Hello, world')).toBeVisible()
  await page.getByRole('button', { name: '更新翻譯' }).click()
  await expect(page.getByText('Hello from the updated translation')).toBeVisible()
})

test('IndexedDB 範例在重新載入後仍可讀取並刪除筆記', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('本機筆記').fill('持久化範例')
  await page.getByRole('button', { name: '儲存筆記' }).click()
  await expect(page.getByText('已儲存至瀏覽器', { exact: false })).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: '讀取筆記' }).click()
  await expect(page.getByLabel('本機筆記')).toHaveValue('持久化範例')
  await page.getByRole('button', { name: '刪除筆記' }).click()
  await expect(page.getByText('已刪除儲存的內容', { exact: false })).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: '讀取筆記' }).click()
  await expect(page.getByText('沒有儲存的內容', { exact: false })).toBeVisible()
})

test('連線與地圖範例不會自動連接外部服務', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('尚未連線')).toHaveCount(3)
  await page.getByLabel('WebSocket 網址', { exact: true }).fill('invalid')
  await page.locator('article').filter({ hasText: '雙向連線' }).getByRole('button', { name: '連線', exact: true }).click()
  await expect(page.getByText('請輸入有效的 ws:// 或 wss:// 網址')).toBeVisible()
  await page.getByRole('button', { name: /MapTiler 向量地圖與樣式/ }).click()
  await page.getByRole('button', { name: '載入地圖 ↗' }).click()
  await expect(page.getByText('請先輸入 MapTiler API key。')).toBeVisible()
})

test('WebSocket 可以透過模擬服務收發訊息', async ({ page }) => {
  await page.routeWebSocket('wss://socket.example.test/socket', (socket) => {
    socket.onMessage((message) => socket.send(message))
  })
  await page.goto('/')
  const card = page.locator('article').filter({ hasText: '雙向連線' })
  await page.getByLabel('WebSocket 網址', { exact: true }).fill('wss://socket.example.test/socket')
  await card.getByRole('button', { name: '連線', exact: true }).click()
  await expect(card.getByText('已連線', { exact: true })).toBeVisible()
  await page.getByLabel('傳送訊息').fill('測試訊息')
  await card.getByRole('button', { name: '傳送' }).click()
  await expect(card.getByText('測試訊息', { exact: true })).toBeVisible()
})

for (const variant of [
  { name: '發布與訂閱', label: 'MQTT over WebSocket 網址', url: 'wss://broker.example.test/mqtt' },
  { name: 'RabbitMQ 即時資料', label: 'RabbitMQ Web MQTT 網址', url: 'wss://broker.example.test/ws' },
]) {
  test(`${variant.name}可以透過模擬 broker 訂閱與發布`, async ({ page }) => {
    await page.routeWebSocket(variant.url, (socket) => {
      socket.onMessage((message) => {
        const packet = Buffer.from(message)
        const type = packet[0] >> 4
        if (type === 1) socket.send(Buffer.from([0x20, 0x02, 0x00, 0x00]))
        if (type === 8) socket.send(Buffer.from([0x90, 0x03, packet[2], packet[3], 0x00]))
        if (type === 3) socket.send(packet)
      })
    })
    await page.goto('/')
    const card = page.locator('article').filter({ hasText: variant.name })
    await page.getByLabel(variant.label, { exact: true }).fill(variant.url)
    await card.getByRole('button', { name: '連線', exact: true }).click()
    await expect(card.getByText('已連線', { exact: true })).toBeVisible()
    await card.getByRole('button', { name: '訂閱' }).click()
    await expect(card.getByText('已訂閱 demo/status')).toBeVisible()
    await card.getByRole('button', { name: '發布' }).click()
    await expect(card.getByText('demo/status: hello')).toBeVisible()
  })
}

test('Leaflet 與 Cesium 能在瀏覽器建立地圖', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('https://tile.openstreetmap.org/**', (route) => route.abort())
  await page.goto('/')
  await page.getByRole('button', { name: '載入地圖 ↗' }).click()
  await expect(page.locator('.leaflet-container')).toBeVisible()
  await page.getByRole('button', { name: /Cesium 互動式 3D 地球/ }).click()
  const terrainAsset = page.waitForResponse((response) => response.url().includes('/cesium/Assets/approximateTerrainHeights.json'))
  await page.getByRole('button', { name: '載入地圖 ↗' }).click()
  await expect(page.locator('.cesium-widget canvas')).toBeVisible({ timeout: 30000 })
  const response = await terrainAsset
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('application/json')
  expect(errors).toEqual([])
})

test('Cesium ion 使用輸入的 token 載入衛星底圖', async ({ page }) => {
  let receivedToken: string | null = null
  await page.route('https://api.cesium.com/v1/assets/2/endpoint**', async (route) => {
    receivedToken = new URL(route.request().url()).searchParams.get('access_token')
    await route.fulfill({ json: { type: 'IMAGERY', externalType: 'URL_TEMPLATE', attributions: [], options: { url: 'https://tiles.example.test/{z}/{x}/{y}.png' } }, headers: { 'Access-Control-Allow-Origin': '*' } })
  })
  await page.route('https://tiles.example.test/**', (route) => route.fulfill({
    contentType: 'image/png',
    headers: { 'Access-Control-Allow-Origin': '*' },
    body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=', 'base64'),
  }))
  await page.goto('/')
  await page.getByRole('button', { name: /Cesium 互動式 3D 地球/ }).click()
  await page.getByLabel('Cesium ion access token（選填）').fill('test-token')
  const tileRequest = page.waitForRequest((request) => request.url().startsWith('https://tiles.example.test/'))
  await page.getByRole('button', { name: '載入地圖 ↗' }).click()
  await expect(page.locator('.cesium-widget canvas')).toBeVisible({ timeout: 30000 })
  await tileRequest
  expect(receivedToken).toBe('test-token')
  await expect(page.getByText('Cesium ion 圖資載入失敗', { exact: false })).toHaveCount(0)
})

test('Cesium ion token 無效時顯示錯誤', async ({ page }) => {
  await page.route('https://api.cesium.com/v1/assets/2/endpoint**', (route) => route.fulfill({ status: 401, headers: { 'Access-Control-Allow-Origin': '*' }, body: 'Unauthorized' }))
  await page.goto('/')
  await page.getByRole('button', { name: /Cesium 互動式 3D 地球/ }).click()
  await page.getByLabel('Cesium ion access token（選填）').fill('invalid-token')
  await page.getByRole('button', { name: '載入地圖 ↗' }).click()
  await expect(page.getByText('Cesium ion 圖資載入失敗，請檢查 token、資源權限或網路。')).toBeVisible({ timeout: 30000 })
})

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`首頁 ${viewport.width} × ${viewport.height} 的鍵盤操作、版面與錯誤檢查`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.name))
    page.on('console', message => {
      if (message.type() === 'error') errors.push('console.error')
    })
    await page.setViewportSize(viewport)
    await page.goto('/')
    await expect(page.getByRole('heading', { name: /共用套件，\s*實際操作。/ })).toBeVisible()
    const button = page.getByRole('button', { name: '已點擊 0 次' })
    for (let step = 0; step < 30; step++) {
      await page.keyboard.press('Tab')
      if (await button.evaluate(element => element.matches(':focus-visible'))) break
    }
    await expect(button).toBeFocused()
    await expect(button).toBeInViewport()
    expect(await button.evaluate(element => {
      const style = getComputedStyle(element)
      return element.matches(':focus-visible') && style.outlineStyle !== 'none' &&
        Number.parseFloat(style.outlineWidth) > 0 && style.outlineColor !== 'rgba(0, 0, 0, 0)'
    })).toBe(true)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: '已點擊 1 次' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
    expect(errors).toEqual([])
  })
}
