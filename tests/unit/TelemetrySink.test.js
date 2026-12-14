import assert from 'node:assert/strict';
import { TelemetrySinkService, TelemetrySinkError, TLM_STATUS } from '../../src/engines/TelemetrySink.js';

export function runTelemetrySinkSuite() {
  const svc = new TelemetrySinkService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init EventLog engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, TLM_STATUS.INIT);

  const ready = svc.setStatus(item.id, TLM_STATUS.READY);
  assert.equal(ready.status, TLM_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, TLM_STATUS.INIT), TelemetrySinkError);
  assert.equal(svc.filter({ status: TLM_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
