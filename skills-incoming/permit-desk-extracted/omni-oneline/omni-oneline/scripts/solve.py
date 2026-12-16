#!/usr/bin/env python3
"""Hydraulic solver: TDH, operating point, wattage, energy cost.
Companion to oneline.py. Programming is ground truth: every number on a field sheet
should come out of this solver (or a calculator workbook), never out of someone's head.

Usage:  python3 solve.py system.json [pump_curves.json]
        (pump_curves.json defaults to ../assets/pump_curves.json)

system.json shape:
{
  "pump": "IntelliFlo VSF 3HP",
  "static_ft": 2.0,                      // 0 for a flooded closed loop
  "activation_psi": 0,                   // pop-up floor heads etc; x 2.31 = ft
  "rate_kwh": 0.14,
  "segments": [                          // every pipe run, suction and return
    {"name": "suction trunk", "kind": "suction", "d": 3.068, "len_ft": 40,
     "gpm": 50, "fittings": {"sweep_90": 2, "tee_branch": 1}}
    // optional per segment: "equiv_ft" (pre-summed fitting equivalent length, e.g. from a
    // workbook, instead of a fittings dict), "C" (120 corrugated hose, 140 flex),
    // "gpm_<modename>" (per-mode flow override), "closed": true (never flows),
    // "parallel_set" + "path": paths in one set are parallel; the system sees the
    // MAX path's friction, not the sum (doctrine: parallel suction = MAX path)
  ],
  // modes may carry "closed": ["segment name", ...] for lines valved off in that mode
  "components": [                        // equipment and terminal fittings
    {"type": "filter_cart_dirty"},
    {"type": "heater_gas"},
    {"type": "wall_return_eyeball", "count": 4}   // parallel: each sees gpm/count
  ],
  "modes": [                             // each mode solved independently
    {"name": "cleaning", "gpm": 50, "hours_per_day": 4},
    {"name": "circulate", "gpm": 20, "hours_per_day": 6}
  ]
}
Segments may carry "gpm_frac" instead of "gpm": fraction of the mode GPM.
"""
import json, math, sys, os

# Hazen-Williams, C=150 sch40 PVC. q GPM, d inches ID, L ft -> ft of head
def hw(q, d, L, C=150.0):
    if q <= 0: return 0.0
    return 0.2083 * (100.0/C)**1.852 * (q**1.852) / (d**4.8655) * (L/100.0)

def vel(q, d): return 0.4085 * q / (d*d)

# Fitting equivalent lengths (ft). Columns keyed by nearest nominal bucket.
FITTING_EQ = {  # fitting: {3.0: ft, 2.5: ft, 2.0: ft}  (1.5 uses the 2.0 column)
 "sweep_90":       {3.0: 6.0, 2.5: 5.0, 2.0: 4.0},
 "hard_90":        {3.0: 7.0, 2.5: 7.0, 2.0: 8.0},
 "45_elbow":       {3.0: 2.5, 2.5: 2.0, 2.0: 2.0},
 "tee_branch":     {3.0: 7.0, 2.5: 7.0, 2.0: 8.0},
 "tee_straight":   {3.0: 2.0, 2.5: 2.0, 2.0: 2.0},
 "check_valve":    {3.0: 10.0, 2.5: 10.0, 2.0: 10.0},
 "ball_valve":     {3.0: 2.5, 2.5: 2.5, 2.0: 2.5},
 "three_way_valve":{3.0: 7.0, 2.5: 7.0, 2.0: 7.0},
 "union":          {3.0: 1.5, 2.5: 1.5, 2.0: 1.5},
 "coupling":       {3.0: 0.5, 2.5: 0.5, 2.0: 0.5},
}
def fit_eq(fit, d):
    col = 3.0 if d >= 2.9 else (2.5 if d >= 2.3 else 2.0)
    return FITTING_EQ.get(fit, {}).get(col, 0.0)

# Component head: head_ft = base x (gpm_each / base_gpm)^exp   (doctrine values)
COMPONENTS = {
 "main_drain":          {"base_gpm": 30, "base": 0.8, "exp": 2.0},
 "skimmer_standard":    {"base_gpm": 30, "base": 1.5, "exp": 2.0},
 "skimmer_venturi":     {"base_gpm": 30, "base": 0.0, "exp": 0.0},
 "wall_return_venturi": {"base_gpm": 15, "base": 0.5, "exp": 1.85},
 "wall_return_eyeball": {"base_gpm": 15, "base": 1.5, "exp": 1.85},
 "infloor_zone":        {"base_gpm": 12, "base": 0.3, "exp": 1.85},
 "therapy_jet":         {"base_gpm": 10, "base": 0.8, "exp": 1.85},
 # equipment: design heads quoted at 60 GPM, scaled as friction devices (~Q^1.8).
 # Static per-unit equipment head across modes is a known wrong pattern; do not revert.
 "filter_cart_clean":   {"base_gpm": 60, "base": 5.0, "exp": 1.8},
 "filter_cart_dirty":   {"base_gpm": 60, "base": 8.0, "exp": 1.8},
 "heater_gas":          {"base_gpm": 60, "base": 3.0, "exp": 1.8},
 "heat_pump":           {"base_gpm": 60, "base": 4.0, "exp": 1.8},
 "salt_cell":           {"base_gpm": 60, "base": 1.5, "exp": 1.8},
 "uv_ozone":            {"base_gpm": 60, "base": 2.0, "exp": 1.8},
 "check_valve_flat":    {"base_gpm": 60, "base": 2.0, "exp": 1.8},
}

def comp_head(c, mode_gpm):
    if c.get("type") == "custom": return float(c["head_ft"])
    if c.get("type") == "powerlaw":   # inline curve: head = base x (Q/base_gpm)^exp on mode GPM
        return float(c["base"]) * (mode_gpm / float(c["base_gpm"])) ** float(c["exp"])
    spec = COMPONENTS[c["type"]]
    if spec["exp"] == 0.0: return spec["base"]
    n = max(1, int(c.get("count", 1)))
    q_each = float(c.get("gpm_total", mode_gpm)) / n
    return spec["base"] * (q_each / spec["base_gpm"]) ** spec["exp"]

def interp(pts, x):
    pts = sorted(pts)
    if x <= pts[0][0]: return pts[0][1]
    if x >= pts[-1][0]:
        (x1,y1),(x2,y2) = pts[-2], pts[-1]
        return y2 + (y2-y1)/(x2-x1) * (x-x2)   # extrapolate last slope
    for (x1,y1),(x2,y2) in zip(pts, pts[1:]):
        if x1 <= x <= x2: return y1 + (y2-y1)*(x-x1)/(x2-x1)
    return pts[-1][1]

class Pump:
    """Curve points are [gpm, head_ft, watts]. Head and watts at any (rpm, q) come from the
    TWO measured rpm rows bracketing the target: each row is affinity-mapped to the target
    speed (Q ~ r, H ~ r^2, P ~ r^3), then blended linearly by rpm. This reproduces the
    measured rows exactly at measured speeds and honors real low-speed drive losses that
    pure top-curve affinity understates."""
    def __init__(self, curves, model):
        if model not in curves:
            raise SystemExit(f"pump '{model}' not in curve library. Have: {', '.join(sorted(curves))}. "
                             "Ask for the manufacturer curve sheet; never guess a curve.")
        self.model = model
        self.rows = {int(r): c["points"] for r, c in curves[model].items()}
        self.speeds = sorted(self.rows)
        self.rpm_min, self.rpm_max = 600, self.speeds[-1]
    def _from_row(self, r_meas, rpm, q, idx):
        pts = [(p[0], p[idx]) for p in self.rows[r_meas] if p[idx] is not None]
        k = rpm / r_meas
        return interp(pts, q / k) * (k ** (2 if idx == 1 else 3))
    def _blend(self, rpm, q, idx):
        sp = [r for r in self.speeds if any(p[idx] is not None for p in self.rows[r])]
        if not sp: return None
        if rpm <= sp[0]: return self._from_row(sp[0], rpm, q, idx)
        if rpm >= sp[-1]: return self._from_row(sp[-1], rpm, q, idx)
        for r1, r2 in zip(sp, sp[1:]):
            if r1 <= rpm <= r2:
                v1, v2 = self._from_row(r1, rpm, q, idx), self._from_row(r2, rpm, q, idx)
                return v1 + (v2 - v1) * (rpm - r1) / (r2 - r1)
    def head(self, rpm, q): return self._blend(rpm, q, 1)
    def watts(self, rpm, q): return self._blend(rpm, q, 2)
    def solve_rpm(self, q, tdh):
        lo, hi = self.rpm_min, self.rpm_max
        if self.head(hi, q) < tdh: return None              # pump cannot make it
        if self.head(lo, q) >= tdh: return lo
        for _ in range(60):
            mid = (lo+hi)/2
            if self.head(mid, q) >= tdh: hi = mid
            else: lo = mid
        return hi

def solve(sysd, curves):
    pump = Pump(curves, sysd["pump"])
    out = {"pump": pump.model, "modes": []}
    rate = float(sysd.get("rate_kwh", 0.14))
    annual_kwh = annual_cost = 0.0
    for m in sysd["modes"]:
        Q = float(m["gpm"]); hrs = float(m.get("hours_per_day", 0))
        fric = 0.0; warns = []; par = {}
        skip = set(m.get("closed", []))          # segment names closed in this mode (0 GPM)
        for s in sysd.get("segments", []):
            if s.get("name") in skip or s.get("closed"): continue
            q = float(s["gpm"]) if "gpm" in s else Q * float(s.get("gpm_frac", 1.0))
            qk = f"gpm_{m['name']}"
            if qk in s: q = float(s[qk])          # per-mode flow override
            if q <= 0: continue
            L = float(s.get("len_ft", 0)) + float(s.get("equiv_ft", 0)) + sum(
                fit_eq(f, s["d"]) * n for f, n in s.get("fittings", {}).items())
            h = hw(q, s["d"], L, float(s.get("C", 150.0)))  # C=120 corrugated vac hose
            ps = s.get("parallel_set")
            if ps:                                # parallel paths: system sees the MAX path
                par.setdefault(ps, {}); par[ps][s.get("path", s.get("name"))] = \
                    par[ps].get(s.get("path", s.get("name")), 0.0) + h
            else:
                fric += h
            v = vel(q, s["d"])
            lim = 6.0 if s.get("kind") == "suction" else 8.0
            if v > lim: warns.append(f'{s.get("name","segment")}: {v:.1f} fps > {lim:.0f} limit')
        for ps, paths in par.items(): fric += max(paths.values())
        equip = sum(comp_head(c, Q) for c in sysd.get("components", [])
                    if not c.get("modes") or m["name"] in c["modes"])
        tdh = (float(sysd.get("static_ft", 0)) + float(sysd.get("activation_psi", 0)) * 2.31
               + fric + equip)
        rpm = pump.solve_rpm(Q, tdh)
        w = pump.watts(rpm, Q) if rpm else None
        kwh = (w or 0) * hrs * 365 / 1000
        annual_kwh += kwh; annual_cost += kwh * rate
        out["modes"].append({"name": m["name"], "gpm": Q, "friction_ft": round(fric,2),
            "equipment_ft": round(equip,2), "tdh_ft": round(tdh,1),
            "rpm": round(rpm) if rpm else "UNREACHABLE", "watts": round(w) if w else None,
            "hours_per_day": hrs, "kwh_yr": round(kwh), "velocity_warnings": warns})
    out["annual_kwh"] = round(annual_kwh); out["annual_cost"] = round(annual_cost)
    out["rate_kwh"] = rate
    out["method"] = ("Hazen-Williams C=150; fitting equivalent lengths; component curves "
        "head=base*(Q/base_gpm)^exp; operating point and watts from the two digitized rpm "
        "rows bracketing the answer, affinity-mapped and blended (honors low-speed drive losses).")
    return out

if __name__ == "__main__":
    sysd = json.load(open(sys.argv[1]))
    cf = sys.argv[2] if len(sys.argv) > 2 else os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "..", "assets", "pump_curves.json")
    curves = json.load(open(cf))
    r = solve(sysd, curves)
    print(json.dumps(r, indent=1))
