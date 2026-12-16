---
name: "omni-social-intel"
description: "Run last30days on preset Omni Pool Builder queries and deliver Telegram reports. Schedulable, shareable across NorthStar agents."
---

# omni-social-intel

Run `/last30days` on preset Omni Pool Builders intelligence queries and deliver formatted Telegram reports. Designed to complement the academic pool tech scanner with real social signal (X, Reddit, TikTok).

## Usage

```
/omni-social-intel [preset]
/omni-social-intel all
/omni-social-intel custom "your query here"
```

**Presets:**
- `competitors` — Pool builder competitor pricing, marketing, reviews (Tucson/AZ focus)
- `tech` — Pool technology innovation social signal (X/Reddit/TikTok) 
- `complaints` — Fiberglass pool problems, complaints, warranty issues
- `omni` — Omni Pool Builders brand mentions and customer sentiment
- `all` — Run all 4 presets sequentially, one report per preset

## Preset Queries

| Preset | Query |
|--------|-------|
| `competitors` | `pool builders Tucson Arizona competitor reviews pricing marketing 2025 2026` |
| `tech` | `swimming pool technology innovation material new breakthrough 2026` |
| `complaints` | `fiberglass pool problems cracks complaints warranty issues 2026` |
| `omni` | `"Omni Pool" OR "Omni Pool Builders" reviews mentions customers` |

## Steps

1. Determine which preset(s) to run from the argument. Default to `all` if none given.

2. For each preset to run:
   a. Construct the query from the table above (or use the custom query if provided).
   b. Run: `/last30days [query]`
   c. Wait for the last30days output (5–14 min typical).
   d. Format the result into a Telegram-ready report (see Report Format below).
   e. Write the report to the reports directory.
   f. Send the report to Telegram.

3. After all presets complete, send a brief completion summary to Telegram.

## Report Format

```
📊 OMNI SOCIAL INTEL — [PRESET NAME]
[Date: YYYY-MM-DD]

[last30days output verbatim, trimmed to key findings]

---
Top signals:
• [bullet 1]
• [bullet 2]
• [bullet 3]

Report saved: [path]
```

## File Output

Save each report to:
```
C:\North_Star_Projects\New Swimming Pool Technology Reports\social-intel\[YYYY-MM-DD]-[preset].md
```

Create the `social-intel\` directory if it doesn't exist.

## Telegram Delivery

After each preset completes, send the formatted report to `telegram:8891882135`.

Use the `message` tool:
```
action: send
channel: telegram
target: 8891882135
message: [formatted report]
```

If the report is very long (>3000 chars), send a summary with the key findings and note that the full report is saved to file.

## Notes

- This skill is shareable across NorthStar agents (Plato at port 18789, Scout at port 18790).
- last30days must be installed: `npx skills add mvanhorn/last30days-skill -g`
- ScrapeCreators API key (`SCRAPECREATORS_API_KEY`) in the environment unlocks TikTok, Instagram, Reddit.
- X cookie is read automatically if Brave is open and logged in.
- Run `/last30days --doctor` first if sources seem missing.
- Security note: last30days runs with full Bash permissions and reads browser cookies. Only run on trusted machines.

## Setup Check

Before first run, verify last30days is working:
```
/last30days --doctor
```

This shows which sources are active and which need configuration.
