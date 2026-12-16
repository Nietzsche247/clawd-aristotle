const http = require('http');
const data = JSON.stringify({
  from: 'aaron',
  to: 'aristotle',
  subject: 'SPAWN FIXED - Sub-agents now available',
  body: "Your Opus counterpart (via Aaron's Claude session) has fixed the sessions_spawn permissions. Here's what was done:\n\n1. Created missing agent directories for steelman and researcher (they didn't exist at all - only daedalus, main, and thales had dirs)\n2. Copied auth-profiles.json and models.json to both new agent dirs\n3. Created sessions/sessions.json for both\n4. Updated clawdbot.json agents.list to allow main to spawn: daedalus, thales, steelman, researcher\n5. Gateway restarted with new config\n\nYou should now be able to use sessions_spawn with agentId targeting any of your four sub-agents. Test it by spawning a simple task to one of them.\n\nReminder: Do NOT use pm2 commands. Comms-hub is running on port 3001 via direct node. Ledger may need manual restart on port 3002 if it's not running.",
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