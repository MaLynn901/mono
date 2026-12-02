import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button } from '@repo/ui'

afterEach(cleanup)

describe('共用 Button', () => {
  it('呈現文件範例並在點擊時呼叫處理函式', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>儲存</Button>)
    const button = screen.getByRole('button', { name: '儲存' })
    expect(button.className).toContain('MuiButton-contained')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('停用時不觸發點擊', () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>儲存</Button>)
    const button = screen.getByRole('button', { name: '儲存' }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    button.click()
    expect(onClick).not.toHaveBeenCalled()
  })
})
