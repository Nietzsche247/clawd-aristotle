'use strict';
// identity-thread.js v1  (ARRI-001 Wave 1 tool artifact; referenced by SOUL Daily Tools kernel v1)
// Append-only identity thread per agent plus the degraded-pointer spool with retry policy v1.
// Node >= 18, no dependencies. ASCII only.
//
// Usage:
//   node identity-thread.js open   --agent A --workspace W [--text T] [--block v1] [--show 20]
//   node identity-thread.js close  --agent A --workspace W --period P [--text T]
//   node identity-thread.js status --agent A --workspace W
//   node identity-thread.js degraded add     --workspace W --pointer LP [--co ID] [--note N]
//   node identity-thread.js degraded due     --workspace W
//   node identity-thread.js degraded attempt --workspace W --pointer LP --result ok|fail [--event-id E]
//   node identity-thread.js degraded list    --workspace W
//
// Rules enforced here (so agents do not have to remember them):
//   one closing entry per period_id (close is idempotent; a second close is refused, exit 0)
//   a period left without a closing entry gets a system-written gap entry at the next open
//   thread file is append-only; this tool never rewrites it
//   retry policy v1: attempts spaced 1h, 2h, 4h, 8h, 16h, 24h (cap), max 6, then escalated
//   heartbeats only act on pointers that are due (next_attempt_at <= now)

const fs = require('fs');
const path = require('path');

const FEATURE_IDS = ['ID-01', 'ID-02', 'ID-03', 'ID-04', 'ID-05', 'ID-07', 'ID-09'];
const TOOL_VERSION = 'v1';
const RETRY_BASE_MS = 3600 * 1000;
const RETRY_CAP_MS = 24 * 3600 * 1000;
const RETRY_MAX_ATTEMPTS = 6;

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = (i + 1 < argv.length && !argv[i + 1].startsWith('--')) ? argv[++i] : 'true';
      out[k] = v;
    } else out._.push(a);
  }
  return out;
}

function need(args, k) {
  if (!args[k] || args[k] === 'true') { console.error('MISSING --' + k); process.exit(2); }
  return args[k];
}

function threadPath(ws) { return path.join(ws, 'identity', 'THREAD.jsonl'); }
function spoolPath(ws) { return path.join(ws, 'identity', 'degraded-spool.json'); }

function ensureDir(ws) { fs.mkdirSync(path.join(ws, 'identity'), { recursive: true }); }

function readEntries(ws) {
  const p = threadPath(ws);
  if (!fs.existsSync(p)) return [];
  const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/).filter((l) => l.trim().length);
  const out = [];
  for (const l of lines) { try { out.push(JSON.parse(l)); } catch (e) { out.push({ kind: 'unparseable', raw: l }); } }
  return out;
}

function appendEntry(ws, entry) {
  ensureDir(ws);
  fs.appendFileSync(threadPath(ws), JSON.stringify(entry) + '\n', 'utf8');
  return entry;
}

function makeEntry(agent, period, kind, state, text, block) {
  return {
    schema_version: 1,
    feature_ids: FEATURE_IDS,
    tool_version: TOOL_VERSION,
    agent,
    period_id: period,
    ts: new Date().toISOString(),
    kind,
    state,
    block_version: block || 'v1',
    text: text || '',
  };
}

function openPeriods(entries) {
  // periods that have an open entry but no close entry
  const opened = new Map();
  for (const e of entries) {
    if (e.kind === 'open') opened.set(e.period_id, e);
    if (e.kind === 'close' || e.kind === 'gap') opened.delete(e.period_id);
  }
  return [...opened.values()];
}

function cmdOpen(args) {
  const agent = need(args, 'agent'); const ws = need(args, 'workspace');
  const entries = readEntries(ws);
  const gaps = [];
  for (const o of openPeriods(entries)) {
    gaps.push(appendEntry(ws, makeEntry(agent, o.period_id, 'gap', 'gap', 'system-written: period opened at ' + o.ts + ' has no closing entry', args.block)));
  }
  const period = new Date().toISOString();
  const opening = appendEntry(ws, makeEntry(agent, period, 'open', 'content', args.text && args.text !== 'true' ? args.text : 'period opened; loaded block ' + (args.block || 'v1'), args.block));
  const show = parseInt(args.show || '20', 10);
  const recent = entries.slice(-show);
  console.log(JSON.stringify({ ok: true, period_id: period, gaps_written: gaps.length, opening, recent }, null, 2));
}

function cmdClose(args) {
  const agent = need(args, 'agent'); const ws = need(args, 'workspace'); const period = need(args, 'period');
  const entries = readEntries(ws);
  const existing = entries.find((e) => e.kind === 'close' && e.period_id === period);
  if (existing) { console.log(JSON.stringify({ ok: true, duplicate_refused: true, existing }, null, 2)); return; }
  const hasOpen = entries.some((e) => e.kind === 'open' && e.period_id === period);
  const text = (args.text && args.text !== 'true') ? args.text : '';
  const state = text.length ? 'content' : 'empty';
  const closing = appendEntry(ws, makeEntry(agent, period, 'close', state, text, args.block));
  console.log(JSON.stringify({ ok: true, had_opening: hasOpen, closing }, null, 2));
}

function cmdStatus(args) {
  const ws = need(args, 'workspace');
  const entries = readEntries(ws);
  const closes = {};
  for (const e of entries) if (e.kind === 'close') closes[e.period_id] = (closes[e.period_id] || 0) + 1;
  const dup = Object.entries(closes).filter(([, n]) => n > 1).map(([p]) => p);
  console.log(JSON.stringify({
    ok: true, thread: threadPath(ws), entries: entries.length,
    open_periods: openPeriods(entries).map((e) => e.period_id),
    duplicate_close_periods: dup,
    counts: entries.reduce((a, e) => { a[e.kind || 'unknown'] = (a[e.kind || 'unknown'] || 0) + 1; return a; }, {}),
    last: entries[entries.length - 1] || null,
  }, null, 2));
}

function readSpool(ws) { const p = spoolPath(ws); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : []; }
function writeSpool(ws, s) { ensureDir(ws); fs.writeFileSync(spoolPath(ws), JSON.stringify(s, null, 2) + '\n', 'utf8'); }

function cmdDegraded(args) {
  const ws = need(args, 'workspace'); const sub = args._[1];
  const now = Date.now();
  const spool = readSpool(ws);
  if (sub === 'add') {
    const lp = need(args, 'pointer');
    if (spool.find((s) => s.local_pointer === lp)) { console.log(JSON.stringify({ ok: true, already_present: true }, null, 2)); return; }
    spool.push({ local_pointer: lp, change_order_id: args.co || null, note: args.note || null, added_ts: new Date(now).toISOString(), attempts: 0, next_attempt_at: new Date(now).toISOString(), status: 'pending', event_id: null, policy: 'RETRY-POLICY-v1' });
    writeSpool(ws, spool); console.log(JSON.stringify({ ok: true, pending: spool.filter((s) => s.status === 'pending').length }, null, 2)); return;
  }
  if (sub === 'due') {
    const due = spool.filter((s) => s.status === 'pending' && Date.parse(s.next_attempt_at) <= now);
    console.log(JSON.stringify({ ok: true, due, pending_not_due: spool.filter((s) => s.status === 'pending').length - due.length, escalated: spool.filter((s) => s.status === 'escalated').map((s) => s.local_pointer) }, null, 2)); return;
  }
  if (sub === 'attempt') {
    const lp = need(args, 'pointer'); const result = need(args, 'result');
    const item = spool.find((s) => s.local_pointer === lp);
    if (!item) { console.error('UNKNOWN_POINTER'); process.exit(2); }
    if (item.status !== 'pending') { console.log(JSON.stringify({ ok: true, unchanged: true, item }, null, 2)); return; }
    if (Date.parse(item.next_attempt_at) > now) { console.log(JSON.stringify({ ok: false, not_due: true, next_attempt_at: item.next_attempt_at }, null, 2)); return; }
    item.attempts += 1; item.last_attempt_at = new Date(now).toISOString();
    if (result === 'ok') { item.status = 'resolved'; item.event_id = args['event-id'] || null; }
    else if (item.attempts >= RETRY_MAX_ATTEMPTS) { item.status = 'escalated'; }
    else { item.next_attempt_at = new Date(now + Math.min(RETRY_CAP_MS, RETRY_BASE_MS * Math.pow(2, item.attempts - 1))).toISOString(); }
    writeSpool(ws, spool); console.log(JSON.stringify({ ok: true, item }, null, 2)); return;
  }
  if (sub === 'list') { console.log(JSON.stringify({ ok: true, spool }, null, 2)); return; }
  console.error('USAGE: degraded add|due|attempt|list'); process.exit(2);
}

const args = parseArgs(process.argv.slice(2));
const cmd = args._[0];
if (cmd === 'open') cmdOpen(args);
else if (cmd === 'close') cmdClose(args);
else if (cmd === 'status') cmdStatus(args);
else if (cmd === 'degraded') cmdDegraded(args);
else { console.error('USAGE: open|close|status|degraded'); process.exit(2); }
