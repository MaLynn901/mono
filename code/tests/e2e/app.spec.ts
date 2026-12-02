import { expect, test } from '@playwright/test'

test('首頁的共用按鈕可更新次數', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Vite + React + TypeScript' })).toBeVisible()
  const button = page.getByRole('button', { name: '已點擊 0 次' })
  await button.click()
  await expect(page.getByRole('button', { name: '已點擊 1 次' })).toBeVisible()
})
