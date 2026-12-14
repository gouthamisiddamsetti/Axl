import assert from 'node:assert/strict';
import { FallbackOrchestratorService, FallbackOrchestratorError, FBK_STATUS } from '../../src/engines/FallbackOrchestrator.js';

export function runFallbackOrchestratorSuite() {
  const svc = new FallbackOrchestratorService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Failover engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, FBK_STATUS.INIT);

  const ready = svc.setStatus(item.id, FBK_STATUS.READY);
  assert.equal(ready.status, FBK_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, FBK_STATUS.INIT), FallbackOrchestratorError);
  assert.equal(svc.filter({ status: FBK_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
