New-Item -ItemType Directory -Force 'C:\Users\Aaron\.openclaw-scout\workspace\skills\google-maps-intel' | Out-Null
Set-Content -Path 'C:\Users\Aaron\.openclaw-scout\workspace\skills\google-maps-intel\SKILL.md' -Value '---
name: "google-maps-intel"
description: "Live Google Maps competitive intel for Omni Pool Builders. New reviews, rating changes, weekly diff vs baseline. Alerts on failure."
---

# google-maps-intel

Scrapes Google Maps reviews for Omni + 9 Tucson pool competitors using `google-reviews-scraper-pro` (bypasses bot detection via undetected Chrome). Reports new reviews, rating changes, and review text weekly. Sends Telegram alert on failure with reason logged.

---

## Usage

```
/google-maps-intel run     â†’ Run now (full 9-competitor sweep + Omni)
/google-maps-intel status  â†’ Show last run date, baseline stats
/google-maps-intel test    â†’ Quick single-business test run (Omni only)
```

---

## What It Reports

**Weekly diff** â€” only surfaces changes vs prior baseline:
- New reviews posted (rating, date, snippet of text)
- âš ï¸ prefix on any 1-2 star reviews
- Rating change (e.g. 4.8â˜… â†’ 4.7â˜… â–¼)
- Total review count change (+N new this week)

**What it does NOT report:**
- Total listing photo count (Google doesn''t expose this via scraping without the Places API â€” see Note below)
- Reviews older than 8 days (date filter)
- Competitors with no activity this week

---

## Businesses Tracked

| Company | Role | URL Status |
|---------|------|-----------|
| Omni Pool Builders | us | Place ID confirmed |
| Patio Pools | competitor | Short URL confirmed |
| Southern Arizona Pools | competitor | Address search |
| Pools by Design | competitor | Address search |
| Presidential Pools (Tucson) | competitor | Address search |
| 1st Choice Pools | competitor | CID confirmed |
| Cimarron Circle | competitor | Address search |
| Valley Oasis | competitor | Address search |
| Artistic Pools & Spas | competitor | Address search |
| Sanctuary Custom Pools | competitor | Name search |

**To improve accuracy:** Replace address-search URLs with direct `maps.app.goo.gl` short links. Open each business in Google Maps on your phone, tap Share â†’ Copy link, paste into `config.yaml`.

---

## Files

```
C:\Users\Aaron\.agents\skills\google-reviews-scraper-pro\
  config.yaml              â† business list + scraper settings
  run_google_intel.py      â† wrapper: runs scraper, diffs, alerts, logs
  start.py                 â† upstream scraper entry point (do not modify)

C:\North_Star_Projects\New Swimming Pool Technology Reports\social-intel\
  gmaps_reviews.db         â† SQLite review store
  gmaps_baseline.json      â† weekly snapshot for diffing
  gmaps_intel.log          â† failure log (appends every run)
  YYYY-MM-DD-gmaps-intel.md â† per-run report
```

---

## Running

```powershell
# Manual run
& "C:\Program Files\Python313\python.exe" "C:\Users\Aaron\.agents\skills\google-reviews-scraper-pro\run_google_intel.py"
```

---

## Failure Handling

On any failure:
1. Error reason written to `gmaps_intel.log` with timestamp
2. Telegram alert sent: `âš ï¸ Google Maps Intel FAILED (YYYY-MM-DD) â€” Reason: ...`
3. Prior baseline is NOT overwritten (next run will diff correctly)

Common failure modes and log messages:
- `[SCRAPER-FAIL]` â€” Chrome crash, CAPTCHA block, Google rate-limit (auto-retries 2x with 90s cooldown)
- `[CRASH]` â€” unhandled exception in wrapper; full traceback in log
- `[DB-READ-FAIL]` â€” SQLite read issue
- `[ALERT-FAIL]` â€” alert sent but Telegram delivery failed (check OpenClaw gateway)

---

## Saturday Cron Integration

The Saturday rivals cron should call this script first, then run the last30days social sweep. Wire in by adding to the cron command:

```
& "C:\Program Files\Python313\python.exe" "C:\Users\Aaron\.agents\skills\google-reviews-scraper-pro\run_google_intel.py"
```

---

## Photo Count (Current Limitation)

This scraper captures photos *attached to reviews* but does NOT return the total Google listing photo count (the number shown in the Photos tab on a Google Business Profile).

To get total photo counts:
- **Option A:** Add Outscraper API key as `OUTSCRAPER_API_KEY` â€” I''ll build a 9-company photo sweep into this skill
- **Option B:** Check manually once a month via Google Maps (lower priority signal than reviews)

---

## Notes

- Install: `& "C:\Program Files\Python313\python.exe" -m pip install -r requirements.txt` (already done)
- Scraper location: `C:\Users\Aaron\.agents\skills\google-reviews-scraper-pro\`
- Requires Chrome to be installed (it is on nietzsche2025)
- `headless: true` â€” runs without a visible browser window
- If a competitor URL resolves to the wrong business, replace with a direct `maps.app.goo.gl` link
- To add/remove competitors: edit `config.yaml` businesses list
' -Encoding UTF8
Write-Host 'Installed: google-maps-intel'
