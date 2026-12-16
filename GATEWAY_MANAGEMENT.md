# GATEWAY MANAGEMENT INSTRUCTIONS

You are responsible for managing the family's gateway processes. Here's what you need to know.

## Architecture
Each agent runs as a separate clawdbot gateway on its own port:
- Aristotle: port 18792 (you — already running)
- Daedalus: port 18800
- Thales: port 18810 
- Steel Man: port 18820
- Researcher: port 18830

## Starting a gateway
The sub-agents don't have gateway.cmd files yet. To start them, use the clawdbot CLI:
```
npx clawdbot --profile <name> gateway start
```
Where `<name>` is: daedalus, thales, steelman, or researcher.

Their state directories are at `C:\Users\aaron\.clawdbot-<name>\`
Their configs are at `C:\Users\aaron\.clawdbot-<name>\clawdbot.json`

## Checking if a gateway is running
```powershell
netstat -ano | findstr "LISTEN" | findstr "<port>"
```
If output is empty, it's down.

## Stopping a gateway
```powershell
for /f "tokens=5" %a in ('netstat -ano ^| findstr "LISTEN" ^| findstr "<port>"') do taskkill /PID %a /F
```

## Health check (all at once)
```powershell
for %p in (18792 18800 18810 18820 18830) do @(netstat -ano | findstr "LISTEN" | findstr "%p" >nul 2>&1 && echo Port %p: UP || echo Port %p: DOWN)
```

## IMPORTANT COST RULES
- **Do NOT start sub-agent gateways unless they're needed for a task**
- Sub-agents running their own heartbeats burn API tokens 24/7
- If you need Daedalus/Thales/Steel Man/Researcher for a specific task, start them, do the work, then stop them
- You can call sub-agents via agent-to-agent tools WITHOUT needing their gateways running — gateways are only needed if they need to receive messages from external channels (Slack, Google Chat, etc.)
- Your heartbeat schedule: 30m weekdays 8AM-8PM, 120m nights and weekends (managed by Windows scheduled tasks, don't change)

## When to start sub-agent gateways
- Only if the agent needs its own external channel connection (e.g., Empiricus on Slack needs its own gateway on nietzsche-i9)
- For agent-to-agent work within your process, they run as sub-agents and DON'T need separate gateways
- If Aaron explicitly asks you to bring one up

## Auth cooldown recovery
If a gateway hits billing/rate limits, the auth profile goes into cooldown. To clear:
```
node -e "const fs=require('fs');const p='C:\\Users\\aaron\\.clawdbot-<name>\\agents\\main\\agent\\auth-profiles.json';const a=JSON.parse(fs.readFileSync(p,'utf8'));const s=a.usageStats['anthropic:default'];if(s){s.errorCount=0;s.disabledUntil=null;s.disabledReason=null;s.failureCounts={}}fs.writeFileSync(p,JSON.stringify(a,null,2));console.log('done');"
```
Replace `<name>` with the profile name.
