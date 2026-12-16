#!/usr/bin/env node
'use strict';
// ============================================================
// discover-body-state.js — NorthStar Agent Body State Discovery
// Inspects the current machine and writes a body-state JSON.
// ============================================================
//
// Usage:
//   node discover-body-state.js
//
// Env overrides:
//   AGENT_NAME=aristotle     (required)
//   NODE_ROLE=core           (core|client|specialist)
//   CORE_IP=100.108.47.36   (for endpoint checks)
//   OUTPUT_DIR=C:\North_Star_Contracts
//
// Output:
//   <OUTPUT_DIR>/body-state-<AGENT_NAME>.json
// ============================================================

const { execSync } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const AGENT_NAME = process.env.AGENT_NAME || 'unknown';
const NODE_ROLE = process.env.NODE_ROLE || 'client';
const CORE_IP = process.env.CORE_IP || '127.0.0.1';
const OUTPUT_DIR = process.env.OUTPUT_DIR || 'C:\\North_Star_Contracts';

if (AGENT_NAME === 'unknown') {
  console.error('ERROR: Set AGENT_NAME env var (e.g. AGENT_NAME=aristotle)');
  process.exit(1);
}

// ── Helpers ───────────────────────────────────────────────────
function tryExec(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8', timeout: 10000, stdio: ['pipe', 'pipe', 'pipe'] }).trim();
  } catch { return null; }
}

function getVersion(cmd) {
  const out = tryExec(cmd);
  if (!out) return null;
  const match = out.match(/v?(\d+\.\d+[\.\d]*)/);
  return match ? match[0] : out.slice(0, 30);
}

function checkEndpoint(url) {
  return new Promise(resolve => {
    const timeout = setTimeout(() => resolve('unreachable'), 5000);
    http.get(url, res => {
      clearTimeout(timeout);
      res.destroy();
      resolve(res.statusCode === 200 ? 'reachable' : `http_${res.statusCode}`);
    }).on('error', () => { clearTimeout(timeout); resolve('unreachable'); });
  });
}

function checkPath(p, mode) {
  try {
    fs.accessSync(p, mode === 'write' ? fs.constants.W_OK : fs.constants.R_OK);
    return true;
  } catch { return false; }
}

// ── Discovery ─────────────────────────────────────────────────
async function discover() {
  console.log(`Discovering body state for: ${AGENT_NAME} (${NODE_ROLE})`);

  // Machine
  const machine_name = os.hostname();
  const osInfo = `${os.type()} ${os.release()} (${os.arch()})`;
  const cpus = os.cpus();
  const hw = `${cpus[0]?.model || 'unknown'}, ${cpus.length} cores, ${Math.round(os.totalmem() / 1073741824)}GB RAM`;

  // Network
  const nets = os.networkInterfaces();
  let tailscale_ip = null;
  let lan_ip = null;
  for (const [name, addrs] of Object.entries(nets)) {
    for (const a of addrs) {
      if (a.family === 'IPv4' && !a.internal) {
        if (a.address.startsWith('100.')) tailscale_ip = a.address;
        else if (a.address.startsWith('10.') || a.address.startsWith('192.168.') || a.address.startsWith('172.')) lan_ip = a.address;
      }
    }
  }

  // Runtimes
  const runtimes = {
    node: getVersion('node -v'),
    npm: getVersion('npm -v'),
    git: getVersion('git --version'),
    pm2: getVersion('pm2 --version'),
    ollama: getVersion('ollama --version') || getVersion('C:\\Users\\' + os.userInfo().username + '\\AppData\\Local\\Programs\\Ollama\\ollama.exe --version'),
    python: getVersion('python --version') || getVersion('python3 --version'),
  };

  // Endpoints
  const endpoints = [
    { name: 'ledger-staging', url: `http://${CORE_IP}:3003/health` },
    { name: 'ledger-prod', url: `http://${CORE_IP}:3002/health` },
    { name: 'comms-hub', url: `http://${CORE_IP}:3001/` },
    { name: 'ollama', url: `http://${CORE_IP}:11434/` },
  ];

  const endpointResults = [];
  for (const ep of endpoints) {
    const status = await checkEndpoint(ep.url);
    endpointResults.push({ name: ep.name, url: ep.url, status });
    console.log(`  ${ep.name}: ${status}`);
  }

  // Services (same as endpoints but formatted for service_access)
  const services = endpointResults.map(e => ({
    name: e.name,
    port: parseInt(new URL(e.url).port),
    url: e.url.replace(/\/health$/, '').replace(/\/$/, ''),
    reachable: e.status === 'reachable'
  }));

  // Filesystem
  const paths_to_check = [
    'C:\\North_Star_Projects\\',
    'C:\\North_Star_Contracts\\',
    'C:\\temp\\',
  ];
  const writable = paths_to_check.filter(p => checkPath(p, 'write'));
  const readable = paths_to_check.filter(p => checkPath(p, 'read'));

  // Permissions
  const isAdmin = tryExec('net session') !== null;

  // Missing deps
  const missing = Object.entries(runtimes)
    .filter(([k, v]) => !v && k !== 'python' && k !== 'ollama')
    .map(([k]) => k);

  // Build state
  const state = {
    agent_name: AGENT_NAME,
    machine_name,
    node_role: NODE_ROLE,
    os: osInfo,
    hardware_summary: hw,
    network_identity: {
      tailscale_ip: tailscale_ip || 'not_detected',
      lan_ip: lan_ip || 'not_detected',
      hostname: machine_name.toLowerCase(),
      reachable_endpoints: endpointResults
    },
    installed_runtimes: runtimes,
    service_access: services,
    filesystem_access: {
      writable_paths: writable,
      readable_paths: readable,
      config_paths: []
    },
    permissions: {
      is_admin: isAdmin,
      can_control_services: isAdmin && !!runtimes.pm2,
      can_write_ledger: services.some(s => s.name === 'ledger-staging' && s.reachable),
      can_create_users: isAdmin,
      notes: isAdmin ? 'Admin access detected' : 'Standard user'
    },
    available_tools: [],
    missing_dependencies: missing,
    last_discovered_at: new Date().toISOString(),
    discovery_method: 'automated',
    notes: `Auto-discovered by discover-body-state.js on ${new Date().toISOString()}`
  };

  // Write
  const outPath = path.join(OUTPUT_DIR, `body-state-${AGENT_NAME}.json`);
  try { fs.mkdirSync(OUTPUT_DIR, { recursive: true }); } catch {}
  fs.writeFileSync(outPath, JSON.stringify(state, null, 2), 'utf8');

  console.log(`\nBody state written to: ${outPath}`);
  console.log(`Runtimes: ${Object.entries(runtimes).filter(([,v]) => v).map(([k,v]) => `${k}=${v}`).join(', ')}`);
  console.log(`Missing: ${missing.length ? missing.join(', ') : 'none'}`);
  console.log(`Endpoints: ${endpointResults.filter(e => e.status === 'reachable').length}/${endpointResults.length} reachable`);
  console.log(`Admin: ${isAdmin}`);

  return state;
}

discover().catch(err => {
  console.error('Discovery failed:', err.message);
  process.exit(1);
});
