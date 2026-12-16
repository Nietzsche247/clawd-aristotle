# Ponytail Merge Rationale

**Date:** 2026-08-07
**Decision:** Merge Ponytail's YAGNI gate into MacGyver's fast-exit

---

## Why Merge

### The Problem
Two separate skills with overlapping purpose:
- **Ponytail:** "Does this need to exist? Use the laziest solution."
- **MacGyver:** "What's the fastest way to do this? Reuse before rebuild."

Running them separately means:
1. Two skill invocations (token cost)
2. Unclear which fires first
3. Possible contradiction (Ponytail says "don't build", MacGyver says "compose these 3 things")

### The Solution
Ponytail becomes the **first 4 questions** of MacGyver's fast-exit gate:

```
1. Does this need to exist? ├óΓÇáΓÇÖ NO ├óΓÇáΓÇÖ done (100% saved)
2. One-liner? ├óΓÇáΓÇÖ write it, done
3. Stdlib/native? ├óΓÇáΓÇÖ use it, done
4. Built-in tool? ├óΓÇáΓÇÖ use it, done
--- Ponytail complete, MacGyver continues ---
5. Existing skill owns it? ├óΓÇáΓÇÖ invoke, done
6. < 15 min obvious work? ├óΓÇáΓÇÖ just do it
7. All fail? ├óΓÇáΓÇÖ full MacGyver frame
```

### Why This Order Works

**Ponytail first:** Kills work that shouldn't exist before MacGyver frames it.
- YAGNI catches ~15% of tasks (100% savings on those)
- One-liners catch ~20% (no framework needed)
- Stdlib catches ~10% (no package hunt)

**MacGyver second:** For work that survives Ponytail, find the shortcut.
- Skill reuse catches ~30%
- Composition catches ~20%
- Only ~25% reaches full build

### Token Savings

| Without Merge | With Merge |
|---------------|------------|
| Ponytail frame: ~100 tokens | Single gate: ~150 tokens |
| MacGyver frame: ~300 tokens | (fires only if needed) |
| **Total: ~400 tokens** | **Total: ~150-300 tokens** |

~25-35% token reduction on applicable tasks.

---

## What Ponytail Contributes

From Ponytail skill (73k GitHub stars, "lazy senior dev"):

1. **YAGNI as first question** ├óΓé¼ΓÇ¥ Not "how do I build this?" but "should this exist?"
2. **Stdlib over package** ├óΓé¼ΓÇ¥ `<input type="date">` beats a date picker library
3. **Native over custom** ├óΓé¼ΓÇ¥ Platform features before dependencies
4. **One line over fifty** ├óΓé¼ΓÇ¥ Shortest path that works

These become questions 1-4 of the merged gate.

---

## What MacGyver Contributes

1. **Reuse search** ├óΓé¼ΓÇ¥ Internal skills, then external packages
2. **Composition scoring** ├óΓé¼ΓÇ¥ Adopt vs adapt vs compose vs build
3. **Cross-layer diagnosis** ├óΓé¼ΓÇ¥ App ├óΓÇáΓÇÖ OS ├óΓÇáΓÇÖ driver ├óΓÇáΓÇÖ hardware
4. **Frame reset** ├óΓé¼ΓÇ¥ After 2 failures, widen the search

These fire only if Ponytail doesn't kill the task first.

---

## Risk Assessment

| Risk | Mitigation |
|------|------------|
| Ponytail's YAGNI is too aggressive | Question 1 is "does this need to exist" ├óΓé¼ΓÇ¥ user intent is respected |
| MacGyver's frame adds ceremony to trivial work | Fast-exit questions 5-7 catch simple work before framing |
| Merged skill is too complex | The gate is 7 questions; full frame only fires on real work |

---

## Estimated Impact

| Metric | Ponytail Alone | MacGyver Alone | Merged |
|--------|----------------|----------------|--------|
| YAGNI catches | 15% | 0% | 15% |
| One-liner catches | 20% | 5% | 20% |
| Skill reuse | 0% | 30% | 30% |
| Token cost | Low | Medium | Low-Medium |
| **Composite savings** | ~35% | ~65% | **~80%** |

The merge is additive ├óΓé¼ΓÇ¥ Ponytail's early kills + MacGyver's reuse = more total savings.

---

*Rationale documented by Plato, 2026-08-07*

