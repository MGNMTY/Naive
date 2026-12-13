"""Draws the catalog vs tenant diagram for competitor. Run: python3 tools/draw_scope_diagram.py"""
import subprocess, html, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "SCAFFOLD_1_1_1_catalog_tenant_2026-12-12")
W, H = 1900, 1240
e = html.escape
o = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" font-family="DejaVu Sans, Arial, sans-serif">' % (W, H, W, H),
     '<rect width="100%" height="100%" fill="#ffffff"/>',
     '<defs><marker id="a" markerWidth="14" markerHeight="14" refX="11" refY="7" orient="auto"><path d="M0 0 L14 7 L0 14 z" fill="#444"/></marker></defs>']
def box(x, y, w, h, fill, stroke, title, lines, tsize=30, lsize=25):
    o.append('<rect x="%d" y="%d" width="%d" height="%d" rx="14" fill="%s" stroke="%s" stroke-width="3"/>' % (x, y, w, h, fill, stroke))
    o.append('<text x="%d" y="%d" font-size="%d" font-weight="bold" fill="#111">%s</text>' % (x + 22, y + 46, tsize, e(title)))
    for i, t in enumerate(lines):
        o.append('<text x="%d" y="%d" font-size="%d" fill="#111">%s</text>' % (x + 22, y + 90 + i * (lsize + 11), lsize, e(t)))
def path(d, dash=False):
    o.append('<path d="%s" stroke="#444" stroke-width="4" fill="none" marker-end="url(#a)"%s/>' % (d, ' stroke-dasharray="14 9"' if dash else ""))
def text(x, y, t, size=25, anchor="start", color="#222", bold=False):
    o.append('<text x="%d" y="%d" font-size="%d" fill="%s" text-anchor="%s"%s>%s</text>' % (x, y, size, color, anchor, ' font-weight="bold"' if bold else "", e(t)))

text(40, 62, "Catalog and tenant records, and export: competitor as the example", 40, bold=True, color="#111")
text(40, 106, "Naive runs all the code. Customers get written reports, and their harness reads their records.", 26, color="#333")

o.append('<rect x="40" y="140" width="1180" height="660" rx="18" fill="#f7f9fc" stroke="#9aa7bd" stroke-width="3"/>')
text(64, 184, "Naive (runs the code, owns the catalog)", 30, bold=True, color="#33415c")
box(80, 215, 480, 540, "#e3f6e3", "#2e7d32", "Catalog entity: competitor", [
    "key: id  (stripe)", "", "name, domain", "products[]", "strategy.positioning", "strategy.go_to_market",
    "strategy.target_customer", "key_people[], sources[]", "last_checked, next_move"])
text(102, 725, "11 properties, shared by all customers", 24, color="#2e7d32")
box(700, 215, 480, 540, "#fff4d6", "#b08400", "Tenant record: competitor", [
    "key: tenant + competitor id", "(acme, stripe)", "", "kind", "status, dropped_reason", "claims[]",
    "strategy.target_customers[]", "strategy.price_position"])
text(722, 725, "6 properties, one customer's view", 24, color="#8a6500")
path("M700 330 L566 330")
text(630, 250, "points", 22, anchor="middle")
text(630, 278, "to", 22, anchor="middle")

box(80, 840, 1100, 110, "#ffffff", "#555", "Written report (rendered by code from approved records)", [], tsize=28)
path("M300 755 L300 836")
path("M940 755 L940 836")

o.append('<rect x="1300" y="140" width="560" height="810" rx="18" fill="#fdf7fb" stroke="#a97aa0" stroke-width="3"/>')
text(1324, 184, "Customer (tenant acme)", 30, bold=True, color="#6b3d63")
box(1330, 215, 500, 140, "#ffffff", "#6b3d63", "Reports", ["reads the written reports"])
box(1330, 405, 500, 180, "#ffffff", "#6b3d63", "Harness (CLI / MCP)", ["reads its tenant records", "never gets the code"])
box(1330, 640, 500, 200, "#ffffff", "#6b3d63", "Export", ["tenant records and reports:", "always", "catalog fields: paying users"])

path("M1180 895 L1240 895 L1240 290 L1326 290")
text(1285, 240, "reports", 22, anchor="middle")
path("M1180 495 L1326 495")
text(1253, 478, "reads", 24, anchor="middle")
path("M80 560 L60 560 L60 1060 L1252 1060 L1252 760 L1326 760", dash=True)
text(700, 1045, "catalog copy, paying users only", 24)
path("M1180 660 L1212 660 L1212 800 L1326 800")
text(1226, 700, "export", 22, anchor="start")

text(40, 1140, "Split test: a property is tenant if its value depends on which customer asks; otherwise catalog.", 26, color="#333")
text(40, 1182, "Dashed arrow: export of a copy of catalog fields, paying users only. Solid arrows into Export: always allowed.", 26, color="#333")
text(40, 1224, "The export mechanism itself is not designed yet; the arrows show only what may be exported.", 26, color="#333")
o.append('</svg>')
open(OUT + ".svg", "w").write("\n".join(o))
subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--screenshot=" + OUT + ".png", "--window-size=%d,%d" % (W, H), "file://" + OUT + ".svg"], check=True, capture_output=True)
print(OUT)
