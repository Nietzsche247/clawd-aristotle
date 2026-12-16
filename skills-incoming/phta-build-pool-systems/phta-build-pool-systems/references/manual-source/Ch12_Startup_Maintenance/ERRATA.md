<!-- source: derived from PHTA Builder's Manual 5th Ed © 2025, Ch.12 | INTERNAL USE -->
<!-- role: log of confirmed BOOK misprints/arithmetic errors (⚠️) plus OCR-only artifacts that are NOT book errors. -->
<!-- Every teach page recomputes each number; anything that fails goes here. -->

# Ch12 — ERRATA (book misprints & arithmetic errors)

## Confirmed BOOK errors (the printed page is wrong)

### p567 — pH lower bound misprinted as "2"
- **Printed:** "…the water's pH should be maintained **between 2 and 7.8**, ideally between 7.4 and 7.6."
- **Correct:** the lower bound should be **7.2**, i.e. **between 7.2 and 7.8** (ideal 7.4–7.6).
- **Why it's an error:** A pool held at pH 2 would be violently acidic (battery-acid range) — it would strip plaster, corrode metal, and burn skin in seconds. The industry-standard operating band is 7.2–7.8, which the very next clause ("ideally between 7.4 and 7.6") confirms. The "7." was dropped in typesetting, leaving a bare "2".
- **Confirmed against the page image** (`figures/page_0569.png`): the printed book literally reads "between 2 and 7.8", so this is a genuine book misprint, not an OCR slip.
- **Severity:** major (a zero-knowledge reader could mislearn the single most important chemistry setpoint).

## OCR-only artifacts (book is CORRECT; the raw OCR garbled it — logged so no one "fixes" the book by mistake)

### p577 — metric mass of pH increaser
- **Raw OCR:** "add 1–2 pounds/**45–90 kg** of pH increaser".
- **Book (correct):** "1–2 pounds/**.45–.90 kg**". Verified against `figures/page_0579.png`.
- 1–2 lb = 0.45–0.91 kg ✓. The OCR dropped the decimal points. The teach page transcribes the correct printed value.

### p577, step 8 — "per 25 kg" should read "per 25 kL"
- Printed metric dose "( … .15 kg or 1.25 L **per 25 kg**)". The unit "kg" is a typo for **kL** (kilolitres = volume), matching the parallel "per 10,000 gallons". Minor unit typo (may be book or OCR; transcribed as printed with a note).

### p580 — fence height metric
- **Raw OCR:** "minimum 4-foot-high (**12-cm-high**) enclosure".
- **Book (correct):** "minimum 4-foot-high (**122-cm-high**) enclosure". Verified against `figures/page_0582.png`.
- 4 ft = 122 cm ✓. The OCR dropped a digit. Not a book error.

## Numbers that CHECK OUT (no error)
- **p575 / p576 / p577** carbonate-alkalinity example: 80 ppm − (⅓ × 60 ppm = 20 ppm) = **60 ppm** ✓.
- **p587** CT worked example: CT 45 ÷ 5 ppm = **9 minutes** ✓.
