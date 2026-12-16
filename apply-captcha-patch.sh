#!/bin/bash
set -e

SERVER_FILE="/opt/stigmergy-browser/browser/browser-server.js"
BACKUP_FILE="${SERVER_FILE}.backup"

echo "=== Backing up original file ==="
cp "$SERVER_FILE" "$BACKUP_FILE"

echo "=== Adding CAPSOLVER_API_KEY to .env ==="
if ! grep -q "CAPSOLVER_API_KEY" /opt/stigmergy-browser/.env; then
  echo "CAPSOLVER_API_KEY=CAP-8D364C440207FAF4A5ED8D3CB5B10255C583629B337250545315E833E82BE52A" >> /opt/stigmergy-browser/.env
fi

echo "=== Adding CAPSOLVER_API_KEY to docker-compose.yml ==="
if ! grep -q "CAPSOLVER_API_KEY" /opt/stigmergy-browser/docker-compose.yml; then
  sed -i '/CAPTCHA_SOLVER_KEY/a\      - CAPSOLVER_API_KEY=${CAPSOLVER_API_KEY:-}' /opt/stigmergy-browser/docker-compose.yml
fi

echo "=== Injecting CAPTCHA code into browser-server.js ==="

# We'll use Python to do the injection since it handles multiline strings better
python3 << 'PYEOF'
import re

with open("/opt/stigmergy-browser/browser/browser-server.js", "r") as f:
    content = f.read()

# The CAPTCHA detection and solving code to inject
captcha_code = '''
// ─── CAPTCHA Detection & Solving ─────────────────────────────────────────────

const CAPSOLVER_API_KEY = process.env.CAPSOLVER_API_KEY || process.env.CAPTCHA_SOLVER_KEY || '';

async function detectCaptcha(page) {
  return await page.evaluate(() => {
    const result = {
      detected: false,
      type: null,
      details: {}
    };

    // Check for reCAPTCHA v2
    const recaptchaIframes = document.querySelectorAll('iframe[src*="google.com/recaptcha"], iframe[src*="recaptcha/api2"], iframe[src*="recaptcha/enterprise"]');
    if (recaptchaIframes.length > 0) {
      result.detected = true;
      result.type = 'recaptcha-v2';
      const sitekeyEl = document.querySelector('[data-sitekey]') || document.querySelector('.g-recaptcha[data-sitekey]');
      result.details.sitekey = sitekeyEl ? sitekeyEl.getAttribute('data-sitekey') : null;
      result.details.iframeSrc = recaptchaIframes[0].src;
      if (!result.details.sitekey && recaptchaIframes[0].src) {
        const match = recaptchaIframes[0].src.match(/[?&]k=([^&]+)/);
        if (match) result.details.sitekey = match[1];
      }
      return result;
    }

    // Check for hCaptcha
    const hcaptchaIframes = document.querySelectorAll('iframe[src*="hcaptcha.com"], iframe[data-hcaptcha-widget-id]');
    const hcaptchaDiv = document.querySelector('.h-captcha[data-sitekey], [data-hcaptcha-sitekey]');
    if (hcaptchaIframes.length > 0 || hcaptchaDiv) {
      result.detected = true;
      result.type = 'hcaptcha';
      result.details.sitekey = hcaptchaDiv ? (hcaptchaDiv.getAttribute('data-sitekey') || hcaptchaDiv.getAttribute('data-hcaptcha-sitekey')) : null;
      if (hcaptchaIframes.length > 0) {
        result.details.iframeSrc = hcaptchaIframes[0].src;
        if (!result.details.sitekey) {
          const match = hcaptchaIframes[0].src.match(/[?&]sitekey=([^&]+)/);
          if (match) result.details.sitekey = match[1];
        }
      }
      return result;
    }

    // Check for Cloudflare Turnstile
    const turnstileIframes = document.querySelectorAll('iframe[src*="challenges.cloudflare.com"], iframe[title*="Cloudflare"]');
    const turnstileWidget = document.querySelector('.cf-turnstile[data-sitekey], [data-cf-turnstile-sitekey]');
    const cfChallenge = document.querySelector('#challenge-running, #challenge-stage, .challenge-platform, #cf-challenge-running');
    if (turnstileIframes.length > 0 || turnstileWidget || cfChallenge) {
      result.detected = true;
      result.type = 'turnstile';
      result.details.sitekey = turnstileWidget ? turnstileWidget.getAttribute('data-sitekey') : null;
      if (turnstileIframes.length > 0) {
        result.details.iframeSrc = turnstileIframes[0].src;
        if (!result.details.sitekey) {
          const match = turnstileIframes[0].src.match(/[?&]sitekey=([^&]+)/);
          if (match) result.details.sitekey = match[1];
        }
      }
      return result;
    }

    // Check for DataDome
    const datadomeIframe = document.querySelector('iframe[title*="DataDome"], iframe[src*="datadome"]');
    if (datadomeIframe) {
      result.detected = true;
      result.type = 'datadome';
      result.details.iframeSrc = datadomeIframe.src || datadomeIframe.title;
      return result;
    }

    // Check for PerimeterX / HUMAN
    const pxChallenge = document.querySelector('[class*="px-captcha"], [id*="px-captcha"]');
    const humanVerification = document.querySelector('iframe[title*="Human verification"], iframe[title*="human verification"]');
    if (pxChallenge || humanVerification) {
      result.detected = true;
      result.type = 'perimeterx';
      result.details.info = 'PerimeterX/HUMAN Press & Hold challenge detected';
      return result;
    }

    // Generic captcha detection
    const allElements = document.querySelectorAll('[id*="captcha" i], [class*="captcha" i], [name*="captcha" i]');
    if (allElements.length > 0) {
      result.detected = true;
      result.type = 'unknown';
      result.details.elements = Array.from(allElements).slice(0, 5).map(el => ({
        tag: el.tagName,
        id: el.id,
        className: el.className?.toString?.() || ''
      }));
      return result;
    }

    // Check page text for block indicators
    const bodyText = document.body ? document.body.innerText : '';
    const blockPhrases = ['access denied', 'been blocked', 'security check', 'verify you are human', 'automated tool'];
    for (const phrase of blockPhrases) {
      if (bodyText.toLowerCase().includes(phrase)) {
        result.detected = true;
        result.type = 'block-page';
        result.details.phrase = phrase;
        return result;
      }
    }

    return result;
  });
}

async function handleCaptchaDetect(req, res) {
  const page = manager.getActivePage();
  
  try {
    const detection = await detectCaptcha(page);
    detection.url = page.url();
    detection.title = await page.title();
    
    auditLog({ action: 'captcha:detect', params: { url: detection.url, detected: detection.detected, type: detection.type } });
    sendJson(res, 200, detection);
  } catch (err) {
    sendError(res, 500, `CAPTCHA detection failed: ${err.message}`);
  }
}

function capsolverRequest(endpoint, payload) {
  const https = require('https');
  
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    
    const options = {
      hostname: 'api.capsolver.com',
      port: 443,
      path: '/' + endpoint,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    };
    
    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch (e) {
          reject(new Error('Failed to parse CapSolver response: ' + body.slice(0, 200)));
        }
      });
    });
    
    req.on('error', reject);
    req.setTimeout(30000, () => { req.destroy(); reject(new Error('CapSolver request timeout')); });
    req.write(data);
    req.end();
  });
}

async function waitForCapsolverResult(taskId, maxWaitMs) {
  maxWaitMs = maxWaitMs || 120000;
  const startTime = Date.now();
  
  while (Date.now() - startTime < maxWaitMs) {
    const result = await capsolverRequest('getTaskResult', {
      clientKey: CAPSOLVER_API_KEY,
      taskId: taskId
    });
    
    if (result.errorId && result.errorId !== 0) {
      throw new Error('CapSolver error: ' + (result.errorCode || '') + ' - ' + (result.errorDescription || ''));
    }
    
    if (result.status === 'ready') {
      return result;
    }
    
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  
  throw new Error('CapSolver timeout: task did not complete within time limit');
}

async function handleCaptchaSolve(req, res) {
  if (!CAPSOLVER_API_KEY) {
    return sendError(res, 500, 'CAPSOLVER_API_KEY not configured. Set it in .env');
  }
  
  const page = manager.getActivePage();
  const startTime = Date.now();
  
  try {
    const detection = await detectCaptcha(page);
    
    if (!detection.detected) {
      return sendJson(res, 200, { solved: false, reason: 'No CAPTCHA detected on page' });
    }
    
    const pageUrl = page.url();
    let taskData = null;
    let costEstimate = 0;
    
    if (detection.type === 'recaptcha-v2') {
      if (!detection.details.sitekey) {
        return sendJson(res, 200, { solved: false, reason: 'reCAPTCHA detected but sitekey not found' });
      }
      taskData = {
        type: 'ReCaptchaV2TaskProxyLess',
        websiteURL: pageUrl,
        websiteKey: detection.details.sitekey
      };
      costEstimate = 0.001;
    } else if (detection.type === 'hcaptcha') {
      if (!detection.details.sitekey) {
        return sendJson(res, 200, { solved: false, reason: 'hCaptcha detected but sitekey not found' });
      }
      taskData = {
        type: 'HCaptchaTaskProxyLess',
        websiteURL: pageUrl,
        websiteKey: detection.details.sitekey
      };
      costEstimate = 0.001;
    } else if (detection.type === 'turnstile') {
      if (!detection.details.sitekey) {
        return sendJson(res, 200, { solved: false, reason: 'Turnstile detected but sitekey not found' });
      }
      taskData = {
        type: 'AntiTurnstileTaskProxyLess',
        websiteURL: pageUrl,
        websiteKey: detection.details.sitekey
      };
      costEstimate = 0.001;
    } else {
      return sendJson(res, 200, { 
        solved: false, 
        reason: 'CAPTCHA type "' + detection.type + '" not supported for auto-solving',
        detection: detection 
      });
    }
    
    auditLog({ action: 'captcha:solve:start', params: { url: pageUrl, type: detection.type, sitekey: detection.details.sitekey } });
    
    const createResult = await capsolverRequest('createTask', {
      clientKey: CAPSOLVER_API_KEY,
      task: taskData
    });
    
    if (createResult.errorId && createResult.errorId !== 0) {
      return sendJson(res, 200, { 
        solved: false, 
        reason: 'CapSolver createTask error: ' + (createResult.errorCode || '') + ' - ' + (createResult.errorDescription || ''),
        type: detection.type
      });
    }
    
    const solveResult = await waitForCapsolverResult(createResult.taskId);
    const timeMs = Date.now() - startTime;
    
    const token = (solveResult.solution && (solveResult.solution.gRecaptchaResponse || solveResult.solution.token)) || '';
    
    if (token) {
      if (detection.type === 'recaptcha-v2') {
        await page.evaluate((t) => {
          var textarea = document.querySelector('#g-recaptcha-response, [name="g-recaptcha-response"]');
          if (textarea) {
            textarea.value = t;
            textarea.style.display = 'block';
          }
          if (typeof window.___grecaptcha_cfg !== 'undefined' && window.___grecaptcha_cfg.clients) {
            var clients = window.___grecaptcha_cfg.clients;
            for (var key in clients) {
              var client = clients[key];
              var findCb = function(obj, d) {
                if (d > 5 || !obj) return null;
                for (var k in obj) {
                  if (typeof obj[k] === 'function' && k.length < 3) return obj[k];
                  if (typeof obj[k] === 'object') {
                    var found = findCb(obj[k], d + 1);
                    if (found) return found;
                  }
                }
                return null;
              };
              var cb = findCb(client, 0);
              if (cb) try { cb(t); } catch(e) {}
            }
          }
          if (typeof window.captchaCallback === 'function') try { window.captchaCallback(t); } catch(e) {}
        }, token);
      } else if (detection.type === 'hcaptcha') {
        await page.evaluate((t) => {
          var textarea = document.querySelector('[name="h-captcha-response"], [name="g-recaptcha-response"]');
          if (textarea) textarea.value = t;
          if (window.hcaptcha) try { window.hcaptcha.setResponse(t); } catch(e) {}
        }, token);
      } else if (detection.type === 'turnstile') {
        await page.evaluate((t) => {
          var input = document.querySelector('[name="cf-turnstile-response"]');
          if (input) input.value = t;
          if (window.turnstile) try { window.turnstile.setResponse(t); } catch(e) {}
        }, token);
      }
    }
    
    auditLog({ action: 'captcha:solve:done', params: { url: pageUrl, type: detection.type, solved: !!token, timeMs: timeMs } });
    
    sendJson(res, 200, {
      solved: !!token,
      type: detection.type,
      time_ms: timeMs,
      cost_estimate: costEstimate,
      taskId: createResult.taskId,
      token_preview: token ? (token.slice(0, 20) + '...' + token.slice(-10)) : null
    });
    
  } catch (err) {
    auditLog({ action: 'captcha:solve:error', error: err.message });
    sendError(res, 500, 'CAPTCHA solving failed: ' + err.message);
  }
}

'''

# Insert CAPTCHA code before the Router section
router_marker = "// ─── Router"
if router_marker in content:
    content = content.replace(router_marker, captcha_code + "\n" + router_marker)
else:
    print("WARNING: Could not find Router marker, appending before route function")
    content = content.replace("async function route(", captcha_code + "\nasync function route(")

# Add CAPTCHA routes before the 404 handler
route_entries = '''
    // CAPTCHA Detection & Solving
    if (method === 'POST' && pathname === '/captcha/detect') {
      return handleCaptchaDetect(req, res);
    }
    if (method === 'POST' && pathname === '/captcha/solve') {
      return handleCaptchaSolve(req, res);
    }
'''

# Insert before the 404 line
content = content.replace(
    "    // 404\n    sendError(res, 404,",
    route_entries + "\n    // 404\n    sendError(res, 404,"
)

with open("/opt/stigmergy-browser/browser/browser-server.js", "w") as f:
    f.write(content)

print("SUCCESS: CAPTCHA code injected into browser-server.js")
PYEOF

echo "=== Verifying injection ==="
grep -n "captcha" /opt/stigmergy-browser/browser/browser-server.js | head -20
echo ""
echo "=== File line count ==="
wc -l /opt/stigmergy-browser/browser/browser-server.js

echo "=== Rebuilding and restarting container ==="
cd /opt/stigmergy-browser
docker compose down
docker compose build --no-cache
docker compose up -d

echo "=== Waiting for container to be healthy ==="
sleep 10

# Check health
for i in 1 2 3 4 5; do
  result=$(curl -sf -H "Authorization: Bearer 7e2f60e94627aee2277e87b103e429cb629d6508b6624b4e" http://localhost:3000/health 2>&1)
  if [ $? -eq 0 ]; then
    echo "HEALTHY: $result"
    break
  fi
  echo "Waiting... attempt $i"
  sleep 5
done

echo "=== DONE ==="
