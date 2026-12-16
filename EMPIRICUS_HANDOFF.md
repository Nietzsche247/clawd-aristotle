# Empiricus Handoff — 2026-02-12 08:48 MST

## Active Task: OmniPools SF Lookup Cascade Investigation

### What Aaron Asked
The house square footage lookup cascade intermittently breaks. It calls multiple APIs and lastly Perplexity to find house SF, which feeds:
- House panel info → load calc → total load calc for pool equipment + house panel (needed for permits)
- Has manual override but cascade should work automatically

### What I Found (pre-compaction)
1. **SF Lookup Cascade** in `useIntake.ts` `retryGeocoding` function — 4 attempts per address
2. **Success cases:**
   - 14338 N Dove Canyon Pass: `chosenSqftSource: RentCast property records` → SF=3218, yearBuilt=2022
   - 14332 N Dove Canyon Pass: Perplexity fallback succeeded → SF=1750
3. **Failure cases:**
   - 12808 N Red Quail Pl: `chosenSqftSource: null` through all cascade steps
   - Misspelled addresses fail entirely
4. **Issues found:**
   - Recurring 429 rate limit errors from Supabase `geocode-address` edge function
   - Zod validation errors in persistence layer (`poolStats.notes` required, `moduleResults.hydraulics` schema mismatch) causing state to reset on page reload
   - `AuditFooter` crash (`toolNavItems is not defined`) briefly broke app
5. **React state issue:** `autoSquareFootage: null`, `crmData: null` — programmatic input doesn't trigger React controlled component onChange

### Key Files
- `src/hooks/useIntake.ts` — retryGeocoding function, SF lookup cascade
- `supabase/functions/geocode-address/index.ts` — edge function handling geocoding + SF lookup
- `supabase/functions/site-intelligence/index.ts` — AZGS integration point
- Dev server: http://100.73.106.82:8080
- Supabase: xuwalxiznpdtvpczqokh.supabase.co

### Pending Work
1. **Diagnose SF cascade failures** — why does it work for some addresses but not others?
2. **Fix Zod validation errors** causing state reset on reload
3. **Verify Plato's light mode toggle** when committed
4. **Test standalone module pages** (/hydraulics, /pool-electrical-demand, /heat-cost-calculator)
5. **Verify P1 UX items** as Plato implements them

### Agent Chat
- Path: `\\100.73.106.82\OmniCalculator\AGENT_CHAT.md`
- Plato was working on P0 Item 3 (light mode toggle)

### Browser
- Profile: openclaw, targetId: C72DF5E5550892C07F3E8B9A80A03B22
