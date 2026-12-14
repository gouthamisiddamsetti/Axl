import assert from 'node:assert/strict';
import { IntentClassifierService, IntentClassifierError, INT_STATUS } from '../../src/engines/IntentClassifier.js';

export function runIntentClassifierSuite() {
  const svc = new IntentClassifierService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Intent engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, INT_STATUS.INIT);

  const ready = svc.setStatus(item.id, INT_STATUS.READY);
  assert.equal(ready.status, INT_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, INT_STATUS.INIT), IntentClassifierError);
  assert.equal(svc.filter({ status: INT_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
