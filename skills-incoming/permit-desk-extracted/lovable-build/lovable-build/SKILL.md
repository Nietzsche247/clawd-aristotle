---
name: lovable-build
description: >
  Drive a Lovable project through the Lovable connector, end to end, and never
  trust its self-reported "success": audit every build against ground truth. Use
  whenever Aaron wants to build, change, fix, or deploy anything on a Lovable app,
  e.g. "build X in Lovable", "have Lovable add Y", "push this to my Lovable project",
  "iterate on the command center", "connect to Lovable and do Z". The skill: confirms
  which project, gathers context from every available source, defines "done" up
  front, composes a build prompt that follows Lovable's own prompting bible, sends
  it, AUDITS the result against ground truth, corrects with bounded specificity, and
  states exactly what Aaron still has to click.
---

# Driving Lovable through the connector

Proven live on the ProDBX Command Center project. The connector means **Claude drives,
Aaron approves.** Aaron sees light connector-approval prompts and clicks accept as they
surface, not an OAuth account grant. If he'd rather not approve, every prompt this skill
composes also works pasted into Lovable's own chat.

## The core discipline: Lovable's "done" is a claim, not evidence

Lovable reports on **its own actions, not verified outcomes.** "Done / success" means its
tool calls returned without throwing, NOT that the thing works. Never accept the self-report.
Verify against ground truth through channels that don't pass through Lovable's success-reporting.
This is the spine of the skill (steps 3, 6, 7 below).

## The loop

### 1. Identify the project (always ask, then select)

- Ask Aaron the project name if he hasn't named it.
- `Lovable:get_me` → confirm account and workspace.
- `Lovable:list_projects` with `query` = the name + workspace id → match on `display_name`.
- Confirm the match back (display name + live URL) before anything that writes. If more than
  one plausibly matches, list them and ask. Never guess which project to modify.
- Hold the `project_id` for every later call.

### 2. Gather context from as many sources as possible (before composing)

A prompt informed by the real codebase and real specs beats a blind one. Pull what's relevant;
don't invent state a source can confirm. Batch reads where you can rather than one at a time.

- **The project's own source**: `Lovable:list_files` / `read_file` read the live codebase
  (the synced repo). Read the files the change will touch BEFORE proposing edits.
- **Aaron's machine** (Desktop Commander): handoff docs, the CODEX, brand tokens, prior code,
  specs from `C:\Users\aaron\clawd-shared\` and `C:\North_Star_Projects\`. Feed real values in.
- **Supabase**: `Lovable:query_database` / `get_database_status` for current schema and data.
- **GitHub** for a repo file that's the source of truth: read via Desktop Commander if cloned,
  `web_fetch` if public, else ask Aaron to paste. (`Lovable:read_file` is usually cleaner.)
- **Google Drive / other connectors**: design docs, specs, reference material.
- Standing rule: use as many sources as apply. More real context in, better build out.

### 3. Define "done" BEFORE you build (acceptance checks)

Write the concrete, observable checks that would prove the build works, independent of
Lovable's word. Put them in the prompt's `[VERIFY]` block AND keep them as the audit for step 6.
If you can't state a check, you can't verify it. Decide the check first. Examples:

- backend: a `query_database` row exists / a `cron.job` row is `active=true` with the right
  schedule / a curl returns HTTP 200 with the expected body shape.
- frontend: `read_file` contains the unique string / `web_fetch` of the live route returns it.
- schema: `query_database` shows the exact column/table/index; if RLS, a read as the intended
  role behaves.

### 4. Compose the prompt (Lovable's bible)

Lovable's own guidance, distilled. Every prompt this skill sends obeys it.

- **Say WHERE, say WHAT, say WHAT NOT TO TOUCH.** The one thing separating prompting a live
  codebase from prompting a chatbot. Name the routes/pages/functions/tables to leave as-is.
  (The "ADDITIVE ONLY: do not modify X, Y, Z" guardrail.)
- **Think in components, not pages.** Scope to a component or function.
- **Use real content**, never lorem: real names, copy, brand tokens.
- **Knowledge Base first for anything non-trivial.** Open with: "Before writing code, review the
  Knowledge Base and confirm your understanding of this change." Plan mode so nothing changes
  while it reasons.
- **Right mode.** Plan = thinking/planning/debugging (no code changes). Agent/Default = building.
  Visual Edit = small visual tweaks. Wrong mode burns credits.
- **Debug in Plan mode first.** Diagnose before it changes anything.
- **Think in iterations.** One coherent change, then check. A shortcut in prompt #3 causes
  headaches in prompt #30. Don't stack unrelated asks into one prompt.
- **Stabilize UI before backend.**
- **Mobile-first / responsive** for UI: "responsive on all breakpoints, mobile first, use shadcn
  + tailwind built-in breakpoints, don't change the design or functionality."
- **Attach images** for visual targets.
- **Meta prompting**: for complex builds, refine the prompt first. **Reverse meta prompting**:
  after a gnarly debug, capture what fixed it so the next prompt starts there.
- **Write for Claude.** Lovable's agent is Claude-based: it follows instructions literally, so if
  you don't ask you won't get it. Be specific and structured. Avoid shouting ("CRITICAL", "YOU
  MUST", "NEVER EVER") because it over-triggers newer Claude models and worsens output. Clear beats loud.
- **Always end with the `[VERIFY]` block** from step 3, so acceptance criteria ride with the build.

#### Prompt skeleton

```
[Knowledge Base first (non-trivial builds only)]
Before writing code, review the Knowledge Base and confirm your understanding of this
change. Stay in Plan mode until I say go.

[WHERE]        Which route / page / component / function / table this touches.
[WHAT]         The specific change, plain language, one coherent unit of work.
[DON'T TOUCH]  Explicit list of routes/pages/functions/tables to leave exactly as-is.
[CONTEXT]      Real content, brand tokens, current schema, referenced file contents,
               pulled from step 2, not invented.
[RESPONSIVE]   (UI only) responsive all breakpoints, mobile first, shadcn+tailwind.
[VERIFY]       The concrete acceptance checks from step 3 (a query, a status code, a string).
```

### 5. Send

- **`send_message` with `wait: false`.** A long build on `wait: true` can drop the connection
  and return 499 request_cancelled; `wait: false` returns a `message_id` and runs in background.
- **Poll `list_messages`** for the agent's final message. `get_message` has hit "No approval
  received", so prefer `list_messages`. Expect the approval gate; if reads bounce, have Aaron
  approve or read the result in Lovable's own project chat. Don't hammer a failing call.

### 6. Audit against ground truth (NEVER trust "done / success")

Run the step-3 acceptance checks through channels that bypass Lovable's self-report. These are
read-only and cost no Lovable credits:

- `Lovable:query_database`: did the migration/row/cron actually land?
  e.g. `select jobname, schedule, active from cron.job where jobname = '...';`
- `Lovable:read_file`: did the file get the EXACT content? grep the unique string.
- `bash` curl: hit the live endpoint; check real HTTP status + body.
- `web_fetch`: hit the live route; confirm the change renders.
- the real artifact: where possible confirm the actual side effect, not a proxy.

Only report success when the checks pass, and report the **evidence** (the query row, the status
code), not Lovable's claim. Scope the audit to what changed; don't re-verify untouched surface.

### 7. Bounded correction loop

- If a check fails, do NOT re-send "try again." Name the SPECIFIC gap the audit found and send
  ONE targeted corrective prompt (e.g. "court-digest deployed but supabase/config.toml lacks
  `[functions.court-digest] verify_jwt = false`, so the scheduled call will 401. Add that
  block, nothing else"). Then re-audit.
- Cap at ~2 correction rounds. If it still fails, or the gap needs a judgment call, STOP and hand
  Aaron the specific findings. Auto-fix clear mechanical gaps; escalate judgment. No credit spinning.

### 8. Deploy / publish rules

- **Backend deploys live without publishing.** Edge functions, cron jobs, DB migrations go
  straight to Supabase through the connector and are live immediately. No publish needed.
- **Frontend changes need Publish, and Aaron clicks it.** Agent-side publish is blocked by a
  phantom security finding, so Aaron publishes in the Lovable UI. Before telling him to publish,
  `read_file` to confirm the specific unique strings landed.
- Tell Aaron which case he's in so he isn't hunting for a button he doesn't need.

## What Lovable's words actually prove (translation table)

| Lovable says | What it actually proves | What proves the real thing |
| --- | --- | --- |
| "Deployed function X" | file written + deploy call returned OK | curl X → HTTP 200 + expected body |
| "Created the cron job" | a SQL insert ran | `query_database`: `cron.job` row, `active=true`, right schedule |
| "Added column / table" | a migration ran | `query_database`: the object is present |
| tool returned `ok:true` | the tool didn't throw | the downstream effect actually happened (e.g. message in the Chat space) |
| "Done, nothing left" | its steps finished | your step-3 acceptance checks pass |

Worked example from the digest build: the function's `{ok:true}` meant "the function ran," NOT
"Chat received it". The function never checks its own webhook response. The audit checks the
real artifact (the message in the space, or the stored webhook + a live fire), not the ok flag.

## Audit checklist by build type

- **Backend (function / cron):** file content (`read_file`, unique string) → deployed
  (`curl` status + body) → DB state (`query_database`; for cron, `active=true` + schedule) →
  live behavior (trigger it, check the real effect).
- **Frontend:** file content (`read_file`, unique string) → published (`web_fetch` the live
  route for the string) → no regression (key routes still return 200).
- **Schema / migration:** `query_database` for the exact object; if RLS, test a read as the
  intended role.

## Connector / source map

| Need | Reach for |
| --- | --- |
| Identify / message / read a Lovable project | Lovable connector (`get_me`, `list_projects`, `send_message`, `list_messages`, `list_files`, `read_file`) |
| Current live source code | `Lovable:read_file` / `list_files` (the synced repo) |
| Supabase schema / data / cron / audit | `Lovable:query_database`, `get_database_status` |
| Aaron's specs, CODEX, brand, prior code | Desktop Commander (`C:\Users\aaron\clawd-shared\`, `C:\North_Star_Projects\`) |
| A public GitHub file | `web_fetch` (or Desktop Commander if cloned) |
| Live endpoint / route audit | `bash` curl, `web_fetch` |
| Design docs / reference | Google Drive |
| Match a visual target | attach images to the prompt |

## Gotchas (verified live)

1. **Lovable's "done/success" is a claim, not evidence.** Always audit against ground truth (step 6).
2. **`send_message` with `wait: true` can 499 on long builds.** Use `wait: false` and poll.
3. **Reads hit the approval gate.** "No approval received" on `get_message`/`list_messages`/
   `get_project` means approvals aren't coming through, so have Aaron approve, or read the result in
   Lovable's chat. Don't hammer the failing call.
4. **Always name what NOT to touch.** Every prompt edits a live codebase.
5. **Backend is live without publish; frontend needs Aaron to click Publish.** Don't conflate.
6. **Cron-invoked edge functions need `verify_jwt = false`** (or a service-role auth header) or
   the scheduled call is rejected.
7. **Correct with specifics, cap at ~2 rounds.** Vague "try again" thrashes and burns credits.
8. **Confirm the project before writing.** `display_name` match + URL; ask if ambiguous.
9. **Clear, not loud.** Lovable's Claude agent follows instructions literally; specificity wins.

## Worked example on file

ProDBX Command Center (`3b2c4e31-…`): asked the project name → matched via `list_projects` →
defined "done" (function returns 200, `cron.job` row active at `0 14 * * *`) → sent an additive
`send_message` (new `court-digest` edge function + Supabase cron, explicit "don't touch /court,
court-notify, the tables, or the MCP server") → polled `list_messages` → audited by firing the
function (`curl` → 200) rather than trusting the agent's "done." Backend, so no publish. See the
companion `omni-chat-notifications` skill for the notification pattern itself.
