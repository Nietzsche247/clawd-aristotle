---
name: "tool-rollout"
description: "Open-source tool launch playbook + living lessons library. Van Horn's last30days methodology + accumulated postmortem findings from real launches."
---

# tool-rollout

A structured playbook for launching an open-source tool, AI skill, or developer utility from zero to viral GitHub traction. Modeled directly on Matt Van Horn's rollout of `last30days-skill` (#1 trending on GitHub, 44k+ stars, 1M+ launch video views) and his "Compound Engineering" method.

**Van Horn's key insight:** He has no CS degree, never reads the code, and doesn't need to. Agents do the building. The founder's job is to identify the real pain, define the target audience, and execute the launch sequence correctly.

---

## Usage

```
/tool-rollout plan         → Generate a rollout plan for your tool
/tool-rollout checklist    → Print the full launch checklist
/tool-rollout readme       → Draft a viral README for your tool
/tool-rollout video-brief  → Write a video demo script/brief
/tool-rollout postmortem   → Analyze a past launch; append findings to Lessons Library below
```

---

## The Rollout Framework (14 Steps)

### Phase 1: BUILD RIGHT

**Step 1 — Solve YOUR problem first**
Build for personal need, not for an audience. Van Horn built last30days because he personally couldn't keep up with fast-moving AI content. The authenticity of "I built this for me and it works" is the strongest possible launch story.
- Ask: *"Would I use this every week if no one else did?"*
- If no → wrong problem. If yes → proceed.

**Step 2 — Constraint = quality**
Build in a constrained session (one weekend, one flight, one ski day). Constraints force scope discipline. Van Horn's v1 was 3 sources only. That's it.
- Define your v1 scope in one sentence before writing a line.
- Ship when that sentence is true. Nothing more.

**Step 3 — Use agents to build, not your own hands**
Non-technical founders can ship production-quality tools. Van Horn's workflow:
- `/ce-plan` → research codebase, edge cases, implementation path
- `/ce-work` → execute the plan following project patterns
- `/ce-brainstorm` → think through the feature, produce requirements doc
- `/lfg` → run full loop: plan → implement → PR
- He never reads the generated code. Plans are for AI.

**Step 4 — Zero-config first impression**
The tool must deliver value with ZERO configuration. The "wow" must happen in under 60 seconds.
- Identify which 2-3 sources/features work with zero setup.
- Make those the default path. Everything else is an upgrade.

---

### Phase 2: PACKAGE RIGHT

**Step 5 — Write the README as a product page, not documentation**
The README is your landing page:
- GIF/video at the top showing the tool in action
- One-sentence value prop
- Clear problem statement (why existing tools can't do this)
- Source table showing what you can access and why it matters
- Specific, real use cases
- Copy-paste install command in the first scroll
- NOT: architecture diagrams, contributing guidelines, or lengthy setup at the top

**Step 6 — Multi-host install**
Lower install friction to near zero:
- Marketplace / plugin command
- `npx` / one-liner (universal)
- Manual clone
- Per-project AND global (`-g` flag)
Every extra install path = more stars. Friction is the enemy of virality.

**Step 7 — Versioned skill spec, not ad-hoc code**
Ship with a `SKILL.md` that is the source of truth for behavior. Makes the tool updatable, forkable, and agent-readable at install time.

---

### Phase 3: LAUNCH RIGHT

**Step 8 — Make a demo video with an agentic video tool**
Don't record a talking head. Show the tool doing something surprising in real-time. Van Horn used Green Motion / HyperFrames.
- Video structure: Problem → "I built this" → Live demo → Result
- Target: 60–90 sec for X/TikTok, 5–10 min for YouTube
- The live demo IS the proof. Show it doing something the viewer didn't think was possible.

**Step 9 — Post to X first, with the video**
Van Horn had ~10k followers and got 1M views. Follower count matters less than:
- Posting weekday morning, US time
- Attaching the video (not just a link)
- Framing the tweet as the PROBLEM, not the solution
- Tagging communities that feel the pain

**Step 10 — Submit to GitHub the same day**
Don't wait for "ready." Ship the moment zero-config works. GitHub trending is time-sensitive.
- Star your own repo
- Add clear topic tags
- Repo description = search-optimized one-liner

**Step 11 — Let PRs come in; don't gate contributions**
Set up CONTRIBUTING.md and a PR template. Then get out of the way. Community PRs add sources, fix bugs, and create social proof. Merge fast.

---

### Phase 4: SUSTAIN & COMPOUND

**Step 12 — Post everywhere AFTER it's already trending**
Don't pre-announce. The "already blowing up" story is stronger than "please check out my new project."

**Step 13 — Build the NEXT thing from what you learned**
Run your own tool on your own problem space to find the gap. That's your next project.

**Step 14 — Ship afraid**
The fear that it's not good enough is not signal. Personal usefulness is signal.

---

## README Template

When invoked with `/tool-rollout readme`, generate a README with this structure:

```markdown
# [Tool Name]

[GIF or screenshot showing tool in action]

**[One sentence: what this does, scored/measured by what]**

[2-3 sentence problem statement: why existing tools can't do this]

## Install

\`\`\`
[Zero-config install command]
\`\`\`

Zero config. [X feature] works immediately. [Setup wizard] unlocks [Y] in 30 seconds.

## What you get

| Source | What it tells you |
|--------|-------------------|
| [source 1] | [real signal] |
| [source 2] | [real signal] |

## What people use it for

**[Use case 1].** [Specific example with a real result]
**[Use case 2].** [Specific example with a real result]
**[Use case 3].** [Specific example with a real result]

## Why this exists

[Personal story: I built this because I needed X. It does Y. Now I use it before Z.]

## Sources

[Detail table of all sources and how they're accessed]
```

---

## Video Demo Brief Template

When invoked with `/tool-rollout video-brief`, output:

```
HOOK (0–5 sec): State the problem as a frustration the viewer definitely feels.

PROMISE (5–10 sec): One sentence on what you built.

DEMO (10–60 sec): Show the tool running live.
  - Show the command being typed
  - Show it working (real output, real sources)
  - Show one result that surprises them

PROOF (60–75 sec): One or two use cases they hadn't thought of.

CTA (75–90 sec): GitHub link. That's it.

Platform cuts:
- X/TikTok: 60–90 sec, vertical or square
- YouTube: 5–10 min with live walkthrough
- LinkedIn: same as X cut + text post with problem statement
```

---

## Lessons Library

> Living record. Each postmortem appends here. Format: tool name, date, grade, findings.
> This section is what makes the skill get smarter over time — update it after every `/tool-rollout postmortem`.

---

### last30days-skill — Matt Van Horn | 2026-07-18 | Grade: A-

**What worked:**
- Zero-config floor (Reddit/HN/Polymarket/GitHub, no keys) → immediate wow
- Problem framing on X ("LLM can't search TikTok or Reddit") → 1M views with 10k followers
- Shipped same day, didn't wait for "ready"
- Accepted PRs immediately (didn't even know what a PR was) → community extended faster than he could
- Held LinkedIn until already #1 trending → stronger story
- Built The Printing Press directly from insight gained using his own tool

**Gaps:**
- No CONTRIBUTING.md at launch — PR chaos worked by luck
- API key fragmentation (ScrapeCreators + X cookie) creates drop-off before full unlock
- No audience capture: zero email list, Discord, or waitlist despite 1M video views
- Video platform (Green Motion) dependency undocumented — no fallback

**Universal lessons extracted:**
1. Zero-config floor is non-negotiable. Signup before first result = lost half the audience.
2. Problem framing > feature listing. "Can't do X" outperforms "does Y things."
3. Don't gate PRs. Community velocity beats founder velocity.
4. Capture the audience you earn. Stars age; email lists and Discord don't.
5. The follow-on tool is the real prize. Run your tool on your own problem space to find the gap.
6. Ship afraid. Fear is not signal. Personal usefulness is signal.

---

*Future postmortems append below this line.*

---

## Notes

- Core loop: personal pain → minimal v1 → zero-config wow → video → GitHub → community PRs → compound.
- Matt Van Horn's GitHub: https://github.com/mvanhorn
- Compound Engineering: `/ce-plan`, `/ce-work`, `/ce-brainstorm`, `/lfg`
- Flat lesson log: `C:\North_Star_Projects\tool-rollout-lessons.md`
