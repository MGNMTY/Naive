"""Draws SCAFFOLD_1_1_1 diagram (SVG) from the real schema, then renders PNG with headless Chrome.
Run: python3 tools/draw_diagram.py   (needs node 24 for the schema read)"""
import json, os, subprocess, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = ROOT + "/SCAFFOLD_1_1_1_2026-12-12"
dump = subprocess.run(["node", "-e", ""], capture_output=True)  # node present check
js = '''
import { schemas } from "%s/functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/01-assess-the-external-environment/records/index.ts"
const out = schemas.map((s) => { const m = {}; let open = 0; for (const p of Object.values(s.properties)) { const w = typeof p.writer === "string" ? p.writer : "UNDEFINED"; m[w] = (m[w] ?? 0) + 1 } return { id: s.id, owner: typeof s.owner === "string" ? s.owner : "UNDEFINED", n: Object.keys(s.properties).length, writers: m, propsUndefined: !!s.propertiesUndefined } })
console.log(JSON.stringify(out))
''' % ROOT
open("/tmp/dump.ts", "w").write(js)
recs = json.loads(subprocess.run(["node", "/tmp/dump.ts"], capture_output=True, text=True, check=True).stdout)
W, H = 1900, 1640
e = html.escape
o = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" font-family="DejaVu Sans, Arial, sans-serif">' % (W, H, W, H),
     '<rect width="100%" height="100%" fill="#ffffff"/>']
def box(x, y, w, h, fill, stroke, lines, size=26, bold_first=True, dash=False):
    o.append('<rect x="%d" y="%d" width="%d" height="%d" rx="12" fill="%s" stroke="%s" stroke-width="3"%s/>' % (x, y, w, h, fill, stroke, ' stroke-dasharray="10 6"' if dash else ""))
    n = len(lines); lh = size + 10; y0 = y + (h - n * lh) / 2 + size
    for i, t in enumerate(lines):
        o.append('<text x="%d" y="%d" font-size="%d"%s fill="#111">%s</text>' % (x + 18, y0 + i * lh - 4, size, ' font-weight="bold"' if (i == 0 and bold_first) else "", e(t)))
def arrow(x1, y1, x2, y2):
    o.append('<path d="M%d %d L%d %d" stroke="#555" stroke-width="3" fill="none" marker-end="url(#a)"/>' % (x1, y1, x2, y2))
o.append('<defs><marker id="a" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0 0 L12 6 L0 12 z" fill="#555"/></marker></defs>')
o.append('<text x="40" y="60" font-size="40" font-weight="bold" fill="#111">1.1.1 scaffold: folders on the left, record - property - writer on the right</text>')
o.append('<text x="40" y="104" font-size="26" fill="#333">10 records, 68 properties, 11 elements and 1 platform writer. Each property has one writer or is UNDEFINED.</text>')
# left: folder tree (8 nodes)
o.append('<text x="40" y="168" font-size="30" font-weight="bold" fill="#111">Folder tree (schema files)</text>')
tree = [
 (0, "01-develop-vision-and-strategy/", "L1 function", "#eef3ff", "#4a67b3"),
 (1, "01-define-the-business-concept.../", "L2 process group", "#eef3ff", "#4a67b3"),
 (2, "01-assess-the-external-environment/", "L3 = 1.1.1: element.ts owns 7 records", "#dbe7ff", "#2f4fa0"),
 (3, "01...10-*.ts", "10 L4 activities: element.ts each", "#ffffff", "#4a67b3"),
 (3, "01.N1-*.ts", "1 L5 task, origin: naive", "#fff4d6", "#b08400"),
 (3, "records/", "10 record schemas (.ts), one per record", "#e3f6e3", "#2e7d32"),
 (3, "pointers.ts", "12 records one hop out, pointers only", "#f0f0f0", "#777"),
 (3, "platform-writers/signal-projector.ts", "platform code, flagged exception", "#f0f0f0", "#777"),
]
y = 190; prev = None
for lvl, name, sub, fill, stroke in tree:
    x = 40 + lvl * 40
    box(x, y, 700 - lvl * 40, 118, fill, stroke, [name, sub], size=26)
    y += 150
# right: records
o.append('<text x="760" y="168" font-size="30" font-weight="bold" fill="#111">Record, number of properties, writer x count</text>')
short = lambda w: w if w in ("UNDEFINED",) else ("projector" if w.startswith("platform") else w)
y = 190
for r in recs:
    ws = sorted(r["writers"].items(), key=lambda kv: [int(p) if p.isdigit() else 99 for p in kv[0].split(".")] if kv[0][0].isdigit() else [999])
    txt = "  ".join("%s x%d" % (short(k), v) for k, v in ws) if ws else "properties not known (gap P05)"
    undefined = r["owner"] == "UNDEFINED" or "UNDEFINED" in r["writers"] or r["propsUndefined"] or r["id"] == "UNDEFINED/market-analysis"
    plat = any(k.startswith("platform") for k in r["writers"])
    fill, stroke = ("#e3f6e3", "#2e7d32")
    if plat: fill, stroke = ("#f0f0f0", "#777")
    if undefined: fill, stroke = ("#ffe3d6", "#c0501a")
    owner = "owner " + r["owner"] if r["owner"] != "UNDEFINED" else "owner UNDEFINED"
    name = r["id"].split("/", 1)[1]
    box(760, y, 1100, 112, fill, stroke, ["%s   (%d %s, %s)" % (name, r["n"], "property" if r["n"] == 1 else "properties", owner), txt if len(txt) < 86 else txt[:txt.rfind("  ", 0, 86)], txt[txt.rfind("  ", 0, 86):].strip() if len(txt) >= 86 else ""] if len(txt) >= 86 else ["%s   (%d %s, %s)" % (name, r["n"], "property" if r["n"] == 1 else "properties", owner), txt], size=26)
    y += 126
# legend
ly = 1610
for lx, fl, st, tx in [(760, "#e3f6e3", "#2e7d32", "all writers known"), (1130, "#ffe3d6", "#c0501a", "has UNDEFINED"), (1450, "#f0f0f0", "#777", "platform code")]:
    o.append('<rect x="%d" y="1585" width="30" height="30" fill="%s" stroke="%s" stroke-width="3"/><text x="%d" y="1610" font-size="26" fill="#111">%s</text>' % (lx, fl, st, lx + 42, tx))
o.append('<text x="40" y="1550" font-size="26" fill="#333">Instance cell: unwritten, or written (value; null means none). UNDEFINED never appears in an instance.</text>')
o.append('</svg>')
open(OUT + ".svg", "w").write("\n".join(o))
subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--screenshot=" + OUT + ".png", "--window-size=%d,%d" % (W, H), "file://" + OUT + ".svg"], check=True, capture_output=True)
print("ok", OUT)
