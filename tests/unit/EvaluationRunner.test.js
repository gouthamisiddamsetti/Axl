import assert from 'node:assert/strict';
import { EvaluationRunnerService, EvaluationRunnerError, EVL_STATUS } from '../../src/engines/EvaluationRunner.js';

export function runEvaluationRunnerSuite() {
  const svc = new EvaluationRunnerService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Benchmark engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, EVL_STATUS.INIT);

  const ready = svc.setStatus(item.id, EVL_STATUS.READY);
  assert.equal(ready.status, EVL_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, EVL_STATUS.INIT), EvaluationRunnerError);
  assert.equal(svc.filter({ status: EVL_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
