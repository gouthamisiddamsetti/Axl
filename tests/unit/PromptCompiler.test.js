import assert from 'node:assert/strict';
import { PromptCompilerService, PromptCompilerError, PRM_STATUS } from '../../src/engines/PromptCompiler.js';

export function runPromptCompilerSuite() {
  const svc = new PromptCompilerService({ maxItems: 100, strict: true });
  const item = svc.register({ name: 'Init Template engine', summary: 'Baseline validation', score: 90, tags: ['axl', 'core'] });
  assert.equal(item.status, PRM_STATUS.INIT);

  const ready = svc.setStatus(item.id, PRM_STATUS.READY);
  assert.equal(ready.status, PRM_STATUS.READY);
  assert.equal(ready.version, 2);

  assert.throws(() => svc.setStatus(item.id, PRM_STATUS.INIT), PromptCompilerError);
  assert.equal(svc.filter({ status: PRM_STATUS.READY, minScore: 80 }).length, 1);
  assert.equal(svc.stats().total, 1);
  return true;
}
