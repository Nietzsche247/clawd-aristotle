<!-- source: PHTA Builder's Manual 5th Ed © 2025, Ch.6 (Electrical Requirements) | INTERNAL USE -->
<!-- role: log of book misprints / errors found while producing the Ch.6 teach-first pack (p.245–p.305), with the correct value and how it was verified. -->

# Ch06 — ERRATA (Electrical Requirements)

Errors are ranked by severity. Each entry gives the printed value, the correct value, the reasoning, and how it was verified. Trivial rounding and pure OCR-scan artifacts are listed separately at the bottom (they are **not** book errors) so they aren't mistaken for content mistakes.

---

## Confirmed book errors

### 1. ⚠️ MODERATE — Fig 6-3 wire-gauge table: "9" is not a valid AWG value (p.257 / pdf 259)
- **Printed:** In *Figure 6-3, Wire-gauge requirements*, the cell at **1 HP / 150 ft / 115 VAC** reads **9**.
- **Correct:** **8** (AWG).
- **Why it's wrong:**
  1. Every other value in the table is an **even** AWG size (14, 12, 10, 8, 6). **9 AWG is not used anywhere else** in the table.
  2. It is *thinner* than the **8** already required at the **shorter** 100 ft / 115 VAC run for the same 1 HP motor — physically backwards (a longer run needs a **thicker/lower-numbered** gauge, not thinner).
  3. It is bracketed by **8 (100 ft)** and **6 (200 ft)** and matches the **8** at the adjacent **3/4 HP / 150 ft / 115 VAC** cell → the intended value is **8**.
- **Verified:** Read the page image `figures/page_0259.png` directly — the book genuinely prints **9** (not an OCR artifact).
- **Teaching impact:** Do not learn "9 AWG." Use **8 AWG** for a 1 HP pump on a 150 ft, 115 VAC run (per the table's own pattern). Always confirm wire sizing against the adopted NEC ampacity/voltage-drop tables regardless.
- **Logged in:** `PAGES.md#p257`.

### 2. ⚠️ MINOR — Table of Contents mis-numbers the Automation section (p.249 / pdf 251)
- **Printed:** The TOC lists the final section as **"Chapter 6-7: Pool and Spa Automation"** — duplicating the number already used for "Chapter 6-7: Pool and Spa Lighting."
- **Correct:** **Chapter 6-9: Pool and Spa Automation.**
- **Why it's wrong:** The actual section headers later in the chapter run **6-7 Pool and Spa Lighting** (p.296), **6-8 Components…** (p.299), **6-9 Pool and Spa Automation** (p.301). The section body on **p.301 correctly reads "Chapter 6-9."** So the TOC's second "6-7" is a numbering error; it should be **6-9**.
- **Verified:** Cross-referenced against the printed section headings on p.296, p.299, and p.301 (OCR text).
- **Teaching impact:** The Automation section is **6-9**, not a second 6-7.
- **Logged in:** `PAGES.md#p249` (and noted in `PAGES.md#p301`).

---

## Non-errata observations (rounding / OCR scan artifacts — NOT book content errors)

These are recorded for completeness so a reviewer doesn't re-flag them as book mistakes:

- **p.251 / p.253 / p.255 — speed of light printed as 186,281 mi/s.** The accepted value is ~**186,282 mi/s** (299,792 km/s). Off by ~1 mi/s — a negligible textbook rounding, applied consistently. *Not logged as a book error.*
- **p.286 — Fig 6-27 clearance: 14.5 ft printed as "4.425 m."** Exact conversion is **4.42 m** (14.5 × 0.3048 = 4.4196). A ~0.005 m (~3/16 in) rounding discrepancy; all other conversions in the table are correct. Too small to be a content error.
- **p.267 — combined-equation list.** The scan rendered form 9 **"R = P ÷ I²"** as "R = P ÷ 12" (lost superscript) and "substitute … for **I**" as "for 1." These are **OCR artifacts** of superscript/italic characters; the book's math is correct. *Not a book error.*
- **p.285 — 680.11 underground exceptions note points to "NEC 680.10."** Possibly a cross-reference slip (underground exceptions would live under 680.11), but it may be intentional; not a numeric error. Transcribed verbatim, noted, not logged as errata.
- **p.272 / p.293 / p.295 — OCR list-numbering/label glitches** (e.g., DPST "poles/throws" wording; Exception sub-list restarting at 4–9; spa list numbering restarts). These are scan/formatting artifacts; the transcriptions restore the book's intended meaning and note the artifact inline. *Not book content errors.*

---
*If additional editions are compared later, append new findings here with the same fields: printed value · correct value · reasoning · verification · teaching impact · file.*
