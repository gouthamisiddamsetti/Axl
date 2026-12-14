/**
 * @fileoverview FallbackOrchestrator engine for Axl.
 * Provides deterministic state transitions, schema validation, and indexed lookup for Failover records.
 */

export class FallbackOrchestratorError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'FallbackOrchestratorError';
    this.code = code;
    this.details = details;
    this.timestamp = new Date().toISOString();
  }
}

export const FBK_STATUS = Object.freeze({
  INIT: 'INIT',
  READY: 'READY',
  RUNNING: 'RUNNING',
  PAUSED: 'PAUSED',
  VERIFIED: 'VERIFIED',
  ARCHIVED: 'ARCHIVED'
});

const TRANSITION_RULES = Object.freeze({
  INIT: ['READY', 'ARCHIVED'],
  READY: ['RUNNING', 'PAUSED', 'VERIFIED'],
  PAUSED: ['READY', 'ARCHIVED'],
  RUNNING: ['PAUSED', 'VERIFIED'],
  VERIFIED: ['ARCHIVED'],
  ARCHIVED: []
});

export class FallbackOrchestratorService {
  constructor(options = {}) {
    this.items = new Map();
    this.auditLog = [];
    this.maxItems = Number.isInteger(options.maxItems) ? options.maxItems : 5000;
    this.strict = Boolean(options.strict ?? true);
  }

  buildId(index) {
    return 'FBK-' + String(index).padStart(5, '0');
  }

  validate(payload) {
    if (!payload || typeof payload !== 'object') {
      throw new FallbackOrchestratorError('INVALID_PAYLOAD', 'Failover payload must be a valid object.');
    }
    if (typeof payload.name !== 'string' || payload.name.trim().length < 3) {
      throw new FallbackOrchestratorError('INVALID_NAME', 'Failover name must be at least 3 characters.');
    }
    if (payload.score !== undefined && (payload.score < 0 || payload.score > 100)) {
      throw new FallbackOrchestratorError('INVALID_SCORE', 'Score must be between 0 and 100.');
    }
    return true;
  }

  register(payload) {
    if (this.items.size >= this.maxItems) {
      throw new FallbackOrchestratorError('CAPACITY_LIMIT', 'Maximum capacity reached in FallbackOrchestrator.');
    }
    this.validate(payload);
    const id = payload.id || this.buildId(this.items.size + 1);
    if (this.items.has(id)) {
      throw new FallbackOrchestratorError('DUPLICATE_ID', 'Duplicate Failover identifier: ' + id, { id });
    }
    const now = new Date().toISOString();
    const record = {
      id,
      name: payload.name.trim(),
      summary: String(payload.summary || '').trim(),
      status: FBK_STATUS.INIT,
      score: payload.score ?? 80,
      tags: Array.isArray(payload.tags) ? [...new Set(payload.tags)] : [],
      owner: payload.owner || 'Shankar1234566',
      createdAt: now,
      updatedAt: now,
      version: 1
    };
    this.items.set(id, record);
    this.logAudit('REGISTER', id, null, record.status);
    return structuredClone(record);
  }

  get(id) {
    const found = this.items.get(id);
    if (!found) {
      throw new FallbackOrchestratorError('NOT_FOUND', 'Failover not found: ' + id, { id });
    }
    return structuredClone(found);
  }

  setStatus(id, nextStatus) {
    const current = this.items.get(id);
    if (!current) {
      throw new FallbackOrchestratorError('NOT_FOUND', 'Failover not found: ' + id, { id });
    }
    const allowed = TRANSITION_RULES[current.status] || [];
    if (this.strict && !allowed.includes(nextStatus)) {
      throw new FallbackOrchestratorError(
        'INVALID_TRANSITION',
        'Cannot transition Failover from ' + current.status + ' to ' + nextStatus,
        { id, from: current.status, to: nextStatus }
      );
    }
    const prev = current.status;
    current.status = nextStatus;
    current.updatedAt = new Date().toISOString();
    current.version += 1;
    this.logAudit('STATUS_CHANGE', id, prev, nextStatus);
    return structuredClone(current);
  }

  filter(query = {}) {
    const out = [];
    for (const item of this.items.values()) {
      if (query.status && item.status !== query.status) continue;
      if (query.owner && item.owner !== query.owner) continue;
      if (query.minScore !== undefined && item.score < query.minScore) continue;
      if (query.tag && !item.tags.includes(query.tag)) continue;
      if (query.keyword) {
        const kw = query.keyword.toLowerCase();
        if (!item.name.toLowerCase().includes(kw) && !item.summary.toLowerCase().includes(kw)) continue;
      }
      out.push(structuredClone(item));
    }
    return out.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  }

  stats() {
    const summary = { total: this.items.size, byStatus: {}, meanScore: 0 };
    let sum = 0;
    for (const item of this.items.values()) {
      summary.byStatus[item.status] = (summary.byStatus[item.status] || 0) + 1;
      sum += item.score;
    }
    summary.meanScore = this.items.size ? Number((sum / this.items.size).toFixed(2)) : 0;
    return summary;
  }

  logAudit(event, entityId, fromState, toState) {
    this.auditLog.push({ event, entityId, fromState, toState, timestamp: new Date().toISOString() });
  }
}
