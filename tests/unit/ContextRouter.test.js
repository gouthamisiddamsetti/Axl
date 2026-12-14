import assert from 'node:assert/strict';
import { ContextRouterService, ContextRouterError, CTX_STATUS } from '../../src/engines/ContextRouter.js';

export function runContextRouterSuite() {
  const svc = new ContextRouterService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Route engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, CTX_STATUS.INIT);

  const ready = svc.setStatus(item.id, CTX_STATUS.READY);
  assert.equal(ready.status, CTX_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, CTX_STATUS.INIT), ContextRouterError);
  assert.equal(svc.filter({ status: CTX_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
