#!/usr/bin/env python3
"""Generates scaffold-1-1-1 (schema, element declarations, pointers) from pcf/deps/merged.json,
pcf/deps/fixes-1-1-1.json (F1-F19 applied to the read side; F20 pending) and pcf/pcf-index.json.
Design only. The generated .ts files are the source from here on; instances come from tools/make-instances.ts."""
import json, os, re, sys, shutil

# The pcf extracts this generator reads are not in this repository. Point NAIVE_SCAFFOLD_SOURCES at a checkout that has them.
ROOT = os.environ.get("NAIVE_SCAFFOLD_SOURCES", "")
if not ROOT or not os.path.isdir(os.path.join(ROOT, "pcf")):
    sys.exit("generate.py needs NAIVE_SCAFFOLD_SOURCES pointing at the pcf extracts. They are not in this repository.")
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
M = json.load(open(ROOT + "/pcf/deps/merged.json"))
FIX = json.load(open(ROOT + "/pcf/deps/fixes-1-1-1.json"))
IDX = {e["id"]: e for e in json.load(open(ROOT + "/pcf/pcf-index.json"))["elements"]}
L3 = "1.1.1"
L3PATH = IDX[L3]["path"]                     # 01-develop-.../01-define-.../01-assess-the-external-environment
FOLDER = OUT + "/functions/" + L3PATH
RECORDS_DIR = FOLDER + "/records"
RECON = []                                    # reconciliation notes (merged vs doc vs this scaffold)

def js(x):
    return json.dumps(x, ensure_ascii=False)

# ---------------------------------------------------------------- type snippets (TypeScript source)
SHARED_TS = """import { str, num, bool, date, datetime, enumOf, list, obj, ptr } from "../../../../../model.ts"

// Value types that several records use. One definition each.
export const source = obj({ url: str(), fetched_at: datetime(), quote: str(), page_hash: str(), source_class: enumOf(["reference-library", "official-primary", "key-person-statement", "third-party"]), basis: enumOf(["stated", "inferred"]) })
export const sources = list(source)
export const products = list(obj({ name: str(), for: str(), does: list(str()), does_not: list(str()), pricing: obj({ model: enumOf(["flat", "per_seat", "usage", "free"]), tiers: list(obj({ name: str(), amount: num(), currency: str(), period: str(), unit: str(), public: bool() }, ["amount"])) }, ["tiers"]) }, ["does_not"]))
export const claims = list(obj({ dimension: ptr("1.1.1/comparison-dimensions"), against: ptr("2.1.1/product-portfolio"), verdict: enumOf(["better", "same", "worse"]), sources }, ["verdict"]))
export const nextMove = obj({ prediction: str(), wrong_if: str() })
export const signalEntry = obj({ signal: str(), support: enumOf(["supported", "withdrawn"]) })
// An industry cell: a rating, the evidence it rests on, and the date it was true.
export const cell = (rating: Parameters<typeof obj>[0][string]) => obj({ rating, evidence: sources, true_on: date() })
"""
SOURCE = "source"
SOURCES = "sources"
PRODUCTS = "products"
CLAIMS = "claims"
NEXT_MOVE = "nextMove"
ENTRY = "signalEntry"
def cell(rating):
    return "cell(" + rating + ")"
SCALE_GAP = 'undef("P03", "the rating scale of this cell is not in the doc; only regulation has one")'
TREND = "list(obj({text: str(), geography: str(), true_on: date(), sources}, [" + js("geography") + "]))"

# ---------------------------------------------------------------- record specs
# (name, type, none?, gaps, note).  Writers come from merged.json owns; "*" records get star_writer.
def P(name, typ, none=True, gaps=None, note=None):
    return dict(name=name, type=typ, none=none, gaps=gaps or [], note=note)

PROFILE_GAPS_SOURCES = ['undef("G11", "whether sources[] is one shared list or sits inside each property is not decided")']
def profile(identity_note):
    return [
        P("id", "str()", False, note="the domain slug; set once by the creating activity"),
        P("name", "str()", False, note="set once"),
        P("domain", "str()", False, note="set once"),
        P("kind", 'enumOf(["competitor", "substitute", "neither"])', False, note="set once; the doc 5b lists competitor | substitute, its What table adds neither (dropped stub)"),
        P("status", 'enumOf(["tracked", "dropped"])', False, note="the doc's status. Not the repo's document status (draft | in-review | approved | superseded | retired)"),
        P("dropped_reason", "str()", True, note="none when the company is tracked"),
        P("last_checked", "date()", False),
        P("products[]", PRODUCTS, True, ['undef("P04", "products[] is embedded; it is split into its own record only if another element must point at one product (doc 5b)")']),
        P("strategy.positioning", "str()", True, note="their tagline or category claim, quoted verbatim"),
        P("strategy.price_position", 'enumOf(["premium", "mid", "low"])', True, note="computed by code from structured pricing across all tracked records"),
        P("strategy.go_to_market", 'enumOf(["self-serve", "sales-led", "partner", "marketplace"], undef("G10", "the full go_to_market list is not decided; the doc ends with ..."))', True),
        P("strategy.target_customer", "str()", True, note="their words, quoted"),
        P("strategy.target_customers[]", 'list(ptr(undef("G04", "pointer type is not decided; defined when 1.1.1.9 is reached", "UNDEFINED/demographic-segment")))', True),
        P("claims[]", CLAIMS, True, note="strengths and weaknesses against the approved comparison dimensions"),
        P("sources[]", SOURCES, True, PROFILE_GAPS_SOURCES),
    ]

REC = {}
REC["1.1.1/competitor"] = dict(
    file="competitor", name="Competitor profile (kind competitor)", route='"strategy/competitors/[id]"', keyed="id",
    props=profile("") + [
        P("key_people[]", 'list(ptr("UNDEFINED/person"))', True, note="pointers to person records; written by the custom task 1.1.1.1.N1"),
        P("next_move", NEXT_MOVE, True, note="a prediction and what would prove it wrong; written by 1.1.1.2"),
    ])
REC["1.1.1/substitute"] = dict(
    file="substitute", name="Competitor profile (kind substitute)", route='"strategy/competitors/[id]"', keyed="id",
    props=profile(""))
def industry_props():
    ps = [P("id", "str()", False, note="the route is strategy/industries/[id] but merged.json lists no identity property and the doc names no writer")]
    ps += [
        P("rivalry", cell(SCALE_GAP)), P("supplier_power", cell(SCALE_GAP)),
        P("threat_of_substitutes", cell(SCALE_GAP)), P("buyer_power", cell(SCALE_GAP)),
        P("capital_intensity", cell(SCALE_GAP)), P("time_to_revenue_days", cell("int()")),
        P("regulation", cell('enumOf(["none", "light", "licensed", "heavy"])')), P("clockspeed", cell(SCALE_GAP)),
        P("threat_of_entrants", cell(SCALE_GAP)),
        P("cost_of_error", cell(SCALE_GAP), True, note="doc 5c: no decision assigns a writer"),
    ]
    return ps
REC["1.1.1/industry"] = dict(file="industry", name="Industry anatomy (cells)", route='"strategy/industries/[id]"', keyed="id", props=industry_props())
TREND_GAP = ['undef("P02", "the shape of one trend item is inferred from the activity objectives; it is not designed")']
REC["1.1.1/trends"] = dict(file="trends", name="Trends", route='"strategy/trends/[pcf-id]"', keyed=None,
    props=[P("10022", TREND, True, TREND_GAP, "economic; 1.1.1.4"), P("10023", TREND, True, TREND_GAP, "political and regulatory; 1.1.1.5"),
           P("10027", TREND, True, TREND_GAP, "environmental; 1.1.1.6"), P("10026", TREND, True, TREND_GAP, "social and cultural; 1.1.1.7"),
           P("10024", TREND, True, TREND_GAP, "new technologies; 1.1.1.8")])
REC["1.1.1/landscape"] = dict(file="landscape", name="Competitive landscape", route='undef("G26", "today competition/landscape.json; the new route is not named", "competition/landscape.json")', keyed=None, star_writer="platform:signal-projector",
    props=[P("first_seen", "datetime()", False, note="enumerated from the repo schema competitive-landscape.schema.json; merged.json has *"),
           P("last_seen", "datetime()", False), P("rounds[]", "list(" + ENTRY + ")", True, note="funding rounds across the field"),
           P("launches[]", "list(" + ENTRY + ")", True, note="product launches across the field")])
REC["1.1.1/signals"] = dict(file="signals", name="Competitor signals", route='undef("G26", "today competitors/<id>/signals.json; the new route is not named", "competitors/<id>/signals.json")', keyed="competitor", star_writer="platform:signal-projector",
    props=[P("competitor", 'ptr("1.1.1/competitor")', False, note="enumerated from the repo schema competitor-signals.schema.json; merged.json has *"),
           P("first_seen", "datetime()", False), P("last_seen", "datetime()", False),
           P("funding[]", "list(" + ENTRY + ")", True), P("p_raise_90d", "num()", True, note="a forecast between 0 and 1"),
           P("launches[]", "list(" + ENTRY + ")", True), P("prices[]", "list(" + ENTRY + ")", True), P("hiring[]", "list(" + ENTRY + ")", True)])
REC["1.1.1/comparison-dimensions"] = dict(file="comparison-dimensions", name="Comparison dimensions", route='"strategy/comparison-dimensions"', keyed=None, star_writer="1.1.1.1",
    props=[P("dimensions[]", 'list(obj({name: str(), kind: enumOf(["measurable", "qualitative"])}))', False,
             ['undef("P07", "the shape of a dimension is inferred from decision 11 (each is measurable or qualitative); merged.json has *")'],
             "a fixed per-venture set, proposed as a draft by 1.1.1.1 and approved by Torian")])
REC["UNDEFINED/market-analysis"] = dict(file="market-analysis", name="Market analysis", route='"strategy/market-analysis"', keyed=None, owner_undef=("G25", "owner is UNDEFINED in the doc and in merged.json; 1.1.1.9 is the only writer"),
    props=[P("segments", 'undef("P06", "whether segments is a list of segment objects or of pointers to demographic-segment records is not decided")', True),
           P("serviceable-market", cell(SCALE_GAP), True)],
    propsUndef='undef("P06", "the doc says 1.1.1.9 writes segments and the serviceable-market cell only, so other properties exist with other writers; none are named")')
REC["UNDEFINED/demographic-segment"] = dict(file="demographic-segment", name="Demographic segment", route='undef("G07", "route is not named")', keyed=None, owner_undef=("G07", "owner is UNDEFINED; 1.1.1.9 is a candidate writer, not decided"),
    keyed_undef=("P06", "the key of one segment is not named"), star_writer="1.1.1.9",
    props=[P("count", "int()", False, note="the five names come from the 1.1.1.9 postcondition (count, query, dataset id, source, date); merged.json has *"),
           P("query", "str()", False), P("dataset_id", "str()", False), P("source", SOURCE, False), P("date", "date()", False)])
REC["UNDEFINED/person"] = dict(file="person", name="Person (key people)", route='undef("G42", "the route in the shared global company database is not named")', keyed=None, owner_undef=("G42", "owner is UNDEFINED; 1.1.1.1.N1 is the writer"),
    keyed_undef=("G42", "the key of a person record is not named"), star_writer="1.1.1.1.N1", props=[],
    propsUndef='undef("P05", "merged.json lists no property of person and the doc says only: public, sourced person records")')

OWN_IDS = ["1.1.1/competitor", "1.1.1/substitute", "1.1.1/industry", "1.1.1/trends", "1.1.1/landscape", "1.1.1/signals", "1.1.1/comparison-dimensions"]
UNDEF_OWNER_IDS = ["UNDEFINED/market-analysis", "UNDEFINED/demographic-segment", "UNDEFINED/person"]
ALL_IDS = OWN_IDS + UNDEF_OWNER_IDS

# ---------------------------------------------------------------- merged owns -> writer per property
def writer_of(rid, pname):
    owns = M["owns"].get(rid, {})
    spec = REC[rid]
    if pname in owns:
        return owns[pname]
    if "*" in owns:
        return owns["*"]
    if rid == "UNDEFINED/market-analysis":
        for e in M["elements"]:
            if e["element"].startswith("1.1.1"):
                for x in e["writes"]:
                    if x["record"] == rid and pname in x["properties"]:
                        return e["element"]
        return None
    if rid in ("UNDEFINED/demographic-segment", "UNDEFINED/person"):
        return spec["star_writer"]
    return None

WR = {}
for rid in ALL_IDS:
    WR[rid] = {}
    for p in REC[rid]["props"]:
        w = writer_of(rid, p["name"])
        if rid == "1.1.1/industry" and p["name"] in ("id", "cost_of_error"):
            w = None
            RECON.append(dict(record=rid, property=p["name"], kind="added", detail=("merged.json has no identity property; the route has [id] and nobody writes it" if p["name"] == "id" else "doc 5c lists cost_of_error with writer UNDEFINED; merged.json omits it")))
        elif rid in ("1.1.1/landscape", "1.1.1/signals", "1.1.1/comparison-dimensions") :
            RECON.append(dict(record=rid, property=p["name"], kind="enumerated", detail="merged.json has the wildcard * for this record; the property was named from the repo schema or the doc"))
        elif rid in ("UNDEFINED/demographic-segment",):
            RECON.append(dict(record=rid, property=p["name"], kind="enumerated", detail="merged.json has no properties; named from the 1.1.1.9 postcondition"))
        if w is None and not (rid == "1.1.1/industry" and p["name"] in ("id", "cost_of_error")):
            raise SystemExit("no writer for %s#%s" % (rid, p["name"]))
        WR[rid][p["name"]] = w
# every merged owned property must be present in the spec, none missing
for rid in ALL_IDS:
    owns = {k: v for k, v in M["owns"].get(rid, {}).items() if k != "*"}
    miss = set(owns) - {p["name"] for p in REC[rid]["props"]}
    if miss:
        raise SystemExit("merged properties missing from spec %s: %s" % (rid, miss))
    for k, v in owns.items():
        if WR[rid][k] != v:
            raise SystemExit("writer mismatch %s#%s" % (rid, k))

# ---------------------------------------------------------------- emit records
def ts_prop(p, writer):
    parts = ["type: " + p["type"], "writer: " + ('undef("G27", "no decision assigns a writer")' if (writer is None and p["name"] == "cost_of_error") else ('undef("P01", "nobody is named to create an industry record")' if writer is None else js(writer))), "none: " + ("true" if p["none"] else "false")]
    if p["gaps"]:
        parts.append("gaps: [" + ", ".join(p["gaps"]) + "]")
    if p["note"]:
        parts.append("note: " + js(p["note"]))
    return "    " + js(p["name"]) + ": prop({ " + ", ".join(parts) + " }),"

os.makedirs(RECORDS_DIR, exist_ok=True)
open(RECORDS_DIR + "/shared-types.ts", "w").write(SHARED_TS)
for rid in ALL_IDS:
    s = REC[rid]
    own = rid in OWN_IDS
    rec = M["records"][rid]
    owner = js("1.1.1") if own else 'undef("%s", %s)' % (s["owner_undef"][0], js(s["owner_undef"][1]))
    keyed = "null" if s["keyed"] is None and "keyed_undef" not in s else (js(s["keyed"]) if s["keyed"] else 'undef("%s", %s)' % (s["keyed_undef"][0], js(s["keyed_undef"][1])))
    lines = ['import { record, prop, undef, str, num, int, bool, date, datetime, enumOf, list, obj, ptr } from "../../../../../model.ts"', 'import { source, sources, products, claims, nextMove, signalEntry, cell } from "./shared-types.ts"', "",
             "// Record " + rid + ". Owner: " + ("1.1.1" if own else "UNDEFINED (written only by 1.1.1 elements)") + ". merged.json owner status: " + str(rec.get("owner_status")) + ".",
             "export const schema = record({",
             "  id: " + js(rid) + ",", "  name: " + js(s["name"]) + ",", "  owner: " + owner + ",", "  ownerStatus: " + js(rec.get("owner_status")) + ",",
             "  route: " + s["route"] + ",", "  keyedBy: " + keyed + ","]
    if s.get("propsUndef"):
        lines.append("  propertiesUndefined: " + s["propsUndef"] + ",")
    lines.append("  properties: {")
    for p in s["props"]:
        lines.append(ts_prop(p, WR[rid][p["name"]]))
    lines += ["  },", "})", ""]
    open(RECORDS_DIR + "/" + s["file"] + ".ts", "w").write("\n".join(lines))
idx = ['import type { RecordSchema } from "../../../../../model.ts"']
for rid in ALL_IDS:
    idx.append('import { schema as s_%s } from "./%s.ts"' % (REC[rid]["file"].replace("-", "_"), REC[rid]["file"]))
idx += ["", "// Records 1.1.1 owns (7), then records only 1.1.1 elements write whose owner is UNDEFINED (3).",
        "export const schemas: readonly RecordSchema[] = [" + ", ".join("s_" + REC[r]["file"].replace("-", "_") for r in ALL_IDS) + "]", ""]
open(RECORDS_DIR + "/index.ts", "w").write("\n".join(idx))

# ---------------------------------------------------------------- reads / writes per element, with F1-F19 applied
OWN_PROPS = {rid: [p["name"] for p in REC[rid]["props"]] for rid in ALL_IDS}
def known_props(rid):
    """properties known for a record outside the schemas: merged owns, writes by any element, fix targets"""
    ps = []
    for k in M["owns"].get(rid, {}):
        if k != "*" and k not in ps: ps.append(k)
    for e in M["elements"]:
        for w in e["writes"]:
            if w["record"] == rid:
                for k in w["properties"]:
                    if k != "*" and k not in ps: ps.append(k)
    for f in FIX:
        if f["record"] == rid and isinstance(f["to"], list):
            for k in f["to"]:
                if k != "*" and k not in ps: ps.append(k)
    return ps

def expand_to(fix):
    t = fix["to"]
    if isinstance(t, dict):
        base = OWN_PROPS[fix["record"]]
        return [x for x in base if x not in t["all_except"]]
    return t

ELS = [e for e in M["elements"] if e["element"].startswith("1.1.1.")]
PLAT = [e for e in M["elements"] if e["element"] == "platform:signal-projector"][0]
def own_reads(e):
    out, external, undef_reads = [], [], []
    for r in e["reads"]:
        t = r["target"]
        if t["kind"] == "property":
            out.append(dict(record=t["record"], properties=t["properties"], coarse=bool(r.get("coarse")), evidence=r["status"], fix=None, version=None, aliased=(r.get("declared_target") or {}).get("record")))
        elif t["kind"] == "external":
            if t["class"] not in external: external.append(t["class"])
        elif t["kind"] == "undefined":
            undef_reads.append(t["what"])
    return out, external, undef_reads

APPLIED = []
READS = {}
for e in ELS + [PLAT]:
    READS[e["element"]] = own_reads(e)
for f in FIX:
    if f["id"] == "F20":
        continue
    if f["reader"] not in READS:
        APPLIED.append((f["id"], f["reader"], "outside 1.1.1: not applied here"))
        continue
    rs = READS[f["reader"]][0]
    m = [r for r in rs if r["record"] == f["record"]]
    if len(m) != 1 or m[0]["properties"] != f["from"]:
        raise SystemExit("fix %s does not match exactly one read: %s" % (f["id"], m))
    r = m[0]
    r["properties"] = expand_to(f)
    r["coarse"] = (r["properties"] == ["*"])
    r["fix"] = f["id"]
    r["version"] = "earlier" if f.get("version") else None
    APPLIED.append((f["id"], f["reader"], "applied"))

PENDING = [f for f in FIX if f["id"] == "F20"][0]
for r in READS["1.1.1.1"][0]:
    if r["record"] == "3.2.1/offering":
        r["pending"] = "F20"

# A read of a named property that the owner's property list does not contain is not a read of an existing property.
# It moves to undefinedReads (P13); the checker then proves no live read points at a missing property.
for eid, (rs, ext, undefs) in READS.items():
    for r in list(rs):
        if r["record"] in ALL_IDS or r["properties"] == ["*"]: continue
        kp = known_props(r["record"])
        if not kp: continue
        bad = [x for x in r["properties"] if x not in kp]
        if bad:
            undefs.append("P13: reads " + r["record"] + "#" + ", ".join(bad) + " (from merged.json), but the owner's property list in merged.json does not contain it")
            r["properties"] = [x for x in r["properties"] if x in kp]
            if not r["properties"]: rs.remove(r)

DOC_ONLY = {"1.1.1.1": [
    dict(record="1.1.1/competitor", properties=["id", "domain", "kind", "status", "dropped_reason"], coarse=False, evidence="doc:e2e", note="the roster, known ids and dropped stubs (doc, 1.1.1.1 Where). merged.json has no such read (roots doc gap R9). The property list is my reading."),
    dict(record="1.1.1/comparison-dimensions", properties=["dimensions[]"], coarse=False, evidence="doc:e2e", note="the approved dimensions (doc, 1.1.1.1 Where). merged.json has no such read (roots doc gap R9)."),
]}

def writes_of(e):
    out = []
    for w in e["writes"]:
        rid = w["record"]
        props = w["properties"]
        if props == ["*"]:
            if rid in OWN_PROPS and OWN_PROPS[rid] and rid != "1.1.1/signals" and rid != "1.1.1/landscape":
                props = [p for p in OWN_PROPS[rid] if WR[rid][p] == e["element"]]
            elif rid in ("1.1.1/signals", "1.1.1/landscape"):
                props = list(OWN_PROPS[rid])
            else:
                props = None
        out.append(dict(record=rid, properties=props))
    return out

# platform/decisions property names are the decision classes the activities write
def ts_reads(rs):
    out = []
    for r in rs:
        bits = ["record: " + js(r["record"]), "properties: " + (js(r["properties"]) if r["properties"] != ["*"] else '"*"')]
        if r["coarse"]: bits.append("coarse: true")
        if r.get("version"): bits.append('version: "earlier"')
        if r.get("fix"): bits.append("fix: " + js(r["fix"]))
        if r.get("pending"): bits.append("pending: " + js(r["pending"]))
        if r.get("aliased"): bits.append("aliasedFrom: " + js(r["aliased"]))
        bits.append("evidence: " + js(r["evidence"]))
        if r.get("note"): bits.append("note: " + js(r["note"]))
        out.append("    { " + ", ".join(bits) + " },")
    return out

GAP_FOR_UNDEF_READ = {"1.1.1.1.N1": ("P08", "which competitor the task works on, and whether it reads the competitor identity: the doc says only that reads follow the element reach"),
                      "1.1.1.10": ("P09", "where IP threats are found: the PCF definition names no source")}
def emit_element(e, path, depth, kind="element"):
    eid = e["element"]
    rs, external, undefs = READS[eid]
    lines = ['import { defineElement, undef } from "%smodel.ts"' % ("../" * depth), "",
             "export const element = defineElement({",
             "  id: " + js(eid) + ",", "  pcf: " + js(e.get("pcf")) + ",",
             "  name: " + js(e["name"]) + ",", "  level: " + (str(e["level"]) if kind == "element" else '"platform"') + ",",
             "  parent: " + (js(L3) if kind == "element" and eid != "1.1.1.1.N1" else (js("1.1.1.1") if kind == "element" else 'null')) + ",",
             "  origin: " + js(e["origin"]) + ",", "  writes: ["]
    for w in writes_of(e):
        lines.append("    { record: %s, properties: %s }," % (js(w["record"]), js(w["properties"]) if w["properties"] is not None else 'undef("P10", "the property list of this record is not known")'))
    lines += ["  ],", "  reads: ["] + ts_reads(rs) + ["  ],", "  external: " + js(external) + ","]
    ud = []
    for u in undefs:
        g = ("P13", u[5:]) if u.startswith("P13: ") else GAP_FOR_UNDEF_READ.get(eid, ("P11", u))
        ud.append("undef(%s, %s)" % (js(g[0]), js(g[1])))
    lines.append("  undefinedReads: [" + ", ".join(ud) + "],")
    if eid in DOC_ONLY:
        lines.append("  docOnlyReads: [")
        lines += ts_reads(DOC_ONLY[eid])
        lines.append("  ],")
    lines += ["})", ""]
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, "w").write("\n".join(lines))

fnames = {}
for e in ELS:
    eid = e["element"]
    if eid == "1.1.1.1.N1":
        fnames[eid] = "01.N1-identify-competitor-key-people.ts"
    else:
        fnames[eid] = os.path.basename(IDX[eid]["path"])
for e in ELS:
    emit_element(e, FOLDER + "/" + fnames[e["element"]], 4)
emit_element(PLAT, FOLDER + "/platform-writers/signal-projector.ts", 5, kind="platform")

# ---------------------------------------------------------------- L3 element.ts
order = sorted([e["element"] for e in ELS], key=lambda x: [int(p) if p.isdigit() else 999 for p in x.split(".")])
imps = []
for eid in order:
    imps.append('import { element as e_%s } from "./%s"' % (eid.replace(".", "_"), fnames[eid].replace(".ts", ".ts")))
imps.append('import { element as e_projector } from "./platform-writers/signal-projector.ts"')
l3 = ['import { defineL3 } from "../../../../model.ts"', ""] + imps + ["",
      "export const element = defineL3({",
      '  id: "1.1.1", pcf: 10017, name: "Assess the external environment", level: 3, parent: "1.1", origin: "apqc",',
      "  // records this process owns: one writer per property, written by its activities and tasks",
      "  owns: " + js(OWN_IDS) + ",",
      "  // records only 1.1.1 elements write, whose owner is UNDEFINED in the doc and in merged.json",
      "  ownerUndefined: " + js(UNDEF_OWNER_IDS) + ",",
      "  // a writer that is platform code, not an element of 1.1.1",
      '  platformWriters: ["platform:signal-projector"],',
      "})", "",
      "// the activities and the custom task, in PCF order. The reads of 1.1.1 are the union of theirs (no separate list).",
      "export const children = [" + ", ".join("e_" + x.replace(".", "_") for x in order) + "] as const",
      "export const platformWriterDecls = [e_projector] as const", ""]
open(FOLDER + "/element.ts", "w").write("\n".join(l3).replace('.ts.ts', '.ts'))

# ---------------------------------------------------------------- pointers.ts (one hop out, no schema)
FOREIGN = {}
for e in ELS + [PLAT]:
    for w in e["writes"]:
        if w["record"] not in ALL_IDS:
            FOREIGN.setdefault(w["record"], {"readBy": [], "writtenBy": []})["writtenBy"].append(dict(element=e["element"], properties=w["properties"]))
    for r in READS[e["element"]][0]:
        if r["record"] not in ALL_IDS:
            FOREIGN.setdefault(r["record"], {"readBy": [], "writtenBy": []})
            if e["element"] not in FOREIGN[r["record"]]["readBy"]:
                FOREIGN[r["record"]]["readBy"].append(e["element"])
pl = ['import type { PointerRecord } from "../../../../model.ts"', 'import { undef } from "../../../../model.ts"', "",
      "// Records outside the 1.1.1 schema that 1.1.1 elements read or write, one hop out. Pointers only: no property types, no instances.",
      "export const pointers: readonly PointerRecord[] = ["]
for rid in sorted(FOREIGN):
    rec = M["records"].get(rid, {})
    kp = known_props(rid)
    owns = M["owns"].get(rid, {})
    if kp:
        props = js(kp)
    elif "*" in owns:
        props = '"*"'
    else:
        props = 'undef("P12", "no property of this record is known: nothing in merged.json or the doc lists one")'
    owner = rec.get("owner")
    ownerj = js(owner) if owner else ('"platform"' if rec.get("owner_status") == "platform" else 'undef("G25", "owner is UNDEFINED")')
    if owner == "UNDEFINED": ownerj = 'undef("G25", "owner is UNDEFINED in merged.json")'
    route = rec.get("route")
    routej = js(route) if route and route != "UNDEFINED" else 'undef("G08", "route is not named")'
    wb = FOREIGN[rid]["writtenBy"]
    pl.append("  { id: %s, name: %s, route: %s, owner: %s, ownerStatus: %s, properties: %s, readBy: %s, writtenBy1_1_1: %s }," % (
        js(rid), js(rec.get("name", rid)), routej, ownerj, js(rec.get("owner_status")), props, js(sorted(FOREIGN[rid]["readBy"])),
        js([dict(element=x["element"], properties=x["properties"]) for x in wb])))
pl += ["]", ""]
open(FOLDER + "/pointers.ts", "w").write("\n".join(pl))

# ---------------------------------------------------------------- reconciliation + summary
SUMMARY = dict(records=len(ALL_IDS), properties=sum(len(REC[r]["props"]) for r in ALL_IDS),
               per_record={r: len(REC[r]["props"]) for r in ALL_IDS}, fixes=[dict(id=a, reader=b, result=c) for a, b, c in APPLIED],
               pointers=sorted(FOREIGN), elements=len(ELS), reconciliation=RECON)
json.dump(SUMMARY, open(OUT + "/tools/generate-summary.json", "w"), indent=1)
print(json.dumps({k: SUMMARY[k] for k in ("records", "properties", "per_record", "elements")}, indent=0))
print("fixes:", [(a, c) for a, b, c in APPLIED])
print("pointers:", len(FOREIGN))
