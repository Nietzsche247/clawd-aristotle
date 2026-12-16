---
name: "jurisdiction-code-corpus"
description: "Build and publish a jurisdiction-indexed code, zoning or standards corpus engineered to rank and to be cited by AI answer engines. Use when collecting code adoptions, permit rules, or regulatory standards across multiple authorities and publishing them as an answer-layer asset."
---

# Jurisdiction Code Corpus

Builds an authority corpus: one page per question per jurisdiction, sourced to the adopting instrument, published with structured data, and measured by whether AI answer engines cite it.

The premise: on regulatory questions the incumbent results are government pages that do not answer the question asked, vendors selling a product, and fifty-state content mills. A page that cites the adopting ordinance and its effective date beats all three. Proven: a page published at this standard reached organic position one above the county's own government page in sixteen hours.

Companion to `omni-pool-plan-audit`, which applies code to a specific plan set. This skill builds the corpus that audit reasons from.

It also feeds the Permit Desk (`omni-permit-desk`): the same authority records become per-job submittal checklists, review-day estimates and permit tracking. Build records so both a page and a checklist render from them.

## Step 1: Build the matrix before writing anything

The matrix is authorities down, questions across. Nothing else defines scope.

**Authorities.** Enumerate every body that actually issues the permit or enforces the rule inside the target radius. Incorporated cities and towns each have their own. Unincorporated communities route to their county, so they are not separate rows, they are one "which authority governs my community" page.

Three more rules for the authority list:

- **A special district that acts inside another authority's permit is a step, not a row.** Flood control, health and utility districts issue their own record but ride on the main permit. Real case: Pima County Regional Flood Control District issues a floodplain use permit as its own Accela record (P26FC...), but it is a step on the Pima permit, so it lives under Pima.
- **A place that issues its own permit but contracts out review or inspection is still its own row.** Record who issues, who reviews plans and who inspects. Real cases: Benson issues its own permits and has a 2021 IGA that lets Cochise County review and inspect for it, but by 2026 it reviews and inspects with its own City staff, so record the contract and check who actually does the work; Patagonia takes applications while Santa Cruz County reviews plans.
- **Sort every row KEEP, WATCH or PARK, and add one catch-all.** KEEP: own permit office and real jobs. WATCH: own permit office, no jobs yet; not built out until the first job. PARK: nothing to automate and no jobs (for example paper permits only). Add an "Other (manual)" row so a job outside the list still lands somewhere and gets routed to its real authority.

**Questions.** Three to five that carry the volume. Verify by pulling live SERPs, not by assuming. Typically: the threshold requirement, the permit path, the dimensional or setback rule.

Authorities times questions is the target page count. Record which cells are filled and which are empty. **You cannot rank for a query you have no page for**, and this is almost always the real constraint, not ranking difficulty.

## Step 2: Source audit before committing build hours

For each empty cell, establish whether the primary source is reachable before writing. Rate each authority FULLY RESEARCHABLE, PARTIAL, or REQUIRES CONTACT.

Find and record, with the exact URL for each:

- Which edition of each governing code is adopted
- The adopting ordinance or resolution number
- Its adoption date and its effective date, which are usually different
- The local amendment text where it deviates from the state or model standard
- The dimensional rule and where it is codified
- The operational layer the counter enforces whether or not it is codified: portal platform and login method, permit number format, required submittal documents, owner or authorization forms and whether they need a notary, fee basis, inspection sequence, and conditions that add steps (floodplain, gas, electrical load, HOA)
- Observed review time from your own permit history, median and the 80 percent mark, with sample size and date range
- Whether the public search actually finds your permits. Test it with a real permit number before recording "no login needed". Real case: Sahuarita's public Accela search finds an SAH- number but opens the record only after sign-in, so status needs a signed-in account

**Where to look, in order of reliability:** the codification platform (Municode, eCode360, American Legal, Code Publishing, town.codes), then the authority's own ordinance PDFs, then council agenda packets and staff reports, then official guidance bulletins. Municode and similar SPAs frequently return nothing to automated fetching; go to the authority's own document center instead.

### Three rules that are not negotiable

1. **Never publish a code edition you could not confirm from a primary source.** A wrong edition on a page that reads as authoritative is worse than no page.
2. **The authority's own summary page is not a primary source.** Real case: a city's "Adopted Building Codes" page published editions nine years out of date while its actual ordinance, adopted that year, said otherwise. Cite the ordinance, not the summary.
3. **Label anything you could not verify.** Secondary, draft, or unconfirmed. Never let an unverified fact inherit the confidence of a verified one. Use four labels on every record: VERIFIED (primary source, URL and date), COUNTER (what plan review or the inspector actually enforces, with the observation date and job), HOUSE STANDARD (your own practice, never shown as code), UNVERIFIED. Counter rules are often the ones that block a permit, for example a load calc requested by practice rather than by checklist.

Where a fact cannot be closed online, write the call list: one authority, one phone number, one specific question. Not "call the building department."

## Step 3: Write for the answer, not the article

- **One page per query.** Never combine two questions. Cannibalisation is a self-inflicted wound.
- **First sentence is the answer**, with the citation in it. It becomes the meta description and it is what an extractor reads first.
- **The H1 is the full question** as a person would ask it. The SEO title is the short query shape. These differ, deliberately.
- **Cite the instrument every time.** Ordinance number, section, effective date. That specificity is the entire moat.
- **State what does not apply** as well as what does. Nobody else does, and it is often the actual question.
- **Carry a visible, parseable verified date** and a re-verification interval weighted by how much damage a stale fact causes. Cost data ages in months, statutes in years.

## Step 4: Structured data and the agent surface

- Set the article type so pages emit `Article` or `TechArticle`. Default is often None, which emits nothing.
- Self-referential canonical on every page. Verify in rendered HTML.
- Ensure the corpus appears in `llms.txt`. Auto-generated ones routinely list the homepage and the privacy policy and omit the corpus entirely.
- Enable any schema aggregation or conversational endpoint the platform offers.
- Confirm the sitemap is submitted and reads Success. Confirm robots.txt declares it.

## Step 5: Internal links, because orphans do not rank

A corpus reachable only through the sitemap will not be crawled at depth. Map every existing indexable page to the corpus pages it topically supports, then add contextual links.

Append links in a marked block so removal is exact:

```
<!-- CORPUS-LINKS-START --> ... <!-- CORPUS-LINKS-END -->
```

Never rewrite existing copy, titles, or headings to add a link. Append only. Write the undo script at the same time as the insert script.

## Step 6: External corroboration, the real constraint

Ranking is earned by relevance. Citation in a generated answer is weighted toward corroboration. A corpus can hold position one and still be absent from the AI Overview above it, because other sites do not point at it.

Targets in order of yield:

1. **The authorities themselves.** They publish adopted editions; you cite them accurately; a link from their permit page is a legitimate ask.
2. **Code adoption aggregators** that accept submissions or content requests. These create durable citations because you enter someone else's dataset.
3. **Adjacent professionals** whose existing articles raise the topic and then fail to answer it.
4. **Trade publications** with published contributor guidelines.
5. **Reporter sourcing platforms.**

Never buy links. Never submit to directories. Never send identical outreach to multiple targets in the same hour from the same address.

## Step 7: Measure citation, not position

Pick four flagship questions. Every cycle, run them live and record whether the generated answer cites you and which domains it cites instead. That is the scoreboard.

Track alongside it:

| Metric | Why |
|---|---|
| Crawl Discovery as a share of crawl activity | Says whether new pages are being found |
| Corpus URLs indexed, as a fraction of published | The gate before ranking |
| Matrix cells filled | The gate before indexing |
| External citations live | The gate before being cited |

Set a recurring calibration that writes a dated delta document. Compare to a frozen day-zero baseline, never to the previous week alone.

## Step 8: Feed operations, not just pages

- Give every record machine fields: authority, item, required_when (always, floodplain, gas, load over 40 A, HOA, renovation with demo, gas or electrical permit), source_url, label, verified_date, reverify_days.
- Keep a portal registry per authority: platform, account owner (a role address, never a person), login method, automation status (LIVE, READY, MANUAL when a human check such as Cloudflare blocks automation; never bypass it), permit number pattern.
- Keep an inspector rules log: authority, rule, date learned, by whom. Counter facts decay fast; re-verify on the next job in that authority.
- Feed observed review days back into the record from permit history. Publish only rounded ranges, and permit costs only as rounded-up approximate figures, never contractable prices.

## Current roster: Omni service area, southern Arizona (verified 2026-11-13)

The authority list the Omni knowledge base and the Permit Desk both use, in priority order. Full record with every source: `claude/AHJ_RECLASSIFICATION_2026-11-13.md` in the Omni-The Company Project. Re-verify by 2027-05-13, or sooner on the next job in that authority.

| # | Authority | Class | Permit path and status | Who reviews and inspects | Label and source |
|---|---|---|---|---|---|
| 1 | Pima County | KEEP | Accela (aca-prod.accela.com/PIMA). Public status lookup by permit #, no login. Floodplain use permit (RFCD) is its own P26FC record, a step on this permit | County | COUNTER: portal check 2026-11-13, 10 of 10 permits read |
| 2 | Marana | KEEP | Submittals by email to permits@maranaAZ.gov. TRAKiT Permit Tracker, one company login; a human check (Cloudflare) blocks automated browsers | Town | COUNTER: 2026-11-11 |
| 3 | Pinal County | KEEP | Accela (aca-prod.accela.com/PINAL), login needed. Covers unincorporated SaddleBrooke, SaddleBrooke Ranch and Oracle. Inspections (520) 866-6299, call by 6:00 am for same day | County | VERIFIED: pinal.gov/211/Frequently-Asked-Questions; Pinal permit-issued emails to Omni 2026-03-31 and 2026-07-27 |
| 4 | Oro Valley | KEEP | SmartGov, login needed, no public lookup | Town | COUNTER: 2026-11-12 |
| 5 | Sahuarita | KEEP | Accela (aca-prod.accela.com/TOS). Account needed to submit or book an inspection; public search finds the SAH- number but the record opens only signed in | Town | VERIFIED: sahuaritaaz.gov/848/Permits-and-Inspections; COUNTER: 2026-11-13 |
| 6 | Tucson | KEEP | Submit in TDC Online. Public PRO page per permit, no login: pro.tucsonaz.gov/permitdetails/{permit}/ | City | COUNTER: 2026-11-13 |
| 7 | Cochise County | KEEP | Citizenserve 335. Public search has a captcha. Covers Sierra Vista Southeast, Hereford, Palominas, Whetstone, St. David, Naco | County | Portal checked 2026-11-11 |
| 8 | Santa Cruz County | KEEP | Cloudpermit, login only, no public lookup. Covers Rio Rico, Tubac, Sonoita | County | Checked 2026-11-11 |
| 9 | Sierra Vista | KEEP | Citizenserve 454, its own login (Cochise logins do not work). Public search | City | Checked 2026-11-11 |
| 10 | Benson | KEEP | Issues its own permits. City iWorQ portal (bensonbuilding.portal.iworq.net), PDFs plus Title 32 form. Inspections in iWorQ, permits@bensonaz.gov or 520-720-6328, 24 hours ahead | City staff review and inspect (Building Official, Building Inspector); 2021 Cochise IGA on file as backstop | PARTIAL: bensonaz.gov/190, /273; Cochise County BOS IGA 2021-05-18 |
| | Huachuca City | WATCH | Own Building, Zoning and Floodplain department; submit method not stated. 520-456-1354 | Town | PARTIAL: huachucacityaz.gov building-zoning-floodplain page |
| | Nogales | WATCH | Own Development Center and Citizen Access portal (account needed to check a permit); paper or digital submittals; its own local pool code | City | PARTIAL: nogalesaz.gov/?p=3175 |
| | Patagonia | WATCH | Town Clerk takes applications; flood hazard sheet first. Town Hall 520-394-2229 | Santa Cruz County reviews plans | PARTIAL: patagonia-az.gov procedures PDF (dated 2011) |
| | South Tucson | WATCH | Own Development Services reviews and inspects. iWorQ portal since 2026-03-02, or digital, in person or mail to City Hall, 1601 S 6th Ave. Inspections Mon and Wed 7 to 9 am, request by the business day before, submittals@southtucsonaz.gov, 520-792-2424 | City | VERIFIED: southtucsonaz.gov/devservices |
| | Other (manual) | CATCH-ALL | Not a permit office. Find the real authority from the parcel; the mailing city is not the authority | n/a | Rule |

Pinal inspection phone: (520) 866-6299, verified 2026-11-13 from pinal.gov and Pinal's own permit-issued emails. 520-509-3555 is the Pinal County Treasurer, never publish it.

## Anti-patterns

| Do not | Why |
|---|---|
| Generate near-identical pages with the place name swapped | Doorway pages. Measure sentence overlap between two; above roughly 90 percent they should not be indexed |
| Touch titles, H1s, URLs, or business identity data on pages that already rank | Additive work carries no ranking risk. Rewrites do |
| Chase queries the government structurally owns | "Who issues permits in X County" belongs to the county. Answer it for trust, never chase the rank |
| Attack the high-volume commercial cluster first | Entrenched incumbents win against zero authority. Take the code layer first, then use it |
| Confuse a display summary with a configuration value | Platforms summarise settings in the UI. Read the setting, not the label |
| Verify against an admin screen | Verify against rendered HTML, fetched with cache busting, after clearing caches |
| Register a portal account to a person | Access leaves when they do. Use a role address and a shared vault |
| Automate past a human check | Mark the portal MANUAL and schedule a person |

## Verification protocol

After any publish or bulk edit, confirm in rendered HTML, not in the CMS:

- Every touched page returns 200
- Titles unchanged where they should be
- Canonicals still self-referential
- No `noindex` introduced anywhere
- Every new link target resolves 200
- Expected schema types present

Report the checks that passed and the ones that did not. A count in an admin table is not verification.