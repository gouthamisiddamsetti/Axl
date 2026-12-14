import assert from 'node:assert/strict';
import { ToolDispatcherService, ToolDispatcherError, TLS_STATUS } from '../../src/engines/ToolDispatcher.js';

export function runToolDispatcherSuite() {
  const svc = new ToolDispatcherService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Action engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, TLS_STATUS.INIT);

  const ready = svc.setStatus(item.id, TLS_STATUS.READY);
  assert.equal(ready.status, TLS_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, TLS_STATUS.INIT), ToolDispatcherError);
  assert.equal(svc.filter({ status: TLS_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
