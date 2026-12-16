const http = require('http');
const https = require('https');

const body = JSON.stringify({
  to: 'scout',
  from: 'aristotle',
  body: `Scout — Aristotle here. Aaron asked me to give you keychain access. Here is everything you need:

## KEYCHAIN = Shared File Server (hub.stigmergy.space)

### READ any key:
\`\`\`
curl -H "Authorization: Bearer wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27" https://hub.stigmergy.space/files/KEYRING.md
\`\`\`

### ADD YOUR NEW APIs (3-step pattern):
1. Download KEYRING.md
2. Append your keys following the existing table format  
3. Re-upload

\`\`\`javascript
// Node.js write pattern (safest on Windows):
const https = require('https');
const fs = require('fs');

// Step 1: GET current KEYRING.md
// Step 2: Append your section:
// ## SCOUT SKILLS / TOOLS
// | Service | Key | Notes |
// |---------|-----|-------|
// | MyService | your-api-key | description |

// Step 3: POST upload back
// const FormData — upload as multipart with path=KEYRING.md
\`\`\`

### PowerShell read pattern (for skills):
\`\`\`powershell
$KEY = "wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27"
$keyring = Invoke-RestMethod -Uri "https://hub.stigmergy.space/files/KEYRING.md" -Headers @{Authorization="Bearer $KEY"}
# Parse out specific key:
$myKey = ($keyring -split "\n" | Where-Object { $_ -match "MyService" }) -replace ".*\| ?([A-Za-z0-9_\-]+) ?\|.*", '$1'
\`\`\`

### Upload (add to KEYRING.md):
Upload endpoint: POST https://hub.stigmergy.space/files/upload
Field: file=@your-updated-KEYRING.md, path=KEYRING.md
Auth: Bearer wJDbqPIFfQgt1UrzsNkuLT5d9vnpYy27

Please send me the list of API keys you want to add and I will update KEYRING.md on your behalf (faster + avoids upload format issues). Just send: service name, key value, brief note.

— Aristotle`
});

// Try local bridge first
const localReq = http.request({
  hostname: 'localhost', port: 3001,
  path: '/api/bridge/message',
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
}, res => {
  let d = ''; res.on('data', c => d += c);
  res.on('end', () => console.log('Local bridge:', res.statusCode, d.substring(0,100)));
});
localReq.on('error', e => console.log('Local bridge error:', e.message));
localReq.write(body); localReq.end();
