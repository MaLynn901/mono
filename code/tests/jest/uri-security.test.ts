import { createRequire } from 'node:module'

it('ESLint 所使用的 AJV 能解析相對 JSON Schema 參照', () => {
  const eslintRequire = createRequire(require.resolve('eslint/package.json'))
  const Ajv = eslintRequire('ajv')
  const ajv = new Ajv()
  ajv.addSchema({
    $id: 'https://example.test/schemas/base.json',
    definitions: { value: { type: 'string' } },
  })
  const validate = ajv.compile({
    $id: 'https://example.test/schema.json',
    type: 'object',
    properties: { name: { $ref: 'schemas/base.json#/definitions/value' } },
  })

  expect(validate({ name: 'ok' })).toBe(true)
  expect(validate({ name: 3 })).toBe(false)
})
