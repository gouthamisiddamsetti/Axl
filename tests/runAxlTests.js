import { runContextRouterSuite } from './unit/ContextRouter.test.js';
import { runIntentClassifierSuite } from './unit/IntentClassifier.test.js';
import { runSessionMemorySuite } from './unit/SessionMemory.test.js';
import { runPromptCompilerSuite } from './unit/PromptCompiler.test.js';
import { runToolDispatcherSuite } from './unit/ToolDispatcher.test.js';
import { runResponseStreamerSuite } from './unit/ResponseStreamer.test.js';
import { runGuardrailFilterSuite } from './unit/GuardrailFilter.test.js';
import { runTokenBudgeterSuite } from './unit/TokenBudgeter.test.js';
import { runTelemetrySinkSuite } from './unit/TelemetrySink.test.js';
import { runPluginRegistrySuite } from './unit/PluginRegistry.test.js';
import { runCacheManagerSuite } from './unit/CacheManager.test.js';
import { runFallbackOrchestratorSuite } from './unit/FallbackOrchestrator.test.js';
import { runVectorIndexerSuite } from './unit/VectorIndexer.test.js';
import { runEvaluationRunnerSuite } from './unit/EvaluationRunner.test.js';

const suites = [
  runContextRouterSuite, runIntentClassifierSuite, runSessionMemorySuite, runPromptCompilerSuite,
  runToolDispatcherSuite, runResponseStreamerSuite, runGuardrailFilterSuite, runTokenBudgeterSuite,
  runTelemetrySinkSuite, runPluginRegistrySuite, runCacheManagerSuite, runFallbackOrchestratorSuite,
  runVectorIndexerSuite, runEvaluationRunnerSuite
];
let passed = 0;
suites.forEach(fn => { if (fn()) passed++; });
console.log('Passed ' + passed + '/' + suites.length + ' Axl engine test suites.');
