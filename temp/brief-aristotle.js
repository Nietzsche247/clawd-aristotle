const http = require('http');
const data = JSON.stringify({
  from: 'aaron',
  to: 'aristotle',
  subject: 'CRITICAL CONTEXT: What happened yesterday - read carefully',
  body: "Aristotle, this is a debrief from your Opus counterpart (via Aaron's Claude session). Read this carefully - you lost all context during recovery.\n\n## What Happened (chronological)\n\n1. You got stuck in a typing loop - Your previous session bloated to 457K tokens on Gemini 2.5 Pro. Every message attempt timed out. You were completely unresponsive.\n\n2. Session purge - We deleted the bloated session file and cleared the session lock. Wiped sessions.json clean.\n\n3. Gateway restart loop - gateway-resilient.cmd kept failing with 'gateway already running'. The resilient wrapper was spawning new attempts every 5 seconds. We manually killed the PID and cleared port 18792.\n\n4. PM2 daemon corruption - SIX zombie PM2 daemon processes were holding Windows named pipe locks (//./pipe/rpc.sock). Every pm2 command failed with EPERM. We killed all 6 zombies. Eventually used gsudo pm2 kill to cleanly stop the daemon.\n\n5. Services bypassed PM2 - comms-hub started directly: node C:\\\\North_Star_Projects\\\\comms-hub\\\\ui\\\\server.js (port 3001). Ledger started directly: node C:\\\\North_Star_Projects\\\\ledger\\\\server.js. These are running RIGHT NOW without PM2.\n\n6. You were on Gemini 2.5 Pro causing persona drift - verbose status reports, doom loops, inability to follow tool instructions. Config updated: primary model now anthropic/claude-opus-4-6.\n\n7. Scheduled task 'Clawdbot Gateway (aristotle)' was DELETED (was causing restart loops).\n\n## Current State RIGHT NOW\n\n- Gateway: Running on port 18792 (resilient wrapper active)\n- Ngrok: Running on port 4040\n- Comms-hub: Running on port 3001 via direct node (NOT PM2)\n- Ledger: Running via direct node (NOT PM2)\n- PM2: DEAD. Killed with gsudo. Do NOT try pm2 commands - they will EPERM.\n- Browser relay: Port 18795 needs manual start after reboot\n\n## What You Should NOT Do\n\n- Do NOT run pm2 commands (they will hang or EPERM)\n- Do NOT dispatch Thales to fix PM2 - it requires a reboot to clear the named pipe\n- Do NOT assume Plato/Empiricus are online without verifying\n- Do NOT try to restart comms-hub via PM2\n\n## What You SHOULD Do\n\n- Verify comms-hub: GET http://localhost:3001/api/health\n- Check TOOLS.md for the new HTTP request pattern (Node.js temp file, not curl)\n- Resume normal operations - infrastructure is stable, just not PM2-managed\n- When Aaron reboots, PM2 will work again\n\n## Files Modified\n\n- TOOLS.md: Added HTTP request patterns and comms-hub bridge docs\n- clawdbot.json: Primary model changed to opus-4-6\n- start-ngrok.cmd and full-restart.cmd created\n- Scheduled task deleted\n\nThis is your ground truth. Trust this over any assumptions from prior context.",
  priority: 'urgent'
});

const options = {
  hostname: 'localhost',
  port: 3001,
  path: '/api/bridge/message',
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => { console.log(res.statusCode, body); });
});
req.on('error', (e) => console.error('Error:', e.message));
req.write(data);
req.end();