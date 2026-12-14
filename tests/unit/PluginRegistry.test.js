import assert from 'node:assert/strict';
import { PluginRegistryService, PluginRegistryError, PLG_STATUS } from '../../src/engines/PluginRegistry.js';

export function runPluginRegistrySuite() {
  const svc = new PluginRegistryService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Extension engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, PLG_STATUS.INIT);

  const ready = svc.setStatus(item.id, PLG_STATUS.READY);
  assert.equal(ready.status, PLG_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, PLG_STATUS.INIT), PluginRegistryError);
  assert.equal(svc.filter({ status: PLG_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
