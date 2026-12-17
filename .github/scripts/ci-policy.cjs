const { execFileSync } = require('node:child_process')
const { readFileSync } = require('node:fs')
const { isDeepStrictEqual } = require('node:util')

const report = 'docs/package.md'
const history = 'docs/package-changelog.md'
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })

function validatePR(pr) {
  if (pr.user?.login === 'dependabot[bot]' && pr.user.type === 'Bot') return
  const filled = new Set()
  let section
  let inComment = false
  for (const raw of (pr.body || '').split(/\r?\n/)) {
    // Keep visible segments separate. Comment contents cannot supply headings or evidence.
    for (const part of raw.split(/(<!--|--!?>)/)) {
      if (part === '<!--') inComment = true
      else if (part === '-->' || part === '--!>') inComment = false
      else if (!inComment) {
        const line = part.trim()
        if (/^#{1,6}\s/.test(line)) section = line
        else if (line && !/^(待填|不適用|N\/A|[-*] \[ \])$/i.test(line)) filled.add(section)
      }
    }
  }
  for (const name of ['## 範圍', '## 驗證', '## 風險']) {
    if (!filled.has(name)) throw new Error('請填寫 PR 欄位與具體內容 ' + name)
  }
}

function dependencies(content) {
  const json = JSON.parse(content)
  const keys = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies',
    'overrides', 'resolutions', 'pnpm', 'bundledDependencies', 'bundleDependencies']
  return keys.map(key => json[key])
}

function validateFiles(changes) {
  let audit = false
  let log = false
  for (const [path, { before, after }] of changes) {
    if (path === 'code/pnpm-lock.yaml' || /^code\/patches\/.+\.patch$/.test(path)) log = true
    if (!/^code\/(?:[^/]+\/)*package\.json$/.test(path)) continue
    audit = true
    if (!before || !after || !isDeepStrictEqual(dependencies(before), dependencies(after))) log = true
  }
  if (!audit && !log) return
  const file = changes.get(report)
  if (!file?.after || file.before?.trim() === file.after.trim() ||
      !/^pnpm audit 查核日期：\d{4}-\d{2}-\d{2}/m.test(file.after)) {
    throw new Error('請執行 pnpm audit --json 並更新 docs/package.md（含查核日期）')
  }
  if (!log) return
  const { before, after } = changes.get(history) || {}
  // The repository keeps the newest dated entries first.
  const start = before?.search(/^## /m) ?? -1
  const prefix = before?.slice(0, start)
  const suffix = before?.slice(start)
  const added = after?.slice(start, after.length - (suffix?.length || 0))
  if (start < 0 || !after?.startsWith(prefix) || !after.endsWith(suffix) ||
      !/^## \d{4}-\d{2}-\d{2}[^\n]*\n\s*\S/.test(added)) {
    throw new Error('請在 docs/package-changelog.md 最前方新增日期與內容並保留舊紀錄')
  }
}

function range(event, payload, sha, run = git) {
  const commit = value => {
    if (!/^[a-f0-9]{40}$/.test(value) || /^0+$/.test(value)) throw new Error('缺少有效 Git 版本')
    return value
  }
  const head = commit(event === 'pull_request' ? payload.pull_request.head.sha : sha)
  if (event === 'push' && !/^0{40}$/.test(payload.before)) return [commit(payload.before), head]
  const base = event === 'pull_request' ? commit(payload.pull_request.base.sha) : 'refs/remotes/origin/main'
  return [commit(run('merge-base', base, head).trim()), head]
}

function readChanges(base, head, run = git) {
  const parts = run('diff', '--no-renames', '--name-status', '-z', base, head, '--', 'code', report, history).split('\0')
  const changes = new Map()
  for (let i = 0; i < parts.length - 1; i += 2) {
    const path = parts[i + 1]
    if (path === 'code/pnpm-lock.yaml' || /^code\/patches\/.+\.patch$/.test(path)) {
      changes.set(path, {})
    } else if (path === report || path === history || path.endsWith('/package.json')) {
      changes.set(path, {
        before: parts[i] === 'A' ? undefined : run('show', base + ':' + path),
        after: parts[i] === 'D' ? undefined : run('show', head + ':' + path),
      })
    }
  }
  return changes
}

if (require.main === module) {
  const event = process.env.GITHUB_EVENT_NAME
  const payload = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
  if (event === 'pull_request') validatePR(payload.pull_request)
  validateFiles(readChanges(...range(event, payload, process.env.GITHUB_SHA)))
}

module.exports = { validatePR, validateFiles, range, readChanges }
