---
name: "omni-social-intel"
description: "Omni Pool social intel. Presets: competitors, tech, complaints, omni, rivals (weekly: reviews, social, news, website; ROC alert on revoke/complaint only)."
---

# omni-social-intel

Social intelligence for Omni Pool Builders (Tucson, AZ). Wraps `last30days` with Omni-specific presets, delivers results to Telegram, and saves full reports to disk.

**Shareable:** any NorthStar agent (Scout, Plato) can invoke this skill. Requires `SCRAPECREATORS_API_KEY` in environment.

---

## Usage

```
/omni-social-intel competitors   → Weekly competitor landscape (reviews, pricing, marketing)
/omni-social-intel tech          → Pool technology social signal (TikTok, Reddit, X, YouTube)
/omni-social-intel complaints    → Fiberglass/pool complaints & warranty issues
/omni-social-intel omni          → Omni brand mentions across all platforms
/omni-social-intel rivals        → Weekly competitor intel: new reviews, social, news, website, ROC alerts
/omni-social-intel all           → Run all presets
```

---

## Preset Queries

### competitors
```
pool builders Tucson Arizona competitor reviews pricing marketing 2026
```

### tech
```
swimming pool technology innovation new material breakthrough 2026
```

### complaints
```
fiberglass pool problems cracks leaks complaints warranty issues 2026
```

### omni
```
"Omni Pool" OR "Omni Pool Builders" reviews mentions customers
```

### rivals

Weekly competitive intelligence sweep across all tracked Tucson pool builders. Focus: what's NEW and what's NEGATIVE.

**Tracked competitors (verified ROC-active as of 2026-07-23):**

| Competitor | Legal Name | Address |
|-----------|-----------|---------|
| Presidential Pools | Presidential Pools and Spas LLC | Gilbert, AZ (Phoenix chain) |
| Southern Arizona Pools | Southern Arizona Pools LLC | Tucson, AZ 85719 |
| Pools by Design | Pools By Design Inc (DBA: Creative Pools and Spas) | Tucson, AZ 85741 |
| Cimarron Circle | Cimarron Circle Construction Company | Tucson, AZ 85712 |
| Valley Oasis | Valley Oasis Pools and Spa's Construction Co Inc | Tucson, AZ 85705 |
| 1st Choice Pools | 1st Choice Pools Building & Design LLC | Tucson, AZ 85745 |
| Artistic Pools & Spas | Paradise Outdoors LLC (DBA: Artistic Pools & Spas) | Oro Valley, AZ 85704 |
| Sanctuary Custom Pools | Sanctuary Custom Pools LLC | Tucson, AZ 85742 |
| Patio Pools | Patio Pools Of Tucson Inc (DBA: Patio Pools and Spas) | Tucson, AZ 85710 |

---

## What to Surface in the Rivals Report

Surface ONLY items that are new, notable, or actionable. Do not include routine license info.

### Always include if found:
- **New reviews** — Google, Yelp, BBB, Angie's List, Birdeye, Houzz, HomeAdvisor (positive OR negative, last 30 days)
- **New social media content** — TikTok videos, Instagram reels/posts, YouTube videos, Facebook posts (last 30 days)
- **News mentions** — KVOA, AZCentral, Tucson.com, local TV, press, blogs
- **Website changes** — new promotions, pricing pages, new service offerings, new gallery content, new testimonials
- **Negative content anywhere** — complaints on any platform, forum posts, Reddit threads, BBB complaints, consumer reports, social callouts

### ROC alerts — include ONLY if triggered:
- License **REVOKED** or **SUSPENDED**
- New **complaint filed** at roc.az.gov
- **Investigation** opened
- If none of the above: say nothing about ROC. Do not include license numbers, classes, or "Active" status in the report — ever.

### Never include:
- License numbers, ROC classes, or routine "Active" status
- Generic business info (address, phone) unless it changed
- Anything not new in the last 30 days
- "No activity found" filler — if nothing surfaced for a competitor, skip them entirely in the report

---

## Report Format

**Telegram delivery:** Per-competitor bullets, only competitors with new activity. Lead each bullet with the competitor name.

```
🔍 RIVALS INTEL — [date]

⚠️ Presidential Pools — 3 new 1-star Google reviews: "no-show technicians" and "ignored warranty calls"
📱 Cimarron Circle — New Instagram reel (4.2K views): backyard transformation in Marana
📰 Patio Pools — Mentioned in AZCentral "Best of Tucson" roundup July 21
🌐 1st Choice Pools — New "financing available" page added to their website
⚠️ Artistic Pools & Spas — Reddit r/Tucson post asking if anyone had issues with them (0 replies, monitor)

No new activity: [list remaining]
Full report: [path]
```

---

## Search Queries

**last30days combined query:**
```
pool builder Tucson Arizona "Southern Arizona Pools" OR "Pools by Design" OR "Presidential Pools" OR "1st Choice Pools" OR "Artistic Pools" OR "Cimarron Circle" OR "Valley Oasis" OR "Sanctuary Custom Pools" OR "Patio Pools" reviews complaints news social 2026
```

**Per-competitor drill (when combined query surfaces something for a specific company):**
```
"[competitor name]" Tucson pool reviews complaints news site:yelp.com OR site:bbb.org OR site:google.com OR site:reddit.com 2026
```

---

## ROC Background Check (silent — alerts only)

Use `browser` tool to check azroc.my.site.com/AZRoc/s/contractor-search for each competitor.
Compare status against baseline in `roc-status.md`.
**Only surface in report if status changed** (revocation, suspension, new complaint).
Say nothing about ROC in the report if nothing changed.

ROC baseline: `C:\North_Star_Projects\New Swimming Pool Technology Reports\social-intel\roc-status.md`

---

## Output Files

```
C:\North_Star_Projects\New Swimming Pool Technology Reports\social-intel\
  YYYY-MM-DD-competitors.md
  YYYY-MM-DD-tech-social.md
  YYYY-MM-DD-complaints.md
  YYYY-MM-DD-rivals.md
  roc-status.md          ← silent ROC baseline; alerts only
```

---

## Cron Schedule

| Day | Preset | Focus |
|-----|--------|-------|
| Monday 8am MST | competitors | Broad landscape — pricing, reviews, marketing |
| Wednesday 8am MST | tech | Pool technology social signal |
| Friday 8am MST | complaints | Fiberglass/warranty complaint tracking |
| Saturday 8am MST | rivals | Per-competitor: new reviews, social, news, website, ROC alerts only |

---

## Notes

- last30days install: `~\.agents\skills\last30days\scripts\last30days.py`
- Requires: `SCRAPECREATORS_API_KEY` (verify via `/northstar-env verify`)
- ROC JS eval: `Array.from(document.querySelectorAll('table tbody tr')).map(r => r.innerText.replace(/\n/g,' | ')).join('\n')`
- Add/remove competitors by updating this skill via `skill_workshop`
