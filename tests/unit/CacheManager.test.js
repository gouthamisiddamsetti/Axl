import assert from 'node:assert/strict';
import { CacheManagerService, CacheManagerError, CCH_STATUS } from '../../src/engines/CacheManager.js';

export function runCacheManagerSuite() {
  const svc = new CacheManagerService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init CacheEntry engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, CCH_STATUS.INIT);

  const ready = svc.setStatus(item.id, CCH_STATUS.READY);
  assert.equal(ready.status, CCH_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, CCH_STATUS.INIT), CacheManagerError);
  assert.equal(svc.filter({ status: CCH_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
