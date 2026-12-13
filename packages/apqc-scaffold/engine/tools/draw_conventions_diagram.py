"""Draws the conventions diagram (section 20): reserved files and where they sit, the three write gates, the render flow to public/.
Run: python3 engine/tools/draw_conventions_diagram.py"""
import subprocess, html, os
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(os.path.dirname(HERE)), "SCAFFOLD_1_1_1_conventions_2026-12-12")
W, H = 2400, 1760
e = html.escape
o = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" font-family="DejaVu Sans, Arial, sans-serif">' % (W, H, W, H),
     '<defs><marker id="a" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#333"/></marker>'
     '<marker id="r" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#b00020"/></marker></defs>',
     '<rect width="100%" height="100%" fill="#ffffff"/>']
def text(x, y, t, size=22, anchor="start", color="#111", bold=False, mono=False):
    o.append('<text x="%d" y="%d" font-size="%d" fill="%s" text-anchor="%s"%s%s>%s</text>' % (x, y, size, color, anchor, ' font-weight="bold"' if bold else "", ' font-family="DejaVu Sans Mono, monospace" xml:space="preserve"' if mono else "", e(t)))
def box(x, y, w, h, fill, stroke, sw=3, dash=False):
    o.append('<rect x="%d" y="%d" width="%d" height="%d" rx="12" fill="%s" stroke="%s" stroke-width="%d"%s/>' % (x, y, w, h, fill, stroke, sw, ' stroke-dasharray="10 8"' if dash else ""))
def arrow(x1, y1, x2, y2, color="#333", m="a", dash=False):
    o.append('<line x1="%d" y1="%d" x2="%d" y2="%d" stroke="%s" stroke-width="3" marker-end="url(#%s)"%s/>' % (x1, y1, x2, y2, color, m, ' stroke-dasharray="8 6"' if dash else ""))

text(40, 60, "Naive venture conventions: Next.js names, Effect behaviour", 40, bold=True)
text(40, 100, "A venture is a workspace package. Records are plain JSON; code is allowed only under these reserved names. Every refusal explains itself and is traced.", 24, color="#333")

# ---- panel A: reserved files and where they sit
box(40, 130, 760, 1590, "#f7f9fc", "#4a67b3")
text(64, 178, "A. Reserved files and where they sit", 30, bold=True)
def group(y, title, color, rows, h):
    box(64, y, 712, h, "#ffffff", color, sw=2)
    text(84, y + 38, title, 24, bold=True, color=color)
    for i, (n, t) in enumerate(rows):
        text(84, y + 78 + i * 34, n, 21, mono=True, bold=True); text(372, y + 78 + i * 34, t, 19, color="#333")
group(200, "Venture root, required", "#1d6b3a", [("naive.config.ts", "adapters as Layers; wiring only"), ("instrumentation.ts", "one tracing Layer; run = span"),
      ("proxy.ts", "every write goes through it"), ("global-error.ts", "last error boundary"), ("layout.ts", "outer report frame"),
      ("sitemap.ts", "table of contents of public/"), ("robots.ts", "public reports; private default"), ("package.json", "@ventures/<tenant>"), (".gitignore", "ignores .env and .env.*")], 400)
group(616, "Venture root, optional", "#5b7f2a", [("icon.ts", "pointer to a brand asset (3.0)"), ("opengraph-image.ts", "pointer to a brand asset (3.0)"),
      (".env.example", "secret names, never values"), ("tsconfig.json", "type-checks the code files"), ("public/", "sealed snapshots + assets/")], 264)
group(896, "Root, L1 or L2 (frames nest)", "#2f4fa0", [("README.md", "makes an L1 or L2 folder built"), ("layout.ts", "frame: root > L1 > L2"), ("error.ts", "any built folder: retry, fall back, stop")], 196)
group(1108, "L2 folder or below", "#6a3d9a", [("template.ts", "new empty record of the kind"), ("report.ts", "decode + render; render mode"), ("loading.ts", "pending: done, missing, inputs"),
      ("route.ts", "read-only records; no secrets"), ("<record>.json", "plain data; states its kind"), ("inputs.ts (engine)", "start or seal, per input")], 298)
group(1422, "Anywhere: private and secret", "#777777", [("_folder/", "committed, never read by Naive"), ("_file.json", "fails: the _ marks folders only"),
      ("vault://...", "only value of a sensitive field"), (".env, .env.*", "never committed; Config.Redacted")], 230)
text(64, 1690, "Checked by C8, C26 to C36 (node engine/tools/check.ts)", 21, color="#333")

# ---- panel B: three write gates
box(840, 130, 760, 1590, "#fffaf3", "#b35900")
text(864, 178, "B. Three write gates", 30, bold=True)
box(900, 210, 640, 96, "#ffffff", "#333", sw=2)
text(920, 250, "process code (an L4 activity of 1.1.1)", 23, bold=True); text(920, 284, "asks for services; never touches files", 20, color="#333")
arrow(1220, 306, 1220, 350)
box(900, 352, 640, 150, "#e8f4ec", "#1d6b3a")
text(920, 392, "1  Compiler (before it runs)", 25, bold=True, color="#1d6b3a")
text(920, 428, "Writer_1_1 accepts only kinds owned by L2 1.1", 20); text(920, 458, "and processes of 1.1; other kinds do not compile.", 20)
text(920, 488, "proof: tools/compile_gate.ts (6 @ts-expect-error)", 19, color="#555")
arrow(1220, 502, 1220, 546)
box(900, 548, 640, 250, "#fdeceb", "#b00020")
text(920, 588, "2  proxy.ts (at run time)", 25, bold=True, color="#b00020")
for i, t in enumerate(["refuses: a _folder, an unknown kind,", "an unbuilt L1 or L2 (no README.md), the wrong", "owner, a process that is not the part's writer,",
                       "a raw sensitive value, a value that does not", "decode with the kind's Schema"]):
    text(920, 624 + i * 32, t, 20)
arrow(1220, 798, 1220, 842)
box(900, 844, 640, 96, "#ffffff", "#333", sw=2)
text(920, 884, "record store (bring your own Layer)", 23, bold=True); text(920, 918, "folder, database or bucket; set in naive.config.ts", 20, color="#333")
arrow(1220, 940, 1220, 984)
box(900, 986, 640, 120, "#eef1fb", "#2f4fa0")
text(920, 1026, "3  Checker (after the fact)", 25, bold=True, color="#2f4fa0")
text(920, 1062, "reads every file; C1 to C38", 20); text(920, 1090, "146 of 146 deliberate breaks caught", 20)
# refusal side path
box(880, 1150, 700, 420, "#ffffff", "#b00020", sw=2, dash=True)
text(900, 1192, "No gate fails silently: a Refusal", 25, bold=True, color="#b00020")
for i, t in enumerate(["gate: proxy | start-input | seal", "refused: what was refused", "rule: the checker rule (C24, C25, C31, C33, C37 ...)",
                       "process: whose action was refused", "missing: the input and the process that owns it", "next: draft | wait | escalate | fix-and-retry | stop"]):
    text(900, 1232 + i * 34, t, 20, mono=True)
text(900, 1454, "A typed Effect error carries it to the agent.", 20)
text(900, 1486, "runProcess adds span events naive.refusal and", 20)
text(900, 1518, "naive.next-action under the run span (instrumentation.ts),", 20)
text(900, 1550, "then error.ts decides: retry, fall back, or stop.", 20)
o.append('<path d="M1540,700 C1590,700 1590,1170 1580,1170" fill="none" stroke="#b00020" stroke-width="3" marker-end="url(#r)"/>')
text(864, 1610, "Start inputs: a required service; NotReady until they exist.", 21, color="#333")
text(864, 1642, "Seal inputs: drafts run; sealing waits until each is sealed.", 21, color="#333")
text(864, 1674, "1.1.1's 13 inputs are declared; start/seal labels pending.", 21, color="#333")

# ---- panel C: render flow to public/
box(1640, 130, 720, 1590, "#f8f4fc", "#6a3d9a")
text(1664, 178, "C. Render flow to public/", 30, bold=True)
def step(y, h, title, lines, stroke="#6a3d9a", fill="#ffffff"):
    box(1700, y, 600, h, fill, stroke, sw=2)
    text(1720, y + 38, title, 23, bold=True)
    for i, t in enumerate(lines): text(1720, y + 72 + i * 30, t, 19, color="#333")
step(210, 130, "records (.json) beside report.ts", ["companies/stripe.json ...", "plain data; sensitive fields hold vault:// only"])
arrow(2000, 340, 2000, 380)
step(382, 130, "report.ts", ["decodes the records with Effect Schema", "render: \"snapshot\" (default) or \"on-demand\""])
arrow(2000, 512, 2000, 552)
step(554, 130, "layout.ts frames, nested", ["root > strategy/ > business-concept/", "venture name, pins, draft or sealed, date"])
arrow(2000, 684, 2000, 724)
step(726, 120, "baseline of the process?", ["the newest baselines/<process>-vN.json"], "#333")
arrow(1860, 846, 1800, 930); arrow(2140, 846, 2200, 930)
box(1680, 932, 300, 290, "#eef7ee", "#1d6b3a", sw=2)
text(1700, 972, "sealed + snapshot", 22, bold=True, color="#1d6b3a")
for i, t in enumerate(["rendered once, saved:", "public/<folder path>/", "<skill>.<process>-vN", ".html", "never re-rendered"]):
    text(1700, 1008 + i * 30, t, 19, mono=i in (1, 2, 3))
box(2020, 932, 300, 290, "#fff6e6", "#b35900", sw=2)
text(2040, 972, "draft or on-demand", 22, bold=True, color="#b35900")
for i, t in enumerate(["rendered on request,", "never saved;", "loading.ts shows done,", "missing, waiting on,", "and missing inputs"]):
    text(2040, 1008 + i * 30, t, 19)
arrow(1830, 1222, 1830, 1272)
step(1274, 120, "sitemap.ts", ["table of contents of public/"])
arrow(2000, 1394, 2000, 1434)
step(1436, 120, "robots.ts", ["what the platform may show: nothing by default"])
text(1664, 1620, "Apps read only venture.json, public/ and route.ts", 21, color="#333")
text(1664, 1652, "(one-way dependencies, C32). The old reports/ folder", 21, color="#333")
text(1664, 1684, "is retired (C34).", 21, color="#333")
o.append('</svg>')
open(OUT + ".svg", "w").write("\n".join(o))
subprocess.run(["google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--screenshot=" + OUT + ".png", "--window-size=%d,%d" % (W, H), "file://" + OUT + ".svg"], check=True, capture_output=True)
print(OUT)
