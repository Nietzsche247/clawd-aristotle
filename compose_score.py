#!/usr/bin/env python3
"""
Deterministic composition scorer for MacGyver reuse decisions.
Usage: python compose_score.py plan.json
       python compose_score.py --demo
"""
from __future__ import annotations
import argparse, itertools, json, math, sys
from pathlib import Path
from typing import Any

HARD_GATES = ("license_ok", "security_ok", "compatible")
HOUR_FIELDS = ("discovery_hours","adoption_hours","customization_hours","verification_hours","maintenance_hours")

def number(value, label, *, minimum=0.0):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{label} must be a number")
    value = float(value)
    if not math.isfinite(value) or value < minimum:
        raise ValueError(f"{label} must be finite and >= {minimum}")
    return value

def validate(data):
    baseline = number(data.get("baseline_hours"), "baseline_hours", minimum=0.01)
    raw_req = data.get("requirements")
    if not isinstance(raw_req, dict) or not raw_req:
        raise ValueError("requirements must be a non-empty object")
    requirements = {str(k): number(v, f"requirements.{k}", minimum=0.01) for k, v in raw_req.items()}
    candidates = data.get("candidates")
    if not isinstance(candidates, list) or not candidates:
        raise ValueError("candidates must be a non-empty array")
    seen = set()
    for i, c in enumerate(candidates):
        cid = c.get("id")
        if not isinstance(cid, str) or not cid.strip(): raise ValueError(f"candidates[{i}].id invalid")
        if cid in seen: raise ValueError(f"duplicate id: {cid}")
        seen.add(cid)
        covers = c.get("covers", [])
        if any(item not in requirements for item in covers):
            raise ValueError(f"{cid}.covers contains unknown requirement")
        for f in HARD_GATES:
            if f in c and not isinstance(c[f], bool): raise ValueError(f"{cid}.{f} must be boolean")
    max_combo = int(data.get("max_combo", 3))
    if not 1 <= max_combo <= 5: raise ValueError("max_combo must be 1-5")
    return baseline, requirements, candidates, min(max_combo, len(candidates))

def hard_rejections(c):
    return [f for f in HARD_GATES if c.get(f, True) is not True]

def compatible(combo):
    ids = {c["id"] for c in combo}
    for c in combo:
        if not set(c.get("depends_on", [])).issubset(ids): return False
        if ids.intersection(c.get("incompatible_with", [])): return False
    return True

def seam_hours(combo_ids, seams):
    total = 0.0
    for i, s in enumerate(seams):
        members = set(s.get("members", []))
        if len(members) >= 2 and members.issubset(combo_ids):
            total += number(s.get("hours", 0), f"seams[{i}].hours")
    return total

def rank(data):
    baseline, requirements, candidates, max_combo = validate(data)
    rejected = {c["id"]: hard_rejections(c) for c in candidates if hard_rejections(c)}
    eligible = [c for c in candidates if c["id"] not in rejected]
    seams = data.get("seams", [])
    total_weight = sum(requirements.values())
    ranked = []

    for size in range(1, min(max_combo, len(eligible)) + 1):
        for combo in itertools.combinations(eligible, size):
            if not compatible(combo): continue
            ids = {c["id"] for c in combo}
            covered = set().union(*(set(c.get("covers", [])) for c in combo))
            cov_weight = sum(requirements[n] for n in covered)
            cov_ratio = cov_weight / total_weight
            reuse_h = sum(number(c.get(f, 0), f) for c in combo for f in HOUR_FIELDS) + seam_hours(ids, seams)
            remain_h = baseline * (1 - cov_ratio)
            delivery_h = reuse_h + remain_h
            conf = min(number(c.get("confidence", 0.5), f"{c['id']}.confidence") for c in combo)
            risk_h = delivery_h + (1 - conf) * baseline * cov_ratio
            strategy = "adopt" if size==1 and cov_ratio>0.8 else ("adapt" if size==1 else "compose")
            ranked.append({
                "candidate_ids": sorted(ids),
                "coverage_ratio": round(cov_ratio, 4),
                "delivery_hours": round(delivery_h, 3),
                "risk_adjusted_hours": round(risk_h, 3),
                "leverage_ratio": round(baseline/delivery_h, 3) if delivery_h else None,
                "risk_adjusted_leverage_ratio": round(baseline/risk_h, 3) if risk_h else None,
                "strategy": strategy,
            })

    ranked.sort(key=lambda x: (x["risk_adjusted_leverage_ratio"] or 0, x["coverage_ratio"]), reverse=True)
    top = ranked[0] if ranked else None
    rec = "BUILD: No viable candidates." if not top else (
        f"OBVIOUS WIN: {top['strategy'].upper()} {top['candidate_ids']} — {top['risk_adjusted_leverage_ratio']:.1f}x"
        if (top["risk_adjusted_leverage_ratio"] or 0) >= 5 else
        f"STRONG REUSE: {top['strategy'].upper()} {top['candidate_ids']} — {top['risk_adjusted_leverage_ratio']:.1f}x"
    )

    return {
        "baseline_hours": baseline,
        "rejected_candidates": rejected,
        "ranked_combinations": ranked[:int(data.get("top_k", 10))],
        "recommendation": rec,
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input", nargs="?", type=Path)
    parser.add_argument("--demo", action="store_true")
    args = parser.parse_args()
    try:
        if args.demo:
            demo = {"baseline_hours":24,"requirements":{"core":7,"auth":2,"ui":1},"max_combo":2,
                    "candidates":[
                        {"id":"foundation","covers":["core","ui"],"adoption_hours":0.5,"customization_hours":0.5,
                         "verification_hours":0.5,"confidence":0.9,"license_ok":True,"security_ok":True,"compatible":True},
                        {"id":"auth-adapter","covers":["auth"],"adoption_hours":0.15,"verification_hours":0.25,
                         "confidence":0.95,"license_ok":True,"security_ok":True,"compatible":True},
                    ],"seams":[{"members":["foundation","auth-adapter"],"hours":0.25}]}
            print(json.dumps(rank(demo), indent=2))
            return 0
        if args.input is None: parser.error("input required unless --demo")
        print(json.dumps(rank(json.loads(args.input.read_text())), indent=2))
        return 0
    except (OSError, json.JSONDecodeError, ValueError) as e:
        print(f"ERROR: {e}", file=sys.stderr)
        return 2

if __name__ == "__main__":
    raise SystemExit(main())
