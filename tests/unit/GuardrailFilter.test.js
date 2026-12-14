import assert from 'node:assert/strict';
import { GuardrailFilterService, GuardrailFilterError, GRD_STATUS } from '../../src/engines/GuardrailFilter.js';

export function runGuardrailFilterSuite() {
  const svc = new GuardrailFilterService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init PolicyRule engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, GRD_STATUS.INIT);

  const ready = svc.setStatus(item.id, GRD_STATUS.READY);
  assert.equal(ready.status, GRD_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, GRD_STATUS.INIT), GuardrailFilterError);
  assert.equal(svc.filter({ status: GRD_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
