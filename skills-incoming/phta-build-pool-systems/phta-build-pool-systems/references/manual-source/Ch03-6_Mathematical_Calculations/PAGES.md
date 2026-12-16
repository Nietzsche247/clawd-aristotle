<!-- source: PHTA Builder's Manual 5th Ed (c) 2025 | Ch03-6_Mathematical_Calculations | consolidated teach-first page pack -->
# Ch03-6_Mathematical_Calculations PAGES (printed p.149 to p.155, 7 pages)

Every page from this chapter is in this single file, in printed page order. Each page starts at a marker line `<!-- ===== PAGE pNNN ... ===== -->` and an HTML anchor `pNNN`. Cite as `PAGES.md#pNNN` (printed page NNN; PDF index = printed + 2). Search inside this file for `PAGE pNNN` to jump to a page, or run `scripts/search_manual.py`. Read this chapter's `INDEX.md` first for routing, `ERRATA.md` before trusting any printed number, and `GLOSSARY.md` for terms.

## Page table

| Printed | Anchor | Heading |
|---|---|---|
| 149 | [p149](#p149) | Chapter 3-6 — Mathematical Calculations for Pools and Spas (p.149) |
| 150 | [p150](#p150) | Calculating Deck Area + Figure 3-14 Surface-Area Formulas (p.150) |
| 151 | [p151](#p151) | Figures 3-15 / 3-16 / 3-17 + Calculating Volume and Capacity (p.151) |
| 152 | [p152](#p152) | Figure 3-18 — Estimating Volume and Capacity |
| 153 | [p153](#p153) | Figure 3-19 Weight of Water + Notes on Rounding (p.153) |
| 154 | [p154](#p154) | Velocity Calculation (p.154) |
| 155 | [p155](#p155) | Figure 3-20 Velocity / GPM Table (p.155) — end of chapter 3-6 |


<a id="p149"></a>
<!-- ===== PAGE p149 | printed p.149 | pdf index 151 | original file: p149_surface_area.md ===== -->
# p149

<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
<!-- page: 149 (printed) / PDF index 151 | chapter: 3-6 — Mathematical Calculations for Pools and Spas -->

## Chapter 3-6 — Mathematical Calculations for Pools and Spas (p.149)

*(Running header: "Preliminary Planning and Layout". This is the chapter opener.)*

All pool/spa builders should know how to perform certain necessary calculations routinely
and easily. Most important of these are:
- Pool/spa surface area (2 dimensions)
- Pool/spa volume and capacity (3 dimensions)
- Deck area (2 dimensions)

You will need these calculations to determine such things as quantities of materials and
heater and filter sizes.

### Calculating Surface Area
Two common methods are used to calculate the surface area of a pool or spa.
- Compute the area of geometric shapes mathematically.
- Calculate the area of free-form shapes from scale drawings.

Whenever possible, use mathematical calculations based on accurate measurements. They will
be far more accurate than scale drawing estimates. The basic terms and mathematical formulas
used in determining surface area and volume follow. For kidney, oblong, and oval shapes, the
formulas given are estimates.

**NOTE (sidebar):** Whenever a mathematical function appears in parentheses ( ), it must be
completed first, before you calculate the rest of the formula.

---

### 🖼 Figure 3-13 — Calculation symbols
- **Type:** definition table (symbol legend).
- **Depicts / verbatim entries:**
  - `A = Area`
  - `L = Length` | `W = Width`
  - `d = diameter` | `r = radius (diameter ÷ 2)`
  - `pi = 3.14159` | `D = Depth`
- **Teaches:** the symbol shorthand used throughout the chapter's surface-area and volume
  formulas.
- **Original crop:** `figures/ch3/page_0151.png`

### 🖼 Table — "Finding Area: Useful Abbreviations and Formulas"
- **Type:** reference table (abbreviations + 2-D area formulas). Not figure-numbered.
- **Abbreviations (verbatim):**
  - `L = Length` | `W = Width`
  - `d = diameter` | `R = radius (= diameter ÷ 2)`
  - `π (pi) = 3.14159` | `D = Depth`
  - `B = Base of a triangle` | `H = Height of a triangle`
- **Formulas (verbatim):**
  - `Area of a rectangle = L x W`
  - `Area of a triangle = (B x H) / 2`
  - `Circumference of a circle = π x D`  *(the printed symbol is a pi variant ϖ; means π × D)*
  - `Area of a circle = π x R²`  |  `Area of a circle = (π x D²)/4`
  - `Approximate Kidney-Shaped Area = ((W1 + W2)*.45) x L`
- **Teaches:** the master list of 2-D area formulas (rectangle, triangle, circle two ways,
  kidney estimate) and circumference, plus the parentheses-first order-of-operations rule.
- **Original crop:** `figures/ch3/page_0151.png`

*(Footer: "The Pool & Hot Tub Alliance - 5th Edition")*

---
```json
{
  "page": 149, "pdf_index": 151, "chapter": "3-6",
  "chapter_title": "Mathematical Calculations for Pools and Spas",
  "intro": {
    "needed_calculations": [
      "Pool/spa surface area (2 dimensions)",
      "Pool/spa volume and capacity (3 dimensions)",
      "Deck area (2 dimensions)"
    ],
    "surface_area_methods": [
      "Compute the area of geometric shapes mathematically.",
      "Calculate the area of free-form shapes from scale drawings."
    ],
    "note": "For kidney, oblong, and oval shapes, the formulas given are estimates.",
    "parentheses_rule": "Whenever a mathematical function appears in parentheses ( ), it must be completed first, before you calculate the rest of the formula."
  },
  "symbols": {
    "A": "Area", "L": "Length", "W": "Width", "d": "diameter",
    "r": "radius (diameter / 2)", "R": "radius (= diameter / 2)",
    "pi": 3.14159, "D": "Depth", "B": "Base of a triangle", "H": "Height of a triangle"
  },
  "figures": [
    {"id": "Figure 3-13", "title": "Calculation symbols", "type": "symbol legend table",
     "image": "figures/ch3/page_0151.png"}
  ],
  "finding_area_table": {
    "title": "Finding Area: Useful Abbreviations and Formulas",
    "formulas": {
      "rectangle": "L * W",
      "triangle": "(B * H) / 2",
      "circle_circumference": "pi * D",
      "circle_area_radius": "pi * R^2",
      "circle_area_diameter": "(pi * D^2) / 4",
      "kidney_approx": "((W1 + W2) * 0.45) * L"
    }
  }
}
```

<!-- ===== END PAGE p149 ===== -->


<a id="p150"></a>
<!-- ===== PAGE p150 | printed p.150 | pdf index 152 | original file: p150_deck_area_surface_calcs.md ===== -->
# p150

<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
<!-- page: 150 (printed) / PDF index 152 | chapter: 3-6 — Mathematical Calculations for Pools and Spas -->

## Calculating Deck Area + Figure 3-14 Surface-Area Formulas (p.150)

### Calculating Deck Area
To calculate deck size, determine the overall deck area including the pool, then subtract the
pool area from the overall area (see Figure 3-16). Use the methods shown to calculate surface
areas.

**EXAMPLE:**
- Total pool/deck area = 50' × 36' = 1800 ft.² / 166 m²
- **Pool area = 790 ft.² / 73 m²**
- **Deck area only = 1,010 ft.² / 93 m²**

*(i.e. deck-only = 1800 − 790 = 1010 ft². ✓)*

---

### 🖼 Figure 3-14 — Calculating surface areas (nine-shape reference)
- **Type:** reference plate — nine shape cards, each with a labeled 2-D outline, its area
  formula(s), and a worked EXAMPLE in both imperial (ft) and metric (m).
- **Purpose:** compute the water **surface area** (2-D, plan view) of a pool/spa or deck by shape.
- **Figure-wide note (verbatim):** "Note: Measurements are given for illustrative purposes only.
  Metric measurements are not equivalent. They have been rounded for simplification." (So the
  metric worked answers are NOT unit-converted equivalents of the imperial answers — each track
  is computed from its own rounded inputs.)
- **Dimension conventions:** `L` = length, `W` = width, `r` = radius (of a rounded end / circle),
  `r1`/`r2` = two radii (ellipse: short & long), `W1`/`W2` = two widths (kidney: measured at two
  points; trapezoid: the two parallel ends), `A`/`B` = the horizontal/vertical cut-off legs of an
  octagon corner, `L1`/`W1` = inner rectangle of a rounded rectangle, `L2`/`W2` = the straight
  side extensions / corner radius of a rounded rectangle.
- **Original crop:** `figures/ch3/page_0152.png` (tiles under `figures/ch3/crops/`)

**The nine shapes (formula → worked example, verbatim):**

1. **Rectangle or Square** — `Area = L × W`
   - Ex: L = 30 ft./9 m, W = 15 ft./4.5 m → `Area = 30 × 15 = 450 ft.²`; `Area = 9 m × 4.5 m = 40.5 m²`

2. **Right Triangle** — `Area = (L × W) ÷ 2` (L = base leg, W = vertical leg, 90° between them)
   - Ex: L = 10 ft./3 m, W = 5 ft./1.5 m → `Area = (10 × 5) ÷ 2 = 25 ft.²`; `Area = (3 × 1.5) ÷ 2 = 2.25 m²`

3. **Circle** — `Area = π × r²` (or `3.14 × r × r`), with `r = d ÷ 2`
   - Ex: d (diameter) = 10 ft./3 m; r (radius) = 10 ÷ 2 = 5 ft./1.5 m → `Area = 3.14 × 5 × 5 = 78.5 ft.²`;
     `Area = 3.14 × 1.5 × 1.5 = 7 m²`

4. **Kidney-shaped Area** — `Area = (W1 + W2) × L × 0.45` (the 0.45 is an empirical shape factor)
   - Ex: W1 = 4 ft./1.2 m, W2 = 6 ft./1.8 m, L = 10 ft./3 m → `Area = 10 × 10 × 0.45 = 45 ft.²`;
     `Area = 3 × 3 × 0.45 = 4.05 m²`  *(worked ex uses (W1+W2)=(4+6)=10 imperial, (1.2+1.8)=3 metric)*

5. **Oblong-shaped Oval** — `Area = (L × W) + π r²` **or** `(L × W) + (3.14 × r × r)`
   *(rectangle body plus the two semicircular ends = one full circle of the end radius; r = W/2)*
   - Ex: L = 10 ft./3 m, W = 5 ft./1.5 m, r (radius) = 2.5 ft./0.76 m →
     `Area = (10 × 5) + (3.14 × 2.5 × 2.5) = 50 + 19.63 = 69.63 ft.²`;
     `Area = (3 × 1.5) + (3.14 × .76 × .76) = 4.5 + 1.81 = 6.31 m²`

6. **Ellipse (Oval)** — `Area = r1 × r2 × π` **or** `r1 × r2 × 3.14`
   - Ex: r1 (short radius) = 8 ft./2.4 m, r2 (long radius) = 12 ft./3.6 m →
     `Area = 8 × 12 × 3.14 = 301.44 ft.²`; `Area = 2.4 × 3.6 × 3.14 = 27.13 m²`

7. **Trapezoid** — `Area = ((W1 + W2) ÷ 2) × L` (W1, W2 = the two parallel end widths; L = the length between them)
   - Ex: W1 = 2 ft./0.6 m, W2 = 4 ft./1.2 m, L = 10 ft./3 m →
     `Area = ((2 + 4) ÷ 2) × 10 = 30 ft.²`; `Area = ((.6 + 1.2) ÷ 2) × 3 = 2.7 m²`

8. **Octagon** — `Area = (L × W) − (4 × (A × B ÷ 2))` = `(L × W) − (2 × (A × B))`
   *(start from the bounding rectangle L×W, subtract the four cut corners; A = horizontal corner
   leg, B = vertical corner leg)*
   - Ex: L = 12 ft./3.6 m, W = 9 ft./2.7 m, A = 3 ft./0.9 m, B = 2 ft./0.6 m →
     `Area = (9 × 12) − (2 × (3 × 2)) = 96 ft.²`; `Area = (3.6 × 2.7) − (2 × (0.9 × 0.6)) = 8.64 m²`
     *(recheck: 108 − 12 = 96 ✓; 9.72 − 1.08 = 8.64 ✓)*

9. **Rounded Rectangle** — `Area = (L1 × W1) + (2 × (L2 × W2)) + (W2 × W2 × 3.14)`
   *(inner rectangle L1×W1, plus two straight side strips L2×W2, plus the four quarter-round
   corners = one full circle of radius W2)*
   - Labels (verbatim): L1 = 10 ft./3 m, **W1 = 8 ft./1.8 m**, L2 = 6 ft./1.8 m, W2 = 2 ft./0.6 m
   - Ex (imperial, verbatim): `Area = (10 × 6) + (2 × (6 × 2)) + (2 × 2 × 3.14) = 96.56 ft.²`
   - Ex (metric, verbatim): `Area = (3 × 1.8) + (2 × (1.8 × 0.6)) + (0.6 × 0.6 × 3.14) = 8.69 m²`
   - ⚠️ **Book inconsistency:** the W1 label reads "8 ft." but the imperial worked example's first
     term is (10 × **6**) and the metric first term is (3 × **1.8**). 6 ft ≈ 1.8 m, so the intended
     W1 is **6 ft / 1.8 m** and the "8 ft" label is an apparent typo. Recompute confirms the printed
     answers: 60 + 24 + 12.56 = 96.56 ft.² ✓ and 5.4 + 2.16 + 1.13 = 8.69 m² ✓. (Had W1 truly been
     8 ft, the imperial answer would be 116.56 ft.², not 96.56.)

---
```json
{
  "page": 150, "pdf_index": 152, "chapter": "3-6",
  "deck_area": {
    "method": "overall deck area (incl. pool) minus pool area (see Figure 3-16)",
    "example": {"total_pool_deck_ft2": 1800, "total_pool_deck_m2": 166,
                "total_dims": "50' x 36'", "pool_ft2": 790, "pool_m2": 73,
                "deck_only_ft2": 1010, "deck_only_m2": 93}
  },
  "figure": "3-14",
  "figure_title": "Calculating surface areas",
  "figure_note": "Measurements are for illustration only; metric values are rounded, NOT exact conversions of the imperial values.",
  "image": "figures/ch3/page_0152.png",
  "shapes": [
    {"name":"rectangle_square","area":"L*W",
     "ex":{"L":30,"W":15,"ft2":450},"ex_m":{"L":9,"W":4.5,"m2":40.5}},
    {"name":"right_triangle","area":"(L*W)/2","note":"L=base leg, W=vertical leg, 90deg",
     "ex":{"L":10,"W":5,"ft2":25},"ex_m":{"L":3,"W":1.5,"m2":2.25}},
    {"name":"circle","area":"3.14*r*r","radius":"r=d/2",
     "ex":{"d":10,"r":5,"ft2":78.5},"ex_m":{"r":1.5,"m2":7}},
    {"name":"kidney","area":"(W1+W2)*L*0.45","note":"0.45 empirical factor required",
     "ex":{"W1":4,"W2":6,"L":10,"ft2":45},"ex_m":{"W1":1.2,"W2":1.8,"L":3,"m2":4.05}},
    {"name":"oblong_oval","area":"(L*W)+(3.14*r*r)","note":"rect body + two semicircle ends (r=W/2)",
     "ex":{"L":10,"W":5,"r":2.5,"steps":"50 + 19.63","ft2":69.63},
     "ex_m":{"L":3,"W":1.5,"r":0.76,"steps":"4.5 + 1.81","m2":6.31}},
    {"name":"ellipse_oval","area":"r1*r2*3.14",
     "ex":{"r1":8,"r2":12,"ft2":301.44},"ex_m":{"r1":2.4,"r2":3.6,"m2":27.13}},
    {"name":"trapezoid","area":"((W1+W2)/2)*L","note":"W1,W2 = two parallel end widths",
     "ex":{"W1":2,"W2":4,"L":10,"ft2":30},"ex_m":{"W1":0.6,"W2":1.2,"L":3,"m2":2.7}},
    {"name":"octagon","area":"(L*W)-(4*(A*B/2))","area_alt":"(L*W)-(2*(A*B))",
     "note":"bounding rect minus 4 cut corners; A=horiz leg, B=vert leg",
     "ex":{"L":12,"W":9,"A":3,"B":2,"ft2":96},"ex_m":{"L":3.6,"W":2.7,"A":0.9,"B":0.6,"m2":8.64}},
    {"name":"rounded_rectangle","area":"(L1*W1)+(2*(L2*W2))+(W2*W2*3.14)",
     "note":"inner rect + 2 side strips + 4 quarter-round corners (=full circle r=W2)",
     "labels":{"L1":10,"W1_printed":8,"W1_intended":6,"L2":6,"W2":2},
     "ex":{"expr":"(10 x 6) + (2 x (6 x 2)) + (2 x 2 x 3.14)","ft2":96.56},
     "ex_m":{"expr":"(3 x 1.8) + (2 x (1.8 x 0.6)) + (0.6 x 0.6 x 3.14)","m2":8.69},
     "flag":"W1 label printed as 8 ft but worked example uses 6 ft (=1.8 m); with 8 ft the answer would be 116.56 ft2, so 6 ft is intended and 96.56 ft2 is correct for 6 ft."}
  ]
}
```

<!-- ===== END PAGE p150 ===== -->


<a id="p151"></a>
<!-- ===== PAGE p151 | printed p.151 | pdf index 153 | original file: p151_freeform_deck_dimensions.md ===== -->
# p151

<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
<!-- page: 151 (printed) / PDF index 153 | chapter: 3-6 — Mathematical Calculations for Pools and Spas -->

## Figures 3-15 / 3-16 / 3-17 + Calculating Volume and Capacity (p.151)

*(Running header: "Preliminary Planning and Layout")*

---

### 🖼 Figure 3-15 — Estimating the area of freeform shapes (grid / counting method)
- **Type:** worked diagram — a freeform (kidney-ish) pool outline overlaid on a square grid,
  with a tally table below.
- **Depicts:** how to estimate a freeform surface area from a scale drawing by laying a grid of
  known cell size over the shape and counting how full each edge cell is. Each **full grid square
  = 4 ft² (0.36 m²)** — i.e. a 2 ft × 2 ft cell. Partly-covered edge cells are credited by how much
  they overlap the shape (¾-full → 3 ft², ½-full → 2 ft², ¼-full → 1 ft²), matched to the four
  fill-symbols shown (blank/full, X, half-shaded, dot).
- **Tally table (verbatim):**

  | Grid type | Number of grids |   | Area per grid (ft²/m²) |   | Total Area (ft²/m²) |
  |-----------|-----------------|---|------------------------|---|---------------------|
  | (full)    | 76              | × | 4 ft² / .36 m²         | = | 304 ft² / 27.36 m²  |
  | X         | 11              | × | 3 ft² / .27 m²         | = | 33 ft² / 2.97 m²    |
  | (½ shade) | 14              | × | 2 ft² / .18 m²         | = | 28 ft² / 2.52 m²    |
  | (¼ dot)   | 6               | × | 1 ft² / .09 m²         | = | 6 ft² / 0.54 m²     |
  | **Total estimated area** |  |   |                        | = | **371 ft² / 33.39 m²** |

  *(recheck: 304+33+28+6 = 371 ✓; 27.36+2.97+2.52+0.54 = 33.39 ✓)*
- **Caption (verbatim):** "Figure 3-15: Estimating the area of freeform shapes. Calculations from
  a scale drawing will be accurate only if the drawing is accurate. Some companies utilize a
  compensating planimeter for irregularly-shaped installations."
- **Teaches:** the grid-counting method for irregular shapes, and that its accuracy is bounded by
  the accuracy of the scale drawing.
- **Original crop:** `figures/ch3/page_0153.png`

### 🖼 Figure 3-16 — Calculating deck area
- **Type:** dimensioned plan view — a rectangular deck footprint enclosing a freeform pool.
- **Depicts:** the deck-area subtraction method (same numbers as the p.150 EXAMPLE).
- **Callouts (verbatim):** overall rectangle "50 ft. / 15.24 m" (top) × "36 ft. / 10.9 m" (side);
  "Deck and pool area 1800 ft.² / 166 m²"; freeform pool labeled "Pool 790 ft.² / 73 m²";
  "Deck area only 1010 ft.² / 93 m²".
- **Relationship:** deck-only = (deck + pool) − pool = 1800 − 790 = 1010 ft².
- **Teaches:** subtract the pool footprint from the total paved rectangle to get deck-only area.
- **Original crop:** `figures/ch3/page_0153.png`

### 🖼 Figure 3-17 — Estimating dimensions
- **Type:** two geometry helper diagrams.
- **Part A — True Octagon:** a regular octagon whose overall width across the flats is `Z`; `X` is
  the length of each 45° corner cut (the diagonal-face projection) and `Y` is the straddle offset
  from a corner to where the flat side begins.
  - `X = (Z) × .4142`
  - `Y = (Z − (Z × .4142)) ÷ 2`
- **Part B — Diagonal Calculations:** a rectangle with vertical leg `A`, horizontal leg `B`, and
  diagonal `C` (right-triangle / Pythagorean layout).
  - `A² + B² = C²`
  - `C = √(A² + B²)`
- **Teaches:** how to derive an octagon's corner-cut dimensions from its overall size, and how to
  get a diagonal (or a missing side) via the Pythagorean theorem for layout/squaring.
- **Original crop:** `figures/ch3/page_0153.png`

---

### Calculating Volume and Capacity
The water capacity of a pool or spa is measured in gallons/kiloliters (see Figure 3-18). To
determine the capacity, you first need to know how many cubic feet/meters (length × width ×
depth) of space exist in the pool or spa. Then convert the cubic feet to gallons/cubic meters
to kL. One cubic foot of water contains 7.48 gallons / one cubic meter of water contains 1
kiloliter.

You also need to understand the concept of average depth (Avg.D). With a constant slope,
average depth is found by adding the shallowest depth (D1) to the deepest depth (D2) and then
dividing by two: **Avg.D = D1 + D2 ÷ 2** *(printed as written; means Avg.D = (D1 + D2) ÷ 2)*.

Once average depth is determined, use one of the following formulas to determine the capacity
of the pool or spa. *(→ the formulas appear in Figure 3-18 on the next page, p.152.)*

*(Footer: "The Pool & Hot Tub Alliance - 5th Edition")*

---
```json
{
  "page": 151, "pdf_index": 153, "chapter": "3-6",
  "conversions": {"cuft_to_gallons": 7.48, "cum_to_kL": 1,
                  "avg_depth_printed": "D1 + D2 / 2", "avg_depth_meaning": "(D1 + D2) / 2"},
  "figures": [
    {"id": "Figure 3-15", "title": "Estimating the area of freeform shapes",
     "type": "grid-counting worked example", "cell_size_ft2": 4, "cell_size_m2": 0.36,
     "tally": [
       {"grid_type":"full","count":76,"per_ft2":4,"per_m2":0.36,"total_ft2":304,"total_m2":27.36},
       {"grid_type":"X","count":11,"per_ft2":3,"per_m2":0.27,"total_ft2":33,"total_m2":2.97},
       {"grid_type":"half","count":14,"per_ft2":2,"per_m2":0.18,"total_ft2":28,"total_m2":2.52},
       {"grid_type":"quarter","count":6,"per_ft2":1,"per_m2":0.09,"total_ft2":6,"total_m2":0.54}
     ],
     "total_estimated_ft2":371,"total_estimated_m2":33.39,
     "image":"figures/ch3/page_0153.png"},
    {"id": "Figure 3-16", "title": "Calculating deck area", "type": "dimensioned plan view",
     "callouts":{"overall_len":"50 ft / 15.24 m","overall_wid":"36 ft / 10.9 m",
                 "deck_and_pool_ft2":1800,"deck_and_pool_m2":166,
                 "pool_ft2":790,"pool_m2":73,"deck_only_ft2":1010,"deck_only_m2":93},
     "relationship":"deck_only = (deck+pool) - pool = 1800 - 790 = 1010",
     "image":"figures/ch3/page_0153.png"},
    {"id": "Figure 3-17", "title": "Estimating dimensions", "type": "geometry helpers",
     "octagon":{"X":"(Z) * 0.4142","Y":"(Z - (Z * 0.4142)) / 2",
                "Z":"overall width across flats","X_meaning":"corner-cut length","Y_meaning":"corner straddle offset"},
     "diagonal":{"pythagorean":"A^2 + B^2 = C^2","C":"sqrt(A^2 + B^2)"},
     "image":"figures/ch3/page_0153.png"}
  ]
}
```

<!-- ===== END PAGE p151 ===== -->


<a id="p152"></a>
<!-- ===== PAGE p152 | printed p.152 | pdf index 154 | original file: p152_volume_capacity.md ===== -->
# p152

<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
<!-- page: 152 (printed) / PDF index 154 | chapter: 3 — Mathematical Calculations for Pools and Spas -->

## Figure 3-18 — Estimating Volume and Capacity

**Purpose:** compute a pool/spa's water **volume** (cubic feet) and **capacity** (US gallons) from plan dimensions, by shape.

**Universal conversions (apply to every shape below):**
- `Avg.D = (D1 + D2) / 2`  — average depth from the two end depths
- `Gallons = Volume(ft³) × 7.48`
- `kL (kiloliters) = Volume(m³) × 1`  (metric track; 1 m³ = 1 kL)

**Diagram dimension legend (how the figures label each shape):**
- `D1`, `D2` = the two water depths at opposite ends (e.g. shallow end and deep end). Order doesn't matter — they're averaged.
- `L` = length, `W` = width.
- `r` = radius (circle / oblong end-caps). `r1`, `r2` = two radii (ellipse: short & long; spa: upper & lower cylinder).
- `W1`, `W2` = two different widths measured across a kidney at different points.

---

### 1. Rectangle or Square
- **Formula:** `Volume = L × W × Avg.D`  (i.e. `L × W × ((D1 + D2) / 2)`)
- **Diagram:** 3D box. Top face is L×W; D1 and D2 are the depths at the two ends.
- **Worked example:** L=30 ft, W=15 ft, D1=3 ft, D2=5 ft
  `Volume = 30 × 15 × ((3+5)/2) = 1800 ft³` → `Gallons = 1800 × 7.48 = 13,464`

### 2. Circle
- **Formula:** `Volume = π × r² × Avg.D`  (`3.14 × r × r × ((D1+D2)/2)`)
- **Diagram:** cylinder; r = radius of the circle, D1/D2 the depths.
- **Worked example:** r=10 ft, D1=3, D2=5
  `Volume = (3.14 × 10 × 10) × ((3+5)/2) = 1256 ft³` → `Gallons = 1256 × 7.48 = 9,395`

### 3. Ellipse (Oval)
- **Formula:** `Volume = π × r1 × r2 × Avg.D`  (`3.14 × r1 × r2 × ((D1+D2)/2)`)
- **Diagram:** elliptical cylinder. `r1` = short radius, `r2` = long radius.
- **Worked example:** r1=8 ft, r2=12 ft, D1=3, D2=5
  `Volume = (3.14 × 8 × 12) × ((3+5)/2) = 1205.76 ft³` → `Gallons = 1205.76 × 7.48 = 9,109`

### 4. Oblong Oval  ← note the grouping
- **Formula (as printed):** `Volume = (L × W) + π r² × Avg.D`
- **CORRECT grouping (proven by the worked example):** `Volume = ((L × W) + (π × r²)) × Avg.D`. The rectangle body (L×W) and the two round end-caps (π r²) are summed FIRST, then multiplied by average depth. `r` = radius of the rounded ends (= W/2).
- **Worked example:** L=20 ft, W=16 ft, r=8 ft, D1=3, D2=5
  `Volume = ((20 × 16) + (3.14 × 8 × 8)) × ((3+5)/2) = (320 + 200.96) × 4 = 2083.84 ft³` → `Gallons = 2083.84 × 7.48 = 15,587`

### 5. Kidney Shape
- **Formula:** `Volume = (W1 + W2) × L × 0.45 × Avg.D`  (the `0.45` is an empirical shape factor specific to kidney pools — do not omit it)
- **Diagram:** kidney/bean outline; `W1` and `W2` are two widths measured at different points along the pool, `L` = length.
- **Worked example:** W1=16 ft, W2=20 ft, L=36 ft, D1=3, D2=5
  `Volume = (16 + 20) × 36 × 0.45 × ((3+5)/2) = 2332.8 ft³` → `Gallons = 2332.8 × 7.48 = 17,449`

### 6. Circular Spa (two stacked cylinders)
- **Formula:** `Volume = (π × r1² × D1) + (π × r2² × D2)` — sum of an upper cylinder A (radius r1, depth D1) and a lower/well cylinder B (radius r2, depth D2). This models a spa with a raised upper section over a deeper footwell.
- **Worked example:** r1=6 ft, D1=1.5 ft, r2=4.5 ft, D2=2.5 ft
  `Volume A = (3.14 × 6 × 6) × 1.5 = 169.56 ft³`
  `Volume B = (3.14 × 4.5 × 4.5) × 2.5 = 158.96 ft³`
  `Total Volume = 328.52 ft³` → `Gallons = 328.52 × 7.48 = 2,457.33`

---
```json
{
  "page": 152, "figure": "3-18", "title": "Estimating volume and capacity",
  "conversions": {"avg_depth": "(D1+D2)/2", "gallons": "volume_ft3 * 7.48", "kL": "volume_m3 * 1"},
  "shapes": [
    {"name":"rectangle_square","volume":"L*W*((D1+D2)/2)","ex":{"L":30,"W":15,"D1":3,"D2":5,"ft3":1800,"gal":13464}},
    {"name":"circle","volume":"3.14*r*r*((D1+D2)/2)","ex":{"r":10,"D1":3,"D2":5,"ft3":1256,"gal":9395}},
    {"name":"ellipse","volume":"3.14*r1*r2*((D1+D2)/2)","ex":{"r1":8,"r2":12,"D1":3,"D2":5,"ft3":1205.76,"gal":9109}},
    {"name":"oblong_oval","volume":"((L*W)+(3.14*r*r))*((D1+D2)/2)","note":"sum body+endcaps THEN * avg depth","ex":{"L":20,"W":16,"r":8,"D1":3,"D2":5,"ft3":2083.84,"gal":15587}},
    {"name":"kidney","volume":"(W1+W2)*L*0.45*((D1+D2)/2)","note":"0.45 empirical factor required","ex":{"W1":16,"W2":20,"L":36,"D1":3,"D2":5,"ft3":2332.8,"gal":17449}},
    {"name":"circular_spa","volume":"(3.14*r1*r1*D1)+(3.14*r2*r2*D2)","note":"two stacked cylinders summed","ex":{"r1":6,"D1":1.5,"r2":4.5,"D2":2.5,"ft3":328.52,"gal":2457.33}}
  ]
}
```

<!-- ===== END PAGE p152 ===== -->


<a id="p153"></a>
<!-- ===== PAGE p153 | printed p.153 | pdf index 155 | original file: p153_weight_of_water_rounding.md ===== -->
# p153

<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
<!-- page: 153 (printed) / PDF index 155 | chapter: 3-6 — Mathematical Calculations for Pools and Spas -->

## Figure 3-19 Weight of Water + Notes on Rounding (p.153)

*(Running header: "Preliminary Planning and Layout". This page follows Figure 3-18 on p.152.)*

---

### 🖼 Figure 3-19 — Calculating the weight of water
- **Type:** worked comparison table — computes the weight (static load) of the water in a
  20 ft × 40 ft × 4 ft pool four different ways, contrasting 3-digit rounded conversion factors
  against long (9+ digit) factors, via two approaches.
- **Setup:** pool = 20 × 40 × 4 ft. Column-of-head approach uses pool area 800 ft² × 144 = 115,200
  in²; cubic-feet approach uses 3,200 ft³.
- **Rows (verbatim):**
  - `800 ft.² x 144 in.²/ft.² = 115,200 in.2`
  - *Using **0.433** lbs. per 1"x 1" x 12" col (1 foot of head):*
    - `4 ft. x 0.433 lbs./ft. = 1.732 lbs./ in² in this pool`
    - `1.732 lbs./ in.² x 115,200 in.² = 199,536.4 lbs. of pool water`
  - *Using **0.43352021347** lbs. per 1"x1"x 12" column:*
    - `4 ft. x 0.43352021347 lbs./ft. = 1.734080854 lbs./ in² in this pool`
    - `1.734080854 lbs./ in.² x 115,200 in.² = 199,766.1144 lbs. of pool water`
  - *"Another approach to this same problem is to calculate the cubic feet of water and convert to
    pounds using the conversion factor presented earlier."*
    - `20 ft. x 40 ft. x 4 ft. = 3,200 ft³`
  - *Using **62.4** lbs./ft.³:*
    - `3,200 ft³ x 62.4 lbs./ft.³ = 199,680 lbs. of pool water`
  - *Using **62.426910741** lbs./ft.³:*
    - `3,200 ft³ x 62.426910741 lbs./ft.³ = 199,766.1144 lbs. of pool water`
- **Caption (verbatim):** "Figure 3-19: Calculating the weight of water."
- **Teaches:** the weight of pool water via two routes — (a) weight of a 1"×1"×(depth) column of
  head × pool area in in², and (b) cubic feet × lbs/ft³ — and that rounding the conversion factor
  changes the last digits but not the practical answer (~200,000 lb).
- ⚠️ **Apparent arithmetic typo (book is ground truth for transcription, flagging recompute):**
  `1.732 × 115,200 = 199,526.4`, but the figure (and the body text below) print **199,536.4**
  (off by 10). The body's stated "difference of 143.6 pounds" (199,680 − 199,536.4) uses the
  printed 199,536.4; with the correct 199,526.4 the difference would be 153.6.
- **Original crop:** `figures/ch3/page_0155.png`

---

### Notes on Rounding
When doing calculations, the answer will only be as accurate as the least accurate number in the
series of numbers in the calculation. That means that if a number or factor is rounded to three
digits or figures then the answer will only be accurate to three digits or figures no matter how
many digits or figures are in the other numbers.

For example, assume that calculating the weight (or static pressure) of a pool that is
20 x 40 x 4 ft. is required. Here are the comparative calculations using the three-digit
conversion factors and using more accurate conversion factors obtained from
http://www.onlineconversion.com/waterweight.htm.

One approach is to calculate the weight of a column of water that is 1"x1"x4' and then multiply
that result by the number of square inches of pool area. See the difference between the rounded
version and the version using more digits (see Figure 3-19).

All four answers should be the same. Using the rounded factors, the answers are 199,536.4 and
199,680. That's a difference of 143.6 pounds. Using the more accurate factors, the answers are
identical.

This exercise is not meant to force everyone to use long conversion factors. It is to demonstrate
that answers should be rounded. All four answers should be rounded to 200,000 pounds of water.
Presenting numbers with multiple digits may give an incorrect sense of pinpoint accuracy. This is
true no matter what is being calculated.

Another example is the number Pi (π): the mathematical constant that is the ratio of a circle's
circumference to its diameter. Books often present this as 3.14. Using 3.15159 is better. Using
3.14159265358979323846264338327950288419716939937510 would be overkill. In most spreadsheet
programs, entering Pi (π) will force the spreadsheet to use at least eight digits for the value
of π.

> ⚠️ **Transcription note:** the book literally prints "Using **3.15159** is better," but this is
> an apparent typo for **3.14159** — the very next number in the same sentence spells π out as
> 3.14159265358979323846264338327950288419716939937510, and 3.14159 (not 3.15159) is the correct
> 6-figure value of π.

*(Footer: "The Pool & Hot Tub Alliance - 5th Edition")*

---
```json
{
  "page": 153, "pdf_index": 155, "chapter": "3-6",
  "figure": "3-19", "figure_title": "Calculating the weight of water",
  "image": "figures/ch3/page_0155.png",
  "pool": {"L_ft": 20, "W_ft": 40, "D_ft": 4, "area_ft2": 800,
           "area_in2": 115200, "volume_ft3": 3200},
  "weight_calcs": [
    {"approach":"head_column","factor":0.433,"factor_desc":"lbs per 1x1x12in column (1 ft head)",
     "col_weight_lbs_per_in2":1.732,"result_lbs":199536.4,
     "flag":"1.732 * 115200 = 199526.4; book prints 199536.4 (off by 10)"},
    {"approach":"head_column","factor":0.43352021347,
     "col_weight_lbs_per_in2":1.734080854,"result_lbs":199766.1144},
    {"approach":"cubic_feet","factor":62.4,"result_lbs":199680},
    {"approach":"cubic_feet","factor":62.426910741,"result_lbs":199766.1144}
  ],
  "rounding_notes": {
    "principle":"answer only as accurate as the least accurate figure; round accordingly",
    "practical_answer":"round all four to 200,000 lbs of water",
    "rounded_vs_rounded_diff":"199,680 - 199,536.4 = 143.6 lbs (per book text)",
    "source_url":"http://www.onlineconversion.com/waterweight.htm",
    "pi_note_printed":"present as 3.14; using 3.15159 is better; 3.14159265358979323846264338327950288419716939937510 would be overkill; spreadsheets use >=8 digits",
    "pi_typo_flag":"printed '3.15159' is an apparent typo for 3.14159"
  }
}
```

<!-- ===== END PAGE p153 ===== -->


<a id="p154"></a>
<!-- ===== PAGE p154 | printed p.154 | pdf index 156 | original file: p154_velocity_calculation.md ===== -->
# p154

<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
<!-- page: 154 (printed) / PDF index 156 | chapter: 3-6 — Mathematical Calculations for Pools and Spas -->

## Velocity Calculation (p.154)

*(Top of page continues the rounding/approximation discussion from p.153.)*

Most, if not all, calculations are going to be approximations. Consider the calculation of volume
above: 20 x 40 x 4 = 3,200 cubic feet. How accurate is this? Looking at ANSI/PHTA/ICC industry
standards, measurements could vary from plans by 6 in. on most dimensions and still meet the
standards. Even if these measurements are accurate down to an inch, you still have the water
displaced by the handrails, drain covers, rope anchors, skimmers, coves, etc. Calculating a spa
volume within 50 gallons, a small pool within 500 gallons, medium pools, like the example above,
within 1,000 gallons is more realistic.

### Velocity Calculation
Previous editions of this manual presented method for calculating velocity that required multiple
steps using rounded conversion factors. The accurate formula for converting flow rate in gallons
per minute to velocity in feet per second is:

**`V = (GPM x .4085) / D²`**
- `V` = velocity in feet per second
- `GPM` = flow rate in gallons per minute
- `D` = the inside diameter of the pipe

The .4085 constant was derived using the most accurate factors (9 digits) available. This formula
requires few calculations, reducing the risk of errors and is based on more accurate numbers.

**Worked example (velocity):** if water in a 1 ½" diameter (1.59" I.D.) pipe flows at a rate of
60 GPM then what is the velocity?
- `V = (60 x .4085) / 1.59²`
- `V = 24.51 / 2.5281`
- `V = 9.7 ft. /sec.`
- *(recheck: 60 × .4085 = 24.51 ✓; 1.59² = 2.5281 ✓; 24.51 / 2.5281 = 9.70 ✓)*

The formula can be reconfigured to calculate flow rate.

**`GPM = (V x D²) / .4085`**

**Worked example (flow rate):** if water is flowing at 10 ft./sec. in a 2" diameter pipe
(2.047" I.D.) then what is the flow rate in gallons per minute?
- `GPM = (10 x 2.047²) / .4085`   *(printed as "2.0472", i.e. 2.047 squared)*
- `GPM = (10 x 4.190209) / .4085`
- `GPM = 102.6 (Round to 103) GPM`
- *(recheck: 2.047² = 4.190209 ✓; 41.90209 / .4085 = 102.57 ≈ 102.6 → 103 ✓)*

Similarly, the formula can be used to calculate pipe diameter.

**`D = √(((GPM) × .4085) / V)`**

**Worked example (pipe diameter):** if a flow rate of 200 gallons per minute must flow at no more
than 6 feet per second then what pipe size should be selected?
- `D = √((200 x .4085) / 6)`
- `D = √(81.7 / 6)`
- `D = √13.617`
- `D = 3.39-inch diameter`
- ⚠️ **Apparent typo (recompute):** `√13.617 = 3.69`, not 3.39. The book prints **3.39-inch**, but
  the square root of 13.617 is ≈ **3.69 inches**. Either way, the required inside diameter is
  between a 3" and 4" pipe, so the book's next-line selection (a 4" pipe) still holds.

In this case, select a 4" diameter pipe which has an inside diameter of 3.998 inches.

*(Footer: "The Pool & Hot Tub Alliance - 5th Edition")*

---
```json
{
  "page": 154, "pdf_index": 156, "chapter": "3-6",
  "approximation_note": {
    "volume_ex": "20 x 40 x 4 = 3,200 cu ft",
    "ansi_tolerance": "measurements may vary from plans by 6 in on most dimensions and still meet ANSI/PHTA/ICC",
    "realistic_precision": {"spa": "within 50 gallons", "small_pool": "within 500 gallons",
                            "medium_pool": "within 1,000 gallons"}
  },
  "velocity_constant": 0.4085,
  "formulas": {
    "velocity": "V = (GPM * 0.4085) / D^2",
    "flow_rate": "GPM = (V * D^2) / 0.4085",
    "diameter":  "D = sqrt(((GPM) * 0.4085) / V)"
  },
  "symbols": {"V": "velocity ft/sec", "GPM": "flow rate gallons/min", "D": "inside diameter of pipe (in)"},
  "examples": [
    {"solve":"velocity","pipe":"1 1/2 in (1.59 in I.D.)","GPM":60,
     "steps":["V = (60 x .4085)/1.59^2","V = 24.51/2.5281"],"V_ft_s":9.7},
    {"solve":"flow_rate","pipe":"2 in (2.047 in I.D.)","V_ft_s":10,
     "steps":["GPM = (10 x 2.047^2)/.4085","GPM = (10 x 4.190209)/.4085"],
     "GPM":102.6,"GPM_rounded":103},
    {"solve":"diameter","GPM":200,"max_velocity_ft_s":6,
     "steps":["D = sqrt((200 x .4085)/6)","D = sqrt(81.7/6)","D = sqrt(13.617)"],
     "D_in_printed":3.39,"D_in_recompute":3.69,
     "flag":"sqrt(13.617)=3.69; book prints 3.39 (apparent typo)",
     "pipe_selected":"4 in (3.998 in I.D.)"}
  ]
}
```

<!-- ===== END PAGE p154 ===== -->


<a id="p155"></a>
<!-- ===== PAGE p155 | printed p.155 | pdf index 157 | original file: p155_velocity_gpm_table.md ===== -->
# p155

<!-- source: Builders_Manual_Complete (1).pdf | PHTA Builder's Manual 5th Ed © 2025 | INTERNAL USE -->
<!-- page: 155 (printed) / PDF index 157 | chapter: 3-6 — Mathematical Calculations for Pools and Spas -->

## Figure 3-20 Velocity / GPM Table (p.155) — end of chapter 3-6

*(Running header: "Preliminary Planning and Layout". This is the last page of the math chapter;
the balance of the page is a blank ruled "NOTES" area. The following page begins a new chapter.)*

---

### 🖼 Figure 3-20 — Velocity and gallons per minute (gpm) using the nominal pipe size
- **Type:** lookup table. Table title band: **"Velocity in Feet per Second."**
- **Depicts:** for each nominal pipe size (rows), the flow rate in **gpm** that produces water
  velocities of **4, 6, 8, and 10 ft/sec** (columns). Row header column = "Pipe Size: Nominal
  Diameter"; all body cells are in gpm. (Consistent with the p.154 formula `GPM = (V × D²)/.4085`;
  each row scales linearly with velocity, e.g. the 8 ft/s column ≈ 2× the 4 ft/s column.)
- **Table (verbatim, all values gpm):**

  | Pipe Size (Nominal Ø) | 4 ft/s | 6 ft/s | 8 ft/s | 10 ft/s |
  |-----------------------|--------|--------|--------|---------|
  | ½"   | 2.4    | 3.7     | 4.9     | 6.1     |
  | ¾"   | 5.5    | 8.3     | 11.0    | 13.8    |
  | 1"   | 9.8    | 14.7    | 19.6    | 24.5    |
  | 1¼"  | 15.3   | 22.9    | 30.6    | 38.2    |
  | 1½"  | 22.0   | 33.0    | 44.1    | 55.1    |
  | 2"   | 39.2   | 58.8    | 78.3    | 97.9    |
  | 2½"  | 61.2   | 91.8    | 122.4   | 153.0   |
  | 3"   | 88.1   | 132.2   | 176.3   | 220.3   |
  | 4"   | 156.7  | 235.0   | 313.3   | 391.7   |
  | 6"   | 352.5  | 528.8   | 705.0   | 881.3   |
  | 8"   | 626.7  | 940.0   | 1253.4  | 1566.7  |
  | 10"  | 979.2  | 1468.8  | 1958.4  | 2448.0  |
  | 12"  | 1410.0 | 2115.1  | 2820.1  | 3525.1  |

- **Caption (verbatim):** "Figure 3-20: Velocity and gallons per minute (gpm) using the nominal
  pipe size."
- **Teaches:** a quick lookup to check whether a planned flow (gpm) keeps pipe velocity within a
  target (commonly ≤ 6–8 ft/s on pressure/return lines) without recomputing the formula — read the
  row for the pipe size and find the column at/under the desired velocity.
- **Original crop:** `figures/ch3/page_0157.png`

### NOTES
*(A blank ruled note-taking section fills the rest of the page — no printed content.)*

*(Footer: "The Pool & Hot Tub Alliance - 5th Edition". Next page starts a new chapter — chapter 3-6
"Mathematical Calculations for Pools and Spas" ends here.)*

---
```json
{
  "page": 155, "pdf_index": 157, "chapter": "3-6",
  "chapter_end": true,
  "figure": "3-20",
  "figure_title": "Velocity and gallons per minute (gpm) using the nominal pipe size",
  "table_title": "Velocity in Feet per Second",
  "columns_velocity_ft_s": [4, 6, 8, 10],
  "unit": "gpm",
  "image": "figures/ch3/page_0157.png",
  "rows": [
    {"pipe": "1/2\"",  "gpm": {"4": 2.4,   "6": 3.7,    "8": 4.9,    "10": 6.1}},
    {"pipe": "3/4\"",  "gpm": {"4": 5.5,   "6": 8.3,    "8": 11.0,   "10": 13.8}},
    {"pipe": "1\"",    "gpm": {"4": 9.8,   "6": 14.7,   "8": 19.6,   "10": 24.5}},
    {"pipe": "1 1/4\"","gpm": {"4": 15.3,  "6": 22.9,   "8": 30.6,   "10": 38.2}},
    {"pipe": "1 1/2\"","gpm": {"4": 22.0,  "6": 33.0,   "8": 44.1,   "10": 55.1}},
    {"pipe": "2\"",    "gpm": {"4": 39.2,  "6": 58.8,   "8": 78.3,   "10": 97.9}},
    {"pipe": "2 1/2\"","gpm": {"4": 61.2,  "6": 91.8,   "8": 122.4,  "10": 153.0}},
    {"pipe": "3\"",    "gpm": {"4": 88.1,  "6": 132.2,  "8": 176.3,  "10": 220.3}},
    {"pipe": "4\"",    "gpm": {"4": 156.7, "6": 235.0,  "8": 313.3,  "10": 391.7}},
    {"pipe": "6\"",    "gpm": {"4": 352.5, "6": 528.8,  "8": 705.0,  "10": 881.3}},
    {"pipe": "8\"",    "gpm": {"4": 626.7, "6": 940.0,  "8": 1253.4, "10": 1566.7}},
    {"pipe": "10\"",   "gpm": {"4": 979.2, "6": 1468.8, "8": 1958.4, "10": 2448.0}},
    {"pipe": "12\"",   "gpm": {"4": 1410.0,"6": 2115.1, "8": 2820.1, "10": 3525.1}}
  ]
}
```

<!-- ===== END PAGE p155 ===== -->
