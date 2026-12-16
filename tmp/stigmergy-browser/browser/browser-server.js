/**
 * Stigmergy Browser Server v1.0
 * 
 * Shared browser infrastructure for AI agents.
 * Provides HTTP API for browser control, page reading, and session management.
 * 
 * Architecture:
 *  - Single Chromium instance (Playwright-managed)
 *  - Multiple browser contexts (isolated cookie jars)
 *  - One active page per context
 *  - Bearer token authentication
 *  - Full audit logging
 */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { URL } = require('url');

// ─── Configuration ───────────────────────────────────────────────────────────

const PORT = parseInt(process.env.PORT || '3000', 10);
const API_TOKEN = process.env.BROWSER_API_TOKEN;
const AUDIT_DIR = '/data/audit';
const PROFILE_DIR = '/data/browser-profile';
const DOWNLOAD_DIR = '/data/downloads';
const MAX_MEMORY_MB = 2048;
const MEMORY_CHECK_INTERVAL_MS = 30_000;
const STARTUP_TIME = Date.now();

if (!API_TOKEN) {
  console.error('FATAL: BROWSER_API_TOKEN environment variable is required');
  process.exit(1);
}

// ─── URL Blocklist ───────────────────────────────────────────────────────────

const BLOCKED_PATTERNS = [
  /^https?:\/\/localhost/i,
  /^https?:\/\/127\./,
  /^https?:\/\/10\./,
  /^https?:\/\/192\.168\./,
  /^https?:\/\/172\.(1[6-9]|2\d|3[01])\./,
  /^https?:\/\/0\./,
  /^https?:\/\/\[::1\]/,
  /^https?:\/\/169\.254\./,
];

function isBlockedUrl(url) {
  return BLOCKED_PATTERNS.some(p => p.test(url));
}

// ─── Audit Logger ────────────────────────────────────────────────────────────

function auditLog(entry) {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const filePath = path.join(AUDIT_DIR, `${dateStr}.json`);
  const record = {
    timestamp: now.toISOString(),
    ...entry,
  };
  console.log(`[AUDIT] ${record.action} ${record.agentId || '-'} ${JSON.stringify(record.params || {}).slice(0, 200)}`);
  try {
    fs.appendFileSync(filePath, JSON.stringify(record) + '\n');
  } catch (err) {
    console.error('Audit write error:', err.message);
  }
}

// ─── Request Helpers ─────────────────────────────────────────────────────────

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > 1_048_576) { // 1MB limit
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Agent-Id',
  });
  res.end(body);
}

function sendError(res, statusCode, message) {
  sendJson(res, statusCode, { error: message });
}

function sendImage(res, buffer, contentType = 'image/jpeg') {
  res.writeHead(200, {
    'Content-Type': contentType,
    'Content-Length': buffer.length,
    'Access-Control-Allow-Origin': '*',
  });
  res.end(buffer);
}

// ─── Browser Manager ─────────────────────────────────────────────────────────

class BrowserManager {
  constructor() {
    this.browser = null;
    this.contexts = new Map();    // name → { context, page, createdAt }
    this.activeContextName = 'default';
    this._shuttingDown = false;
  }

  async init() {
    console.log('[BROWSER] Launching Chromium...');
    this.browser = await chromium.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-first-run',
        '--no-zygote',
        '--disable-extensions',
        '--disable-background-networking',
        '--disable-sync',
        '--disable-translate',
        '--metrics-recording-only',
        '--mute-audio',
        '--disable-default-apps',
      ],
    });
    const pid = typeof this.browser.process === 'function' ? this.browser.process()?.pid : 'N/A';
    console.log('[BROWSER] Chromium launched, PID:', pid);

    // Create default context with persistent-like setup
    await this.createContext('default');
    console.log('[BROWSER] Default context ready');
  }

  async createContext(name) {
    if (this.contexts.has(name)) {
      throw new Error(`Context "${name}" already exists`);
    }
    
    const context = await this.browser.newContext({
      viewport: { width: 1280, height: 900 },
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',
      locale: 'en-US',
      timezoneId: 'America/New_York',
      acceptDownloads: true,
      ignoreHTTPSErrors: true,
    });

    // Handle downloads
    context.on('download', async (download) => {
      const savePath = path.join(DOWNLOAD_DIR, download.suggestedFilename());
      try {
        await download.saveAs(savePath);
        console.log(`[DOWNLOAD] Saved: ${savePath}`);
      } catch (err) {
        console.error(`[DOWNLOAD] Error: ${err.message}`);
      }
    });

    const page = await context.newPage();
    
    // Block heavy resources for performance
    await page.route('**/*.{mp4,webm,ogg,avi,mov}', route => route.abort());

    this.contexts.set(name, {
      context,
      page,
      createdAt: new Date().toISOString(),
    });

    return { name, createdAt: this.contexts.get(name).createdAt };
  }

  getActiveContext() {
    const ctx = this.contexts.get(this.activeContextName);
    if (!ctx) throw new Error(`Active context "${this.activeContextName}" not found`);
    return ctx;
  }

  getActivePage() {
    return this.getActiveContext().page;
  }

  async switchContext(name) {
    if (!this.contexts.has(name)) {
      throw new Error(`Context "${name}" does not exist`);
    }
    this.activeContextName = name;
    return { active: name };
  }

  listContexts() {
    const result = [];
    for (const [name, ctx] of this.contexts) {
      let url = 'about:blank';
      try { url = ctx.page.url(); } catch {}
      result.push({
        name,
        active: name === this.activeContextName,
        createdAt: ctx.createdAt,
        currentUrl: url,
      });
    }
    return result;
  }

  async shutdown() {
    if (this._shuttingDown) return;
    this._shuttingDown = true;
    console.log('[BROWSER] Shutting down...');
    try {
      for (const [name, ctx] of this.contexts) {
        try { await ctx.context.close(); } catch {}
      }
      if (this.browser) await this.browser.close();
    } catch (err) {
      console.error('[BROWSER] Shutdown error:', err.message);
    }
    console.log('[BROWSER] Shutdown complete');
  }

  getMemoryMB() {
    const usage = process.memoryUsage();
    return Math.round(usage.rss / 1024 / 1024);
  }
}

// ─── Route Handlers ──────────────────────────────────────────────────────────

const manager = new BrowserManager();

async function handleNavigate(req, res, body, agentId) {
  const { url, waitUntil = 'domcontentloaded', timeout = 30000 } = body;
  
  if (!url || typeof url !== 'string') {
    return sendError(res, 400, 'Missing or invalid "url" parameter');
  }

  // Normalize URL
  let normalizedUrl = url;
  if (!url.match(/^https?:\/\//i)) {
    normalizedUrl = 'https://' + url;
  }

  // Validate URL format
  try {
    new URL(normalizedUrl);
  } catch {
    return sendError(res, 400, 'Invalid URL format');
  }

  // Check blocklist
  if (isBlockedUrl(normalizedUrl)) {
    auditLog({ action: 'navigate:blocked', agentId, params: { url: normalizedUrl } });
    return sendError(res, 403, 'URL is blocked (private/internal address)');
  }

  auditLog({ action: 'navigate', agentId, params: { url: normalizedUrl, waitUntil, timeout } });

  const page = manager.getActivePage();
  const start = Date.now();
  
  try {
    const response = await page.goto(normalizedUrl, {
      waitUntil,
      timeout: Math.min(timeout, 60000),
    });
    
    const elapsed = Date.now() - start;
    const result = {
      url: page.url(),
      title: await page.title(),
      status: response?.status() || null,
      statusText: response?.statusText() || null,
      elapsed,
    };
    
    auditLog({ action: 'navigate:done', agentId, params: { url: normalizedUrl }, result, pageUrl: page.url() });
    sendJson(res, 200, result);
  } catch (err) {
    auditLog({ action: 'navigate:error', agentId, params: { url: normalizedUrl }, error: err.message });
    sendError(res, 502, `Navigation failed: ${err.message}`);
  }
}

async function handleClick(req, res, body, agentId) {
  const { selector, x, y, button = 'left', clickCount = 1 } = body;

  if (!selector && (x === undefined || y === undefined)) {
    return sendError(res, 400, 'Provide "selector" or both "x" and "y"');
  }

  auditLog({ action: 'click', agentId, params: { selector, x, y, button, clickCount } });

  const page = manager.getActivePage();
  
  try {
    if (selector) {
      await page.click(selector, { button, clickCount, timeout: 10000 });
    } else {
      await page.mouse.click(x, y, { button, clickCount });
    }
    
    // Brief wait for any navigation/reaction
    await page.waitForTimeout(500);
    
    sendJson(res, 200, {
      success: true,
      url: page.url(),
      title: await page.title(),
    });
  } catch (err) {
    sendError(res, 400, `Click failed: ${err.message}`);
  }
}

async function handleType(req, res, body, agentId) {
  const { selector, text, delay = 50, clearFirst = false } = body;

  if (!selector || typeof text !== 'string') {
    return sendError(res, 400, 'Provide "selector" and "text"');
  }

  auditLog({ action: 'type', agentId, params: { selector, textLength: text.length, clearFirst } });

  const page = manager.getActivePage();
  
  try {
    if (clearFirst) {
      await page.fill(selector, '');
    }
    await page.type(selector, text, { delay: Math.min(delay, 200), timeout: 10000 });
    
    sendJson(res, 200, {
      success: true,
      url: page.url(),
    });
  } catch (err) {
    sendError(res, 400, `Type failed: ${err.message}`);
  }
}

async function handleScroll(req, res, body, agentId) {
  const { direction = 'down', amount = 500 } = body;

  auditLog({ action: 'scroll', agentId, params: { direction, amount } });

  const page = manager.getActivePage();
  
  try {
    const deltaX = direction === 'left' ? -amount : direction === 'right' ? amount : 0;
    const deltaY = direction === 'up' ? -amount : direction === 'down' ? amount : 0;
    
    await page.mouse.wheel(deltaX, deltaY);
    await page.waitForTimeout(300);
    
    sendJson(res, 200, { success: true, direction, amount });
  } catch (err) {
    sendError(res, 400, `Scroll failed: ${err.message}`);
  }
}

async function handleScreenshot(req, res, fullPage = false) {
  const page = manager.getActivePage();
  
  try {
    const buffer = await page.screenshot({
      type: 'jpeg',
      quality: 80,
      fullPage,
      timeout: 15000,
    });
    sendImage(res, buffer, 'image/jpeg');
  } catch (err) {
    sendError(res, 500, `Screenshot failed: ${err.message}`);
  }
}

async function handleAccessibility(req, res) {
  const page = manager.getActivePage();
  
  try {
    const snapshot = await page.accessibility.snapshot({ interestingOnly: true });
    sendJson(res, 200, {
      url: page.url(),
      title: await page.title(),
      tree: snapshot,
    });
  } catch (err) {
    sendError(res, 500, `Accessibility snapshot failed: ${err.message}`);
  }
}

async function handleContent(req, res) {
  const page = manager.getActivePage();
  
  try {
    const html = await page.content();
    sendJson(res, 200, {
      url: page.url(),
      title: await page.title(),
      contentLength: html.length,
      html,
    });
  } catch (err) {
    sendError(res, 500, `Content fetch failed: ${err.message}`);
  }
}

async function handleText(req, res) {
  const page = manager.getActivePage();
  
  try {
    const text = await page.evaluate(() => {
      // Get visible text, excluding scripts and styles
      const body = document.body;
      if (!body) return '';
      
      const walker = document.createTreeWalker(
        body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (node) => {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            const tag = parent.tagName;
            if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG'].includes(tag)) {
              return NodeFilter.FILTER_REJECT;
            }
            const style = getComputedStyle(parent);
            if (style.display === 'none' || style.visibility === 'hidden') {
              return NodeFilter.FILTER_REJECT;
            }
            return NodeFilter.FILTER_ACCEPT;
          }
        }
      );

      const texts = [];
      let node;
      while ((node = walker.nextNode())) {
        const t = node.textContent.trim();
        if (t) texts.push(t);
      }
      return texts.join('\n');
    });

    sendJson(res, 200, {
      url: page.url(),
      title: await page.title(),
      textLength: text.length,
      text,
    });
  } catch (err) {
    sendError(res, 500, `Text extraction failed: ${err.message}`);
  }
}

async function handleUrl(req, res) {
  const page = manager.getActivePage();
  
  try {
    sendJson(res, 200, {
      url: page.url(),
      title: await page.title(),
    });
  } catch (err) {
    sendError(res, 500, `URL fetch failed: ${err.message}`);
  }
}

async function handleCookies(req, res) {
  const page = manager.getActivePage();
  
  try {
    const ctx = manager.getActiveContext();
    const cookies = await ctx.context.cookies();
    sendJson(res, 200, {
      url: page.url(),
      count: cookies.length,
      cookies,
    });
  } catch (err) {
    sendError(res, 500, `Cookie fetch failed: ${err.message}`);
  }
}

async function handleHealth(req, res) {
  const page = manager.getActivePage();
  let url = 'about:blank';
  let title = '';
  try {
    url = page.url();
    title = await page.title();
  } catch {}

  const memMB = manager.getMemoryMB();
  const uptimeSeconds = Math.floor((Date.now() - STARTUP_TIME) / 1000);

  sendJson(res, 200, {
    status: 'ok',
    version: '1.0.0',
    uptime: uptimeSeconds,
    uptimeHuman: `${Math.floor(uptimeSeconds / 3600)}h ${Math.floor((uptimeSeconds % 3600) / 60)}m ${uptimeSeconds % 60}s`,
    memoryMB: memMB,
    memoryLimit: MAX_MEMORY_MB,
    activeContext: manager.activeContextName,
    contextCount: manager.contexts.size,
    currentUrl: url,
    currentTitle: title,
    browserConnected: manager.browser?.isConnected() ?? false,
  });
}

async function handleContextNew(req, res, body) {
  const { name } = body;
  if (!name || typeof name !== 'string' || name.length > 64) {
    return sendError(res, 400, 'Provide a valid "name" (1-64 chars)');
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(name)) {
    return sendError(res, 400, 'Context name must be alphanumeric, hyphens, or underscores');
  }

  try {
    const result = await manager.createContext(name);
    sendJson(res, 201, result);
  } catch (err) {
    sendError(res, 409, err.message);
  }
}

async function handleContextSwitch(req, res, body) {
  const { name } = body;
  if (!name || typeof name !== 'string') {
    return sendError(res, 400, 'Provide context "name" to switch to');
  }

  try {
    const result = await manager.switchContext(name);
    sendJson(res, 200, result);
  } catch (err) {
    sendError(res, 404, err.message);
  }
}

async function handleContexts(req, res) {
  sendJson(res, 200, { contexts: manager.listContexts() });
}

// ─── Router ──────────────────────────────────────────────────────────────────

async function route(req, res) {
  const { method, url: reqUrl } = req;
  
  // CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Agent-Id',
      'Access-Control-Max-Age': '86400',
    });
    return res.end();
  }

  // Auth check (skip health for Docker healthcheck — actually no, require token for all)
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  
  if (token !== API_TOKEN) {
    return sendError(res, 401, 'Invalid or missing Bearer token');
  }

  const agentId = req.headers['x-agent-id'] || 'unknown';
  const parsedUrl = new URL(reqUrl, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  try {
    // Parse body for POST requests
    let body = {};
    if (method === 'POST') {
      try {
        body = await parseBody(req);
      } catch (err) {
        return sendError(res, 400, err.message);
      }
    }

    // Navigation & Control
    if (method === 'POST' && pathname === '/navigate') {
      return handleNavigate(req, res, body, agentId);
    }
    if (method === 'POST' && pathname === '/click') {
      return handleClick(req, res, body, agentId);
    }
    if (method === 'POST' && pathname === '/type') {
      return handleType(req, res, body, agentId);
    }
    if (method === 'POST' && pathname === '/scroll') {
      return handleScroll(req, res, body, agentId);
    }
    if (method === 'GET' && pathname === '/screenshot') {
      return handleScreenshot(req, res, false);
    }
    if (method === 'GET' && pathname === '/screenshot/full') {
      return handleScreenshot(req, res, true);
    }

    // Page Reading
    if (method === 'GET' && pathname === '/accessibility') {
      return handleAccessibility(req, res);
    }
    if (method === 'GET' && pathname === '/content') {
      return handleContent(req, res);
    }
    if (method === 'GET' && pathname === '/text') {
      return handleText(req, res);
    }
    if (method === 'GET' && pathname === '/url') {
      return handleUrl(req, res);
    }
    if (method === 'GET' && pathname === '/cookies') {
      return handleCookies(req, res);
    }

    // Session Management
    if (method === 'GET' && pathname === '/health') {
      return handleHealth(req, res);
    }
    if (method === 'POST' && pathname === '/context/new') {
      return handleContextNew(req, res, body);
    }
    if (method === 'POST' && pathname === '/context/switch') {
      return handleContextSwitch(req, res, body);
    }
    if (method === 'GET' && pathname === '/contexts') {
      return handleContexts(req, res);
    }

    // 404
    sendError(res, 404, `Unknown endpoint: ${method} ${pathname}`);
  } catch (err) {
    console.error(`[ERROR] ${method} ${pathname}:`, err);
    sendError(res, 500, `Internal server error: ${err.message}`);
  }
}

// ─── Memory Watchdog ─────────────────────────────────────────────────────────

function startMemoryWatchdog() {
  setInterval(() => {
    const memMB = manager.getMemoryMB();
    if (memMB > MAX_MEMORY_MB) {
      console.error(`[WATCHDOG] Memory ${memMB}MB exceeds limit ${MAX_MEMORY_MB}MB — exiting for restart`);
      auditLog({ action: 'watchdog:oom', params: { memoryMB: memMB, limit: MAX_MEMORY_MB } });
      process.exit(1); // Docker will restart us
    }
  }, MEMORY_CHECK_INTERVAL_MS);
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  // Ensure data directories exist
  for (const dir of [AUDIT_DIR, PROFILE_DIR, DOWNLOAD_DIR]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Launch browser
  await manager.init();

  // Start HTTP server
  const server = http.createServer(route);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[SERVER] Stigmergy Browser Server v1.0 listening on 0.0.0.0:${PORT}`);
    console.log(`[SERVER] Token: ${API_TOKEN.slice(0, 8)}...${API_TOKEN.slice(-4)}`);
  });

  // Start memory watchdog
  startMemoryWatchdog();

  // Graceful shutdown
  const shutdown = async (signal) => {
    console.log(`[SERVER] Received ${signal}, shutting down...`);
    server.close();
    await manager.shutdown();
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Uncaught error handling
  process.on('uncaughtException', (err) => {
    console.error('[FATAL] Uncaught exception:', err);
    auditLog({ action: 'fatal:uncaughtException', error: err.message, stack: err.stack });
    shutdown('uncaughtException');
  });

  process.on('unhandledRejection', (err) => {
    console.error('[FATAL] Unhandled rejection:', err);
    auditLog({ action: 'fatal:unhandledRejection', error: String(err) });
  });
}

main().catch((err) => {
  console.error('[FATAL] Startup failed:', err);
  process.exit(1);
});
