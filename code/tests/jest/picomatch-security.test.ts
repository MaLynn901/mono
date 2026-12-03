import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'

describe.each(['2.3.2', '4.0.7'])('picomatch %s 安全修補', (version) => {
  it('globstar 可比對包含換行的路徑，且保持一般路徑比對行為', () => {
    const store = resolve(process.cwd(), 'node_modules/.pnpm')
    const directory = readdirSync(store).find((name) => name.startsWith(`picomatch@${version}_patch_hash=`))
    expect(directory).toBeDefined()
    const picomatch = require(resolve(store, directory!, 'node_modules/picomatch'))

    expect(picomatch.isMatch('hello\nworld', '**')).toBe(true)
    expect(picomatch.isMatch('foo\nbar/bar', '**/bar')).toBe(true)
    expect(picomatch.isMatch('foo/hello\r\nworld', '**/*')).toBe(true)
    expect(picomatch.isMatch('foo/bar', '**/bar')).toBe(true)
    expect(picomatch.isMatch('foo/baz', '**/bar')).toBe(false)
    for (const fastpaths of [true, false]) {
      for (const separator of ['\n', '\r', '\u2028', '\u2029']) {
        expect(picomatch.isMatch(`foo${separator}bar/secret`, '**/secret', { fastpaths })).toBe(true)
      }
      expect(picomatch.isMatch('.hidden/secret', '**/secret', { fastpaths })).toBe(false)
      expect(picomatch.isMatch('folder/secret', '**/secret', { fastpaths })).toBe(true)
    }
  })
})
