/**
 * Hermes Supervisor — single process watchdog for the full offline AI stack.
 *
 * Spawns and monitors: local brain (llama-server), local chat UI, control bridge.
 * On crash: restarts immediately with exponential backoff (200ms → 30s cap).
 * One scheduled task. No cron. No popup windows. Silent logging only.
 *
 * Usage: node hermes-supervisor.js
 * Env overrides: HERMES_ROOT, HERMES_MODEL, HERMES_THREADS, HERMES_CTX
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// ─── Config ──────────────────────────────────────────────────────────────────
const ROOT        = process.env.HERMES_ROOT   || 'C:\\Hermes';
const LOGS        = path.join(ROOT, 'logs');
const MODEL_DIR   = path.join(ROOT, 'models');
const LLAMA_EXE   = path.join(ROOT, 'llama-cpp', 'llama-server.exe');
const NODE_EXE    = process.execPath; // same node that started this supervisor
const CHAT_JS     = path.join(ROOT, 'local-chat', 'server.js');
const BRIDGE_JS   = path.join(ROOT, 'control-bridge', 'hermes-control-bridge.js');
const CTX         = process.env.HERMES_CTX     || '8192';
const THREADS     = process.env.HERMES_THREADS || '6';
const BRAIN_PORT  = '11434';
const CHAT_PORT   = '18789';
const BRIDGE_PORT = '18790';

// Model preference: Hermes-3 8B for laptops, Phi-3 Mini for low-RAM
function pickModel() {
  const ramGB = (() => { try { return require('os').totalmem() / 1073741824; } catch { return 0; } })();
  const hermes3 = path.join(MODEL_DIR, 'Hermes-3-Llama-3.1-8B.Q4_K_M.gguf');
  const phi3    = path.join(MODEL_DIR, 'Phi-3-mini-4k-instruct-q4.gguf');
  const phi3t   = path.join(MODEL_DIR, 'Phi-3-mini-4k-instruct-q4.TABLET_ONLY.gguf');
  if (ramGB >= 12 && fs.existsSync(hermes3)) return { file: hermes3, alias: 'hermes3-8b' };
  if (fs.existsSync(phi3))  return { file: phi3,  alias: 'phi3-mini' };
  if (fs.existsSync(phi3t)) return { file: phi3t, alias: 'phi3-mini' };
  // Scan for any .gguf
  const found = fs.readdirSync(MODEL_DIR).find(f => f.endsWith('.gguf'));
  if (found) return { file: path.join(MODEL_DIR, found), alias: 'local-model' };
  throw new Error(`No .gguf model found in ${MODEL_DIR}`);
}

// ─── Logging ─────────────────────────────────────────────────────────────────
fs.mkdirSync(LOGS, { recursive: true });
const logFile = fs.createWriteStream(path.join(LOGS, 'supervisor.log'), { flags: 'a' });
function log(tag, msg) {
  const line = `[${new Date().toISOString()}] [${tag}] ${msg}`;
  console.log(line);
  logFile.write(line + '\n');
}

// ─── Child process watchdog ───────────────────────────────────────────────────
const BACKOFF_MIN = 200;
const BACKOFF_MAX = 30000;

function watch(name, getCmd, env = {}) {
  let backoff = BACKOFF_MIN;
  let proc = null;
  let stopping = false;
  const childLog = fs.createWriteStream(path.join(LOGS, `${name}.log`), { flags: 'a' });

  function start() {
    if (stopping) return;
    const { cmd, args } = getCmd();
    log(name, `starting: ${cmd} ${args.join(' ')}`);
    proc = spawn(cmd, args, {
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true
    });
    proc.stdout.on('data', d => childLog.write(d));
    proc.stderr.on('data', d => childLog.write(d));
    proc.on('exit', (code, sig) => {
      if (stopping) return;
      log(name, `exited code=${code} sig=${sig} — restarting in ${backoff}ms`);
      setTimeout(() => {
        backoff = Math.min(backoff * 2, BACKOFF_MAX);
        start();
      }, backoff);
    });
    proc.on('spawn', () => { backoff = BACKOFF_MIN; log(name, 'running'); });
    proc.on('error', err => log(name, `spawn error: ${err.message}`));
  }

  start();
  return () => { stopping = true; if (proc) proc.kill(); };
}

// ─── Main ─────────────────────────────────────────────────────────────────────
log('supervisor', `Starting Hermes Supervisor — root=${ROOT}`);

let model;
try { model = pickModel(); }
catch (e) { log('supervisor', `FATAL: ${e.message}`); process.exit(1); }
log('supervisor', `Selected model: ${model.alias} (${model.file})`);

// 1. Local brain (llama-server)
watch('brain', () => ({
  cmd: LLAMA_EXE,
  args: [
    '--model', model.file,
    '--host', '127.0.0.1',
    '--port', BRAIN_PORT,
    '--ctx-size', CTX,
    '--threads', THREADS,
    '--parallel', '2',
    '--alias', model.alias,
  ]
}), { HERMES_MODEL: model.alias });

// 2. Local chat UI
watch('chat', () => ({ cmd: NODE_EXE, args: [CHAT_JS] }), {
  HERMES_CHAT_PORT: CHAT_PORT,
  HERMES_OAI_URL: `http://127.0.0.1:${BRAIN_PORT}/v1/chat/completions`,
  HERMES_MODEL: model.alias,
});

// 3. Control bridge
watch('bridge', () => ({ cmd: NODE_EXE, args: [BRIDGE_JS] }), {
  HERMES_CONTROL_PORT: BRIDGE_PORT,
  HERMES_OAI_URL: `http://127.0.0.1:${BRAIN_PORT}/v1/chat/completions`,
  HERMES_MODEL: model.alias,
});

log('supervisor', `All services started. Brain=:${BRAIN_PORT} Chat=:${CHAT_PORT} Bridge=:${BRIDGE_PORT}`);

// Keep process alive
process.on('SIGINT',  () => { log('supervisor', 'SIGINT — shutting down'); process.exit(0); });
process.on('SIGTERM', () => { log('supervisor', 'SIGTERM — shutting down'); process.exit(0); });
