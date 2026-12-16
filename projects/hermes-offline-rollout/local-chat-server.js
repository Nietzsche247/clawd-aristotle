const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.HERMES_CHAT_PORT || 18789);
const HOST = process.env.HERMES_CHAT_HOST || '127.0.0.1';
const MODEL = process.env.HERMES_MODEL || 'phi3-mini';
const OAI = process.env.HERMES_OAI_URL || 'http://127.0.0.1:11434/v1/chat/completions';
const ROOT = __dirname;

function send(res, code, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' });
  res.end(body);
}

async function json(req) {
  let b = '';
  for await (const c of req) b += c;
  return b ? JSON.parse(b) : {};
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
      return send(res, 200, fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && req.url === '/health') {
      const r = await fetch('http://127.0.0.1:11434/health');
      return send(res, 200, JSON.stringify({ ok: true, brain: await r.text() }), 'application/json');
    }
    if (req.method === 'POST' && req.url === '/chat') {
      const body = await json(req);
      const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
      messages.unshift({ role: 'system', content: 'You are a local offline assistant. Do not claim internet access. Keep answers practical, concise, and safe. If asked for web/current facts, say you only have local/offline knowledge.' });
      const r = await fetch(OAI, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'authorization': 'Bearer local-offline-no-key' },
        body: JSON.stringify({ model: MODEL, messages, temperature: 0.4, max_tokens: 512, stream: false })
      });
      const text = await r.text();
      if (!r.ok) return send(res, 502, JSON.stringify({ error: text }), 'application/json');
      return send(res, 200, text, 'application/json');
    }
    return send(res, 404, 'not found');
  } catch (e) {
    return send(res, 500, JSON.stringify({ error: String(e && e.stack || e) }), 'application/json');
  }
});

server.listen(PORT, HOST, () => console.log(`[Hermes Local Chat] http://${HOST}:${PORT}/ -> ${OAI}`));
