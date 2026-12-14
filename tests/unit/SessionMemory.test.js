import assert from 'node:assert/strict';
import { SessionMemoryService, SessionMemoryError, MEM_STATUS } from '../../src/engines/SessionMemory.js';

export function runSessionMemorySuite() {
  const svc = new SessionMemoryService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init MemorySlot engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, MEM_STATUS.INIT);

  const ready = svc.setStatus(item.id, MEM_STATUS.READY);
  assert.equal(ready.status, MEM_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, MEM_STATUS.INIT), SessionMemoryError);
  assert.equal(svc.filter({ status: MEM_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
