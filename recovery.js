#!/usr/bin/env node
// recovery.js — SP-RECOVERY-001 Agent Recovery Script
// SP-GATE2-001: Phase 2 — Auto-run Ritual B on agent start/reset
//
// Usage:
//   node recovery.js --agent=aristotle
//   node recovery.js --agent=daedalus --depth=10
//   node recovery.js --agent=aristotle --port=3003
//
// Exit codes:
//   0 — clean: ledger reachable + integrity OK          → log "recovery clean"
//   1 — degraded: ledger reachable but integrity FAILED → emit reconciler_degraded event, log warning
//   2 — failed: ledger unreachable or response unreadable → emit reconciler_degraded event, log "recovery unreachable — starting degraded"
//
// Output (stdout): JSON recovery payload for the calling agent to parse.
// Errors/warnings: stderr only.
//
// SP-GATE2-001: On FAILED or unreachable, POSTs a reconciler_degraded event to
//   Ledger (best-effort, non-blocking). Receiving agents can query Ledger for
//   the degraded event.
//
// Zero npm dependencies — pure Node.js (http + crypto).
// DO NOT import anything outside Node.js built-ins.

'use strict';

const http = require('node:http');
const crypto = require('node:crypto');

// ── CLI argument parsing ─────────────────────────────────────
function parseArgs(argv) {
  const args = {};
  for (const arg of argv.slice(2)) {
    const m = arg.match(/^--([a-zA-Z_][a-zA-Z0-9_-]*)(?:=(.*))?$/);
    if (m) {
      args[m[1]] = m[2] !== undefined ? m[2] : true;
    }
  }
  return args;
}

const args = parseArgs(process.argv);

const AGENT    = (args.agent   || '').trim();
const DEPTH    = parseInt(args.depth || '5', 10);
const PORT     = parseInt(args.port  || args.p || '3003', 10);
const HOST     = (args.host || '127.0.0.1').trim();
const TIMEOUT  = parseInt(args.timeout || '10000', 10); // ms

if (!AGENT) {
  process.stderr.write('ERROR: --agent=<name> is required\n');
  process.stderr.write('Usage: node recovery.js --agent=aristotle [--depth=5] [--port=3003]\n');
  process.exit(2);
}

// ── Deterministic JSON serialization (mirrors server) ────────
function stableStringify(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map(stableStringify).join(',') + ']';
  }
  const sorted = Object.keys(value).sort();
  const pairs = sorted.map(k => JSON.stringify(k) + ':' + stableStringify(value[k]));
  return '{' + pairs.join(',') + '}';
}

function recomputeHash(payload) {
  const { recovery_hash: _omit, ...rest } = payload;
  const canonical = stableStringify(rest);
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

// ── HTTP fetch helper (no deps) ───────────────────────────────
function fetchJson(host, port, path, timeoutMs) {
  return new Promise((resolve, reject) => {
    const req = http.get({ host, port, path, timeout: timeoutMs }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', chunk => { body += chunk; });
      res.on('end', () => {
        try {
          resolve({ statusCode: res.statusCode, body: JSON.parse(body) });
        } catch (e) {
          reject(new Error(`JSON parse error: ${e.message} — body: ${body.slice(0, 200)}`));
        }
      });
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`Request timed out after ${timeoutMs}ms`));
    });

    req.on('error', (e) => {
      reject(new Error(`HTTP error: ${e.message}`));
    });
  });
}

// ── SP-GATE2-001: POST reconciler_degraded event to Ledger ───
// Best-effort; errors are swallowed so recovery never blocks the agent.
function postDegradedEvent(host, port, agent, reason, violations, timeoutMs) {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      event_type: 'reconciler_degraded',
      agent: agent,
      reason: reason,
      violations: violations || [],
      source: 'recovery_runner',
      triggered_at_utc: new Date().toISOString(),
    });

    const options = {
      hostname: host,
      port: port,
      path: '/events',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
      timeout: Math.min(timeoutMs, 5000),
    };

    const req = http.request(options, (res) => {
      res.resume(); // drain response body
      res.on('end', () => resolve({ ok: res.statusCode < 300, status: res.statusCode }));
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({ ok: false, error: 'timeout' });
    });

    req.on('error', (e) => {
      resolve({ ok: false, error: e.message });
    });

    req.write(payload);
    req.end();
  });
}

// ── Main ──────────────────────────────────────────────────────
async function main() {
  const urlPath = `/recovery/bootstrap?agent=${encodeURIComponent(AGENT)}&depth=${DEPTH}`;

  process.stderr.write(`[recovery] Fetching ${HOST}:${PORT}${urlPath}\n`);

  let response;
  try {
    response = await fetchJson(HOST, PORT, urlPath, TIMEOUT);
  } catch (err) {
    // ── SP-GATE2-001: Ledger unreachable ─────────────────
    const result = {
      recovery_status: 'FAILED',
      exit_code: 2,
      error: err.message,
      agent: AGENT,
      fetched_at_utc: new Date().toISOString(),
    };
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    // Distinctive log required by Gate 2 spec
    process.stderr.write(`[recovery] recovery unreachable — starting degraded\n`);
    process.stderr.write(`[recovery] FAILED — ledger unreachable: ${err.message}\n`);

    // Best-effort: try to emit degraded event (Ledger may be partially up)
    try {
      await postDegradedEvent(HOST, PORT, AGENT,
        `recovery unreachable: ${err.message}`, [], 3000);
    } catch { /* swallow — Ledger is down */ }

    process.exit(2);
  }

  const payload = response.body;

  // Validate HTTP layer
  if (response.statusCode !== 200) {
    const result = {
      recovery_status: 'FAILED',
      exit_code: 2,
      error: `Ledger returned HTTP ${response.statusCode}`,
      agent: AGENT,
      fetched_at_utc: new Date().toISOString(),
      ledger_response: payload,
    };
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    process.stderr.write(`[recovery] recovery unreachable — starting degraded\n`);
    process.stderr.write(`[recovery] FAILED — HTTP ${response.statusCode}\n`);

    // Emit degraded event
    try {
      await postDegradedEvent(HOST, PORT, AGENT,
        `Ledger returned HTTP ${response.statusCode}`, [], 3000);
    } catch { /* swallow */ }

    process.exit(2);
  }

  // Validate schema minimums
  if (!payload || typeof payload !== 'object' || !payload.recovery_hash) {
    const result = {
      recovery_status: 'FAILED',
      exit_code: 2,
      error: 'Ledger response missing recovery_hash — cannot validate',
      agent: AGENT,
      fetched_at_utc: new Date().toISOString(),
      ledger_response: payload,
    };
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    process.stderr.write(`[recovery] recovery unreachable — starting degraded\n`);
    process.stderr.write(`[recovery] FAILED — response schema invalid\n`);
    process.exit(2);
  }

  // Local hash recomputation — detect in-transit corruption
  const expectedHash = payload.recovery_hash;
  const actualHash   = recomputeHash(payload);
  const hashMatch    = expectedHash === actualHash;

  if (!hashMatch) {
    const violations = [{ violation_type: 'hash_mismatch', detail: `expected=${expectedHash.slice(0,12)} actual=${actualHash.slice(0,12)}` }];
    const result = {
      recovery_status: 'FAILED',
      exit_code: 2,
      error: 'Recovery hash mismatch — payload may be corrupt or tampered',
      agent: AGENT,
      fetched_at_utc: new Date().toISOString(),
      expected_hash: expectedHash,
      actual_hash: actualHash,
      ledger_integrity: payload.integrity,
    };
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    process.stderr.write(`[recovery] FAILED — hash mismatch expected=${expectedHash.slice(0,12)}… actual=${actualHash.slice(0,12)}…\n`);

    // Emit degraded event (hash mismatch = integrity FAILED)
    try {
      await postDegradedEvent(HOST, PORT, AGENT,
        'recovery hash mismatch — payload may be corrupt or tampered', violations, TIMEOUT);
    } catch { /* swallow */ }

    process.exit(2);
  }

  // Determine exit code from ledger integrity result
  const ledgerIntegrity = payload.integrity || 'UNKNOWN';
  const violations      = Array.isArray(payload.invariant_violations) ? payload.invariant_violations : [];
  const isClean         = ledgerIntegrity === 'OK' && violations.length === 0;

  const recoveryStatus = isClean ? 'OK' : 'DEGRADED';
  const exitCode       = isClean ? 0 : 1;

  // Annotate output with local validation results
  const output = {
    ...payload,
    recovery_status: recoveryStatus,
    exit_code: exitCode,
    hash_validated: true,
    local_hash_check: {
      expected: expectedHash,
      computed: actualHash,
      match: hashMatch,
    },
    fetched_at_utc: new Date().toISOString(),
  };

  process.stdout.write(JSON.stringify(output, null, 2) + '\n');

  if (isClean) {
    // ── SP-GATE2-001: integrity OK — log "recovery clean" ─
    process.stderr.write(
      `[recovery] recovery clean\n`
    );
    process.stderr.write(
      `[recovery] OK — agent=${AGENT} integrity=OK hash=${actualHash.slice(0,12)}… ` +
      `handoffs=${(payload.handoff_state || []).length} ` +
      `leases=${(payload.active_leases || []).length}\n`
    );
  } else {
    // ── SP-GATE2-001: integrity FAILED — emit degraded event
    process.stderr.write(
      `[recovery] DEGRADED — agent=${AGENT} integrity=${ledgerIntegrity} violations=${violations.length}\n`
    );
    for (const v of violations) {
      process.stderr.write(`  - [${v.violation_type}] ${v.detail}\n`);
    }

    // Best-effort: emit reconciler_degraded event to Ledger
    try {
      const emitResult = await postDegradedEvent(HOST, PORT, AGENT,
        `recovery integrity FAILED: ${violations.length} violation(s)`,
        violations, TIMEOUT);
      if (emitResult.ok) {
        process.stderr.write(`[recovery] reconciler_degraded event emitted (status=${emitResult.status})\n`);
      } else {
        process.stderr.write(`[recovery] reconciler_degraded event failed: ${emitResult.error || emitResult.status}\n`);
      }
    } catch (emitErr) {
      process.stderr.write(`[recovery] reconciler_degraded emit error (non-fatal): ${emitErr.message}\n`);
    }
  }

  process.exit(exitCode);
}

main().catch(err => {
  process.stderr.write(`[recovery] Unhandled error: ${err.message}\n${err.stack}\n`);
  process.exit(2);
});
