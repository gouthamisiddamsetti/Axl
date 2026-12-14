import assert from 'node:assert/strict';
import { VectorIndexerService, VectorIndexerError, VEC_STATUS } from '../../src/engines/VectorIndexer.js';

export function runVectorIndexerSuite() {
  const svc = new VectorIndexerService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Embedding engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, VEC_STATUS.INIT);

  const ready = svc.setStatus(item.id, VEC_STATUS.READY);
  assert.equal(ready.status, VEC_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, VEC_STATUS.INIT), VectorIndexerError);
  assert.equal(svc.filter({ status: VEC_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
