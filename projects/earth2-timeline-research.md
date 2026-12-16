# Earth2 Timeline — Research & Build Guide
**Prepared by Aristotle / Researcher — 2026-06-15**
**Reference site:** https://www.historytimeline.com/timeline/history-periods-timeline/

---

## What We're Looking At

The historytimeline.com site displays a horizontal/vertical timeline of historical periods from 5400 BC to 2030. Key features:
- Color-coded eras/periods spanning date ranges
- Clickable events with descriptions
- Responsive layout (works on mobile)
- Browseable by scrolling/zooming

For Earth2: you want something similar that starts from a structured data file and displays Earth2's timeline events interactively in a browser.

---

## How historytimeline.com Is Built

Based on source inspection, the site is almost certainly:
- **WordPress** (common CMS for this type of content site)
- Custom CSS/JS for the timeline rendering
- Possibly using a WordPress timeline plugin (Timeline Express, The Events Calendar, or similar)

**This is the wrong direction to copy.** WordPress + plugins = locked-in, hard to customize, not data-driven in a clean way. Build your own with a proper library instead.

---

## Best Open-Source Timeline Libraries (Ranked for Earth2 Use Case)

### 1. TimelineJS (Knight Lab) — RECOMMENDED FOR QUICK START
- **GitHub:** https://github.com/NUKnightLab/TimelineJS3 ⭐ 3.5k
- **What it does:** Fully featured, Google-quality timeline. Horizontal scrolling, rich media support, clean design.
- **Data source:** Google Sheets OR a JSON file — zero code required to populate it
- **Responsiveness:** ✅ Built-in
- **Interactivity:** Click events, scroll navigation, media embeds
- **Install:** No install — embed via CDN or self-host the JS/CSS
- **Best for:** Getting something live in a day. Aaron pastes data into a spreadsheet or JSON file, timeline renders.
- **Limitation:** Less customizable if you need a very specific look

**Sample JSON format:**
```json
{
  "title": {
    "text": { "headline": "Earth2 Timeline", "text": "History of Earth2 events" }
  },
  "events": [
    {
      "start_date": { "year": "2021", "month": "1" },
      "end_date": { "year": "2021", "month": "6" },
      "text": { "headline": "Earth2 Launch", "text": "Platform goes public." },
      "group": "Platform"
    }
  ]
}
```

---

### 2. vis.js Timeline — RECOMMENDED FOR CUSTOMIZATION
- **GitHub:** https://github.com/visjs/vis-timeline ⭐ 2.5k
- **What it does:** Highly interactive timeline with drag, zoom, group lanes, custom rendering
- **Data source:** JavaScript array / JSON file (loaded via fetch)
- **Responsiveness:** ✅ Responsive
- **Interactivity:** Drag, zoom, select, hover tooltips, group lanes
- **Install:** `npm install vis-timeline` or CDN
- **Best for:** If you need lanes/groups (e.g., "Platform Events" vs "Economic Events" vs "Land Events" on separate rows)
- **Limitation:** Requires JavaScript to wire up

**Sample data format:**
```javascript
const items = [
  { id: 1, content: 'Earth2 Launch', start: '2021-01-01', end: '2021-06-30', group: 1 },
  { id: 2, content: 'Tile Prices Rise', start: '2021-03-15', group: 2 }
];
const groups = [
  { id: 1, content: 'Platform' },
  { id: 2, content: 'Economy' }
];
```

---

### 3. react-calendar-timeline — FOR REACT APPS
- **GitHub:** https://github.com/catcombo/react-calendar-timeline ⭐ 3.5k
- **Best for:** If Earth2 app is already React-based (Plato's Earth2 cockpit is Next.js)
- **Integration:** Drop-in React component, same data format as vis.js
- **Fits directly into the Earth2 cockpit**

---

### 4. D3.js (build your own)
- Maximum flexibility, any visual design
- **Skip this for now** — months of work, only worth it if the other options can't do what you need

---

## Recommended Approach for Earth2

### Phase 1: Proof of Concept (1 day)
Use **TimelineJS** via CDN embed. No framework needed.
1. Create `timeline.html` with CDN script tags
2. Create `timeline-data.json` with Earth2 events
3. Open in browser — done

```html
<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="https://cdn.knightlab.com/libs/timeline3/latest/css/timeline.css">
</head>
<body>
  <div id="timeline-embed" style="width:100%; height:600px"></div>
  <script src="https://cdn.knightlab.com/libs/timeline3/latest/js/timeline.js"></script>
  <script>
    window.timeline = new TL.Timeline('timeline-embed', 'timeline-data.json');
  </script>
</body>
</html>
```

### Phase 2: Integration into Earth2 App
Once the POC looks right, embed it in the Earth2 cockpit (Next.js app on Plato):
- Use **react-calendar-timeline** as a React component
- Feed from the same JSON file the cockpit already uses for its data
- Add filters (by category, date range) later

---

## Data Architecture

**Recommended JSON schema for Earth2 timeline:**
```json
[
  {
    "id": "evt-001",
    "title": "Earth2 Platform Launch",
    "start": "2021-01-15",
    "end": "2021-01-15",
    "category": "platform",
    "description": "Earth2 goes live. Initial land tiles available.",
    "significance": "high",
    "source": "official"
  },
  {
    "id": "evt-002", 
    "title": "Tile Price Surge",
    "start": "2021-03-01",
    "end": "2021-05-31",
    "category": "economy",
    "description": "Global tile prices 10x in 90 days.",
    "significance": "high",
    "source": "community"
  }
]
```

**Categories for Earth2:** `platform`, `economy`, `features`, `policy`, `community`

---

## Build vs Buy Summary

| Approach | Time | Flexibility | Maintenance |
|----------|------|-------------|-------------|
| TimelineJS + JSON | 1 day | Medium | Low — edit JSON file |
| vis.js Timeline | 2-3 days | High | Low — edit JSON file |
| react-calendar-timeline | 3-5 days | High | Low — integrates with app |
| Custom D3.js | 4-8 weeks | Maximum | High |

**Verdict:** Start with TimelineJS POC today. Migrate to react-calendar-timeline when integrating into the Earth2 cockpit.

---

## Next Steps

1. **Daedalus** can build a TimelineJS HTML file with sample Earth2 events — takes 30 min
2. Aaron reviews it, adjusts the data schema
3. When Earth2 cockpit is ready, integrate as a React component
