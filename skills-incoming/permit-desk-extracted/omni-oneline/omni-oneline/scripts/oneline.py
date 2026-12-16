#!/usr/bin/env python3
"""Omni one-line diagram generator v1.
Deterministic SVG layout from a JSON system spec: no hand drawing, no overlapping text by
construction (fixed label lanes + right-rail port labels). Two modes: homeowner, technical.
Physics from hydraulics-rules-v1: V = 0.4085 Q / d^2; Hazen-Williams friction; cube-law power.
"""
import json, math, sys, os, base64

_SEAL = None
def seal_b64():
    global _SEAL
    if _SEAL is not None: return _SEAL
    here = os.path.dirname(os.path.abspath(__file__))
    for p in (os.path.join(here, "..", "assets", "omni_seal_white.png"),
              os.path.join(here, "assets", "omni_seal_white.png"),
              os.path.join(here, "omni_seal_white.png"),
              "omni_seal_white.png", "seal_white_320.png"):
        if os.path.exists(p):
            _SEAL = base64.b64encode(open(p, "rb").read()).decode()
            return _SEAL
    _SEAL = ""
    return _SEAL

INK = "#16140E"; GOLD = "#C9A84C"; BONE = "#faf8f2"; CARD = "#f4f1e8"
GREEN = "#2f3b23"; PURPLE = "#6b2d5c"; BLUE = "#3b60b0"; MUTE = "#6b6656"; RED = "#a33"
GOLDP = "#c99312"; VACB = "#222"
def edge_style(seg):
    kind = seg.get("kind", "return")
    color = {"suction": BLUE, "return": GOLDP, "vac": VACB}.get(kind, GREEN)
    d = seg.get("d", 2.5)
    wdt = 6 if d >= 3 else (5 if d >= 2.4 else (4 if d >= 2.0 else 3))
    return color, wdt

def vel(q, d): return 0.4085 * q / (d * d)
def hw(q, d, L, C=150.0): return 0.2083 * (100.0/C)**1.852 * (q**1.852) / (d**4.8655) * (L/100.0)

def esc(s): return str(s).replace("&","&amp;").replace("<","&lt;").replace(">","&gt;")

class SVG:
    def __init__(self): self.b = []
    def add(self, s): self.b.append(s)
    def text(self, x, y, s, size=15, fill=INK, w="normal", anchor="start", style="", family="Helvetica, Arial"):
        self.add(f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}" style="{style}">{esc(s)}</text>')
    def line(self, x1,y1,x2,y2, stroke=GREEN, wdt=3, dash=""):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{wdt}"{d} stroke-linecap="round"/>')
    def rect(self, x,y,w,h, fill="none", stroke=INK, sw=1.5, rx=8):
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
    def circle(self, x,y,r, fill="none", stroke=INK, sw=2.5):
        self.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
    def arrow(self, x, y, ang, color):
        import math as _m
        a = _m.radians(ang)
        p = lambda dx, dy: f"{x + dx*_m.cos(a) - dy*_m.sin(a):.1f} {y + dx*_m.sin(a) + dy*_m.cos(a):.1f}"
        self.add(f'<path d="M {p(-9,-7)} L {p(9,0)} L {p(-9,7)} Z" fill="{color}"/>')

def pill(s, x, y, text, fill=CARD, stroke=MUTE, size=12.5, tcolor=INK, w="normal", sub=None):
    wpx = 7.2 * size/12.5 * max(len(text), len(sub or "") * 0.96) + 16
    hh = 42 if sub else 22
    s.rect(x - wpx/2, y - 15, wpx, hh, fill=fill, stroke=stroke, sw=1, rx=11)
    s.text(x, y, text, size=size, anchor="middle", fill=tcolor, w=w)
    if sub: s.text(x, y+19, sub, size=size-1, anchor="middle", fill=MUTE)
    return wpx

def icon(s, kind, x, y):
    if kind == "pump":
        s.circle(x, y, 26, fill="white", stroke=INK); s.add(f'<path d="M {x-8} {y-12} L {x+14} {y} L {x-8} {y+12} Z" fill="{INK}"/>')
    elif kind == "filter":
        s.rect(x-22, y-26, 44, 52, fill="white", stroke=MUTE, sw=2.5, rx=10)
        for dy in (-12, 0, 12): s.line(x-12, y+dy, x+12, y+dy, stroke=MUTE, wdt=2.5)
    elif kind == "heater":
        s.rect(x-22, y-26, 44, 52, fill="white", stroke=GOLD, sw=2.5, rx=10)
        s.add(f'<path d="M {x} {y-12} L {x+7} {y+10} L {x} {y+6} L {x-7} {y+10} Z" fill="{GOLD}"/>')
    elif kind == "valve":
        s.add(f'<path d="M {x} {y-16} L {x+16} {y} L {x} {y+16} L {x-16} {y} Z" fill="white" stroke="{INK}" stroke-width="2.5"/>')
    elif kind == "gearbox":
        s.circle(x, y, 34, fill="white", stroke=PURPLE, sw=3.5); s.circle(x, y, 12, stroke=PURPLE, sw=3)
    elif kind == "drain":
        s.circle(x, y, 22, fill="white", stroke=BLUE); s.line(x-12, y-5, x+12, y-5, stroke=BLUE, wdt=2.5); s.line(x-12, y+5, x+12, y+5, stroke=BLUE, wdt=2.5)
    elif kind == "skimmer":
        s.rect(x-20, y-14, 40, 28, fill="white", stroke=BLUE, sw=2.5, rx=4)
    elif kind == "head":
        s.add(f'<path d="M {x-14} {y+8} A 14 14 0 0 1 {x+14} {y+8} Z" fill="white" stroke="{PURPLE}" stroke-width="2.5"/>')
    elif kind == "saltcell":
        s.rect(x-26, y-13, 52, 26, fill="white", stroke=GREEN, sw=2.5, rx=13)
        s.text(x, y+5, "NaCl", size=11, anchor="middle", fill=GREEN, w="bold")
    elif kind == "checkvalve":
        s.add(f'<path d="M {x-14} {y-12} L {x-14} {y+12} L {x+14} {y} Z" fill="white" stroke="{INK}" stroke-width="2.5"/>')
        s.line(x+14, y-12, x+14, y+12, stroke=INK, wdt=2.5)
    elif kind == "eyeball":
        s.circle(x, y, 10, fill="white", stroke=GOLDP, sw=2.5); s.circle(x, y, 3.5, fill=GOLDP, stroke=GOLDP, sw=1)
    elif kind == "vacport":
        s.circle(x, y, 13, fill="white", stroke=VACB, sw=2.5)
        s.add(f'<path d="M {x-6} {y+4} Q {x} {y-8} {x+6} {y+4}" fill="none" stroke="{VACB}" stroke-width="2.5"/>')
    elif kind == "threeport":
        s.add(f'<path d="M {x} {y-16} L {x+16} {y} L {x} {y+16} L {x-16} {y} Z" fill="{VACB}" stroke="{VACB}"/>')
        s.text(x, y-24, "", size=10)
    elif kind == "wallreturn":
        s.circle(x, y, 11, fill="white", stroke=PURPLE, sw=2.5); s.line(x+11, y, x+24, y, stroke=PURPLE, wdt=2.5)
    elif kind == "flovis":
        s.circle(x, y, 20, fill="white", stroke=BLUE, sw=2.5)
        s.add(f'<path d="M {x-10} {y+8} A 13 13 0 0 1 {x+10} {y+8}" fill="none" stroke="{BLUE}" stroke-width="2.5"/>')
        s.line(x, y+6, x+7, y-7, stroke=BLUE, wdt=2.5)
    elif kind == "threeway":
        s.add(f'<path d="M {x} {y-16} L {x+16} {y} L {x} {y+16} L {x-16} {y} Z" fill="white" stroke="{PURPLE}" stroke-width="3"/>')
        s.line(x, y-16, x, y-30, stroke=PURPLE, wdt=3)
    elif kind == "jet":
        s.circle(x, y, 10, fill="white", stroke=RED, sw=2.5)
        for a in (-40, 0, 40):
            import math as _m
            s.line(x+10*_m.cos(_m.radians(a)), y-10*_m.sin(_m.radians(a)), x+20*_m.cos(_m.radians(a)), y-20*_m.sin(_m.radians(a)), stroke=RED, wdt=2)
    elif kind == "spillway":
        s.add(f'<path d="M {x-16} {y-10} L {x+16} {y-10}" stroke="{BLUE}" stroke-width="3" fill="none"/>')
        for dx in (-10, 0, 10):
            s.add(f'<path d="M {x+dx} {y-8} Q {x+dx+3} {y} {x+dx} {y+10}" stroke="{BLUE}" stroke-width="2" fill="none"/>')

def render(spec, mode="technical"):
    W = spec.get("W", 2200)
    tech = (mode == "technical")
    n_ports = len(spec.get("fan", {}).get("ports", []))
    fan_half = (92 * max(0, n_ports - 1)) / 2
    wo_rows = len(spec.get("whats_open", {}).get("rows", []))
    n_src = len(spec.get("sources", []))
    src_half = (175 * max(0, n_src - 1)) / 2
    wo_drop = int(max(200, src_half + 110))
    n_p2 = len(spec.get("fan2", {}).get("ports", []))
    fan2_need = (fan_half + 150 + 92 * max(0, n_p2 - 1) + 130) if n_p2 else 0
    if spec.get("aux_circuit"):
        fan2_need = fan_half + 150 + (92 * max(0, n_p2 - 1) + 120 if n_p2 else 0) + 300
    DH = int(520 + max(fan_half + 120, fan2_need, wo_drop + 96 + 34 * wo_rows + 60) + (92 if (tech and spec.get("elevations")) else 10))
    math_h = spec.get("math_h", 560) if tech else spec.get("math_h_homeowner", 470)
    H = 372 + DH + 110 + math_h + (290 if (tech and spec.get("tdh")) else 40) + (300 if spec.get("qualification") else 130)
    s = SVG()
    s.add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
    s.rect(0, 0, W, H, fill=BONE, stroke="none", rx=0)
    # masthead: Site Intelligence dark band with the Omni seal
    s.rect(0, 0, W, 214, fill="#171310", stroke="none", rx=0)
    s.rect(0, 214, W, 6, fill=GOLD, stroke="none", rx=0)
    sb = seal_b64()
    if sb:
        s.add(f'<image x="66" y="24" width="166" height="166" href="data:image/png;base64,{sb}"/>')
    tx0 = 280 if sb else 84
    s.text(tx0, 84, "SITE INTELLIGENCE  ·  " + spec.get("brand", "HYDROSPEC"), size=34, w="bold",
           fill="#f2ede1", style="letter-spacing:5px")
    s.text(tx0, 128, f'{spec.get("doc_kind", "One-Line Hydraulic Field Sheet")}  ·  {spec.get("sheet_id", "Field Sheet")}',
           size=20, fill="#ddd5c2")
    s.text(tx0, 160, f'Prepared by Omni Pool Builders & Design  ·  omnipoolsaz.com  ·  {spec.get("date", "2026-08-26")}',
           size=15.5, fill="#a89f8c")
    tag = "TECHNICAL SHEET" if mode == "technical" else "HOMEOWNER SHEET"
    s.text(W-70, 84, tag, size=18, fill=GOLD, anchor="end", w="bold", style="letter-spacing:3px")
    ver = spec.get("verified", False)
    if ver == "standard":
        s.text(W-70, 116, "STANDARD BUILD GEOMETRY · VERIFY AT STARTUP", size=14.5, fill="#9dbb7a", anchor="end", w="bold", style="letter-spacing:2px")
    elif not ver:
        s.text(W-70, 116, "DRAFT · NUMBERS NOT YET VERIFIED", size=14.5, fill="#e2705d", anchor="end", w="bold", style="letter-spacing:2px")
    oi_prefix = "open: " if not ver else ""
    oi_color = "#c98a5a" if not ver else "#a89f8c"
    for k, oi in enumerate(spec.get("open_items", [])[:3]):
        s.text(W-70, 141 + 19*k, oi_prefix + oi, size=12.5, fill=oi_color, anchor="end")
    s.text(70, 300, spec["title"], size=44, w="bold")
    s.text(70, 338, spec["subtitle"], size=19, fill=MUTE)

    # diagram card
    DX, DY, DW = 70, 372, W-140
    s.rect(DX, DY, DW, DH, fill="white", stroke="#ddd8ca", sw=2, rx=14)

    trunk_y = DY + 520
    nodes = spec["trunk"]
    xs = {}
    x = DX + (430 if spec.get("sources") else 120)
    gaps = spec.get("trunk_gap", 250)
    for n in nodes:
        xs[n["id"]] = x
        x += n.get("gap", gaps)
    gx = xs[nodes[-1]["id"]]

    # trunk edges with labels above (alternating two lanes to avoid collisions)
    two_line = any(n.get("edge", {}).get("fit") for n in nodes)
    lanes = [trunk_y - 84, trunk_y - 152] if two_line else [trunk_y - 78, trunk_y - 120]
    for i in range(len(nodes)-1):
        a, b = nodes[i], nodes[i+1]
        x1, x2 = xs[a["id"]], xs[b["id"]]
        seg = a.get("edge", {})
        if seg.get("suction") and "kind" not in seg: seg["kind"] = "suction"
        color, ew = edge_style(seg)
        s.line(x1+36, trunk_y, x2-36, trunk_y, stroke=color, wdt=ew)
        s.arrow((x1+x2)/2 + 60, trunk_y, 0, color)
        if seg and mode == "technical":
            q, d, L = seg.get("gpm"), seg.get("d"), seg.get("len_ft")
            parts = []
            if d: parts.append(f'{seg.get("nominal","?")} pipe')
            if L: parts.append(f'{L} ft')
            if q is not None: parts.append(f'{q} GPM')
            if q and d:
                v = vel(q, d); parts.append(f'{v:.1f} fps')
            label = "  ·  ".join(parts)
            ly = lanes[i % 2]
            sub = seg.get("fit")
            pill(s, (x1+x2)/2, ly, label, fill=CARD, stroke="#c9c3b4", size=13, sub=sub)
            s.line((x1+x2)/2, ly+(29 if sub else 8), (x1+x2)/2, trunk_y-10, stroke="#c9c3b4", wdt=1)
            if seg.get("meter"):
                mx = (x1+x2)/2 - 70
                s.line(mx, trunk_y-2, mx, trunk_y-30, stroke=INK, wdt=2)
                s.add(f'<path d="M {mx} {trunk_y-30} L {mx+22} {trunk_y-24} L {mx} {trunk_y-18} Z" fill="{INK}"/>')
            if q and d and ((seg.get("kind")=="suction" and vel(q,d) > 6.0) or (seg.get("kind")!="suction" and vel(q,d) > 8.0)):
                pill(s, (x1+x2)/2, ly-28, "VELOCITY OVER LIMIT", fill="#fbeaea", stroke=RED, size=12, tcolor=RED, w="bold")
        elif seg and mode == "homeowner" and seg.get("gpm") is not None:
            pill(s, (x1+x2)/2, lanes[i % 2], f'{seg["gpm"]} GPM', size=13)
            s.line((x1+x2)/2, lanes[i%2]+8, (x1+x2)/2, trunk_y-10, stroke="#c9c3b4", wdt=1)

    # trunk nodes + labels below in two alternating lanes
    nl = [trunk_y + 70, trunk_y + 122]
    for i, n in enumerate(nodes):
        if n.get("bypass"):   # service bypass loop over the node (normally closed)
            bx_ = xs[n["id"]]
            s.line(bx_-56, trunk_y-8, bx_-56, trunk_y-44, stroke=MUTE, wdt=3, dash="7 6")
            s.line(bx_-56, trunk_y-44, bx_+56, trunk_y-44, stroke=MUTE, wdt=3, dash="7 6")
            s.line(bx_+56, trunk_y-44, bx_+56, trunk_y-8, stroke=MUTE, wdt=3, dash="7 6")
            s.add(f'<path d="M {bx_} {trunk_y-53} L {bx_+9} {trunk_y-44} L {bx_} {trunk_y-35} L {bx_-9} {trunk_y-44} Z" fill="white" stroke="{MUTE}" stroke-width="2"/>')
            s.text(bx_+16, trunk_y-49, "bypass", size=11.5, fill=MUTE)
        icon(s, n["kind"], xs[n["id"]], trunk_y)
        yy = nl[i % 2]
        s.text(xs[n["id"]], yy, n["name"], size=17, w="bold", anchor="middle")
        if n.get("note"):
            s.text(xs[n["id"]], yy+22, n["note"], size=13.5, fill=MUTE, anchor="middle")
        if n.get("note2") and mode == "technical":
            s.text(xs[n["id"]], yy+42, n["note2"], size=13.5, fill=MUTE, anchor="middle")

    # sources rail: left column of source nodes feeding the FIRST trunk node (e.g. 3-port valve)
    srcs = spec.get("sources")
    if srcs:
        fx = xs[nodes[0]["id"]]
        n_s = len(srcs)
        slot = 175
        top0 = trunk_y - slot*(n_s-1)/2
        pys = [top0 + i*slot for i in range(n_s)]
        x0 = DX + 130
        for i, p in enumerate(srcs):
            py = pys[i]
            e = p.get("edge", {})
            color, ew = edge_style(e)
            closed = p.get("closed") or e.get("closed")
            dash = "9 8" if closed else ""
            if closed: color = MUTE
            if "to_source" in p:
                # feeds another source node (e.g. main drain into the skimmer body)
                ty = pys[p["to_source"]]
                y1, y2 = (py - 26, ty + 20) if ty < py else (py + 26, ty - 20)
                s.line(x0, y1, x0, y2, stroke=color, wdt=ew, dash=dash)
                midy = (y1 + y2) / 2
                if p.get("valve"):
                    s.add(f'<path d="M {x0} {midy-11} L {x0+11} {midy} L {x0} {midy+11} L {x0-11} {midy} Z" fill="white" stroke="{color}" stroke-width="2.5"/>')
            else:
                s.line(x0+30, py, fx-30, trunk_y + (py-trunk_y)*0.12, stroke=color, wdt=ew, dash=dash)
                if not closed:
                    s.arrow((x0+fx)/2, (py + trunk_y + (py-trunk_y)*0.12)/2, math.degrees(math.atan2((trunk_y + (py-trunk_y)*0.12)-py, (fx-30)-(x0+30))), color)
            icon(s, p.get("icon","drain"), x0, py)
            det = p.get("note","")
            if mode == "technical" and e and e.get("gpm") is not None and e.get("d"):
                v = vel(e["gpm"], e["d"])
                det = f'{e.get("nominal","")} · {e.get("gpm","")} GPM · {v:.1f} fps'
            d2 = p.get("note2") if mode == "technical" else p.get("note2_home")
            linked = any(q.get("to_source") == i for q in srcs)
            if linked:   # a link arrives below this node: stack labels ABOVE the icon
                if d2: s.text(x0, py-32, d2, size=12, fill=MUTE, anchor="middle")
                if det: s.text(x0, py-50, det, size=12.5, fill=MUTE, anchor="middle")
                s.text(x0, py-70, p["name"], size=15.5, w="bold", anchor="middle")
            else:
                s.text(x0, py+44, p["name"], size=15.5, w="bold", anchor="middle")
                if det: s.text(x0, py+64, det, size=12.5, fill=MUTE, anchor="middle")
                if d2: s.text(x0, py+82, d2, size=12, fill=MUTE, anchor="middle")
                vn = p.get("valve_note") if mode == "technical" else p.get("valve_note_home", p.get("valve_note"))
                if "to_source" in p and vn:
                    vy = py + (102 if d2 else 84)
                    for k, ln in enumerate(str(vn).split("\n")):
                        s.text(x0, vy + 17*k, ln, size=12.5, fill=(RED if closed else MUTE),
                               w=("bold" if k == 0 else "normal"), anchor="middle")

    # skimmer branch (up from tee)
    br = spec.get("skimmer_branch")
    if br:
        tx = xs[br["attach"]]
        top = DY + 210
        bc, bw = edge_style(br.get("edge", {"kind": "return"}))
        s.line(tx, trunk_y-16, tx, top+40, stroke=bc, wdt=bw)
        s.add(f'<path d="M {tx-7} {top+52} L {tx} {top+36} L {tx+7} {top+52} Z" fill="{bc}"/>')
        icon(s, br.get("icon", "skimmer"), tx, top)
        s.text(tx+34, top-2, br["name"], size=17, w="bold", fill=BLUE)
        s.text(tx+34, top+20, br["note"], size=13.5, fill=MUTE)
        if br.get("note2"): s.text(tx+34, top+40, br["note2"], size=13, fill=PURPLE, w="bold")
        if br.get("meter"):
            my_ = trunk_y - 60
            s.line(tx+2, my_, tx+2, my_-26, stroke=INK, wdt=2)
            s.add(f'<path d="M {tx+2} {my_-26} L {tx+24} {my_-20} L {tx+2} {my_-14} Z" fill="{INK}"/>')
        if mode == "technical" and br.get("edge"):
            e = br["edge"]; v = vel(e["gpm"], e["d"])
            pill(s, tx, top + 90, f'{e["nominal"]} pipe  ·  {e["len_ft"]} ft  ·  {e["gpm"]} GPM  ·  {v:.1f} fps', size=13, sub=e.get("fit"))

    # gearbox fan: right rail of ports, labels in fixed slots (never overlap)
    fan = spec.get("fan")
    if fan:
        s.text(gx+40, trunk_y+196, fan["name"], size=18, w="bold", fill=PURPLE, anchor="middle")
        s.text(gx+40, trunk_y+220, fan["note"], size=13.5, fill=MUTE, anchor="middle")
        rail_x = min(gx + 340, W - 380)
        n_ports = len(fan["ports"])
        slot_h = 92
        top_y = trunk_y - slot_h * (n_ports-1) / 2
        for i, p in enumerate(fan["ports"]):
            py = top_y + i*slot_h
            pc, pw = edge_style(p.get("edge", {"kind": "return", "d": 1.5}))
            s.line(gx+30, trunk_y + (py-trunk_y)*0.28, rail_x-46, py, stroke=pc, wdt=pw)
            s.arrow((gx+30+rail_x-46)/2, (trunk_y + (py-trunk_y)*0.28 + py)/2, math.degrees(math.atan2(py-(trunk_y+(py-trunk_y)*0.28), (rail_x-46)-(gx+30))), pc)
            icon(s, p.get("icon","head"), rail_x-24, py)
            s.text(rail_x+8, py-6, p["name"], size=16, w="bold")
            det = p.get("note","")
            if mode == "technical" and p.get("edge"):
                e = p["edge"]; v = vel(e["gpm"], e["d"])
                det = f'{e["nominal"]} pipe · {e["gpm"]} GPM open · {v:.1f} fps'
            s.text(rail_x+8, py+14, det, size=13, fill=MUTE)

    # second valve fan (e.g. spa infloor valve): ports rail below-right of its attach node
    f2 = spec.get("fan2")
    if f2:
        ax = xs[f2["attach"]]
        n2 = len(f2["ports"])
        r2x = min(ax + 340, W - 380)
        base_y = trunk_y + fan_half + 150
        icon(s, f2.get("icon", "threeway"), ax, base_y - 60)
        s.line(ax, trunk_y + 24, ax, trunk_y + 46, stroke=GOLDP, wdt=4)   # stub, then gap for the node labels
        s.line(ax, trunk_y + 118, ax, base_y - 84, stroke=GOLDP, wdt=4)
        s.add(f'<path d="M {ax-7} {base_y-96} L {ax} {base_y-82} L {ax+7} {base_y-96} Z" fill="{GOLDP}"/>')
        s.text(ax-24, base_y - 66, f2["name"], size=17, w="bold", fill=PURPLE, anchor="end")
        s.text(ax-24, base_y - 44, f2.get("note",""), size=13, fill=MUTE, anchor="end")
        for i, p in enumerate(f2["ports"]):
            py = base_y + i * 92
            pc, pw = edge_style(p.get("edge", {"kind": "return", "d": 2.0}))
            if p.get("dashed"): pc = MUTE
            s.line(ax+16, base_y - 48, r2x - 46, py, stroke=pc, wdt=pw, dash=("9 8" if p.get("dashed") else ""))
            s.arrow((ax + r2x)/2, (base_y - 48 + py)/2 + 4, math.degrees(math.atan2(py - (base_y-48), (r2x-46) - (ax+16))), pc)
            icon(s, p.get("icon","head"), r2x - 24, py)
            s.text(r2x + 8, py - 6, p["name"], size=16, w="bold")
            det = p.get("note","")
            if mode == "technical" and p.get("edge"):
                e = p["edge"]; v = vel(e["gpm"], e["d"])
                det = f'{e["nominal"]} pipe · {e["gpm"]} GPM open · {v:.1f} fps'
            s.text(r2x + 8, py + 14, det, size=13, fill=MUTE)

    # shared callout (e.g. floor head requirement), top-right
    co = spec.get("callout")
    if co:
        cw = max(340, int(max(len(ln) for ln in co["lines"]) * 7.3) + 44)
        ch = 30 + 26*len(co["lines"]) + 16
        cx0, cy0 = DX + DW - cw - 40, DY + 40
        s.rect(cx0, cy0, cw, ch, fill="#fdf9ee", stroke=GOLD, sw=2, rx=10)
        yy = cy0 + 30
        for i, ln in enumerate(co["lines"]):
            s.text(cx0+cw/2, yy, ln, size=14.5, anchor="middle", w="bold" if i==0 else "normal", fill=INK if i==0 else MUTE)
            yy += 26

    # aux circuit: a separate pump loop (e.g. spa jets), drawn as its own chain bottom-right
    aux = spec.get("aux_circuit")
    if aux:
        n2a = len(spec.get("fan2", {}).get("ports", []))
        aux_y = trunk_y + fan_half + 150 + (92 * max(0, n2a - 1) + 120 if n2a else 0) + 60
        ax0 = W - 1040
        s.text(ax0, aux_y - 44, aux["label"], size=17, w="bold", fill=RED)
        if aux.get("note"): s.text(ax0, aux_y - 22, aux["note"], size=13, fill=MUTE)
        x = ax0 + 60
        for i, it in enumerate(aux["items"]):
            icon(s, it[0], x, aux_y + 40)
            s.text(x, aux_y + 86, it[1], size=14, anchor="middle", w="bold")
            if len(it) > 2 and it[2]: s.text(x, aux_y + 104, it[2], size=12.5, fill=MUTE, anchor="middle")
            if i < len(aux["items"]) - 1:
                s.line(x + 46, aux_y + 40, x + 244, aux_y + 40, stroke=RED, wdt=3)
                s.arrow(x + 150, aux_y + 40, 0, RED)
            x += 290

    # elevation strip (technical)
    if mode == "technical" and spec.get("elevations"):
        ey = DY + DH - 96
        s.text(DX+40, ey, "ELEVATIONS", size=14, w="bold", fill=MUTE, style="letter-spacing:2px")
        import textwrap as _twe
        _ev_chars = int((DW - 80) / 7.6)
        for _k, _ln in enumerate(_twe.wrap(spec["elevations"], _ev_chars)[:2]):
            s.text(DX+40, ey+26+22*_k, _ln, size=14.5, fill=INK)

    # what's open callout
    wo = spec.get("whats_open")
    if wo:
        bx, by, bw = DX+40, trunk_y+wo_drop, 560
        bh = 96 + 34*len(wo["rows"])
        s.rect(bx, by, bw, bh, fill=CARD, stroke="#c9c3b4", sw=1.5, rx=10)
        s.text(bx+bw/2, by+36, "WHAT IS OPEN RIGHT NOW?", size=17, w="bold", anchor="middle")
        yy = by + 72
        for r in wo["rows"]:
            s.text(bx+24, yy, r[0], size=15)
            s.text(bx+bw-24, yy, r[1], size=15, anchor="end", w="bold")
            yy += 34
        s.line(bx+24, yy-16, bx+bw-24, yy-16, stroke=INK, wdt=2)
        s.text(bx+24, yy+12, wo["total_label"], size=16, w="bold")
        s.text(bx+bw-24, yy+12, wo["total"], size=17, anchor="end", w="bold", fill=PURPLE)

    # legend
    ly = DY + DH + 46
    s.text(DX, ly, "LEGEND", size=14, w="bold", fill=MUTE, style="letter-spacing:2px")
    lx = DX + 120
    for kind, name in spec["legend"]:
        icon(s, kind, lx, ly-6)
        s.text(lx+48, ly, name, size=14)
        lx += 56 + 9*len(name) + 60

    # math footer
    my = ly + 60
    s.rect(DX, my, DW, math_h, fill="white", stroke=GOLD, sw=2.5, rx=14)
    s.text(W/2, my+48, "THE FULL MATH, WORKED", size=22, w="bold", anchor="middle", style="letter-spacing:4px")
    colw = DW/3
    math_cols = spec.get("math_homeowner") if (not tech and spec.get("math_homeowner")) else spec["math"]
    for ci, col in enumerate(math_cols):
        cx = DX + colw*ci + 44
        s.circle(cx+3, my+96, 15, fill=INK, stroke=INK); s.text(cx+3, my+102, str(ci+1), size=16, fill="white", anchor="middle", w="bold")
        s.text(cx+30, my+102, col["title"], size=19, w="bold")
        yy = my + 138
        for ln in col["lines"]:
            if ln[0] == "p":
                for chunk in ln[1].split("\n"):
                    s.text(cx, yy, chunk, size=14.5, fill=MUTE); yy += 22
                yy += 4
            elif ln[0] == "eq":
                s.text(cx, yy, ln[1], size=15.5); s.text(cx+colw-96, yy, ln[2], size=15.5, anchor="end", w="bold"); yy += 30
            elif ln[0] == "hero":
                s.line(cx, yy-12, cx+colw-96, yy-12, stroke=INK, wdt=2); yy += 14
                s.text(cx, yy+6, ln[1], size=17, w="bold"); s.text(cx+colw-96, yy+8, ln[2], size=24, anchor="end", w="bold", fill=PURPLE, family="Georgia, serif"); yy += 44
        if ci < 2: s.line(DX+colw*(ci+1), my+70, DX+colw*(ci+1), my+spec.get("math_h",560)-30, stroke="#e4dfd2", wdt=1.5)

    # TDH strip (technical only)
    if mode == "technical" and spec.get("tdh"):
        ty = my + math_h + 40
        t = spec["tdh"]
        import textwrap as _twn
        n_note = len(_twn.wrap(t["note"], int((DW - 80) / 7.1))[:3])
        s.rect(DX, ty, DW, 168 + 22 * n_note, fill=CARD, stroke="#c9c3b4", sw=1.5, rx=12)
        s.text(DX+40, ty+42, "TDH AT THIS OPERATING POINT (engineer's row)", size=17, w="bold")
        colw2 = (DW-80)/len(t["cols"])
        for i, c in enumerate(t["cols"]):
            s.text(DX+40+colw2*i, ty+86, c[0], size=13.5, fill=MUTE)
            s.text(DX+40+colw2*i, ty+114, c[1], size=18, w="bold")
        import textwrap as _tw
        nchars = int((DW - 80) / 7.1)
        for k, ln in enumerate(_tw.wrap(t["note"], nchars)[:3]):
            s.text(DX+40, ty+158+22*k, ln, size=13.5, fill=MUTE)
        fy = ty + 230 + (22 * max(0, len(_tw.wrap(t["note"], nchars)[:3]) - 1))
    else:
        fy = my + math_h + 40

    s.text(W/2, fy+16, spec["tagline"], size=26, w="bold", anchor="middle", family="Georgia, serif")
    import textwrap as _tw2
    fchars = int((W - 260) / 7.4)
    ftext = (spec.get("footnote_homeowner") if (not tech and spec.get("footnote_homeowner")) else spec["footnote"])
    fl = _tw2.wrap(ftext, fchars)[:2]
    for k, ln in enumerate(fl):
        s.text(W/2, fy+52+21*k, ln, size=14.5, fill=MUTE, anchor="middle")

    # engineering qualification block (heating-report style basis paragraph)
    q = spec.get("qualification")
    if q:
        qy = fy + 52 + 21*len(fl) + 34
        s.line(90, qy-18, W-90, qy-18, stroke="#ddd8ca", wdt=1.5)
        for k, ln in enumerate(_tw2.wrap(q, int((W - 180) / 6.55))[:5]):
            s.text(90, qy + 20*k, ln, size=13, fill=MUTE)
    s.add("</svg>")
    return "\n".join(s.b)

if __name__ == "__main__":
    spec = json.load(open(sys.argv[1]))
    mode = sys.argv[2] if len(sys.argv) > 2 else "technical"
    out = sys.argv[3] if len(sys.argv) > 3 else f"oneline_{mode}.svg"
    open(out, "w").write(render(spec, mode))
    print("wrote", out)
