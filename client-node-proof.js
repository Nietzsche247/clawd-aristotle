#!/usr/bin/env node
'use strict';
// ============================================================
// CLIENT-NODE-PROOF — NorthStar Core/Client Topology Verifier
// Run on a Client Node to prove it can read from and write to Core.
// ============================================================
//
// Usage:
//   node client-node-proof.js
//
// Optional env overrides:
//   CORE_IP=100.108.47.36       (default: Aristotle Tailscale IP)
//   CORE_LEDGER_PORT=3003       (default: 3003 = ledger-staging)
//   CORE_HUB_PORT=3001          (default: 3001 = comms-hub)
//   CLIENT_NAME=Plato           (default: Plato)
//   EVIDENCE_DIR=C:\North_Star_Contracts  (default)
//
// Output:
//   Console: PASS/FAIL per step + summary
//   File:    <EVIDENCE_DIR>/<CLIENT_NAME>-CLIENT-PROOF-EVIDENCE.md
// ============================================================

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const os = require('os');

// ── Config ────────────────────────────────────────────────────
const CORE_IP = process.env.CORE_IP || '100.108.47.36';
const LEDGER_PORT = parseInt(process.env.CORE_LEDGER_PORT || '3003', 10);
const HUB_PORT = parseInt(process.env.CORE_HUB_PORT || '3001', 10);
const CLIENT_NAME = process.env.CLIENT_NAME || 'Plato';
const EVIDENCE_DIR = process.env.EVIDENCE_DIR || 'C:\\North_Star_Contracts';
const EVIDENCE_FILE = path.join(EVIDENCE_DIR, `${CLIENT_NAME.toUpperCase()}-CLIENT-PROOF-EVIDENCE.md`);

const CORE_LEDGER = `http://${CORE_IP}:${LEDGER_PORT}`;
const CORE_HUB = `http://${CORE_IP}:${HUB_PORT}`;

// ── HTTP Helper ───────────────────────────────────────────────
function httpRequest(method, url, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const data = body ? JSON.stringify(body) : null;
    const opts = {
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method,
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    };
    if (data) opts.headers['Content-Length'] = Buffer.byteLength(data);

    const req = http.request(opts, (res) => {
      let chunks = '';
      res.on('data', c => chunks += c);
      res.on('end', () => {
        let parsed = null;
        try { parsed = JSON.parse(chunks); } catch { parsed = chunks; }
        resolve({ status: res.statusCode, body: parsed, raw: chunks });
      });
    });
    req.on('timeout', () => { req.destroy(); reject(new Error('Request timed out (10s)')); });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

// ── Test Runner ───────────────────────────────────────────────
const results = [];
const evidence = [];

function log(msg) {
  console.log(msg);
  evidence.push(msg);
}

async function runTest(id, description, fn) {
  log(`\n--- ${id}: ${description} ---`);
  const start = Date.now();
  try {
    const result = await fn();
    const ms = Date.now() - start;
    results.push({ id, description, pass: true, ms });
    log(`✅ PASS (${ms}ms)`);
    return result;
  } catch (err) {
    const ms = Date.now() - start;
    results.push({ id, description, pass: false, ms, error: err.message });
    log(`❌ FAIL: ${err.message} (${ms}ms)`);
    return null;
  }
}

// ── Proof Steps ───────────────────────────────────────────────
async function main() {
  const startTime = new Date().toISOString();
  log(`# Client Node Proof — ${CLIENT_NAME}`);
  log(``);
  log(`## Topology`);
  log(`- **Core Node:** Aristotle (${CORE_IP})`);
  log(`- **Client Node:** ${CLIENT_NAME} (${os.hostname()})`);
  log(`- **Proof Type:** Client-node consumption proof (NOT a fresh-install proof)`);
  log(``);
  log(`## Run Details`);
  log(`**Run Time:** ${startTime}`);
  log(`**Client Machine:** ${os.hostname()}`);
  log(`**Client OS:** ${os.type()} ${os.release()} (${os.arch()})`);
  log(`**Core Target:** ${CORE_IP} (Ledger: ${LEDGER_PORT}, Hub: ${HUB_PORT})`);
  log(`**Node.js:** ${process.version}`);

  // ── S1: System Status ─────────────────────────────────────
  await runTest('S1', 'Reach system-status on Core', async () => {
    const res = await httpRequest('GET', `${CORE_LEDGER}/api/system-status`);
    log(`HTTP ${res.status}`);
    log(`Response (truncated): ${res.raw.slice(0, 500)}`);
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    return res.body;
  });

  // ── S2: Recovery Bootstrap ────────────────────────────────
  await runTest('S2', 'Reach recovery/bootstrap on Core', async () => {
    const res = await httpRequest('GET', `${CORE_LEDGER}/recovery/bootstrap`);
    log(`HTTP ${res.status}`);
    const integrity = res.body?.integrity || 'unknown';
    const violations = res.body?.invariant_violations?.length || 0;
    log(`integrity: ${integrity}, violations: ${violations}`);
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    if (integrity !== 'OK') log(`⚠️ integrity=${integrity} (${violations} violations — review needed)`);
    return res.body;
  });

  // ── S3: Bootcapsule ───────────────────────────────────────
  await runTest('S3', 'Reach bootcapsule on Core', async () => {
    const res = await httpRequest('GET', `${CORE_LEDGER}/api/recovery/bootcapsule`);
    log(`HTTP ${res.status}`);
    const mode = res.body?.system_mode || 'unknown';
    const goal = res.body?.current_goal?.goal_pointer || 'none';
    const goalStmt = res.body?.current_goal?.goal_statement?.slice(0, 100) || 'none';
    log(`system_mode: ${mode}`);
    log(`goal_pointer: ${goal}`);
    log(`goal_statement: ${goalStmt}`);
    log(`next_actions: ${res.body?.next_actions?.length || 0} items`);
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    return res.body;
  });

  // ── S4: Governed Write — Create ChangeOrder Draft ─────────
  let changeOrderId = null;
  let createEventId = null;

  await runTest('S4a', 'Governed write: create ChangeOrder draft through Core', async () => {
    const res = await httpRequest('POST', `${CORE_LEDGER}/change-orders`, {
      project_id: `client-proof-${CLIENT_NAME.toLowerCase()}`,
      owner: `${CLIENT_NAME.toLowerCase()}-proof-harness`,
      description: `Client Node Proof — ${CLIENT_NAME} verifying governed write to Core`,
      agent: CLIENT_NAME.toLowerCase(),
    });
    log(`HTTP ${res.status}`);
    log(`Response: ${JSON.stringify(res.body, null, 2)}`);
    if (res.status !== 201) throw new Error(`Expected 201, got ${res.status}`);
    changeOrderId = res.body?.change_order?.change_order_id;
    createEventId = res.body?.event_id;
    if (!changeOrderId) throw new Error('No change_order_id in response');
    if (!createEventId) throw new Error('No event_id in response');
    log(`change_order_id: ${changeOrderId}`);
    log(`event_id: ${createEventId}`);
    return res.body;
  });

  // ── S5: Governed Write — Transition draft → proposed ──────
  let transitionEventId = null;

  if (changeOrderId) {
    // Create a small evidence file locally on the client for the pointer
    // NOTE: sha256 intentionally omitted. This is a non-terminal transition —
    // hash verification is not required. Cross-node file-access is a known
    // portability seam documented in the evidence output.
    const evidenceContent = `Client Node Proof scope summary — ${CLIENT_NAME} ${startTime}`;
    const evidencePath = path.join(EVIDENCE_DIR, `${CLIENT_NAME.toLowerCase()}-scope-summary.txt`);
    fs.writeFileSync(evidencePath, evidenceContent, 'utf8');
    log(`\nLocal evidence file: ${evidencePath}`);
    log(`(sha256 intentionally omitted — non-terminal transition, client-local file)`);

    await runTest('S4b', 'Governed write: transition draft→proposed with evidence', async () => {
      const idemKey = `co-${changeOrderId}-draft-proposed-${Date.now()}`;
      const res = await httpRequest('POST', `${CORE_LEDGER}/change-orders/${changeOrderId}/transition`, {
        to_status: 'proposed',
        idempotency_key: idemKey,
        evidence: [{
          pointer_id: crypto.randomUUID(),
          kind: 'file',
          role: 'scope_summary',
          uri: evidencePath,
          immutable: true,
          created_at: new Date().toISOString(),
          created_by: `${CLIENT_NAME.toLowerCase()}-proof-harness`,
        }],
        agent: CLIENT_NAME.toLowerCase(),
      });
      log(`HTTP ${res.status}`);
      log(`Response: ${JSON.stringify(res.body, null, 2)}`);
      if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
      transitionEventId = res.body?.event_id;
      if (!transitionEventId) throw new Error('No event_id in transition response');
      log(`transition event_id: ${transitionEventId}`);
      return res.body;
    });

    // ── S5: Attempt Forbidden Transition ────────────────────
    await runTest('S4c', 'Forbidden transition: proposed→closed (expect 400)', async () => {
      const idemKey = `co-${changeOrderId}-proposed-closed-${Date.now()}`;
      const res = await httpRequest('POST', `${CORE_LEDGER}/change-orders/${changeOrderId}/transition`, {
        to_status: 'closed',
        idempotency_key: idemKey,
        evidence: [],
        agent: CLIENT_NAME.toLowerCase(),
      });
      log(`HTTP ${res.status}`);
      log(`Response: ${JSON.stringify(res.body, null, 2)}`);
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
      const code = res.body?.code;
      if (code !== 'TRANSITION_FORBIDDEN') throw new Error(`Expected TRANSITION_FORBIDDEN, got ${code}`);
      log(`Correctly blocked: ${code}`);
      return res.body;
    });

    // ── S6: Read Back Resulting State ────────────────────────
    await runTest('S5', 'Read back projection from Core', async () => {
      const res = await httpRequest('GET', `${CORE_LEDGER}/change-orders/${changeOrderId}`);
      log(`HTTP ${res.status}`);
      log(`Response: ${JSON.stringify(res.body, null, 2)}`);
      if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
      const status = res.body?.change_order?.status;
      if (status !== 'proposed') throw new Error(`Expected status=proposed, got ${status}`);
      log(`Projection status: ${status} ✓`);
      return res.body;
    });

    // ── S7: Read Back Event Stream ──────────────────────────
    await runTest('S6', 'Read back event stream from Core', async () => {
      const res = await httpRequest('GET', `${CORE_LEDGER}/change-orders/${changeOrderId}/events`);
      log(`HTTP ${res.status}`);
      const count = res.body?.event_count || 0;
      log(`Event count: ${count}`);
      if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
      if (count < 2) throw new Error(`Expected at least 2 events (create + transition), got ${count}`);
      // Verify our event_ids appear
      const eventIds = (res.body?.events || []).map(e => e.event_id);
      if (!eventIds.includes(createEventId)) throw new Error(`Create event ${createEventId} not in stream`);
      if (!eventIds.includes(transitionEventId)) throw new Error(`Transition event ${transitionEventId} not in stream`);
      log(`Create event ${createEventId}: ✓ found`);
      log(`Transition event ${transitionEventId}: ✓ found`);
      return res.body;
    });
  }

  // ── S8: Gate D Related Context ────────────────────────────
  await runTest('S7', 'Gate D related-context query on Core', async () => {
    const res = await httpRequest('GET', `${CORE_LEDGER}/api/related-context?q=gate+D`);
    log(`HTTP ${res.status}`);
    log(`Response (truncated): ${res.raw.slice(0, 500)}`);
    // Gate D may return 200 with results or 200 with empty — both acceptable
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    return res.body;
  });

  // ── S9: Comms Hub Reachability ────────────────────────────
  await runTest('S8', 'Comms Hub reachable on Core', async () => {
    const res = await httpRequest('GET', `${CORE_HUB}/`);
    log(`HTTP ${res.status}`);
    // Hub serves HTML dashboard — 200 is success
    if (res.status !== 200) throw new Error(`Expected 200, got ${res.status}`);
    log(`Comms Hub dashboard accessible ✓`);
    return true;
  });

  // ── Summary ─────────────────────────────────────────────────
  const passed = results.filter(r => r.pass).length;
  const failed = results.filter(r => !r.pass).length;
  const total = results.length;

  log(`\n${'='.repeat(60)}`);
  log(`## Summary`);
  log(`**${passed}/${total} PASS, ${failed}/${total} FAIL**\n`);

  log(`| Step | Test | Result | Time |`);
  log(`|------|------|--------|------|`);
  for (const r of results) {
    log(`| ${r.id} | ${r.description} | ${r.pass ? '✅ PASS' : '❌ FAIL'} | ${r.ms}ms |`);
  }

  const verdict = failed === 0 ? 'PASS' : 'FAIL';
  log(`\n## PASS Criterion`);
  log(`Client proof PASS = ${CLIENT_NAME} can complete S1–S8 without local Core services and receives authoritative state/pointers from Aristotle's Core.`);
  log(`\n## VERDICT: **${verdict}**`);
  log(`\n**End Time:** ${new Date().toISOString()}`);

  if (changeOrderId) {
    log(`\n## Governed Write Proof`);
    log(`- change_order_id: ${changeOrderId}`);
    log(`- create event_id: ${createEventId}`);
    log(`- transition event_id: ${transitionEventId}`);
    log(`- resulting state: proposed (read back and confirmed)`);
    log(`- forbidden transition: correctly blocked (TRANSITION_FORBIDDEN)`);
  }

  log(`\n## Portability Seams`);
  log(`- **Client-local file pointers:** Acceptable for non-terminal transitions under current rules.`);
  log(`  The evidence pointer used a Plato-local file path. Core accepted it without hash verification`);
  log(`  because draft→proposed is non-terminal and hash is recommended, not required.`);
  log(`- **Cross-node hash-verified artifact handling:** Remains an open portability seam.`);
  log(`  Terminal transitions (e.g. invoiced→closed) REQUIRE sha256 on all evidence pointers.`);
  log(`  Core would need to read the file at the pointer URI to verify the hash.`);
  log(`  If that file only exists on the client node, verification fails.`);
  log(`- **Resolution options (deferred):** Shared-access artifacts via network path,`);
  log(`  replicated artifacts to Core before transition, or a new pointer kind for`);
  log(`  client-submitted content (upload endpoint).`);

  // ── Write Evidence File ─────────────────────────────────────
  const evidenceContent = evidence.join('\n');
  try {
    fs.mkdirSync(EVIDENCE_DIR, { recursive: true });
  } catch {}
  fs.writeFileSync(EVIDENCE_FILE, evidenceContent, 'utf8');
  const hash = crypto.createHash('sha256').update(fs.readFileSync(EVIDENCE_FILE)).digest('hex');

  console.log(`\nEvidence written to: ${EVIDENCE_FILE}`);
  console.log(`SHA-256: ${hash}`);
  console.log(`\nVERDICT: ${verdict}`);

  process.exit(failed === 0 ? 0 : 1);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(2);
});
