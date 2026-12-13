"""Draws the ownership diagram: fixed L1/L2 folders, venture root, record kinds by owner, single-writer parts. Run: python3 engine/tools/draw_ownership_diagram.py"""
import subprocess, html, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), "SCAFFOLD_1_1_1_ownership_2026-12-12")
W, H = 2000, 1560
e = html.escape
o = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" font-family="DejaVu Sans, Arial, sans-serif">' % (W, H, W, H),
     '<defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#555"/></marker></defs>',
     '<rect width="100%" height="100%" fill="#ffffff"/>']
def text(x, y, t, size=24, anchor="start", color="#111", bold=False, mono=False):
    o.append('<text x="%d" y="%d" font-size="%d" fill="%s" text-anchor="%s"%s%s>%s</text>' % (x, y, size, color, anchor, ' font-weight="bold"' if bold else "", ' font-family="DejaVu Sans Mono, monospace"' if mono else "", e(t)))
def box(x, y, w, h, fill, stroke, dash=False, rx=12, sw=3):
    o.append('<rect x="%d" y="%d" width="%d" height="%d" rx="%d" fill="%s" stroke="%s" stroke-width="%d"%s/>' % (x, y, w, h, rx, fill, stroke, sw, ' stroke-dasharray="10 7"' if dash else ""))
def arrow(x1, y1, x2, y2):
    o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="#555" stroke-width="3" marker-end="url(#a)"/>' % (x1, y1, x2, y2))

text(40, 62, "Who owns a record, and who writes each part", 40, bold=True)
text(40, 106, "The L2 folder a record sits under is its owner. Venture-wide records sit at the venture root. Every part has exactly one writer process.", 26, color="#333")

# ---- panel A: venture root
box(40, 140, 600, 1280, "#fdf7fb", "#a97aa0")
text(64, 190, "venture/acme/   (venture root)", 30, bold=True)
box(64, 220, 552, 410, "#fff0dc", "#b35900")
text(84, 262, "venture.json", 28, bold=True, mono=True)
text(84, 296, "kind: venture-profile    owner: venture", 22, mono=True)
text(84, 326, "reserved name, venture root only", 21, color="#555")
parts = [("name", "text", "1.1.4.1"), ("legal_entity", "name, jurisdiction, form", "1.2.5"), ("industry", "{id, version pin}", "1.1.1.2")]
for i, (n, t, w) in enumerate(parts):
    y = 352 + i * 84
    box(84, y, 330, 68, "#ffffff", "#b35900", sw=2)
    text(98, y + 30, n, 24, bold=True, mono=True); text(98, y + 57, t, 19, color="#555")
    arrow(420, y + 34, 470, y + 34)
    box(474, y + 6, 124, 56, "#ffe3bf", "#b35900", sw=2, rx=28)
    text(536, y + 42, w, 24, anchor="middle", bold=True, mono=True)
text(84, 612, "one writer per part; anyone may read", 21, color="#6d3f00")
text(64, 676, "13 fixed L1 folders (one per PCF category)", 25, bold=True)
l1 = ["strategy 1", "products 2", "marketing-and-sales 3", "supply-chain 4", "service-delivery 5", "customer-service 6", "people 7", "technology 8", "finance 9", "assets 10", "risk-and-compliance 11", "external-relationships 12", "business-capabilities 13"]
for i, n in enumerate(l1):
    y = 696 + i * 52
    on = i == 0
    box(64, y, 552, 44, "#e3ecff" if on else "#f2f2f2", "#2f4fa0" if on else "#999", sw=3 if on else 2, rx=8)
    text(84, y + 30, n.rsplit(" ", 1)[0] + "/", 23, bold=on, mono=True); text(596, y + 30, "PCF " + n.rsplit(" ", 1)[1] + ("   holds records" if on else "   none yet"), 20, anchor="end", color="#333")
text(64, 1400, "A record directly in an L1 folder fails C25.", 21, color="#a03030")

# ---- panel B: strategy L2 folders
box(680, 140, 660, 1280, "#f7f9fc", "#4a67b3")
text(704, 190, "strategy/  (L1)  fixed L2 folders", 30, bold=True)
box(704, 220, 612, 760, "#e3ecff", "#2f4fa0", sw=4)
text(724, 262, "business-concept/", 28, bold=True, mono=True); text(1296, 262, "L2  PCF 1.1", 23, anchor="end", bold=True, color="#2f4fa0")
text(724, 296, "THE OWNER of every record below it", 23, bold=True, color="#2f4fa0")
box(724, 316, 572, 380, "#ffffff", "#2f4fa0", dash=True, sw=2)
text(744, 354, "Free below the L2 folder (the user's choice):", 22, bold=True)
for i, t in enumerate(["companies/stripe.json", "trends/...    segments/...    markets/...", "research/competitors/2026/stripe.json", "external-environment/...  optional L3", "any depth, any folder names", "comparison-dimensions.json", "jurisdictions.json", "baselines/1.1.1-v1.json"]):
    text(744, 392 + i * 36, t, 21, mono=True)
text(744, 678, "The checker reads each file's kind, not its folder.", 21, color="#2f4fa0")
text(724, 740, "Reserved names:", 22, bold=True)
for i, (a, b) in enumerate([("README.md", "any folder"), ("template.ts", "L2 or below; starter"), ("sealed.lock.json", "L2 root only"), ("public/", "venture root; reports")]):
    text(724, 778 + i * 36, a, 22, mono=True, bold=True); text(1000, 778 + i * 36, b, 20, color="#333")
text(724, 940, "Inside 1.1: PASS. Under 1.2: FAIL (C25).", 23, bold=True, color="#2d5e2d")
for i, (n, c, t) in enumerate([("business-strategy/", "1.2", "no records yet"), ("strategic-initiatives/", "1.3", "no records yet"), ("business-models/", "1.4", "no records yet")]):
    y = 1010 + i * 100
    box(704, y, 612, 84, "#f2f2f2", "#999")
    text(724, y + 36, n, 25, bold=True, mono=True); text(1296, y + 36, "L2  PCF " + c, 22, anchor="end", color="#333")
    text(724, y + 68, "README.md   " + t, 21, color="#555")
text(704, 1340, "Other L1 folders get their L2 folders when their", 21, color="#333")
text(704, 1370, "first record exists.", 21, color="#333")

# ---- panel C: record kinds by owner
box(1380, 140, 580, 1280, "#f5fbf5", "#4f8f4f")
text(1404, 190, "Records and their owners", 30, bold=True)
box(1404, 220, 532, 130, "#fff0dc", "#b35900", sw=2)
text(1424, 258, "owner: venture (1)", 24, bold=True); text(1424, 296, "venture-profile", 24, mono=True); text(1424, 330, "file: venture.json at the root", 20, color="#555")
box(1404, 370, 532, 690, "#e3ecff", "#2f4fa0", sw=2)
text(1424, 408, "owner: L2 1.1 business-concept (15)", 24, bold=True)
text(1424, 446, "in acme's folder (tenant records):", 21, color="#2f4fa0", bold=True)
for i, k in enumerate(["company-relationship", "trend-relationship", "segment-relationship", "market-analysis", "comparison-dimensions", "jurisdictions", "failures (error boundary)", "baseline (a pin manifest)"]):
    text(1444, 482 + i * 34, k, 22, mono=True)
text(1424, 768, "in Naive's catalog (folder has no rule):", 21, color="#2f4fa0", bold=True)
for i, k in enumerate(["company", "trend", "demographic-segment", "signals", "industry", "industry-regulation", "market", "person"]):
    text(1444, 802 + i * 34, k, 22, mono=True)
text(1424, 1056, "", 20)
box(1404, 1080, 532, 160, "#ffffff", "#4f8f4f", sw=2)
text(1424, 1118, "Defaults", 22, bold=True)
for i, t in enumerate(["reports stay owned by their L2 group", "2.1.1 product record: owner L2 2.1", "3.2.1 offering: owner L2 3.2"]):
    text(1424, 1154 + i * 34, t, 21)
text(1404, 1290, "Checks: C24 owner and single writer,", 21, color="#333")
text(1404, 1320, "C25 placement by owner.", 21, color="#333")
text(1404, 1360, "Venture-owned writers may sit in any L2 (1.1, 1.2).", 21, color="#333")
o.append('</svg>')
open(OUT + ".svg", "w").write("\n".join(o))
subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--screenshot=" + OUT + ".png", "--window-size=%d,%d" % (W, H), "file://" + OUT + ".svg"], check=True, capture_output=True)
print(OUT)
