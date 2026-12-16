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
      // Try to extract sitekey from iframe src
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
        class: el.className?.toString?.() || ''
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

async function capsolverCreateTask(taskData) {
  const https = require('https');
  
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      clientKey: CAPSOLVER_API_KEY,
      task: taskData
    });
    
    const options = {
      hostname: 'api.capsolver.com',
      port: 443,
      path: '/createTask',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Failed to parse CapSolver response: ${data}`));
        }
      });
    });
    
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function capsolverGetResult(taskId) {
  const https = require('https');
  
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      clientKey: CAPSOLVER_API_KEY,
      taskId: taskId
    });
    
    const options = {
      hostname: 'api.capsolver.com',
      port: 443,
      path: '/getTaskResult',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };
    
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Failed to parse CapSolver response: ${data}`));
        }
      });
    });
    
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function waitForCapsolverResult(taskId, maxWaitMs = 120000) {
  const startTime = Date.now();
  
  while (Date.now() - startTime < maxWaitMs) {
    const result = await capsolverGetResult(taskId);
    
    if (result.errorId && result.errorId !== 0) {
      throw new Error(`CapSolver error: ${result.errorCode} - ${result.errorDescription}`);
    }
    
    if (result.status === 'ready') {
      return result;
    }
    
    // Wait 3 seconds before polling again
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  
  throw new Error('CapSolver timeout: task did not complete within time limit');
}

async function handleCaptchaSolve(req, res) {
  if (!CAPSOLVER_API_KEY) {
    return sendError(res, 500, 'CAPSOLVER_API_KEY not configured');
  }
  
  const page = manager.getActivePage();
  const startTime = Date.now();
  
  try {
    // First detect the captcha
    const detection = await detectCaptcha(page);
    
    if (!detection.detected) {
      return sendJson(res, 200, { solved: false, reason: 'No CAPTCHA detected on page' });
    }
    
    const pageUrl = page.url();
    let taskData = null;
    let costEstimate = 0;
    
    switch (detection.type) {
      case 'recaptcha-v2': {
        if (!detection.details.sitekey) {
          return sendJson(res, 200, { solved: false, reason: 'reCAPTCHA detected but sitekey not found' });
        }
        taskData = {
          type: 'ReCaptchaV2TaskProxyLess',
          websiteURL: pageUrl,
          websiteKey: detection.details.sitekey
        };
        costEstimate = 0.001;
        break;
      }
      case 'hcaptcha': {
        if (!detection.details.sitekey) {
          return sendJson(res, 200, { solved: false, reason: 'hCaptcha detected but sitekey not found' });
        }
        taskData = {
          type: 'HCaptchaTaskProxyLess',
          websiteURL: pageUrl,
          websiteKey: detection.details.sitekey
        };
        costEstimate = 0.001;
        break;
      }
      case 'turnstile': {
        if (!detection.details.sitekey) {
          return sendJson(res, 200, { solved: false, reason: 'Turnstile detected but sitekey not found' });
        }
        taskData = {
          type: 'AntiTurnstileTaskProxyLess',
          websiteURL: pageUrl,
          websiteKey: detection.details.sitekey
        };
        costEstimate = 0.001;
        break;
      }
      default:
        return sendJson(res, 200, { 
          solved: false, 
          reason: `CAPTCHA type "${detection.type}" not supported for auto-solving`,
          detection 
        });
    }
    
    auditLog({ action: 'captcha:solve:start', params: { url: pageUrl, type: detection.type, sitekey: detection.details.sitekey } });
    
    // Create task with CapSolver
    const createResult = await capsolverCreateTask(taskData);
    
    if (createResult.errorId && createResult.errorId !== 0) {
      return sendJson(res, 200, { 
        solved: false, 
        reason: `CapSolver createTask error: ${createResult.errorCode} - ${createResult.errorDescription}`,
        type: detection.type
      });
    }
    
    // Wait for result
    const solveResult = await waitForCapsolverResult(createResult.taskId);
    const timeMs = Date.now() - startTime;
    
    // Inject the solution token into the page
    const token = solveResult.solution?.gRecaptchaResponse || solveResult.solution?.token || '';
    
    if (token) {
      if (detection.type === 'recaptcha-v2') {
        await page.evaluate((t) => {
          // Set the response textarea
          const textarea = document.querySelector('#g-recaptcha-response, [name="g-recaptcha-response"]');
          if (textarea) {
            textarea.value = t;
            textarea.style.display = 'block';
          }
          // Call the callback if available
          if (typeof window.___grecaptcha_cfg !== 'undefined') {
            const clients = window.___grecaptcha_cfg.clients;
            if (clients) {
              for (const key in clients) {
                const client = clients[key];
                // Find the callback
                const findCallback = (obj, depth = 0) => {
                  if (depth > 5 || !obj) return null;
                  for (const k in obj) {
                    if (typeof obj[k] === 'function' && k.length < 3) return obj[k];
                    if (typeof obj[k] === 'object') {
                      const found = findCallback(obj[k], depth + 1);
                      if (found) return found;
                    }
                  }
                  return null;
                };
                const cb = findCallback(client);
                if (cb) cb(t);
              }
            }
          }
          // Also try direct callback
          if (typeof window.captchaCallback === 'function') window.captchaCallback(t);
        }, token);
      } else if (detection.type === 'hcaptcha') {
        await page.evaluate((t) => {
          const textarea = document.querySelector('[name="h-captcha-response"], [name="g-recaptcha-response"]');
          if (textarea) textarea.value = t;
          // Try hcaptcha callback
          if (window.hcaptcha) {
            try { window.hcaptcha.setResponse(t); } catch(e) {}
          }
        }, token);
      } else if (detection.type === 'turnstile') {
        await page.evaluate((t) => {
          const input = document.querySelector('[name="cf-turnstile-response"]');
          if (input) input.value = t;
          // Try turnstile callback
          if (window.turnstile) {
            try { window.turnstile.setResponse(t); } catch(e) {}
          }
        }, token);
      }
    }
    
    auditLog({ action: 'captcha:solve:done', params: { url: pageUrl, type: detection.type, solved: !!token, timeMs } });
    
    sendJson(res, 200, {
      solved: !!token,
      type: detection.type,
      time_ms: timeMs,
      cost_estimate: costEstimate,
      taskId: createResult.taskId,
      token_preview: token ? `${token.slice(0, 20)}...${token.slice(-10)}` : null
    });
    
  } catch (err) {
    auditLog({ action: 'captcha:solve:error', error: err.message });
    sendError(res, 500, `CAPTCHA solving failed: ${err.message}`);
  }
}
