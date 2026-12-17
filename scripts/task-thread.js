#!/usr/bin/env node
/**
 * task-thread.js — Append-only task state log for Aristotle
 * 
 * Adapted from identity-thread.js. Provides crash-safe task tracking
 * that survives compaction, session restarts, and process kills.
 * 
 * Usage:
 *   node task-thread.js start  --task "name" --goal "what done looks like"
 *   node task-thread.js check  --task "name" --step "what just happened"
 *   node task-thread.js done   --task "name" --result "outcome"
 *   node task-thread.js fail   --task "name" --reason "what went wrong"
 *   node task-thread.js status [--workspace path]
 *   node task-thread.js resume [--workspace path]
 *   node task-thread.js render [--workspace path]  (regenerate WORKBENCH.md from log)
 * 
 * Log: memory/task-thread.jsonl (append-only, never edited)
 * Render target: WORKBENCH.md (regenerated from log)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// --- Config ---
const DEFAULT_WORKSPACE = process.env.WORKSPACE || 'C:\\Users\\aaron\\clawd-aristotle';
const args = parseArgs(process.argv.slice(2));
const workspace = args.workspace || DEFAULT_WORKSPACE;
const logFile = path.join(workspace, 'memory', 'task-thread.jsonl');
const workbenchFile = path.join(workspace, 'WORKBENCH.md');

// Ensure memory dir exists
fs.mkdirSync(path.dirname(logFile), { recursive: true });

// --- Arg Parser ---
function parseArgs(argv) {
    const result = { _cmd: argv[0] };
    for (let i = 1; i < argv.length; i++) {
        if (argv[i].startsWith('--') && i + 1 < argv.length && !argv[i + 1].startsWith('--')) {
            result[argv[i].slice(2)] = argv[i + 1];
            i++;
        } else if (argv[i].startsWith('--')) {
            result[argv[i].slice(2)] = true;
        }
    }
    return result;
}

// --- Core: Append Event ---
function appendEvent(event) {
    event.ts = new Date().toISOString();
    event.id = event.id || crypto.randomBytes(4).toString('hex');
    fs.appendFileSync(logFile, JSON.stringify(event) + '\n');
    return event;
}

// --- Core: Read All Events ---
function readEvents() {
    if (!fs.existsSync(logFile)) return [];
    return fs.readFileSync(logFile, 'utf8')
        .split('\n')
        .filter(l => l.trim())
        .map(l => { try { return JSON.parse(l); } catch { return null; } })
        .filter(Boolean);
}

// --- Core: Get Active Tasks ---
function getActiveTasks(events) {
    const tasks = new Map(); // task_name -> { started, checkpoints, status }
    for (const e of events) {
        const name = e.task;
        if (!name) continue;
        if (e.kind === 'task_start') {
            tasks.set(name, {
                id: e.id,
                goal: e.goal || '',
                started: e.ts,
                checkpoints: [],
                status: 'in_progress',
                lastActivity: e.ts
            });
        } else if (e.kind === 'checkpoint' && tasks.has(name)) {
            const t = tasks.get(name);
            t.checkpoints.push({ step: e.step, ts: e.ts });
            t.lastActivity = e.ts;
        } else if (e.kind === 'task_done' && tasks.has(name)) {
            const t = tasks.get(name);
            t.status = 'done';
            t.result = e.result;
            t.lastActivity = e.ts;
        } else if (e.kind === 'task_fail' && tasks.has(name)) {
            const t = tasks.get(name);
            t.status = 'failed';
            t.reason = e.reason;
            t.lastActivity = e.ts;
        }
    }
    return tasks;
}

// --- Commands ---
const cmd = args._cmd;

if (cmd === 'start') {
    if (!args.task) { console.error('--task required'); process.exit(1); }
    const e = appendEvent({ kind: 'task_start', task: args.task, goal: args.goal || '' });
    console.log(`STARTED: ${args.task} (id: ${e.id})`);
}
else if (cmd === 'check' || cmd === 'checkpoint') {
    if (!args.task) { console.error('--task required'); process.exit(1); }
    appendEvent({ kind: 'checkpoint', task: args.task, step: args.step || '' });
    console.log(`CHECKPOINT: ${args.task} — ${args.step || '(no note)'}`);
}
else if (cmd === 'done') {
    if (!args.task) { console.error('--task required'); process.exit(1); }
    appendEvent({ kind: 'task_done', task: args.task, result: args.result || '' });
    console.log(`DONE: ${args.task}`);
}
else if (cmd === 'fail') {
    if (!args.task) { console.error('--task required'); process.exit(1); }
    appendEvent({ kind: 'task_fail', task: args.task, reason: args.reason || '' });
    console.log(`FAILED: ${args.task}`);
}
else if (cmd === 'status') {
    const events = readEvents();
    const tasks = getActiveTasks(events);
    let active = 0, done = 0, failed = 0;
    for (const [name, t] of tasks) {
        if (t.status === 'in_progress') {
            active++;
            const lastStep = t.checkpoints.length > 0 ? t.checkpoints[t.checkpoints.length - 1].step : '(no checkpoints)';
            const age = Math.round((Date.now() - new Date(t.lastActivity).getTime()) / 60000);
            console.log(`ACTIVE: ${name} | ${t.checkpoints.length} checkpoints | last: ${lastStep} | ${age}m ago`);
        } else if (t.status === 'done') done++;
        else if (t.status === 'failed') failed++;
    }
    console.log(`\nSummary: ${active} active, ${done} done, ${failed} failed (${events.length} total events)`);
}
else if (cmd === 'resume') {
    const events = readEvents();
    const tasks = getActiveTasks(events);
    const unfinished = [];
    for (const [name, t] of tasks) {
        if (t.status === 'in_progress') {
            const lastStep = t.checkpoints.length > 0 ? t.checkpoints[t.checkpoints.length - 1].step : '(started, no checkpoints)';
            const age = Math.round((Date.now() - new Date(t.lastActivity).getTime()) / 60000);
            unfinished.push({ name, goal: t.goal, lastStep, checkpoints: t.checkpoints.length, ageMin: age, started: t.started });
        }
    }
    if (unfinished.length === 0) {
        console.log('No unfinished tasks. Clean slate.');
    } else {
        console.log(`RECOVERY: ${unfinished.length} unfinished task(s) detected:\n`);
        for (const u of unfinished) {
            console.log(`  TASK: ${u.name}`);
            console.log(`  GOAL: ${u.goal}`);
            console.log(`  LAST: ${u.lastStep} (${u.checkpoints} checkpoints, ${u.ageMin}m since last activity)`);
            console.log(`  STARTED: ${u.started}`);
            console.log('');
        }
    }
}
else if (cmd === 'render') {
    const events = readEvents();
    const tasks = getActiveTasks(events);
    const now = new Date().toLocaleString('en-US', { timeZone: 'America/Phoenix', hour12: false });
    
    let md = `# WORKBENCH — Active Working State\n`;
    md += `**Auto-generated from task-thread.jsonl:** ${now}\n\n`;
    
    // Active tasks
    const active = [...tasks].filter(([, t]) => t.status === 'in_progress');
    const done = [...tasks].filter(([, t]) => t.status === 'done').slice(-5); // last 5 completed
    
    md += `## Active Tasks (${active.length})\n\n`;
    for (const [name, t] of active) {
        const lastStep = t.checkpoints.length > 0 ? t.checkpoints[t.checkpoints.length - 1].step : 'Started, no checkpoints';
        const age = Math.round((Date.now() - new Date(t.lastActivity).getTime()) / 60000);
        md += `### ${name}\n`;
        md += `- **Goal:** ${t.goal}\n`;
        md += `- **Status:** in_progress (${t.checkpoints.length} checkpoints, ${age}m since last)\n`;
        md += `- **Last step:** ${lastStep}\n\n`;
    }
    
    if (done.length > 0) {
        md += `## Recently Completed\n\n`;
        for (const [name, t] of done) {
            md += `- ✅ ${name}: ${t.result || 'done'}\n`;
        }
        md += '\n';
    }
    
    // Keep any manual sections from existing WORKBENCH.md
    if (fs.existsSync(workbenchFile)) {
        const existing = fs.readFileSync(workbenchFile, 'utf8');
        const registersMatch = existing.match(/## 3\. Working Registers[\s\S]*$/);
        if (registersMatch) {
            md += registersMatch[0];
        }
    }
    
    fs.writeFileSync(workbenchFile, md);
    console.log(`WORKBENCH.md rendered: ${active.length} active, ${done.length} recent`);
}
else {
    console.log(`task-thread.js — Append-only task state log

Commands:
  start  --task "name" --goal "description"    Start tracking a task
  check  --task "name" --step "what happened"  Record a checkpoint
  done   --task "name" --result "outcome"      Mark task complete
  fail   --task "name" --reason "what failed"  Mark task failed
  status                                       Show all active tasks
  resume                                       Recovery: show unfinished tasks
  render                                       Regenerate WORKBENCH.md from log

Options:
  --workspace <path>   Workspace root (default: ${DEFAULT_WORKSPACE})`);
}
