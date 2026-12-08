const { readFileSync } = require('node:fs');

function evaluateAudit({ status, stdout, error }) {
  if (error || status === null) return { ok: false, kind: 'error', message: '無法讀取 pnpm audit 結果或程序異常結束' };
  let report;
  try { report = JSON.parse(stdout); } catch { return { ok: false, kind: 'error', message: `pnpm audit 未回傳有效 JSON（狀態 ${status}）；請檢查 registry、網路與工具` }; }
  const counts = report?.metadata?.vulnerabilities;
  const levels = ['info', 'low', 'moderate', 'high', 'critical'];
  if (report.error || !counts || levels.some(level => !Number.isSafeInteger(counts[level]) || counts[level] < 0)) {
    return { ok: false, kind: 'error', message: 'pnpm audit 回傳錯誤或不完整結果；請檢查 registry、網路與工具' };
  }
  const total = levels.reduce((sum, level) => sum + counts[level], 0);
  if ((status !== 0 && status !== 1) || (status === 1 && total === 0) || (status === 0 && total > 0)) {
    return { ok: false, kind: 'error', message: `pnpm audit 的結束狀態 ${status} 與結果不一致` };
  }
  const summary = levels.map(level => `${level}: ${counts[level]}`).join(', ');
  if (counts.high || counts.critical) return { ok: false, kind: 'vulnerability', message: `發現 High／Critical 漏洞：${summary}` };
  if (counts.moderate) return { ok: true, kind: 'warning', message: `發現 Moderate 漏洞，請追蹤修補：${summary}` };
  return { ok: true, kind: 'success', message: `pnpm audit 完成：${summary}` };
}

if (require.main === module) {
  let result;
  try {
    const status = Number(process.argv[2]);
    if (!Number.isInteger(status) || status < 0 || !process.argv[2]) throw new Error('缺少有效結束狀態');
    result = { stdout: readFileSync(0, 'utf8'), status };
  } catch (error) { result = { error, status: null }; }
  const outcome = evaluateAudit(result);
  let prefix = '';
  if (outcome.kind === 'warning') prefix = '::warning::';
  else if (!outcome.ok) prefix = '::error::';
  console.log(prefix + outcome.message.replace(/[\r\n]/g, ' '));
  if (!outcome.ok) process.exitCode = 1;
}

module.exports = { evaluateAudit };
