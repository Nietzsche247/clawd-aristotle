import io, pathlib

CSS = """
:root{--ink:#0f172a;--ink2:#334155;--ink3:#64748b;--line:#dbe2ea;--bg:#fff;--panel:#f6f9fc;
--green:#0f8a5f;--greenbg:#e6f7f0;--blue:#1d5fd0;--bluebg:#e8f0fe;--orange:#c2620d;--orangebg:#fdf0e2;
--amber:#9a6a00;--amberbg:#fdf6e0;--teal:#0b7d78;--tealbg:#e2f5f4;--purple:#6b3fc4;--purplebg:#f0eafd;--slatebg:#eef2f7;}
*{box-sizing:border-box}html,body{margin:0;padding:0}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Helvetica,Arial,sans-serif;color:var(--ink);
background:#e8ecf1;font-size:9.6pt;line-height:1.4;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:8.5in;min-height:14in;margin:0 auto 18px;background:var(--bg);padding:.4in .45in .35in;box-shadow:0 2px 14px rgba(15,23,42,.14)}
.num{font-variant-numeric:tabular-nums;font-feature-settings:"tnum"}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2.5px solid var(--ink);padding-bottom:9px;margin-bottom:14px}
.hdr h1{font-size:16.5pt;margin:0 0 3px;letter-spacing:-.35px;font-weight:700}
.hdr .sub{font-size:8pt;color:var(--ink2);line-height:1.42}
.hdr .brand{text-align:right;font-size:8pt;color:var(--ink3);line-height:1.5;white-space:nowrap}
.hdr .brand b{display:block;font-size:10.5pt;color:var(--ink);letter-spacing:.3px}
.hdr .brand .url{color:var(--blue);font-weight:600}
.chip{display:inline-block;padding:2px 8px;border-radius:11px;font-size:7.6pt;font-weight:700;letter-spacing:.5px;text-transform:uppercase;vertical-align:middle}
.c-green{background:var(--greenbg);color:var(--green)}.c-blue{background:var(--bluebg);color:var(--blue)}
.c-orange{background:var(--orangebg);color:var(--orange)}.c-amber{background:var(--amberbg);color:var(--amber)}
.c-teal{background:var(--tealbg);color:var(--teal)}.c-purple{background:var(--purplebg);color:var(--purple)}
.c-slate{background:var(--slatebg);color:var(--ink2)}
.tiles{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;margin-bottom:14px}
.tile{border:1px solid var(--line);border-radius:6px;padding:6px 8px 7px;background:var(--panel)}
.tile .k{font-size:6.9pt;letter-spacing:.7px;text-transform:uppercase;color:var(--ink3);font-weight:700;margin-bottom:4px}
.tile .v{font-size:14.5pt;font-weight:700;letter-spacing:-.6px;line-height:1}
.tile .n{font-size:7.4pt;color:var(--ink3);margin-top:3px}
.tile.hi{background:var(--greenbg);border-color:#b9e5d2}.tile.hi .v{color:var(--green)}
.tile.acc{background:var(--bluebg);border-color:#c3d6f7}.tile.acc .v{color:var(--blue)}
.tile.warn{background:var(--amberbg);border-color:#eddda6}.tile.warn .v{color:var(--amber)}
.verdict{display:flex;align-items:center;gap:12px;border:1.5px solid #b9e5d2;background:var(--greenbg);border-radius:7px;padding:8px 12px;margin-bottom:11px}
.verdict .lbl{font-size:12.5pt;font-weight:700;color:var(--green);letter-spacing:-.2px;white-space:nowrap}
.verdict .txt{font-size:8.4pt;color:#14563f;line-height:1.4}
h2{font-size:9.6pt;margin:0 0 6px;letter-spacing:.5px;text-transform:uppercase;font-weight:700;display:flex;align-items:center;gap:7px}
h2 .badge{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:var(--ink);color:#fff;font-size:8pt;font-weight:700}
h2 .tail{margin-left:auto;font-size:8pt;font-weight:600;color:var(--ink3);text-transform:none;letter-spacing:0}
section{margin-bottom:9px;break-inside:avoid}
table{width:100%;border-collapse:collapse;font-size:8.1pt}
th{background:var(--ink);color:#fff;text-align:left;padding:4px 7px;font-size:7.1pt;letter-spacing:.55px;text-transform:uppercase;font-weight:700}
td{padding:2.9px 7px;border-bottom:1px solid var(--line)}
tr:nth-child(even) td{background:#fafcfe}
.r{text-align:right}.c{text-align:center}
tr.sum td{background:var(--slatebg)!important;font-weight:700;border-top:1.5px solid var(--ink3);border-bottom:1px solid var(--ink3)}
tr.net td{background:var(--bluebg)!important;color:var(--blue);font-weight:700;border-bottom:none}
tr.tot td{background:var(--greenbg)!important;color:var(--green);font-weight:700;font-size:10pt;border-bottom:none}
tr.grp td{background:var(--slatebg)!important;font-weight:700;font-size:7.6pt;letter-spacing:.6px;text-transform:uppercase;padding:4px 8px}
.muted{color:var(--ink3)}.mono{font-family:"SF Mono",Menlo,Consolas,monospace;font-size:8.2pt}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:11px}
.box{border:1px solid var(--line);border-radius:6px;padding:7px 10px;background:var(--panel)}
.box h3{margin:0 0 6px;font-size:8.4pt;text-transform:uppercase;letter-spacing:.6px;color:var(--ink2)}
.kv{display:flex;justify-content:space-between;padding:1.6px 0;font-size:8.1pt;border-bottom:1px dotted #dfe6ee}
.kv:last-child{border-bottom:none}.kv b{font-weight:700}
.note{border-left:3px solid var(--ink3);background:var(--panel);padding:7px 10px;font-size:7.9pt;color:var(--ink2);line-height:1.48;border-radius:0 5px 5px 0}
.note b{color:var(--ink)}
.note.warn{border-left-color:var(--amber);background:var(--amberbg);color:#6b4a00}
.note.warn b{color:#4a3300}
ul.tight{margin:3px 0 0;padding-left:15px;font-size:8pt;line-height:1.5;color:var(--ink2)}
ul.tight b{color:var(--ink)}
.exhibit{display:grid;grid-template-columns:.82fr 1fr;gap:13px;align-items:start}
.photo{border:1px solid var(--line);border-radius:6px;overflow:hidden;background:#111;display:flex;flex-direction:column;justify-content:space-between}
.photo img{width:auto;max-width:100%;max-height:4.4in;display:block;margin:0 auto}
.cap{font-size:7.4pt;color:var(--ink3);padding:5px 8px;background:var(--panel);border-top:1px solid var(--line)}
.dir{font-size:8.2pt;width:100%;border-collapse:collapse}
.dir th{font-size:7pt;padding:4px 6px}.dir td{padding:3px 6px}
.attrib{border:1.5px solid var(--ink);border-radius:6px;padding:9px 12px;background:var(--panel);font-size:7.9pt;line-height:1.48;color:var(--ink2)}
.attrib .t{font-size:8pt;font-weight:700;letter-spacing:.7px;text-transform:uppercase;color:var(--ink);margin-bottom:5px}
.attrib b{color:var(--ink)}
.attrib .url{color:var(--blue);font-weight:700}
.seal{width:58px;height:58px;flex:0 0 58px;margin-right:12px;opacity:.92}
.seal img{width:100%;display:block}
.seal-sm{width:44px;height:44px;flex:0 0 44px;opacity:.9}
.attrib-wrap{display:flex;gap:12px;align-items:flex-start}
.foot{border-top:1px solid var(--line);margin-top:16px;padding-top:8px;font-size:7.4pt;color:var(--ink3);display:flex;justify-content:space-between}
@media print{html,body{background:#fff;margin:0;padding:0}
.page{box-shadow:none;margin:0;padding:0;width:auto;max-width:none;min-height:0;height:auto;overflow:visible;break-inside:auto}
.page + .page{break-before:page;page-break-before:always}
.pb{break-before:page;page-break-before:always}
@page{size:legal;margin:.4in .45in}
section{break-inside:avoid;page-break-inside:avoid}
table,tr,.box,.attrib,.note,.verdict{break-inside:avoid;page-break-inside:avoid}
.foot{break-inside:avoid}}
"""

def b64(p): return pathlib.Path(p).read_text()

BRAND = """<div class="brand"><b>OMNI POOL BUILDERS &amp; DESIGN</b>
6640 N Oracle Rd, Ste 130<br>Tucson, AZ 85704<br>
<span class="url">omnipoolsaz.com</span><br>
<span style="color:#94a3b8">{date}</span></div>"""

SEAL = pathlib.Path('seal.b64').read_text()

def hdr(title, sub, date):
    return (f'<div class="hdr"><div class="seal"><img src="{SEAL}"></div>'
            f'<div style="flex:1"><h1>{title}</h1><div class="sub">{sub}</div></div>{BRAND.format(date=date)}</div>')

def hdr2(title, sub, page):
    return (f'<div class="hdr" style="border-bottom-width:1.5px;padding-bottom:7px;margin-bottom:13px">'
            f'<div class="seal seal-sm"><img src="{SEAL}"></div>'
            f'<div style="flex:1"><h1 style="font-size:12.5pt">{title}</h1><div class="sub">{sub}</div></div>'
            f'<div class="brand"><b>OMNI</b><span class="url">omnipoolsaz.com</span><br>'
            f'<span style="color:#94a3b8">{page}</span></div></div>')

def foot(l, n, tot):
    return f'<div class="foot"><span>{l}</span><span>Omni Pool Builders &amp; Design LLC · omnipoolsaz.com · Page {n} of {tot}</span></div>'

ATTRIB = """<section><h2><span class="badge">%(n)s</span> Preparation &amp; Review</h2>
<div class="attrib"><div class="attrib-wrap"><div class="seal" style="opacity:.85"><img src="%(seal)s"></div><div>
<div class="t">Method of Preparation</div>
Generated by the <b>Omni Pool Builders &amp; Design proprietary engineering platform</b> at <span class="url">omnipoolsaz.com</span>.
The platform resolves the property record from the site address, analyzes the submitted service-panel photographs to build the branch circuit
inventory, computes the dwelling demand under NEC Article 220 Part III with a NEC 220.82 cross-check, computes the pool equipment demand under
NEC 430.24 and Article 680, and sizes the feeder for ampacity, voltage drop, raceway fill, and equipment grounding.
<div style="height:6px"></div>
<div class="t">Review</div>
Calculation inputs, branch circuit classifications, and results reviewed and approved by <b>Omni Pool Builders &amp; Design management</b> prior to release.
<div style="height:6px"></div>
<div class="t">Scope</div>
Prepared from visual survey of the existing service equipment and the county property record. <b>Not a sealed engineering document.</b>
Final conductor sizing, voltage drop, GFCI protection, bonding, grounding, disconnects, and overcurrent protection per NEC Article 680,
manufacturer nameplate data, and Authority Having Jurisdiction requirements.
</div></div></div></section>"""


def build(cfg, out):
    p = []
    p.append(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{cfg["title"]}</title><style>{CSS}</style></head><body>')

    # ---------- PAGE 1 ----------
    p.append('<div class="page">')
    p.append(hdr('Electrical Load Analysis &amp; Pool Feeder Design', cfg['sub1'], cfg['date']))
    p.append('<div class="tiles">' + ''.join(
        f'<div class="tile {c}"><div class="k">{k}</div><div class="v num">{v}<span style="font-size:10pt">{u}</span></div><div class="n">{n}</div></div>'
        for k, v, u, n, c in cfg['tiles']) + '</div>')
    p.append(f'<div class="verdict"><div class="lbl">{cfg["verdict_lbl"]}</div><div class="txt">{cfg["verdict"]}</div></div>')
    p.append(cfg['sec_panel'])
    p.append(cfg['sec_inventory'])
    p.append(foot(cfg['footl'], 1, 4))
    p.append('</div>')

    # ---------- PAGE 2 ----------
    p.append('<div class="page pb">')
    p.append(hdr2('Load Calculations', cfg['sub2'], 'Continued from page 1'))
    p.append(cfg['sec_dwelling']); p.append(cfg['sec_pool']); p.append(cfg['sec_feeder'])
    p.append(foot(cfg['footl'], 2, 4))
    p.append('</div>')

    # ---------- PAGE 3 ----------
    p.append('<div class="page pb">')
    p.append(hdr2('Panel Schedule, Utilization &amp; Installation Requirements', cfg['sub2'], 'Continued from page 2'))
    p.append(cfg['sec_schedule']); p.append(cfg['sec_combined'])
    p.append(cfg['sec_nec680'])
    p.append(ATTRIB % {'n': cfg['attrib_n'], 'seal': SEAL})
    p.append(foot(cfg['footl'], 3, 4))
    p.append('</div>')

    # ---------- PAGE 4 ----------
    p.append('<div class="page pb">')
    p.append(hdr2('Service Panel Photograph Exhibit', cfg['sub2'], 'Continued from page 3'))
    p.append(cfg['sec_basis']); p.append(cfg['sec_exhibit'])
    p.append(foot(cfg['footl'], 4, 4))
    p.append('</div></body></html>')

    pathlib.Path(out).write_text(''.join(p))
    print(out, round(len(''.join(p)) / 1024), 'KB')
