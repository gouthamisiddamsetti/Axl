import assert from 'node:assert/strict';
import { TokenBudgeterService, TokenBudgeterError, TKN_STATUS } from '../../src/engines/TokenBudgeter.js';

export function runTokenBudgeterSuite() {
  const svc = new TokenBudgeterService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Quota engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, TKN_STATUS.INIT);

  const ready = svc.setStatus(item.id, TKN_STATUS.READY);
  assert.equal(ready.status, TKN_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, TKN_STATUS.INIT), TokenBudgeterError);
  assert.equal(svc.filter({ status: TKN_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
