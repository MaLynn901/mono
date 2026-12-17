const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { validatePR, validateFiles, range, readChanges } = require('./ci-policy.cjs')

const audit = ['docs/package.md', { before: '舊報告', after: 'pnpm audit 查核日期：2026-12-17\n測試報告' }]
const old = '## 2026-10-01：原紀錄\n\n- 保留\n'
const title = '# 歷史\n\n'
const history = ['docs/package-changelog.md', {
  before: title + old, after: title + '## 2026-12-17：修補\n\n- 驗證結果\n\n' + old,
}]
const scripts = ['code/package.json', { before: '{}', after: '{"scripts":{"test":"node --test"}}' }]
const dep = ['code/packages/a/package.json', { before: '{}', after: '{"dependencies":{"a":"1"}}' }]
const check = (...entries) => validateFiles(new Map(entries))

test('unrelated changes need no reports', () => check(['code/src/app.ts', {}]))
test('scripts require a changed dated report only', () => {
  assert.throws(() => check(scripts), /package.md/)
  assert.throws(() => check(scripts, [audit[0], { after: 'no date' }]), /package.md/)
  assert.throws(() => check(scripts, [audit[0], { ...audit[1], before: audit[1].after }]), /package.md/)
  check(scripts, audit)
})
test('multiple workspaces require history and retain previous entries', () => {
  assert.throws(() => check(scripts, dep, audit), /changelog/)
  assert.throws(() => check(dep, audit, [history[0], { ...history[1], after: history[1].after.replace(old, '') }]), /changelog/)
  check(scripts, dep, audit, history)
})
test('lock-only and patch fixes require both documents', () => {
  for (const path of ['code/pnpm-lock.yaml', 'code/patches/test.patch']) {
    assert.throws(() => check([path, {}]), /package.md/)
    assert.throws(() => check([path, {}], audit), /changelog/)
    check([path, {}], audit, history)
  }
})
test('rename treated as removal and addition, including whitespace in file names', () => {
  const run = command => command === 'diff'
    ? 'D\0code/apps/old/package.json\0A\0code/apps/new name/package.json\0' : '{}'
  const changes = readChanges('base', 'head', run)
  assert.equal(changes.size, 2)
  for (const change of changes) assert.throws(() => check(change, audit), /changelog/)
})
test('empty PR, untouched template, missing risk or reason are rejected', () => {
  const template = readFileSync(join(__dirname, '../pull_request_template.md'), 'utf8')
  for (const body of [null, template, '## 範圍\n修改\n## 驗證\n測試\n## 風險\n不適用']) {
    assert.throws(() => validatePR({ body }), /PR/)
  }
})
test('PR text stays data, only the Dependabot bot skips description validation', () => {
  validatePR({ body: '## 範圍\r\n$(example)\r\n## 驗證\r\n測試通過\r\n## 風險\r\n不適用，僅文件' })
  validatePR({ user: { login: 'dependabot[bot]', type: 'Bot' } })
  assert.throws(() => validatePR({ user: { login: 'dependabot[bot]', type: 'User' } }), /PR/)
})
test('push and PR ranges use event commits and fail on missing baseline', () => {
  const head = 'a'.repeat(40)
  const base = 'b'.repeat(40)
  const initial = { before: '0'.repeat(40) }
  assert.deepEqual(range('push', { before: base }, head), [base, head])
  assert.deepEqual(range('push', initial, head, (_, ref) => {
    assert.equal(ref, 'refs/remotes/origin/main')
    return base
  }), [base, head])
  const pr = { head: { sha: head }, base: { sha: base } }
  assert.deepEqual(range('pull_request', { pull_request: pr }, '', () => base), [base, head])
  assert.throws(() => range('push', {}, head))
  assert.throws(() => range('push', initial, head, () => ''))
})

test('comment-only evidence and hidden headings do not satisfy the policy', () => {
  const prefix = '## 範圍\n文件\n## 驗證\n本機通過\n'
  for (const risk of ['<!--\n## 風險\n無\n-->', '## 風險\n<!-- 一 --> <!-- 二 -->', '## 風險\n<!-- 未完成']) {
    assert.throws(() => validatePR({ body: prefix + risk }), /風險/)
  }
  validatePR({ body: prefix + '## 風險\n<!-- 說明 --!>文件更新' })
  validatePR({ body: prefix + '## 風險\n<!-- 說明 -->僅資料格式變更' })
})
