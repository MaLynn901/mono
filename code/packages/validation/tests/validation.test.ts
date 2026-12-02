import { describe, expect, it } from 'vitest'
import { z } from '@repo/validation'

const userSchema = z.object({ name: z.string().min(1), email: z.email() })

describe('Zod 文件範例', () => {
  it('接受有效使用者資料', () => {
    const user = { name: '小明', email: 'ming@example.com' }
    expect(userSchema.safeParse(user)).toEqual({ success: true, data: user })
  })

  it('拒絕空白名稱及不合法的電子郵件', () => {
    const result = userSchema.safeParse({ name: '', email: 'invalid' })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues.map((issue) => issue.path[0])).toEqual(['name', 'email'])
    expect(() => userSchema.parse({ name: '', email: 'invalid' })).toThrow()
  })
})
