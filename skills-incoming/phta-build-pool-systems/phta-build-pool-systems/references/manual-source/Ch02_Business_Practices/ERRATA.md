<!-- Ch02 Business Practices — ERRATA (misprints, arithmetic errors, OCR artifacts, and scope notes) -->
# Chapter 2 — Business Practices · ERRATA

Issues found while teaching p64–p130. Each entry states the location, what's printed/captured, the correct value, and confidence. "Verify against page image" means the discrepancy could be an OCR artifact rather than a true print error — check `figures/page_0NNN.png`.

---

## ⚠️ Confirmed arithmetic misprint

### E-1 · p99, Figure 2-9 ("Finding Areas of Profit and Loss") — Area A yield
- **Printed:** Area A — Volume $50,000, Net Profit $4,000, **Yield 7%**.
- **Correct:** **8%.** Yield = net profit ÷ volume = $4,000 ÷ $50,000 = **8.0%**.
- **Proof it must be 8%:** the surrounding text states the loss-making Area C drags the **total yield to 3.25%**. Total net profit = $4,000 (A) + $1,250 (B) − $2,000 (C) = **$3,250**; total volume = $100,000; $3,250 ÷ $100,000 = **3.25%** — which only holds if Area A's profit is $4,000, i.e., an **8%** yield. A 7% yield would be $3,500 and would break the stated 3.25% total.
- **Confidence:** High (internally provable). Could be a print error or OCR mis-read of "8%"; either way the correct value is **8%**.

---

## ⚠️ Wording / notation errors (numbers OK, language imprecise)

### E-2 · p81, percentage-of-completion worked example
- **Printed:** "The cost to date is 67% of the total estimated cost… Accordingly, **67% of the contract price or $60,000**, has been earned to date."
- **Issue:** The $60,000 is the earned **gross profit** (≈⅔ × the $90,000 contract gross profit), **not** 67% of the $990,000 **contract price** (which would be ~$663,300). The phrase "contract price" should read "**contract gross profit**."
- **Also:** the table's "Percentage Completed 67%" is rounded from **66.7%** ($600,000 ÷ $900,000); the dollar figures ($60,000 GP, $660,000 revenue) use the exact ⅔ fraction, not a literal 67%.
- **Confidence:** High (the dollar math is correct; only the wording/label is off).

### E-3 · p98, profit-margin formula block
- **Printed:** "**Cost + (GPM × Cost) = Selling Price**" alongside "Cost × Multiplier = Selling Price" and "(Selling Price − Cost) ÷ Selling Price × 100 = GPM (%)."
- **Issue:** Taken literally with GPM = 33.33%, "Cost + (GPM × Cost)" gives $10,000 + $3,333 = **$13,333**, not the $15,000 the example requires. The factor that turns $10,000 into $15,000 is the **mark-up (50%)**, i.e., the **multiplier (1.50)** — not the 33.33% **margin**. The formula conflates **mark-up (% of cost)** with **margin (% of price)**.
- **Correct usage:** Selling Price = Cost × Multiplier, where Multiplier = 1 ÷ (1 − GPM). Figure 2-8 (p99) is internally correct on this basis.
- **Confidence:** Medium-High (ambiguous/misleading as written).

---

## ⚠️ Likely OCR artifacts (verify against page image)

### E-4 · p73, Figure 2-1 ("Double-entry concept") — Expenses / DECREASE cell
- **OCR captured:** Expenses row → INCREASE "Debit", DECREASE "**Increase**".
- **Correct:** An expense **decreases with a Credit.** The DECREASE cell should read "**Credit**." "Increase" is nonsensical for a decrease column and is almost certainly an OCR mis-read.
- **Confidence:** High that the correct value is "Credit"; Medium on whether the print itself is wrong vs. OCR. **Verify against `figures/page_0075.png`.**

### E-5 · p91, Figure 2-7 (A/R average-length study) — May row, Column 3
- **Captured:** May — Avg Receivables $17,786, 12-mo Charge Sales $276,014, **Col 3 = .063**, Avg Days = 23.0.
- **Computation:** $17,786 ÷ $276,014 = **0.0644**, which rounds to **.064** (→ ≈23.5 days), not the printed **.063** (→ 23.0 days). The printed .063 and 23.0 are internally consistent with each other, but not with the shown receivables/sales figures.
- **Likely cause:** rounding convention or an OCR mis-read of one input. Small effect. **Verify against `figures/page_0093.png`.**
- **Confidence:** Low-Medium (minor; Jan–Apr rows all reconcile cleanly).

### E-6 · Minor source typos (non-material)
- **p79:** "completed-**contact** method" → should be "completed-**contract** method"; "the retainage may be accrued **is** the underlying work has been completed" → should be "**if** the underlying work…".
- **Confidence:** High these are typos; immaterial to meaning.

---

## 📄 Scope / boundary note (not an error in the book)

### S-1 · Assigned range p64–p130 vs. true chapter boundary
- The task scoped Chapter 2 as p64–p130 (stating "Ch3 opener = p131"). In the actual source, **Chapter 2's business content ends at p.126** (EMR / Beyond Workers' Compensation), **p.127 is a blank NOTES page**, and **p.128 begins Chapter 3 ("The Site" / Preliminary Planning)** with its own Learning Objectives; **p.130 is the Chapter 3 Table of Contents.**
- **Handling:** All 67 pages in the assigned range were taught. Pages **p128–p130 are labeled `chapter: 3`** in their headers and carry a scope note; **p127** is documented as a blank NOTES page. No content was skipped.

---

## Independent math checks that PASSED (no errata)
- **p71:** depreciation $7,000 ÷ 7 = $1,000/yr ✓; equity $50,000 − $30,000 = $20,000 ✓.
- **p72:** working capital $30,000 − $20,000 = $10,000 ✓.
- **p79:** $16,000 × 30% = $4,800 earned; $8,000 − $4,800 = $3,200 unearned ✓.
- **p80:** $4,800 earned − $4,320 paid = $480 accrued ✓.
- **p81:** GP $90,000; % 66.7%; GP earned $60,000; revenue $660,000; expense $600,000 ✓ (see E-2 wording).
- **p84/p85:** $8,000 ÷ 10 = $800 (10%); ÷ 8 = $1,000 (12.5%); with $1,000 salvage → $700/yr ✓.
- **p99:** Figure 2-8 multipliers all = 1 ÷ (1 − GPM) ✓ (33.33%→1.50, 50%→2.00, 60%→2.50).
- **p124:** Figure 2-12 additional sales = accident cost ÷ margin ✓ (all cells); wheelbarrow $150,000 ÷ 5% = $3,000,000 ✓.
- **p125:** EMR window — 2010 uses 2006–2008 (three consecutive years starting 4 years back) ✓; roll drops 2006, adds 2009 ✓.
- **p126:** five $3,000 claims = $15,000 fully counted vs. one $15,000 claim = $5,000 primary + discounted excess ✓.
