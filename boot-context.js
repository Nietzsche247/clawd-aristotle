'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const http = require('node:http');
const https = require('node:https');
const net = require('node:net');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const DEFAULT_FRESHNESS = {
  checkpoint: { fresh: 36 * 3600, aging: 7 * 86400 },
  governedState: { fresh: 7 * 86400, aging: 30 * 86400 },
  document: { fresh: 7 * 86400, aging: 30 * 86400 },
};

function parseArgs(argv) {
  const flags = new Set(argv || []);
  return {
    json: flags.has('--json'),
    strict: flags.has('--strict'),
  };
}

function loadConfig(env = process.env, argv = process.argv.slice(2)) {
  const flags = parseArgs(argv);
  return {
    ...flags,
    ledgerUrl: env.BOOT_CONTEXT_LEDGER_URL || 'http://127.0.0.1:3003',
    shadowLedgerUrl: env.BOOT_CONTEXT_SHADOW_LEDGER_URL || 'http://127.0.0.1:3002',
    navMap: env.BOOT_CONTEXT_NAV_MAP || 'C:/Users/aaron/clawd-shared/NORTHSTAR-NAVIGATION-MAP.md',
    memosDb: env.BOOT_CONTEXT_MEMOS_DB || 'C:/Users/aaron/.openclaw/memos-local/memos.db',
    betterSqlitePath: env.BOOT_CONTEXT_BETTER_SQLITE || 'C:/Users/aaron/.clawdbot-aristotle/extensions/memos-local/node_modules/better-sqlite3',
    agentId: env.BOOT_CONTEXT_AGENT_ID || null,
    sessionKey: env.BOOT_CONTEXT_SESSION_KEY || null,
    gatewayHost: env.BOOT_CONTEXT_GATEWAY_HOST || '127.0.0.1',
    gatewayPort: Number(env.BOOT_CONTEXT_GATEWAY_PORT || 18792),
    timeoutMs: Math.max(250, Number(env.BOOT_CONTEXT_TIMEOUT_MS || 1500)),
    now: env.BOOT_CONTEXT_NOW ? new Date(env.BOOT_CONTEXT_NOW) : new Date(),
  };
}

function redactUrl(value) {
  try {
    const parsed = new URL(value);
    parsed.username = '';
    parsed.password = '';
    for (const key of [...parsed.searchParams.keys()]) {
      if (/token|key|secret|password|auth/i.test(key)) parsed.searchParams.set(key, '[redacted]');
    }
    return parsed.toString();
  } catch {
    return String(value).replace(/([?&](?:token|key|secret|password|auth)=)[^&]+/gi, '$1[redacted]');
  }
}

function fetchJson(url, { timeoutMs = 1500, httpClient } = {}) {
  if (httpClient) return httpClient(url, { timeoutMs });
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const transport = parsed.protocol === 'https:' ? https : http;
    const request = transport.get(parsed, { timeout: timeoutMs }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => { body += chunk; });
      response.on('end', () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          return reject(new Error(`HTTP ${response.statusCode} from ${redactUrl(url)}`));
        }
        try {
          return resolve(JSON.parse(body));
        } catch {
          return reject(new Error(`Invalid JSON from ${redactUrl(url)}`));
        }
      });
    });
    request.on('timeout', () => request.destroy(new Error(`Timeout from ${redactUrl(url)}`)));
    request.on('error', reject);
  });
}

function ageSeconds(sourceAt, now = new Date()) {
  if (!sourceAt) return null;
  const parsed = new Date(sourceAt);
  if (Number.isNaN(parsed.getTime())) return null;
  return Math.round((now.getTime() - parsed.getTime()) / 1000);
}

function classifyFreshness(sourceAt, policy, now = new Date()) {
  const age = ageSeconds(sourceAt, now);
  if (age === null) return 'unknown';
  if (age < -300) return 'invalid';
  if (age <= policy.fresh) return 'fresh';
  if (age <= policy.aging) return 'aging';
  return 'stale';
}

function sourceEnvelope({ sourceId, authority, locator, sourceAt, status = 'ok', error = null, sha256 = null, gitState = null }, now = new Date(), policy = DEFAULT_FRESHNESS.document) {
  return {
    source_id: sourceId,
    authority,
    locator: redactUrl(locator),
    observed_at_utc: now.toISOString(),
    source_at_utc: sourceAt || null,
    age_seconds: ageSeconds(sourceAt, now),
    freshness: status === 'ok' ? classifyFreshness(sourceAt, policy, now) : 'unknown',
    status,
    sha256,
    git_state: gitState,
    error: error ? String(error) : null,
  };
}

function parseNavigationText(text) {
  const normalized = String(text).replace(/\r\n/g, '\n');
  const updated = /\*\*Last updated:\*\*\s*(\d{4}-\d{2}-\d{2})/i.exec(normalized)?.[1] || null;
  const phase = /^## 5\. CURRENT PHASE:\s*(.+)$/im.exec(normalized)?.[1]?.trim() || null;
  const section = /## 7\. PARKING LOT[^\n]*\n([\s\S]*?)(?=\n---|\n## |$)/i.exec(normalized)?.[1] || '';
  const parkingLot = section
    .split('\n')
    .filter((line) => line.trim().startsWith('|'))
    .filter((line) => /🔴|🟠/.test(line) && !/resolved|✅/i.test(line))
    .map((line) => line.split('|').map((cell) => cell.trim()).filter(Boolean))
    .filter((cells) => cells.length >= 2)
    .slice(0, 3)
    .map((cells) => ({ item: cells[0], severity: cells[1], notes: cells[2] || '' }));
  return { updated, phase, parkingLot };
}

function getGitState(filePath) {
  try {
    const directory = path.dirname(filePath);
    const root = execFileSync('git', ['-C', directory, 'rev-parse', '--show-toplevel'], {
      encoding: 'utf8', timeout: 2000, windowsHide: true,
    }).trim();
    const relative = path.relative(root, filePath);
    const status = execFileSync('git', ['-C', root, 'status', '--porcelain', '--', relative], {
      encoding: 'utf8', timeout: 2000, windowsHide: true,
    }).trim();
    if (!status) return 'tracked-clean';
    if (status.startsWith('??')) return 'untracked';
    return 'modified';
  } catch {
    return 'unknown';
  }
}

function readNavigationMap(filePath, { fsModule = fs, now = new Date(), gitState } = {}) {
  const sourceId = 'nav-map';
  try {
    const text = fsModule.readFileSync(filePath, 'utf8');
    const parsed = parseNavigationText(text);
    const sha256 = crypto.createHash('sha256').update(text).digest('hex');
    const sourceAt = parsed.updated ? `${parsed.updated}T00:00:00.000Z` : null;
    const evidence = sourceEnvelope({
      sourceId,
      authority: 'T1-document',
      locator: filePath,
      sourceAt,
      status: parsed.phase ? 'ok' : 'invalid',
      error: parsed.phase ? null : 'Section 5 current phase is missing or malformed',
      sha256,
      gitState: gitState || getGitState(filePath),
    }, now, DEFAULT_FRESHNESS.document);
    return { status: evidence.status, phase: parsed.phase, parkingLot: parsed.parkingLot, evidence };
  } catch (error) {
    return {
      status: 'unavailable', phase: null, parkingLot: [],
      evidence: sourceEnvelope({ sourceId, authority: 'T1-document', locator: filePath, status: 'unavailable', error: error.message }, now),
    };
  }
}

function eventPayload(event) {
  return event && typeof event.payload === 'object' && event.payload ? event.payload : {};
}

function findGovernedState(events, goalPointer = null) {
  return (events || []).find((event) => {
    const payload = eventPayload(event);
    if (payload.state_schema_version !== 'northstar.state.v1' || !payload.phase?.id) return false;
    return !goalPointer || payload.goal_pointer === goalPointer;
  }) || null;
}

function findDailyCheckpoint(events) {
  return (events || []).find((event) => {
    const payload = eventPayload(event);
    return event.event_subtype === 'daily_checkpoint' || payload.event_subtype === 'daily_checkpoint' || (payload.date && payload.tracks);
  }) || null;
}

async function settle(label, promise) {
  try {
    return { label, ok: true, value: await promise };
  } catch (error) {
    return { label, ok: false, error: error.message };
  }
}

async function collectLedger(baseUrl, declaredRole, { fetcher = fetchJson, timeoutMs = 1500, now = new Date() } = {}) {
  const normalized = baseUrl.replace(/\/$/, '');
  const since = new Date(now.getTime() - 86400000).toISOString();
  const sharedRequests = [
    settle('instance', fetcher(`${normalized}/api/instance`, { timeoutMs })),
    settle('checkpoints', fetcher(`${normalized}/events?event_type=status_update&event_subtype=daily_checkpoint&limit=100`, { timeoutMs })),
    settle('pulse', fetcher(`${normalized}/events?since_utc=${encodeURIComponent(since)}&limit=500`, { timeoutMs })),
  ];
  let calls;
  if (declaredRole === 'canonical') {
    // Goal -> state -> goal is deliberately sequential. A goal change while
    // state is being read must produce UNKNOWN/critical rather than a mixed
    // lineage assembled from concurrent HTTP snapshots.
    const goalBefore = await settle('goal_before', fetcher(`${normalized}/api/current-goal?project_id=northstar`, { timeoutMs }));
    const state = await settle('state', fetcher(`${normalized}/events?event_type=canonical&event_subtype=governed_state_checkpoint&project_id=northstar&limit=50`, { timeoutMs }));
    const goalAfter = await settle('goal_after', fetcher(`${normalized}/api/current-goal?project_id=northstar`, { timeoutMs }));
    calls = [...await Promise.all(sharedRequests), goalBefore, state, goalAfter];
  } else {
    calls = await Promise.all([
      ...sharedRequests,
      settle('state', fetcher(`${normalized}/events?event_type=canonical&event_subtype=governed_state_checkpoint&project_id=northstar&limit=50`, { timeoutMs })),
    ]);
  }
  const byLabel = Object.fromEntries(calls.map((call) => [call.label, call]));
  const instance = byLabel.instance.ok ? byLabel.instance.value : null;
  const goalStable = declaredRole !== 'canonical' || (
    byLabel.goal_before?.ok &&
    byLabel.goal_after?.ok &&
    byLabel.goal_before.value?.event_id &&
    byLabel.goal_before.value.event_id === byLabel.goal_after.value?.event_id
  );
  const currentGoal = declaredRole === 'canonical' && goalStable ? byLabel.goal_after.value : null;
  const stateCandidates = byLabel.state.ok ? (byLabel.state.value.events || []) : [];
  const stateEvent = byLabel.state.ok && (declaredRole !== 'canonical' || currentGoal?.event_id)
    ? findGovernedState(stateCandidates, declaredRole === 'canonical' ? currentGoal.event_id : null)
    : null;
  const checkpoint = byLabel.checkpoints.ok ? findDailyCheckpoint(byLabel.checkpoints.value.events) : null;
  const sourceAt = instance?.generated_at_utc || null;
  const evidence = sourceEnvelope({
    sourceId: `ledger-${declaredRole}`,
    authority: declaredRole === 'canonical' ? 'T0-ledger' : 'telemetry-shadow',
    locator: `${normalized}/api/instance`,
    sourceAt,
    status: instance ? 'ok' : 'unavailable',
    error: byLabel.instance.error || null,
  }, now, { fresh: 60, aging: 300 });

  let stateEvidence = null;
  if (stateEvent) {
    stateEvidence = sourceEnvelope({
      sourceId: `northstar-state-${stateEvent.event_id}`,
      authority: 'T0-ledger',
      locator: stateEvent.event_id,
      sourceAt: stateEvent.created_at_utc,
    }, now, DEFAULT_FRESHNESS.governedState);
  }
  let goalEvidence = null;
  if (currentGoal) {
    goalEvidence = sourceEnvelope({
      sourceId: `northstar-goal-${currentGoal.event_id}`,
      authority: 'T0-ledger',
      locator: currentGoal.event_id,
      sourceAt: currentGoal.created_at_utc,
    }, now, DEFAULT_FRESHNESS.governedState);
  }
  let checkpointEvidence = null;
  if (checkpoint) {
    checkpointEvidence = sourceEnvelope({
      sourceId: `checkpoint-${checkpoint.event_id}`,
      authority: 'legacy-ledger',
      locator: checkpoint.event_id,
      sourceAt: checkpoint.created_at_utc,
    }, now, DEFAULT_FRESHNESS.checkpoint);
  }

  const pulse = byLabel.pulse.ok ? byLabel.pulse.value : null;
  return {
    declaredRole,
    baseUrl: normalized,
    instance,
    currentGoal,
    goalStable,
    goalEvidence,
    stateEvent,
    stateEvidence,
    governedStateCandidateCount: stateCandidates.filter((event) => {
      const payload = eventPayload(event);
      return payload.state_schema_version === 'northstar.state.v1' && payload.phase?.id;
    }).length,
    checkpoint,
    checkpointEvidence,
    pulse: pulse ? { count: pulse.count || 0, truncated: pulse.has_more === true || (pulse.count || 0) >= 500 } : null,
    errors: calls.filter((call) => !call.ok).map((call) => `${call.label}: ${call.error}`),
    evidence,
  };
}

function collectMemos(dbPath, { Database, betterSqlitePath, now = new Date() } = {}) {
  try {
    const Driver = Database || require(betterSqlitePath);
    const db = new Driver(dbPath, { readonly: true, fileMustExist: true });
    const since = now.getTime() - 86400000;
    const recent = db.prepare('SELECT COUNT(*) AS c FROM chunks WHERE created_at >= ?').get(since).c;
    const heartbeat = db.prepare("SELECT COUNT(*) AS c FROM chunks WHERE created_at >= ? AND (content LIKE '%Read HEARTBEAT.md%' OR content LIKE '%HEARTBEAT_OK%' OR content LIKE '%heartbeat patrol%')").get(since).c;
    const total = db.prepare('SELECT COUNT(*) AS c FROM chunks').get().c;
    const skills = db.prepare("SELECT COUNT(*) AS c FROM skills WHERE status = 'active'").get().c;
    db.close();
    return {
      status: 'ok', total, recent, heartbeat, real: Math.max(0, recent - heartbeat), activeSkills: skills,
      evidence: sourceEnvelope({ sourceId: 'memos', authority: 'telemetry-memory', locator: dbPath, sourceAt: now.toISOString() }, now, { fresh: 60, aging: 300 }),
    };
  } catch (error) {
    return {
      status: 'unavailable', total: null, recent: null, heartbeat: null, real: null, activeSkills: null,
      evidence: sourceEnvelope({ sourceId: 'memos', authority: 'telemetry-memory', locator: dbPath, status: 'unavailable', error: error.message }, now),
    };
  }
}

function collectGateway(host, port, { timeoutMs = 1000, now = new Date(), connector } = {}) {
  const connect = connector || (() => new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => { socket.destroy(); resolve(true); });
    socket.once('timeout', () => socket.destroy(new Error('timeout')));
    socket.once('error', reject);
  }));
  return Promise.resolve(connect()).then(() => ({
    status: 'ok', host, port,
    evidence: sourceEnvelope({ sourceId: 'gateway', authority: 'telemetry-live', locator: `tcp://${host}:${port}`, sourceAt: now.toISOString() }, now, { fresh: 60, aging: 300 }),
  })).catch((error) => ({
    status: 'unavailable', host, port,
    evidence: sourceEnvelope({ sourceId: 'gateway', authority: 'telemetry-live', locator: `tcp://${host}:${port}`, status: 'unavailable', error: error.message }, now),
  }));
}

function phaseNameFromState(event) {
  const phase = eventPayload(event).phase || {};
  return phase.name || phase.id || null;
}

function normalizePhase(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function reconcileClaims({ canonical, shadow, nav, memos, gateway, identity, now = new Date() }) {
  const findings = [];
  const canonicalRole = canonical?.instance?.role;
  const canonicalAvailable = canonical?.instance && canonical.evidence.status === 'ok';
  if (!canonicalAvailable) findings.push({ severity: 'critical', message: 'Canonical Ledger identity is unavailable.' });
  if (canonicalAvailable && canonicalRole !== 'canonical') findings.push({ severity: 'critical', message: `Port 3003 identifies as ${canonicalRole || 'UNKNOWN'}, not canonical.` });
  if (canonicalAvailable && !canonical?.currentGoal) {
    findings.push({ severity: 'critical', message: 'The current NorthStar goal is unavailable.' });
  } else if (canonical?.currentGoal && !canonical?.stateEvent) {
    findings.push({ severity: 'critical', message: `No governed state checkpoint matches current goal ${canonical.currentGoal.event_id}.` });
  } else if (canonical?.currentGoal && eventPayload(canonical?.stateEvent).goal_pointer !== canonical.currentGoal.event_id) {
    findings.push({ severity: 'critical', message: `Governed state is not bound to current goal ${canonical.currentGoal.event_id}.` });
  }
  if (canonical?.instance?.accepts_mutations && shadow?.instance?.accepts_mutations) {
    findings.push({ severity: 'critical', message: 'Both Ledger instances accept mutations (split-brain).' });
  } else if (shadow?.instance?.accepts_mutations) {
    findings.push({ severity: 'critical', message: 'Legacy shadow Ledger still accepts mutations.' });
  }
  if (nav?.evidence?.freshness === 'stale') findings.push({ severity: 'warning', message: 'Navigation map is stale and is treated as historical evidence.' });
  if (nav?.evidence?.git_state === 'untracked' || nav?.evidence?.git_state === 'modified') {
    findings.push({ severity: 'warning', message: `Navigation map Git state is ${nav.evidence.git_state}.` });
  }

  const statePayload = eventPayload(canonical?.stateEvent);
  const stateFresh = canonical?.stateEvent &&
    canonical?.stateEvidence?.freshness === 'fresh' &&
    canonicalRole === 'canonical' &&
    canonical?.currentGoal?.event_id &&
    statePayload.goal_pointer === canonical.currentGoal.event_id;
  const goal = canonical?.currentGoal ? {
    event_id: canonical.currentGoal.event_id,
    statement: canonical.currentGoal.goal_statement || canonical.currentGoal.payload?.goal_statement || null,
    state: stateFresh ? 'verified' : 'unbound',
    confidence: stateFresh ? 'high' : 'low',
    evidence_ids: [canonical?.goalEvidence?.source_id].filter(Boolean),
  } : {
    event_id: null,
    statement: null,
    state: 'unknown',
    confidence: 'low',
    evidence_ids: [],
  };
  let phase = { value: 'UNKNOWN', state: 'unknown', confidence: 'low', evidence_ids: [] };
  let nextAction = 'Create or refresh a governed NorthStar state checkpoint.';
  let blockers = [];
  if (stateFresh) {
    const payload = eventPayload(canonical.stateEvent);
    phase = {
      value: phaseNameFromState(canonical.stateEvent),
      state: 'verified',
      confidence: 'high',
      evidence_ids: [canonical.stateEvidence.source_id],
    };
    nextAction = payload.next_action || nextAction;
    blockers = Array.isArray(payload.blockers) ? payload.blockers : [];
    const normalizePath = (value) => String(value || '').replace(/\\/g, '/').toLowerCase();
    const governedNavSource = Array.isArray(payload.source_documents)
      ? payload.source_documents.find((source) => normalizePath(source?.path) === normalizePath(nav?.evidence?.locator))
      : null;
    if (!governedNavSource?.sha256) {
      findings.push({ severity: 'warning', message: 'Governed state does not carry a Navigation Map source hash.' });
      phase.state = 'verified-with-conflict';
    } else if (nav?.evidence?.sha256 && governedNavSource.sha256.toLowerCase() !== nav.evidence.sha256.toLowerCase()) {
      findings.push({ severity: 'warning', message: 'Navigation Map changed after the governed state checkpoint was published.' });
      phase.state = 'verified-with-conflict';
      if (nav.evidence.source_id && !phase.evidence_ids.includes(nav.evidence.source_id)) phase.evidence_ids.push(nav.evidence.source_id);
    }
    if (nav?.phase && normalizePhase(nav.phase) !== normalizePhase(phase.value)) {
      findings.push({ severity: 'warning', message: `Governed state (${phase.value}) conflicts with navigation map (${nav.phase}).` });
      phase.state = 'verified-with-conflict';
      if (nav.evidence.source_id && !phase.evidence_ids.includes(nav.evidence.source_id)) phase.evidence_ids.push(nav.evidence.source_id);
    }
  } else if (nav?.phase) {
    findings.push({ severity: 'warning', message: `Last-known document candidate: ${nav.phase}. Current phase remains UNKNOWN.` });
    phase.evidence_ids.push(nav.evidence.source_id);
  }

  const truthStatus = findings.some((item) => item.severity === 'critical')
    ? 'CRITICAL'
    : phase.state === 'unknown' || findings.length > 0 ? 'DEGRADED' : 'VERIFIED';
  const evidence = [
    canonical?.evidence,
    canonical?.goalEvidence,
    canonical?.stateEvidence,
    canonical?.checkpointEvidence,
    shadow?.evidence,
    nav?.evidence,
    memos?.evidence,
    gateway?.evidence,
  ].filter(Boolean);
  return {
    generated_at_utc: now.toISOString(),
    truth_status: truthStatus,
    identity,
    findings,
    goal,
    phase,
    next_action: nextAction,
    blockers,
    services: { canonical, shadow, memos, gateway },
    parking_lot: nav?.parkingLot || [],
    evidence,
  };
}

function formatAge(seconds) {
  if (seconds === null || seconds === undefined) return 'age unknown';
  if (seconds < 0) return `clock skew ${Math.abs(seconds)}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m old`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)}h old`;
  return `${Math.round(seconds / 86400)}d old`;
}

function renderMarkdown(model) {
  const lines = [
    '# NorthStar Boot Context',
    `Generated: ${model.generated_at_utc}`,
    `Truth status: **${model.truth_status}**`,
    '',
    '## Identity',
    `- Agent: ${model.identity.agent_id || 'UNKNOWN'}`,
    `- Machine: ${model.identity.machine || 'UNKNOWN'}`,
    `- Session: ${model.identity.session_key || 'UNKNOWN'}`,
    '',
    '## Critical Findings',
  ];
  if (model.findings.length === 0) lines.push('- None.');
  else model.findings.slice(0, 8).forEach((item) => lines.push(`- [${item.severity.toUpperCase()}] ${item.message}`));
  lines.push('', '## Current Work');
  lines.push(`- Goal: ${model.goal?.statement || 'UNKNOWN'}`);
  lines.push(`- Goal pointer: ${model.goal?.event_id || 'UNKNOWN'} (${model.goal?.state || 'unknown'}, ${model.goal?.confidence || 'low'} confidence)`);
  lines.push(`- Phase: **${model.phase.value}** (${model.phase.state}, ${model.phase.confidence} confidence)`);
  lines.push(`- Next action: ${model.next_action}`);
  if (model.blockers.length > 0) lines.push(`- Blockers: ${model.blockers.join('; ')}`);
  if (model.parking_lot.length > 0) lines.push(`- Parking lot: ${model.parking_lot.map((item) => item.item).join('; ')}`);
  lines.push('', '## Services');
  const canonical = model.services.canonical;
  const shadow = model.services.shadow;
  lines.push(`- Canonical Ledger: ${canonical?.instance ? `${canonical.instance.role}, ${canonical.instance.total_events} events, mutations=${canonical.instance.accepts_mutations}` : 'UNAVAILABLE'}`);
  lines.push(`- Shadow Ledger: ${shadow?.instance ? `${shadow.instance.role}, ${shadow.instance.total_events} events, mutations=${shadow.instance.accepts_mutations}` : 'offline/unavailable'}`);
  lines.push(`- Gateway: ${model.services.gateway?.status || 'unavailable'}`);
  lines.push(`- MemOS: ${model.services.memos?.status === 'ok' ? `${model.services.memos.total} chunks, ${model.services.memos.activeSkills} active skills` : 'unavailable'}`);
  lines.push('', '## Activity');
  if (canonical?.pulse) lines.push(`- Ledger 24h: ${canonical.pulse.truncated ? '≥' : ''}${canonical.pulse.count} events${canonical.pulse.truncated ? ' (truncated)' : ''}`);
  if (model.services.memos?.status === 'ok') lines.push(`- MemOS 24h: ${model.services.memos.recent} chunks (${model.services.memos.real} non-heartbeat)`);
  lines.push('', '## Evidence');
  model.evidence.slice(0, 10).forEach((item, index) => {
    lines.push(`[S${index + 1}] ${item.authority} — ${item.locator} — ${item.status}/${item.freshness}, ${formatAge(item.age_seconds)}`);
  });
  if (lines.length > 80) return [...lines.slice(0, 79), '(briefing truncated at 80 lines)'].join('\n');
  return lines.join('\n');
}

async function collectBootContext(config, deps = {}) {
  const now = config.now || new Date();
  const [canonical, shadow, gateway] = await Promise.all([
    collectLedger(config.ledgerUrl, 'canonical', { fetcher: deps.fetcher || fetchJson, timeoutMs: config.timeoutMs, now }),
    collectLedger(config.shadowLedgerUrl, 'shadow', { fetcher: deps.fetcher || fetchJson, timeoutMs: config.timeoutMs, now }),
    collectGateway(config.gatewayHost, config.gatewayPort, { timeoutMs: config.timeoutMs, now, connector: deps.gatewayConnector }),
  ]);
  const nav = deps.nav || readNavigationMap(config.navMap, { now, fsModule: deps.fsModule || fs, gitState: deps.gitState });
  const memos = deps.memos || collectMemos(config.memosDb, { Database: deps.Database, betterSqlitePath: config.betterSqlitePath, now });
  const identity = {
    agent_id: config.agentId || null,
    session_key: config.sessionKey || null,
    machine: deps.hostname ? deps.hostname() : os.hostname(),
    verification: config.agentId && config.sessionKey ? 'explicit' : 'partial',
  };
  return reconcileClaims({ canonical, shadow, nav, memos, gateway, identity, now });
}

module.exports = {
  DEFAULT_FRESHNESS,
  loadConfig,
  redactUrl,
  fetchJson,
  classifyFreshness,
  sourceEnvelope,
  parseNavigationText,
  readNavigationMap,
  findGovernedState,
  findDailyCheckpoint,
  collectLedger,
  collectMemos,
  collectGateway,
  reconcileClaims,
  renderMarkdown,
  collectBootContext,
};
