"""Draws the Discovery dependency diagram: seeds, start edges, seal edges, the gate.
Run: python3 engine/tools/draw_dependencies_diagram.py
Edges are orthogonal and stay in the gutters. Each arrow is labelled with the record it carries.
"""
import subprocess, html, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(HERE))))
OUT = os.path.join(ROOT, "docs/design/PROCESS_DEPENDENCIES_2026-12-12")
W, H = 2920, 1760
e = html.escape
o = ['<svg xmlns="http://www.w3.org/2000/svg" width="%d" height="%d" viewBox="0 0 %d %d" font-family="DejaVu Sans, Arial, sans-serif">' % (W, H, W, H),
     '<defs>'
     '<marker id="a" markerWidth="16" markerHeight="16" refX="14" refY="8" orient="auto"><path d="M0,0 L16,8 L0,16 z" fill="#1d4e89"/></marker>'
     '<marker id="d" markerWidth="16" markerHeight="16" refX="14" refY="8" orient="auto"><path d="M0,0 L16,8 L0,16 z" fill="#8a5a00"/></marker>'
     '<marker id="p" markerWidth="16" markerHeight="16" refX="14" refY="8" orient="auto"><path d="M0,0 L16,8 L0,16 z" fill="#6a3d9a"/></marker>'
     '</defs>',
     '<rect width="100%" height="100%" fill="#ffffff"/>']

def text(x, y, t, size=22, anchor="start", color="#111", bold=False):
    o.append('<text x="%d" y="%d" font-size="%d" fill="%s" text-anchor="%s"%s>%s</text>' % (x, y, size, color, anchor, ' font-weight="bold"' if bold else "", e(t)))

def box(x, y, w, h, fill, stroke, sw=3):
    o.append('<rect x="%d" y="%d" width="%d" height="%d" rx="14" fill="%s" stroke="%s" stroke-width="%d"/>' % (x, y, w, h, fill, stroke, sw))

def route(pts, color="#1d4e89", marker="a", dash=False):
    d = "M%d,%d" % pts[0] + "".join(" L%d,%d" % p for p in pts[1:])
    dash_attr = ' stroke-dasharray="12 8"' if dash else ""
    o.append('<path d="%s" fill="none" stroke="%s" stroke-width="4" stroke-linejoin="round" marker-end="url(#%s)"%s/>' % (d, color, marker, dash_attr))

def pill(x, y, t, size=18, anchor="start"):
    """White label sitting beside a line, not on box text. y is the baseline."""
    width = int(len(t) * size * 0.62) + 18
    if anchor == "middle":
        left = x - width // 2
    elif anchor == "end":
        left = x - width
    else:
        left = x
    o.append('<rect x="%d" y="%d" width="%d" height="%d" rx="6" fill="#ffffff"/>' % (left - 4, y - size, width, size + 8))
    text(x, y, t, size, anchor=anchor, color="#111", bold=True)

# ---- title
text(40, 58, "Discovery process dependencies", 40, bold=True)
text(40, 100, "Solid arrow: start, a draft is enough. Dashed arrow: seal. Each arrow is the record it carries.", 24, color="#333")

# Columns. Gutters between them are empty, and every edge travels there.
# Seeds end at x=500. Processes occupy x=640-1200. 1.1.1 occupies x=1620-2280.
# Outside occupies x=2380-2860.

box(36, 140, 500, 1480, "#f4f7fb", "#1d4e89")
text(56, 184, "Seeds a founder can draft", 24, bold=True, color="#1d4e89")

# mission aligned with 1.1.4 (cy 250)
box(56, 210, 460, 110, "#ffffff", "#1d4e89", sw=2)
text(76, 258, "1.1/mission", 26, bold=True)
text(76, 294, "Sets what 1.1.4 frames", 20, color="#333")

# icp aligned with 3.1.1.2 (cy 620)
box(56, 560, 460, 120, "#ffffff", "#1d4e89", sw=2)
text(76, 612, "3.1/icp", 26, bold=True)
text(76, 650, "Known customer, before research", 20, color="#333")

# offering aligned with 3.2.1.1 (cy 1080)
box(56, 1020, 460, 120, "#ffffff", "#1d4e89", sw=2)
text(76, 1072, "3.2/offering", 26, bold=True)
text(76, 1110, "Product idea, before research", 20, color="#333")

text(56, 1220, "Nike example", 24, bold=True)
text(56, 1260, "Only the mission exists.", 20)
text(56, 1292, "Ready: 1.1.4 and 2.2.1.", 20)
text(56, 1324, "1.1.1 is not ready.", 20)
text(56, 1356, "It still needs the ICP", 20)
text(56, 1388, "and the offering.", 20)
text(56, 1448, "Entry is not the same as ready.", 22, bold=True)
text(56, 1488, "1.1.1, 1.1.2, 3.1.1.2 and", 20)
text(56, 1520, "3.2.1 can start from seeds.", 20)
text(56, 1552, "1.2 waits on discovery/d5.", 20)

box(620, 140, 1720, 1480, "#f7fbf4", "#1d6b3a")
text(644, 184, "Mapped to Discovery", 24, bold=True, color="#1d6b3a")

# Process column
box(820, 210, 500, 120, "#e7f6ea", "#1d6b3a")
text(840, 258, "1.1.4  ready", 26, bold=True, color="#1d6b3a")
text(840, 298, "Establish strategic vision", 20)

box(820, 390, 500, 130, "#e7f6ea", "#1d6b3a")
text(840, 440, "2.2.1  ready", 26, bold=True, color="#1d6b3a")
text(840, 482, "Perform discovery research", 20)

box(820, 575, 500, 140, "#fff8e8", "#8a5a00")
text(840, 625, "3.1.1.2  not ready", 26, bold=True, color="#8a5a00")
text(840, 665, "Identify market segments", 20)
text(840, 695, "Starts from the ICP seed.", 18, color="#333")

box(820, 800, 500, 130, "#ffffff", "#1d6b3a", sw=2)
text(840, 850, "1.1.2", 26, bold=True)
text(840, 892, "Survey customer needs", 20)

box(820, 1005, 500, 150, "#fff8e8", "#8a5a00")
text(840, 1055, "3.2.1.1  not ready", 26, bold=True, color="#8a5a00")
text(840, 1097, "Define offering and positioning", 20)
text(840, 1129, "Starts from the offering seed.", 18, color="#333")

box(820, 1210, 500, 150, "#fdeceb", "#8a1c1c", sw=2)
text(840, 1260, "Pre-registration  G43", 24, bold=True, color="#8a1c1c")
text(840, 1300, "Question 3 needs a registered test.", 18)
text(840, 1332, "No PCF element writes it.", 18, color="#333")

# 1.1.1, tall, so each incoming edge meets its left edge on its own row
box(1760, 360, 560, 800, "#fff8e8", "#8a5a00")
text(1788, 420, "1.1.1  not ready", 28, bold=True, color="#8a5a00")
text(1788, 462, "Assess the external environment", 20)
text(1788, 530, "Start ports: ICP and offering.", 18, color="#333")
text(1788, 562, "Seal ports: problem and customer needs.", 18, color="#333")
text(1788, 610, "A draft runs once both starts exist.", 18, color="#333")

box(2380, 140, 500, 560, "#ffffff", "#6a3d9a")
text(2404, 184, "Outside Discovery", 24, bold=True, color="#6a3d9a")
box(2404, 210, 452, 150, "#f6f0fa", "#6a3d9a", sw=2)
text(2424, 268, "discovery/d5", 26, bold=True)
text(2424, 308, "A person decides go,", 20)
text(2424, 340, "recycle or stop.", 20)
box(2404, 430, 452, 180, "#f6f0fa", "#6a3d9a", sw=2)
text(2424, 488, "1.2", 26, bold=True)
text(2424, 528, "Validation and Beachhead.", 20)
text(2424, 560, "Starts by reading d5.", 20)
text(2424, 592, "Writes 1.2/target-segment.", 20)

text(1760, 1280, "These processes overlap once their start inputs exist.", 20)
text(1760, 1320, "Nothing here is ordered by a precedence list.", 20)
text(1760, 1380, "Green: ready from the mission alone.", 20, color="#333")
text(1760, 1420, "Amber: waiting on a start input.", 20, color="#333")

# ---- edges, drawn after the boxes so a label can sit in a gutter
# Seeds stop at the process that consumes them. They do not continue past it.
route([(516, 265), (820, 265)])
pill(530, 252, "1.1/mission", 18)

route([(516, 620), (820, 620)])
pill(530, 606, "3.1/icp", 18)

route([(516, 1080), (820, 1080)])
pill(530, 1066, "3.2/offering", 18)

# 3.1.1.2 writes the ICP onward. Both arrows leave 3.1.1.2, not the seed.
# Down through the gap into 1.1.2's top edge. The box is x=820..1320, so 1070 is its middle.
route([(1070, 715), (1070, 800)])
pill(1088, 770, "3.1/icp", 18)
# Right, through the gutter, into 1.1.1's left edge. Level with the box, not its title.
route([(1320, 645), (1760, 645)])
pill(1380, 632, "3.1/icp", 18)

# 3.2.1.1 writes the offering into 1.1.1. Level with 3.2.1.1, below 1.1.1's title.
route([(1320, 1080), (1760, 1080)])
pill(1400, 1066, "3.2/offering", 18)

# Seals into 1.1.1, each on its own row, dashed.
route([(1320, 455), (1760, 455)], color="#8a5a00", marker="d", dash=True)
pill(1400, 442, "1.1/problem", 18)

route([(1320, 865), (1760, 865)], color="#8a5a00", marker="d", dash=True)
pill(1360, 852, "1.1.2/customer-needs", 18)

# Gate, outside the discovery column.
route([(2630, 360), (2630, 430)], color="#6a3d9a", marker="p")
pill(2650, 408, "discovery/d5", 18)

text(40, 1688, "Checker rules C39 to C45 compute cycles, later-phase starts, scope labels, producers and this exit list.", 22, color="#333")
text(40, 1728, "Removing a required process from the Discovery mapping fails C43.", 22, color="#333")

o.append("</svg>")
open(OUT + ".svg", "w").write("\n".join(o))
shot = subprocess.run(["timeout", "20", "google-chrome", "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--user-data-dir=/tmp/chrome-diagram-draw", "--screenshot=" + OUT + ".png", "--window-size=%d,%d" % (W, H), "file://" + OUT + ".svg"], capture_output=True)
if not os.path.exists(OUT + ".png") or os.path.getsize(OUT + ".png") < 1000:
    raise SystemExit(shot.stderr.decode()[-500:])
print(OUT)
