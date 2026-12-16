// Simple Google OAuth consent flow for Aristotle
// Starts callback server, generates consent URL, saves tokens
const http = require('http');
const https = require('https');
const fs = require('fs');
const crypto = require('crypto');
const url = require('url');

const CLIENT_JSON_PATH = 'C:\\Users\\aaron\\.clawdbot-aristotle\\aristotle-oauth-client.json';
const TOKEN_PATH = 'C:\\Users\\aaron\\.clawdbot-aristotle\\google-oauth-token.json';
const PORT = 18817;
const SCOPES = ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/chat.messages.create', 'openid', 'email'];

// Read client config
const clientJson = JSON.parse(fs.readFileSync(CLIENT_JSON_PATH, 'utf8'));
const client = clientJson.web || clientJson.installed;
const clientId = client.client_id;
const clientSecret = client.client_secret;
const redirectUri = 'https://omni-alienware2025.tail2ccb03.ts.net/google-user-oauth/callback';

// Generate PKCE + state
const state = crypto.randomBytes(16).toString('hex');

// Build consent URL
const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
  `client_id=${encodeURIComponent(clientId)}` +
  `&redirect_uri=${encodeURIComponent(redirectUri)}` +
  `&response_type=code` +
  `&scope=${encodeURIComponent(SCOPES.join(' '))}` +
  `&access_type=offline` +
  `&prompt=consent` +
  `&state=${state}`;

console.log('\n=== ARISTOTLE GOOGLE OAUTH ===');
console.log('\nOpen this URL in your browser and approve:\n');
console.log(authUrl);
console.log('\nWaiting for callback on port', PORT, '...\n');

// Start callback server
const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  
  if (parsed.pathname === '/google-user-oauth/callback') {
    const code = parsed.query.code;
    const returnedState = parsed.query.state;
    
    if (returnedState !== state) {
      res.writeHead(400); res.end('State mismatch');
      return;
    }
    
    if (!code) {
      res.writeHead(400); res.end('No code');
      return;
    }
    
    // Exchange code for tokens
    const postData = `code=${encodeURIComponent(code)}&client_id=${encodeURIComponent(clientId)}&client_secret=${encodeURIComponent(clientSecret)}&redirect_uri=${encodeURIComponent(redirectUri)}&grant_type=authorization_code`;
    
    const tokenReq = https.request({
      hostname: 'oauth2.googleapis.com',
      path: '/token',
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }, (tokenRes) => {
      let body = '';
      tokenRes.on('data', d => body += d);
      tokenRes.on('end', () => {
        try {
          const tokens = JSON.parse(body);
          if (tokens.error) {
            console.error('Token error:', tokens.error, tokens.error_description);
            res.writeHead(500); res.end('Token exchange failed: ' + tokens.error);
          } else {
            // Save tokens
            const tokenData = {
              access_token: tokens.access_token,
              refresh_token: tokens.refresh_token,
              token_type: tokens.token_type,
              expires_in: tokens.expires_in,
              scope: tokens.scope,
              saved_at: new Date().toISOString()
            };
            fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokenData, null, 2));
            console.log('\n=== TOKEN SAVED ===');
            console.log('Saved to:', TOKEN_PATH);
            console.log('Scopes:', tokens.scope);
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end('<h1>Aristotle Google OAuth: Success!</h1><p>Tokens saved. You can close this tab.</p>');
            
            // Shut down after 3 seconds
            setTimeout(() => { server.close(); process.exit(0); }, 3000);
          }
        } catch(e) {
          console.error('Parse error:', e.message);
          res.writeHead(500); res.end('Parse error');
        }
      });
    });
    tokenReq.write(postData);
    tokenReq.end();
  } else {
    res.writeHead(404); res.end('Not found');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('Callback server listening on', PORT);
});

// Auto-close after 5 minutes
setTimeout(() => {
  console.log('Timeout - no callback received');
  server.close();
  process.exit(1);
}, 300000);
