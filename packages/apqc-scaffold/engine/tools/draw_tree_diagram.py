"""Draws the customer's venture tree (as of section 20, conventions). Run: python3 engine/tools/draw_tree_diagram.py"""
import subprocess, html, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), "SCAFFOLD_1_1_1_tree_2026-12-12")
W, H = 2000, 1900
e = html.escape
o = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" font-family="DejaVu Sans, Arial, sans-serif">' % (W, H, W, H),
     '<rect width="100%" height="100%" fill="#ffffff"/>']
def text(x, y, t, size=25, anchor="start", color="#111", bold=False, mono=False):
    o.append('<text x="%d" y="%d" font-size="%d" fill="%s" text-anchor="%s"%s%s>%s</text>' % (x, y, size, color, anchor, ' font-weight="bold"' if bold else "", ' font-family="DejaVu Sans Mono, monospace" xml:space="preserve"' if mono else "", e(t)))

text(40, 62, "The venture tree the customer receives: venture/acme/", 38, bold=True)
text(40, 104, "Package @ventures/acme. Records are plain JSON; code only under reserved names (Next.js names, Effect behaviour); reports go to public/.", 24, color="#333")

# left: the 13 L1 categories, built or not
o.append('<rect x="40" y="140" width="760" height="1720" rx="18" fill="#fdf7fb" stroke="#a97aa0" stroke-width="3"/>')
text(64, 190, "The 13 PCF categories (L1)", 32, bold=True)
text(64, 228, "A folder is built once its README.md exists.", 23, color="#333")
text(64, 260, "No folder = not built yet: proxy.ts refuses writes.", 23, color="#333")
fns = [("strategy", "1  Vision and Strategy", True), ("products", "2  Products and Services", False), ("marketing-and-sales", "3  Market and Sell", False),
       ("supply-chain", "4  Supply Chain", False), ("service-delivery", "5  Deliver Services", False), ("customer-service", "6  Customer Service", False),
       ("people", "7  Human Resources", False), ("technology", "8  Information Technology", False), ("finance", "9  Financial Resources", False),
       ("assets", "10  Assets", False), ("risk-and-compliance", "11  Risk, Compliance, Resiliency", False), ("external-relationships", "12  External Relationships", False),
       ("business-capabilities", "13  Business Capabilities", False)]
y = 296
for slug, label, built in fns:
    o.append('<rect x="64" y="%d" width="712" height="104" rx="10" fill="%s" stroke="%s" stroke-width="3"%s/>' % (y, "#e3ecff" if built else "#f6f6f6", "#2f4fa0" if built else "#aaa", "" if built else ' stroke-dasharray="10 8"'))
    text(84, y + 42, slug + "/", 27, bold=True, mono=True, color="#111" if built else "#777")
    text(84, y + 80, "PCF " + label + ("   built; holds L2 1.1 records" if built else "   not built yet"), 22, color="#333" if built else "#777")
    y += 118

# right: the venture root and strategy/ expanded
o.append('<rect x="840" y="140" width="1120" height="1720" rx="18" fill="#f7f9fc" stroke="#4a67b3" stroke-width="3"/>')
text(864, 190, "venture/acme/ expanded", 32, bold=True)
lines = [
    (0, "README.md  package.json  tsconfig.json", "#111"),
    (0, ".gitignore  .env.example          secrets: names only", "#7a4b00"),
    (0, "naive.config.ts  instrumentation.ts  proxy.ts", "#1d6b3a"),
    (0, "global-error.ts  layout.ts  sitemap.ts  robots.ts", "#1d6b3a"),
    (0, "venture.json                      venture profile", "#111"),
    (0, "public/  README.md                sealed snapshots", "#6a3d9a"),
    (0, "strategy/                         L1  PCF 1", "#111"),
    (1, "README.md", "#111"),
    (1, "business-concept/                 L2  PCF 1.1 (owner)", "#111"),
    (2, "README.md  layout.ts  error.ts  route.ts", "#1d6b3a"),
    (2, "companies/", "#111"),
    (3, "README.md  stripe.json", "#111"),
    (3, "template.ts  report.ts  loading.ts", "#1d6b3a"),
    (2, "trends/  segments/  markets/", "#111"),
    (3, "README.md  <slug>.json  template.ts", "#1d6b3a"),
    (2, "baselines/", "#111"),
    (3, "README.md  1.1.1-v1.json  template.ts", "#1d6b3a"),
    (2, "comparison-dimensions.json        venture-wide", "#111"),
    (2, "jurisdictions.json                venture-wide", "#111"),
    (2, "failures.json                     error boundary", "#b00020"),
    (2, "sealed.lock.json                  L2 root only", "#111"),
    (2, "_drafts/  notes.md                private, ignored", "#777"),
    (1, "business-strategy/      L2 1.2  README.md", "#111"),
    (1, "strategic-initiatives/  L2 1.3  README.md", "#111"),
    (1, "business-models/        L2 1.4  README.md", "#111"),
]
for i, (d, t, c) in enumerate(lines):
    text(870 + d * 34, 246 + i * 38, t, 24, mono=True, color=c)
ly = 246 + len(lines) * 38 + 30
legend = [("#1d6b3a", "green: reserved code files (each satisfies a type; tsc checks it)"), ("#6a3d9a", "purple: public/, the only place rendered reports are saved"),
          ("#b00020", "red: failures record, written only by the error boundary"), ("#7a4b00", "brown: secrets convention (.env* is never committed)"),
          ("#777", "grey: _folders, committed but never read by Naive")]
for i, (c, t) in enumerate(legend):
    o.append('<rect x="870" y="%d" width="26" height="26" fill="%s"/>' % (ly + i * 40 - 21, c)); text(910, ly + i * 40, t, 23, color="#333")
ty = ly + len(legend) * 40 + 30
for i, t in enumerate(["Folders below an L2 are acme's choice; moving a record within its L2 changes nothing.",
                       "template.ts replaces _empty.json; the old reports/ folder is retired.",
                       "Checker: node engine/tools/check.ts  ->  PASS C1 ... C38"]):
    text(870, ty + i * 36, t, 23, color="#333")
o.append('</svg>')
open(OUT + ".svg", "w").write("\n".join(o))
subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--screenshot=" + OUT + ".png", "--window-size=%d,%d" % (W, H), "file://" + OUT + ".svg"], check=True, capture_output=True)
print(OUT)
