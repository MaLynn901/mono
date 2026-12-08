const { test } = require('node:test');
const assert = require('node:assert/strict');
const { evaluateAudit } = require('./pnpm-audit.cjs');
const report = (counts = {}) => JSON.stringify({ metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, ...counts } } });
const run = (status, stdout) => evaluateAudit({ status, stdout, stderr: '' });

test('clean and low reports pass; moderate emits warning', () => {
  assert.equal(run(0, report()).kind, 'success');
  assert.equal(run(1, report({ low: 1 })).ok, true);
  assert.equal(run(1, report({ moderate: 1 })).kind, 'warning');
});
test('high and critical findings fail as vulnerabilities', () => {
  assert.equal(run(1, report({ high: 1 })).kind, 'vulnerability');
  assert.equal(run(1, report({ critical: 1 })).ok, false);
});
test('execution errors, invalid output and inconsistent status fail as errors', () => {
  assert.equal(evaluateAudit({ status: null, error: new Error('missing pnpm') }).kind, 'error');
  assert.equal(run(1, 'network error').kind, 'error');
  assert.equal(run(1, JSON.stringify({ error: { code: 'NETWORK' } })).kind, 'error');
  assert.equal(run(1, report()).kind, 'error');
  assert.equal(run(2, report({ high: 1 })).kind, 'error');
  assert.equal(run(0, report({ high: 1 })).kind, 'error');
});
