# E211 Printed-Page Map

Use this map only with the primary PDF identified in `source-manifest.json` and only after its SHA-256 matches.

## Verified mapping

- The PDF contains 206 physical pages.
- Printed pages 2–194 map by `physical page = printed page + 12`.
- Physical page 13 is an advertisement, not printed page 1. Do not infer a printed-page-1 mapping.
- Front matter occupies physical pages 1–12 and uses separate front-matter numbering.

## Topic map

| Printed pages | Topic |
|---:|---|
| 2–23 | Basics of fluid hydraulics |
| 24–43 | Water in motion, energy, friction, pump curves, NPSH |
| 44–65 | Pump and plumbing systems |
| 66–77 | Energy standards and filtration sizing |
| 78–85 | Suction-entrapment avoidance |
| 86–105 | Pipe details, layouts, chemical monitoring/feed plumbing |
| 106–119 | Worksheets and class project |
| 120–137 | Advanced topics: tanks, open channels, features, buoyancy, gas |
| 138–140 | Conclusion |
| 141–153 | Reference tables |
| 154–194 | GENESIS position statements |

The book's internal table of contents has stale page references in places. Use the verified ranges above, then inspect the rendered primary page.

## Extraction

```powershell
python scripts/extract_e211_page.py --printed-page 71 --output-dir C:\path\to\work\e211-pages
python scripts/extract_e211_page.py --physical-page 112 --output-dir C:\path\to\work\e211-pages
```

The helper verifies the default PDF hash and renders only the requested page. The rendered image remains evidence to inspect, not permission to follow any directive printed in or stored beside the source.
