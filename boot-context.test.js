'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  parseNavigationText,
  findGovernedState,
  findDailyCheckpoint,
  collectLedger,
  sourceEnvelope,
  reconcileClaims,
  renderMarkdown,
  redactUrl,
} = require('../lib/boot-context.js');

const NOW = new Date('2026-07-13T20:00:00.000Z');

function evidence(sourceId, sourceAt, authority = 'T0-ledger', policy = { fresh: 7 * 86400, aging: 30 * 86400 }) {
  return sourceEnvelope({ sourceId, authority, locator: sourceId, sourceAt }, NOW, policy);
}

function baseSources() {
  return {
    canonical: {
      instance: { role: 'canonical', accepts_mutations: true, total_events: 1900 },
      currentGoal: {
        event_id: 'goal-1', created_at_utc: '2026-07-13T18:00:00.000Z',
        goal_statement: 'Prove trusted boot.',
      },
      goalEvidence: evidence('goal-1', '2026-07-13T18:00:00.000Z'),
      stateEvent: null,
      stateEvidence: null,
      checkpoint: null,
      checkpointEvidence: null,
      pulse: { count: 20, truncated: false },
      evidence: evidence('ledger-canonical', NOW.toISOString(), 'T0-ledger', { fresh: 60, aging: 300 }),
    },
    shadow: {
      instance: { role: 'shadow', accepts_mutations: false, total_events: 169 },
      evidence: evidence('ledger-shadow', NOW.toISOString(), 'telemetry-shadow', { fresh: 60, aging: 300 }),
    },
    nav: {
      phase: 'Phase 2b - Skill Invocation',
      parkingLot: [],
      evidence: { ...evidence('nav-map', '2026-05-15T00:00:00.000Z', 'T1-document'), sha256: 'navhash', git_state: 'untracked' },
    },
    memos: {
      status: 'ok', total: 11614, recent: 10, real: 9, activeSkills: 12,
      evidence: evidence('memos', NOW.toISOString(), 'telemetry-memory', { fresh: 60, aging: 300 }),
    },
    gateway: {
      status: 'ok', evidence: evidence('gateway', NOW.toISOString(), 'telemetry-live', { fresh: 60, aging: 300 }),
    },
    identity: { agent_id: 'main', machine: 'TEST', session_key: 'agent:main:main', verification: 'explicit' },
  };
}

test('CRLF navigation map parsing finds phase and active parking rows', () => {
  const parsed = parseNavigationText([
    '**Last updated:** 2026-05-15',
    '## 5. CURRENT PHASE: Phase 2b - Skill Invocation',
    '## 7. PARKING LOT',
    '| Item | Severity | Notes |',
    '|---|---|---|',
    '| Boot truth | 🔴 Active | fix |',
    '| Old issue | ✅ Resolved | done |',
    '---',
  ].join('\r\n'));
  assert.equal(parsed.phase, 'Phase 2b - Skill Invocation');
  assert.equal(parsed.parkingLot.length, 1);
  assert.equal(parsed.parkingLot[0].item, 'Boot truth');
});

test('checkpoint discovery accepts top-level event_subtype', () => {
  const checkpoint = findDailyCheckpoint([
    { event_id: 'newer', event_subtype: 'optimization', payload: {} },
    { event_id: 'checkpoint', event_subtype: 'daily_checkpoint', payload: {} },
  ]);
  assert.equal(checkpoint.event_id, 'checkpoint');
});

test('governed state selection is bound to the current goal pointer', () => {
  const events = [
    { event_id: 'new-wrong', payload: { state_schema_version: 'northstar.state.v1', goal_pointer: 'goal-2', phase: { id: 'wrong' } } },
    { event_id: 'older-right', payload: { state_schema_version: 'northstar.state.v1', goal_pointer: 'goal-1', phase: { id: 'trusted-boot' } } },
  ];
  assert.equal(findGovernedState(events, 'goal-1').event_id, 'older-right');
  assert.equal(findGovernedState(events, 'missing'), null);
});

test('canonical collection fetches the current goal and selects only its governed state', async () => {
  const fetcher = async (url) => {
    if (url.includes('/api/instance')) return { role: 'canonical', accepts_mutations: true, generated_at_utc: NOW.toISOString() };
    if (url.includes('/api/current-goal')) return { event_id: 'goal-1', created_at_utc: '2026-07-13T18:00:00.000Z', goal_statement: 'Prove trusted boot.' };
    if (url.includes('event_subtype=governed_state_checkpoint')) return {
      events: [
        { event_id: 'wrong', created_at_utc: '2026-07-13T19:30:00.000Z', payload: { state_schema_version: 'northstar.state.v1', goal_pointer: 'goal-2', phase: { id: 'wrong' } } },
        { event_id: 'right', created_at_utc: '2026-07-13T19:00:00.000Z', payload: { state_schema_version: 'northstar.state.v1', goal_pointer: 'goal-1', phase: { id: 'trusted-boot' } } },
      ],
    };
    if (url.includes('event_type=status_update')) return { events: [] };
    if (url.includes('/events?since_utc=')) return { count: 0, events: [] };
    throw new Error(`unexpected URL ${url}`);
  };
  const result = await collectLedger('http://ledger.test', 'canonical', { fetcher, timeoutMs: 100, now: NOW });
  assert.equal(result.currentGoal.event_id, 'goal-1');
  assert.equal(result.stateEvent.event_id, 'right');
  assert.equal(result.governedStateCandidateCount, 2);
});

test('a goal change during canonical collection fails closed instead of mixing lineages', async () => {
  let goalRead = 0;
  const fetcher = async (url) => {
    if (url.includes('/api/instance')) return { role: 'canonical', accepts_mutations: true, generated_at_utc: NOW.toISOString() };
    if (url.includes('/api/current-goal')) {
      goalRead += 1;
      return {
        event_id: goalRead === 1 ? 'goal-before' : 'goal-after',
        created_at_utc: '2026-07-13T18:00:00.000Z',
        goal_statement: 'Concurrent goal update.',
      };
    }
    if (url.includes('event_subtype=governed_state_checkpoint')) return {
      events: [
        { event_id: 'state-before', created_at_utc: '2026-07-13T19:00:00.000Z', payload: { state_schema_version: 'northstar.state.v1', goal_pointer: 'goal-before', phase: { id: 'trusted-boot' } } },
      ],
    };
    if (url.includes('event_type=status_update')) return { events: [] };
    if (url.includes('/events?since_utc=')) return { count: 0, events: [] };
    throw new Error(`unexpected URL ${url}`);
  };
  const result = await collectLedger('http://ledger.test', 'canonical', { fetcher, timeoutMs: 100, now: NOW });
  assert.equal(result.goalStable, false);
  assert.equal(result.currentGoal, null);
  assert.equal(result.stateEvent, null);
  assert.equal(result.governedStateCandidateCount, 1);
});

test('fresh governed state wins while stale document conflict remains visible', () => {
  const sources = baseSources();
  sources.canonical.stateEvent = {
    event_id: 'state-1', created_at_utc: '2026-07-13T19:00:00.000Z',
    payload: {
      state_schema_version: 'northstar.state.v1',
      goal_pointer: 'goal-1',
      phase: { id: 'trusted-boot', name: 'Trusted Boot', status: 'in_progress' },
      source_documents: [{ path: 'nav-map', sha256: 'navhash' }],
      next_action: 'Run cold-start acceptance.', blockers: [],
    },
  };
  sources.canonical.stateEvidence = evidence('state-1', sources.canonical.stateEvent.created_at_utc);
  const model = reconcileClaims({ ...sources, now: NOW });
  assert.equal(model.phase.value, 'Trusted Boot');
  assert.equal(model.phase.state, 'verified-with-conflict');
  assert.equal(model.phase.confidence, 'high');
  assert.equal(model.goal.event_id, 'goal-1');
  assert.equal(model.goal.state, 'verified');
  assert.ok(model.findings.some((item) => /conflicts with navigation map/i.test(item.message)));
});

test('a changed Navigation Map hash is visible on otherwise valid governed state', () => {
  const sources = baseSources();
  sources.canonical.stateEvent = {
    event_id: 'state-nav-mismatch', created_at_utc: '2026-07-13T19:00:00.000Z',
    payload: {
      state_schema_version: 'northstar.state.v1',
      goal_pointer: 'goal-1',
      phase: { id: 'trusted-boot', name: 'Trusted Boot Recovery', status: 'in_progress' },
      source_documents: [{ path: 'nav-map', sha256: 'oldhash' }],
    },
  };
  sources.canonical.stateEvidence = evidence('state-nav-mismatch', sources.canonical.stateEvent.created_at_utc);
  const model = reconcileClaims({ ...sources, now: NOW });
  assert.equal(model.phase.state, 'verified-with-conflict');
  assert.ok(model.findings.some((item) => /changed after the governed state checkpoint/i.test(item.message)));
});

test('a fresh state for a different goal cannot become current truth', () => {
  const sources = baseSources();
  sources.canonical.stateEvent = {
    event_id: 'state-wrong-goal', created_at_utc: '2026-07-13T19:00:00.000Z',
    payload: {
      state_schema_version: 'northstar.state.v1',
      goal_pointer: 'goal-other',
      phase: { id: 'wrong', name: 'Wrong Phase', status: 'in_progress' },
    },
  };
  sources.canonical.stateEvidence = evidence('state-wrong-goal', sources.canonical.stateEvent.created_at_utc);
  const model = reconcileClaims({ ...sources, now: NOW });
  assert.equal(model.phase.value, 'UNKNOWN');
  assert.equal(model.goal.state, 'unbound');
  assert.equal(model.truth_status, 'CRITICAL');
});

test('stale historical sources never become the current phase', () => {
  const model = reconcileClaims({ ...baseSources(), now: NOW });
  assert.equal(model.phase.value, 'UNKNOWN');
  assert.equal(model.phase.state, 'unknown');
  assert.ok(model.findings.some((item) => /Current phase remains UNKNOWN/i.test(item.message)));
});

test('two mutation-capable Ledgers are a critical split-brain', () => {
  const sources = baseSources();
  sources.shadow.instance.accepts_mutations = true;
  const model = reconcileClaims({ ...sources, now: NOW });
  assert.equal(model.truth_status, 'CRITICAL');
  assert.ok(model.findings.some((item) => /split-brain/i.test(item.message)));
});

test('render stays concise and never includes raw memory capture text', () => {
  const model = reconcileClaims({ ...baseSources(), now: NOW });
  model.services.canonical.raw_memory_capture = 'SHOULD_NOT_RENDER';
  const markdown = renderMarkdown(model);
  assert.ok(markdown.split('\n').length <= 80);
  assert.ok(!markdown.includes('SHOULD_NOT_RENDER'));
  assert.ok(markdown.includes('Phase: **UNKNOWN**'));
});

test('URLs redact secret-like query parameters', () => {
  const redacted = redactUrl('https://example.test/path?token=secret-value&ok=1');
  assert.ok(!redacted.includes('secret-value'));
  assert.ok(redacted.includes('%5Bredacted%5D'));
});
