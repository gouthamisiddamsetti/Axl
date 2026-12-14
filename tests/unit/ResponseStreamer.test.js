import assert from 'node:assert/strict';
import { ResponseStreamerService, ResponseStreamerError, STR_STATUS } from '../../src/engines/ResponseStreamer.js';

export function runResponseStreamerSuite() {
  const svc = new ResponseStreamerService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Chunk engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, STR_STATUS.INIT);

  const ready = svc.setStatus(item.id, STR_STATUS.READY);
  assert.equal(ready.status, STR_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, STR_STATUS.INIT), ResponseStreamerError);
  assert.equal(svc.filter({ status: STR_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
