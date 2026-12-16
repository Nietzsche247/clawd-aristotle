---
name: "research-30d"
description: "General-purpose last30days research on any topic. Social signal from X, Reddit, TikTok, YouTube, HN, Polymarket. Delivers to Telegram."
---

# research-30d

General-purpose wrapper around `/last30days` for any topic. Runs a social-signal sweep across X, Reddit, TikTok, YouTube, HN, Polymarket, and the web, then delivers a formatted report to Telegram.

Use this for anything outside Omni Pool Builders — personal research, competitor products, market trends, people lookups, news events, tech comparisons, etc.

## Usage

```
/research-30d [topic or question]
```

**Examples:**
```
/research-30d Fable 5 vs GPT 5.6 developer sentiment
/research-30d ScrapeCreators API alternatives 2026
/research-30d Tucson real estate market trends
/research-30d Aaron Baker NorthStar AI
/research-30d barocaloric cooling commercial products
```

## Steps

1. Take the user's topic verbatim as the query.
2. Run: `/last30days [topic]`
3. Wait for output (typically 5–14 minutes).
4. Format into a Telegram-ready report:

```
🔍 RESEARCH-30D: [TOPIC]
[Date: YYYY-MM-DD]

[Key findings from last30days output]

Top signals:
• [bullet 1 — source + engagement metric if available]
• [bullet 2]
• [bullet 3]
• [bullet 4]
• [bullet 5]

Full report: [file path]
```

5. Save full report to:
   `C:\North_Star_Projects\research-30d\[YYYY-MM-DD]-[slug].md`
   (create the directory if it doesn't exist; slug = first 5 words of topic, lowercased, hyphenated)

6. Send formatted report to `telegram:8891882135`.
   - If output > 3000 chars: send top 5 bullets + note that full report is saved to file.

## Notes

- Works across all NorthStar agents (Scout port 18790, Plato port 18789).
- Requires `last30days` installed: `npx skills add mvanhorn/last30days-skill -g`
- `SCRAPECREATORS_API_KEY` env var unlocks TikTok, Instagram, Reddit depth.
- X/Twitter: automatic via Brave browser cookie (no API key needed, just be logged in).
- Run `/last30days --doctor` to check which sources are active.
- ⚠️ Security: last30days reads browser cookies and runs with full shell permissions. Authorized for use on nietzsche2025.
