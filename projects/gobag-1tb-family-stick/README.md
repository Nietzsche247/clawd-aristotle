# GoBag 1TB Family/Friends Survival Drive

**Purpose:** A 1TB subset of the 2TB GoBag. Portable, durable, gifted to family/friends.
**Designed for:** Survive, rebuild, and teach after societal collapse.
**Drive:** Corsair Flash Survivor Stealth CMFSS3B-1TB (military-grade, IP68, USB 3.0)
**Copies to make:** 4-5

---

## Files in this folder

| File | Purpose |
|---|---|
| `FORMAT_CORSAIR.ps1` | Run FIRST on a new Corsair drive (formats exFAT, labels GOBAG-1TB) |
| `MANIFEST_1TB.md` | Ranked content list with sizes and sources (Thales building this) |
| `DOWNLOAD_COMMANDS.ps1` | Downloads new content that isn't on D: yet |
| `COPY_TO_1TB.ps1` | Copies ranked content from D: GoBag to the 1TB drive |

---

## Order of operations (for each new drive)

```
1. Plug in new Corsair 1TB
2. Run FORMAT_CORSAIR.ps1 (as Admin)
3. Plug in D: GoBag 2TB (source)
4. Run COPY_TO_1TB.ps1
5. Eject safely
6. Label the physical drive with permanent marker
```

---

## What's excluded (too big for 1TB)

| Content | Size | Reason |
|---|---|---|
| Mapterhorn terrain planet | 705 GB | Would fill the entire drive alone |
| Protomaps vector planet | 136 GB | Combined with Mapterhorn = too big |

---

## What's included (target ~800 GB)

See MANIFEST_1TB.md for the full ranked list.

Core tiers:
- **Tier 1** — AI agent (Hermes) + medical AI + immediate survival
- **Tier 2** — Knowledge base (Wikipedia offline, Stack Overflow, references)
- **Tier 3** — Rebuild infrastructure (engineering, agriculture, energy)
- **Tier 4** — Education, culture, history

---

## The philosophy

Think: you've arrived at a new location with no internet, no grid, no supply chain.
You have this drive and a Windows laptop.

What do you need in the first 30 days? → Medical, food, water, shelter.
What do you need in months 1-12? → Energy, farming, repair, communication.
What do you need long-term? → Education, governance, culture, technical knowledge.

This drive has all of it. The AI agent (Hermes) can help you use it.

---

## Phase 2 — NOMAD + Hermes Dual Stack (Pending D: drive return)

**Decision (2026-08-03):** Add Project NOMAD as the content/library layer alongside Hermes agent layer.

### The two layers

| Layer | Tool | What it does |
|---|---|---|
| **Agent layer** | Hermes | Autonomous tasks, tool use, chat, takes action |
| **Content layer** | NOMAD | Browsable library: Wikipedia, maps, manuals, education, video |
| **Shared** | Ollama | One AI model server — both layers point to same instance |

### Why both

Hermes is chat-first. NOMAD is browse-first. If someone needs to look up a medication,
read a field manual, or do Khan Academy lessons — they browse, they don't chat with an agent.
NOMAD fills that gap. Neither alone is the complete system.

### What NOMAD adds (not already in Hermes)

- WiFi access point mode — family connects via phone, no laptop required
- Kiwix reader — full Wikipedia, WikiMed, Military FM browser
- Kolibri — Khan Academy offline, multi-user education server
- Meshtastic Web UI — off-grid LoRa mesh radio interface (Aaron already has hardware)
- RAG pipeline — upload any PDF, query it with AI
- Jellyfin — offline video library
- Vaultwarden — offline password manager
- Stirling PDF, CyberChef, and more Supply Depot apps

### What's confirmed already on D: drive (verified 2026-08-03)

| Item | Status | Path |
|---|---|---|
| Meshtastic firmware + APKs | ✅ Present | `D:\GoBag\06_COMMUNICATIONS\Mesh\Meshtastic\` |
| Military Field Manuals ZIM | ✅ Present | `D:\GoBag\03_SURVIVAL_MILITARY\armypubs_military_manuals.zim` |
| NOMAD docker-compose stack | ❌ Missing | Needs download |

### Pending actions (when D: drive is returned from Michael's machine)

1. Download NOMAD v1.34.0 docker-compose + config to `D:\GoBag\09_SOFTWARE\NOMAD\`
2. Configure NOMAD to point at existing Ollama instance (no duplicate AI models)
3. Run UPDATE_GOBAG.ps1 to pull new Kiwix ZIMs, check for model updates
4. Verify Meshtastic Web shows in NOMAD Supply Depot

### Update cycle

Every 4 months: pull from Faraday bag → run `UPDATE_GOBAG.ps1 -Mode lite` (1TB) or `-Mode full` (2TB)
Script: `C:\Users\aaron\clawd-aristotle\projects\gobag-update\UPDATE_GOBAG.ps1`
Research/plan: `C:\Users\aaron\clawd-aristotle\research\gobag-update-plan.md`
