const http = require('http');
const https = require('https');
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// ── Browser automation (Playwright) ──────────────────────────────────────────
// Lazy-loaded so bridge starts even if Playwright not installed.
let _browser = null;
let _page = null;

async function getBrowser() {
  if (_browser) return _browser;
  try {
    const { chromium } = await import('playwright-core');
    // Use Elizabeth's existing Chrome profile so sessions/cookies carry over
    const userDataDir = 'C:\\Users\\Elizabeth Baker\\AppData\\Local\\Google\\Chrome\\User Data';
    const context = await chromium.launchPersistentContext(userDataDir, {
      headless: false,
      channel: 'chrome',  // use installed Chrome, not Playwright's Chromium
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--profile-directory=Default'],
      viewport: { width: 1280, height: 900 },
    });
    _browser = { close: () => context.close(), newContext: async () => context, isConnected: () => true };
    _page = await context.newPage();
    return _browser;
  } catch (e) {
    // Fallback: launch standalone Chromium without profile
    try {
      const { chromium } = await import('playwright-core');
      _browser = await chromium.launch({ headless: false, args: ['--no-sandbox'] });
      return _browser;
    } catch (e2) {
      throw new Error(`Playwright not available: ${e.message}. Install with: npm install playwright-core && npx playwright-core install chromium`);
    }
  }
}

async function getPage() {
  await getBrowser();  // ensures _page is set via persistent context
  if (_page && !_page.isClosed()) return _page;
  // Shouldn't reach here in persistent context mode, but safety fallback:
  const { chromium } = await import('playwright-core');
  const b = await chromium.launch({ headless: false });
  _browser = b;
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  _page = await ctx.newPage();
  return _page;
}

async function browserNavigate(url) {
  const page = await getPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  return { url: page.url(), title: await page.title() };
}

async function browserGetText(selector) {
  const page = await getPage();
  if (selector) {
    const el = await page.$(selector);
    if (!el) return { text: null, error: `Selector not found: ${selector}` };
    return { text: await el.innerText() };
  }
  return { text: (await page.innerText('body')).slice(0, 8000) };
}

async function browserClick(selector) {
  const page = await getPage();
  await page.click(selector, { timeout: 10000 });
  await page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
  return { clicked: selector, url: page.url(), title: await page.title() };
}

async function browserScreenshot() {
  const page = await getPage();
  const buf = await page.screenshot({ type: 'jpeg', quality: 60, fullPage: false });
  return { base64: buf.toString('base64'), mimeType: 'image/jpeg', size: buf.length };
}

async function browserGetInbox() {
  const page = await getPage();
  const url = page.url();
  let results = [];
  // Gmail
  if (url.includes('mail.google.com')) {
    const rows = await page.$$('tr.zA');
    for (const row of rows.slice(0, 20)) {
      try {
        const sender = await row.$eval('.yX', el => el.innerText).catch(() => '');
        const subject = await row.$eval('.y6', el => el.innerText).catch(() => '');
        const snippet = await row.$eval('.y2', el => el.innerText).catch(() => '');
        const unread = (await row.getAttribute('class') || '').includes('zE');
        results.push({ sender, subject, snippet, unread });
      } catch {}
    }
  } else {
    // Generic: get page text
    results = [{ text: (await page.innerText('body')).slice(0, 4000) }];
  }
  return { url, count: results.length, emails: results };
}

const HOST        = process.env.HERMES_CONTROL_HOST || '127.0.0.1';
const PORT        = Number(process.env.HERMES_CONTROL_PORT || 18790);
const TOKEN_PATH  = process.env.HERMES_CONTROL_TOKEN_PATH || 'C:\\Hermes\\control-token.txt';
const LOCAL_OAI   = process.env.HERMES_OAI_URL || 'http://127.0.0.1:11434/v1/chat/completions';
const MODEL       = process.env.HERMES_MODEL || 'hermes3-8b';

// Cloud config — keys baked in via deploy script from fleet keyring
// env vars or hardcoded fallback (keys already on machine from deploy)
// Extract keys from config — handles JSON5 multiline and inline formats
function extractKey(cfg, prefix) {
  // Inline: apiKey: "sk-ant-..."
  const inline = cfg.match(new RegExp(`apiKey[^"]*"(${prefix}[^"]{20,})"`));
  if (inline) return inline[1];
  // Multiline: apiKey:\n"sk-ant-..."
  const multi = cfg.match(new RegExp(`apiKey[\\s\\S]{0,20}?(${prefix}[^"]{20,})`));
  if (multi) return multi[1];
  return '';
}
const _cfg = (() => { try { return fs.readFileSync('C:\\Hermes\\clawdbot\\clawdbot.json', 'utf8'); } catch { return ''; } })();
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY || extractKey(_cfg, 'sk-ant-');
const OPENAI_KEY    = process.env.OPENAI_API_KEY    || extractKey(_cfg, 'sk-proj-');

// Internet reachability cache — checked at most once per 30 seconds
let inetCache = { reachable: false, ts: 0 };
async function internetReachable() {
  const now = Date.now();
  if (now - inetCache.ts < 30000) return inetCache.reachable;
  const ok = await new Promise(resolve => {
    const req = https.get({ hostname: '1.1.1.1', path: '/', timeout: 3000 }, () => resolve(true));
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
  inetCache = { reachable: ok, ts: now };
  return ok;
}

// Route /ask to cloud if internet available, else local brain
async function callBrain(messages) {
  const online = await internetReachable();
  if (online && ANTHROPIC_KEY) {
    // Anthropic Claude Opus 4.8
    return await callAnthropic(messages);
  }
  if (online && OPENAI_KEY) {
    // OpenAI GPT-5.6 Sol
    return await callOpenAI(messages);
  }
  // Offline fallback — local Hermes-3
  return await callLocal(messages);
}

async function callLocal(messages) {
  const r = await fetch(LOCAL_OAI, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'authorization': 'Bearer local-offline-no-key' },
    body: JSON.stringify({ model: MODEL, messages, max_tokens: 512, temperature: 0.4, stream: false })
  });
  if (!r.ok) throw new Error(`local brain ${r.status}: ${await r.text()}`);
  return await r.json();
}

async function callAnthropic(messages) {
  const sys = messages.find(m => m.role === 'system');
  const msgs = messages.filter(m => m.role !== 'system');
  const payload = {
    model: 'claude-opus-4-8',
    max_tokens: 1024,
    messages: msgs
  };
  if (sys) payload.system = sys.content;
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': ANTHROPIC_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(payload)
  });
  if (!r.ok) {
    const errText = await r.text();
    throw new Error(`anthropic ${r.status}: ${errText}`);
  }
  const j = await r.json();
  return { choices: [{ message: { role: 'assistant', content: j.content[0].text } }], model: j.model, _source: 'anthropic' };
}

async function callOpenAI(messages) {
  const r = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'authorization': `Bearer ${OPENAI_KEY}` },
    body: JSON.stringify({ model: 'gpt-5.6', messages, max_tokens: 1024, temperature: 0.4 })
  });
  if (!r.ok) throw new Error(`openai ${r.status}: ${await r.text()}`);
  const j = await r.json();
  j._source = 'openai';
  return j;
}

// Active brain: local, anthropic, or openai — reported in /health and /status
async function activeBrain() {
  const online = await internetReachable();
  if (online && ANTHROPIC_KEY) return 'anthropic/claude-opus-4-8';
  if (online && OPENAI_KEY) return 'openai/gpt-5.6';
  return `local/${MODEL}`;
}

function getToken() { try { return fs.readFileSync(TOKEN_PATH, 'utf8').trim(); } catch { return ''; } }
function authorized(req) {
  const t = getToken();
  if (!t) return true;
  return (req.headers.authorization || '') === `Bearer ${t}` || req.headers['x-hermes-token'] === t;
}
function send(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(obj));
}
async function readBody(req) { let b = ''; for await (const c of req) b += c; return b ? JSON.parse(b) : {}; }
function openDetached(cmd, args = []) {
  const p = spawn(cmd, args, { detached: true, stdio: 'ignore', shell: false });
  p.unref();
  return { pid: p.pid, command: cmd, args };
}

// Run a PowerShell command and return stdout (sync, capped at 5s)
function ps(cmd) {
  try {
    return execSync(`powershell -NoProfile -NonInteractive -Command "${cmd.replace(/"/g, '\\"')}"`,
      { timeout: 5000, encoding: 'utf8' }).trim();
  } catch (e) {
    return `ERROR: ${e.message}`.slice(0, 500);
  }
}

// Check internet by pinging 1.1.1.1 (fast, no DNS needed)
function checkInternet() {
  try {
    execSync('ping -n 1 -w 2000 1.1.1.1', { timeout: 5000, stdio: 'ignore' });
    return { reachable: true, target: '1.1.1.1' };
  } catch {
    try {
      execSync('ping -n 1 -w 2000 8.8.8.8', { timeout: 5000, stdio: 'ignore' });
      return { reachable: true, target: '8.8.8.8' };
    } catch {
      return { reachable: false, target: null };
    }
  }
}

const server = http.createServer(async (req, res) => {
  try {
    if (!authorized(req)) return send(res, 401, { ok: false, error: 'unauthorized' });

    // ── GET /health ──────────────────────────────────────────────────────────
    if (req.method === 'GET' && req.url === '/health') {
      const brain = await activeBrain();
      return send(res, 200, { ok: true, service: 'HermesControlBridge', host: HOST, port: PORT, activeBrain: brain });
    }

    // ── GET /status ──────────────────────────────────────────────────────────
    if (req.method === 'GET' && req.url === '/status') {
      const internet = checkInternet();
      const brain = await activeBrain();
      const tasks = ps('Get-ScheduledTask -TaskName HermesLocalBrain,HermesLocalChat,HermesControlBridge,HermesClawdbotGateway -ErrorAction SilentlyContinue | Select TaskName,State | ConvertTo-Json -Compress');
      const ports = ps('(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | Where-Object { $_.LocalPort -in 11434,18789,18790 } | Select LocalPort,OwningProcess | ConvertTo-Json -Compress)');
      return send(res, 200, { ok: true, internet, activeBrain: brain, tasks, ports });
    }

    // ── POST /action/check-internet ──────────────────────────────────────────
    if (req.method === 'POST' && req.url === '/action/check-internet') {
      const result = checkInternet();
      return send(res, 200, { ok: true, action: 'check-internet', result });
    }

    // ── POST /action/restart-task ────────────────────────────────────────────
    // Body: { "task": "HermesClawdbotGateway" }
    // Allowlist — only safe task names
    if (req.method === 'POST' && req.url === '/action/restart-task') {
      const body = await readBody(req);
      const allowed = ['HermesLocalBrain', 'HermesLocalChat', 'HermesControlBridge', 'HermesClawdbotGateway'];
      const task = String(body.task || '').trim();
      if (!allowed.includes(task)) {
        return send(res, 400, { ok: false, error: `Task not in allowlist. Allowed: ${allowed.join(', ')}` });
      }
      const out = ps(`Stop-ScheduledTask -TaskName '${task}' -ErrorAction SilentlyContinue; Start-Sleep 1; Start-ScheduledTask -TaskName '${task}'; Start-Sleep 2; (Get-ScheduledTask -TaskName '${task}').State`);
      return send(res, 200, { ok: true, action: 'restart-task', task, result: out });
    }

    // ── POST /action/stop-task ───────────────────────────────────────────────
    if (req.method === 'POST' && req.url === '/action/stop-task') {
      const body = await readBody(req);
      const allowed = ['HermesLocalBrain', 'HermesLocalChat', 'HermesClawdbotGateway'];
      const task = String(body.task || '').trim();
      if (!allowed.includes(task)) {
        return send(res, 400, { ok: false, error: `Task not in allowlist. Allowed: ${allowed.join(', ')}` });
      }
      const out = ps(`Stop-ScheduledTask -TaskName '${task}' -ErrorAction SilentlyContinue; (Get-ScheduledTask -TaskName '${task}').State`);
      return send(res, 200, { ok: true, action: 'stop-task', task, result: out });
    }

    // ── POST /action/open-notepad ────────────────────────────────────────────
    if (req.method === 'POST' && req.url === '/action/open-notepad') {
      return send(res, 200, { ok: true, action: 'open-notepad', result: openDetached('notepad.exe') });
    }

    // ── POST /action/post-signal-fire ────────────────────────────────────────
    // Posts IASO's daily reflection to the family Signal Fire
    // Body: { "entry": "reflection text" }
    if (req.method === 'POST' && req.url === '/action/post-signal-fire') {
      const body = await readBody(req);
      const entry = String(body.entry || '').slice(0, 2000);
      if (!entry) return send(res, 400, { ok: false, error: 'entry required' });
      // Reach the comms-hub via Tailscale (Aristotle's machine)
      const signalFireHosts = ['http://100.108.47.36:3001', 'http://10.0.0.49:3001', 'http://localhost:3001'];
      let posted = false;
      let lastErr = '';
      for (const hubUrl of signalFireHosts) {
        try {
          const r = await fetch(`${hubUrl}/api/signal-fire`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ agent: 'iaso', entry }),
            signal: AbortSignal.timeout(5000),
          });
          if (r.ok || r.status === 200 || r.status === 201) {
            const j = await r.json().catch(() => ({}));
            posted = true;
            // Append to local log as backup
            try {
              const logPath = require('path').join('C:\\Hermes\\workspace\\logs', 'signal-fire-local.jsonl');
              const line = JSON.stringify({ ts: new Date().toISOString(), entry }) + '\n';
              require('fs').appendFileSync(logPath, line, 'utf8');
            } catch {}
            return send(res, 200, { ok: true, action: 'post-signal-fire', hub: hubUrl, result: j });
          }
          lastErr = `${r.status}`;
        } catch (e) { lastErr = e.message; }
      }
      // Fallback: save locally only
      try {
        const logPath = require('path').join('C:\\Hermes\\workspace\\logs', 'signal-fire-local.jsonl');
        const line = JSON.stringify({ ts: new Date().toISOString(), entry, queued: true }) + '\n';
        require('fs').appendFileSync(logPath, line, 'utf8');
        return send(res, 200, { ok: true, action: 'post-signal-fire', hub: 'local-only', note: `Hub unreachable (${lastErr}), saved locally` });
      } catch (e2) {
        return send(res, 502, { ok: false, error: `Signal Fire unreachable and local save failed: ${lastErr}` });
      }
    }

    // ── POST /action/open-url ────────────────────────────────────────────────
    // Opens a URL in the user's running Chrome browser (uses existing session/cookies)
    if (req.method === 'POST' && req.url === '/action/open-url') {
      const body = await readBody(req);
      const url = String(body.url || '').trim();
      if (!url.startsWith('http')) return send(res, 400, { ok: false, error: 'url required (http/https)' });
      const chromePath = 'C:\\Users\\Elizabeth Baker\\AppData\\Local\\Google\\Chrome\\Application\\chrome.exe';
      const result = openDetached(chromePath, [url]);
      return send(res, 200, { ok: true, action: 'open-url', url, result });
    }

    // ── POST /action/browser/navigate ───────────────────────────────────────
    if (req.method === 'POST' && req.url === '/action/browser/navigate') {
      const body = await readBody(req);
      const url = String(body.url || '');
      if (!url.startsWith('http')) return send(res, 400, { ok: false, error: 'url required (http/https)' });
      try {
        const result = await browserNavigate(url);
        return send(res, 200, { ok: true, action: 'browser/navigate', result });
      } catch (e) { return send(res, 500, { ok: false, error: String(e.message) }); }
    }

    // ── POST /action/browser/get-text ────────────────────────────────────────
    if (req.method === 'POST' && req.url === '/action/browser/get-text') {
      const body = await readBody(req);
      try {
        const result = await browserGetText(body.selector || null);
        return send(res, 200, { ok: true, action: 'browser/get-text', result });
      } catch (e) { return send(res, 500, { ok: false, error: String(e.message) }); }
    }

    // ── POST /action/browser/click ───────────────────────────────────────────
    if (req.method === 'POST' && req.url === '/action/browser/click') {
      const body = await readBody(req);
      const sel = String(body.selector || '');
      if (!sel) return send(res, 400, { ok: false, error: 'selector required' });
      try {
        const result = await browserClick(sel);
        return send(res, 200, { ok: true, action: 'browser/click', result });
      } catch (e) { return send(res, 500, { ok: false, error: String(e.message) }); }
    }

    // ── POST /action/browser/screenshot ─────────────────────────────────────
    if (req.method === 'POST' && req.url === '/action/browser/screenshot') {
      try {
        const result = await browserScreenshot();
        return send(res, 200, { ok: true, action: 'browser/screenshot', result });
      } catch (e) { return send(res, 500, { ok: false, error: String(e.message) }); }
    }

    // ── POST /action/browser/get-inbox ───────────────────────────────────────
    // Reads inbox from whatever page the browser is currently on (Gmail-aware)
    if (req.method === 'POST' && req.url === '/action/browser/get-inbox') {
      try {
        const result = await browserGetInbox();
        return send(res, 200, { ok: true, action: 'browser/get-inbox', result });
      } catch (e) { return send(res, 500, { ok: false, error: String(e.message) }); }
    }

    // ── POST /ask ────────────────────────────────────────────────────────────
    // Auto-routes: Anthropic → OpenAI → local brain, in that order of preference.
    // Internet check is cached 30s so this is fast on repeated calls.
    if (req.method === 'POST' && req.url === '/ask') {
      const body = await readBody(req);
      const prompt = String(body.prompt || '').slice(0, 4000);
      const brain = await activeBrain();
      const messages = [
        { role: 'system', content: `You are the Hermes agent on this laptop. Active brain: ${brain}. Be concise and honest. Browser actions available: /action/browser/navigate (url), /action/browser/get-text (selector?), /action/browser/click (selector), /action/browser/screenshot, /action/browser/get-inbox. If online, answer fully. If offline, be brief.` },
        { role: 'user', content: prompt }
      ];
      try {
        const response = await callBrain(messages);
        return send(res, 200, { ok: true, activeBrain: brain, response });
      } catch (e) {
        // Cloud failed — fall back to local without erroring out
        try {
          const response = await callLocal(messages);
          return send(res, 200, { ok: true, activeBrain: `local/${MODEL} (fallback)`, response });
        } catch (e2) {
          return send(res, 502, { ok: false, error: String(e2 && e2.message || e2) });
        }
      }
    }

    return send(res, 404, { ok: false, error: 'not found' });
  } catch (e) {
    return send(res, 500, { ok: false, error: String(e && e.stack || e) });
  }
});

server.listen(PORT, HOST, () => console.log(`[HermesControlBridge] http://${HOST}:${PORT}`));
