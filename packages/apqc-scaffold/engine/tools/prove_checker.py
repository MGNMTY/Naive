"""Proves the checker catches each rule. Real tree: one deliberate break, then revert and compare hashes.
Temp copies: one mutation per rule. Run: python3 tools/prove_checker.py"""
import glob, hashlib, json, os, shutil, subprocess, tempfile
ENGINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # engine/: the code
ROOT = os.path.dirname(ENGINE)                                          # scaffold root: engine/ and venture/
def checker(root):
    r = subprocess.run(["node", "engine/tools/check.ts"], cwd=root, capture_output=True, text=True)
    return r.returncode, [l.strip() for l in r.stdout.splitlines() if l.startswith("  ") or l.startswith("FAIL") or l.startswith("PASS")]
def g(root, pat):
    """records/ sit in the L2 folder (they are owned by an L2 group); element files sit in the L3 folder."""
    levels = "*/*/" if pat.startswith("records/") else "*/*/*/"
    return glob.glob(os.path.join(root, "engine/functions/" + levels + pat))[0]
def sub(path, old, new):
    s = open(path).read()
    assert s.count(old) == 1, (path, old, s.count(old))
    open(path, "w").write(s.replace(old, new))
def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()
def find_up(start, rel):
    """The first path `rel` that exists at `start` or a parent. The monorepo hoists node_modules above the scaffold."""
    d = os.path.abspath(start)
    while True:
        cand = os.path.join(d, rel)
        if os.path.exists(cand): return cand
        parent = os.path.dirname(d)
        if parent == d: raise SystemExit("not found above " + start + ": " + rel)
        d = parent
def copy_root(dst):
    """Copy the scaffold without node_modules, then link node_modules. @naive/engine and @ventures/* point at the
    copy, so a mutation is what runs. Every other install links at the hoisted node_modules."""
    shutil.copytree(ROOT, dst, ignore=lambda d, names: [n for n in names if n == "node_modules" or n.startswith(".prove-runtime-")])
    nm, src = os.path.join(dst, "node_modules"), find_up(ROOT, "node_modules")
    os.makedirs(nm)
    for e in os.listdir(src):
        if e in ("@naive", "@ventures"):
            os.makedirs(os.path.join(nm, e))
            for x in os.listdir(os.path.join(src, e)):
                if e == "@naive" and x == "engine": target = os.path.join(dst, "engine")
                elif e == "@ventures": target = os.path.join(dst, "venture", x)
                else: target = os.path.realpath(os.path.join(src, e, x))
                os.symlink(target, os.path.join(nm, e, x))
        else: os.symlink(os.path.join(src, e), os.path.join(nm, e))
def built(r, tpl):
    """The record a template.ts builds, as JSON (runs it with node)."""
    js = "import t from '" + r + tpl + "'; import { Effect } from 'effect'; console.log(JSON.stringify(await Effect.runPromise(t.build)))"
    o = subprocess.run(["node", "--input-type=module", "-e", js], cwd=r + "/engine", capture_output=True, text=True)
    assert o.returncode == 0, o.stderr
    return json.loads(o.stdout)
def tpl_edit(r, tpl, fn):
    """Hand-edit what a template builds: replace template.ts with one that returns the edited record as is."""
    d = built(r, tpl); fn(d)
    open(r + tpl, "w").write('import { Effect } from "effect"\nimport type { Template } from "@naive/engine/effect/conventions.ts"\nexport default { kind: ' + json.dumps(d["kind"]) + ', scope: ' + json.dumps(d.get("scope", "tenant")) + ', build: Effect.succeed(' + json.dumps(d) + ') } satisfies Template\n')
def edit(path, fn):
    d = json.load(open(path)); fn(d); json.dump(d, open(path, "w"), indent=2)

# ---- real tree, break 1: a writer outside 1.1.1
print("== real tree, before:", checker(ROOT)[1][-1])
comp = g(ROOT, "records/company.ts"); h0 = sha(comp)
sub(comp, '"key_people[]": prop({ type: keyPeople, writer: "naive.catalog-writer"', '"key_people[]": prop({ type: keyPeople, writer: "3.2.1.1"')
rc, out = checker(ROOT)
print("== real tree, break 1 (company key_people[] writer naive.catalog-writer -> 3.2.1.1): exit", rc); [print(" ", l) for l in out[:4]]
sub(comp, '"key_people[]": prop({ type: keyPeople, writer: "3.2.1.1"', '"key_people[]": prop({ type: keyPeople, writer: "naive.catalog-writer"')
print("== reverted, hash identical:", sha(comp) == h0, "|", checker(ROOT)[1][-1])

# ---- real tree, break 2: a tenant-relative property put in the catalog classification (relationships[].role: tenant -> catalog)
cls = os.path.join(ENGINE, "scope-classification.ts"); h1 = sha(cls)
KIND_T = '"relationships[].role": T("the old kind'
KIND_C = '"relationships[].role": C("the old kind'
sub(cls, KIND_T, KIND_C)
rc, out = checker(ROOT)
print("== real tree, break 2 (company-relationship relationships[].role classified catalog, but it is tenant): exit", rc); [print(" ", l) for l in out[:6]]
sub(cls, KIND_C, KIND_T)
print("== reverted, hash identical:", sha(cls) == h1, "|", checker(ROOT)[1][-1])

EE = "/venture/acme/strategy/business-concept"
REL = EE + "/companies/stripe.json"
# ---- real tree, break 3: ownership comes from the L2 folder (R3). A record moved under another L2 folder fails; moved to another subfolder of its own L2 it still passes.
_rel = ROOT + REL; _h = sha(_rel); _b = os.path.dirname(os.path.dirname(os.path.dirname(_rel)))
os.makedirs(ROOT + "/venture/acme/strategy/business-concept/research/2026", exist_ok=True)
shutil.move(_rel, ROOT + "/venture/acme/strategy/business-concept/research/2026/stripe.json")
_rc, _out = checker(ROOT)
print("== real tree, legal move (companies/stripe.json -> research/2026/stripe.json, same L2): exit", _rc, "|", _out[-1])
shutil.move(ROOT + "/venture/acme/strategy/business-concept/research/2026/stripe.json", ROOT + "/venture/acme/strategy/business-strategy/stripe.json")
_rc, _out = checker(ROOT)
print("== real tree, break 3 (stripe.json moved under L2 business-strategy): exit", _rc); [print(" ", l) for l in _out[:3]]
shutil.move(ROOT + "/venture/acme/strategy/business-strategy/stripe.json", _rel); shutil.rmtree(ROOT + "/venture/acme/strategy/business-concept/research")
print("== reverted, hash identical:", sha(_rel) == _h, "|", checker(ROOT)[1][-1])
def role_writer_mismatch(r): edit(r + REL, lambda d: d["relationships"][0]["status"].__setitem__("writer", "1.1.1.3"))   # competitor-role entry written by 1.1.1.3
def role_unwritten(r): edit(r + REL, lambda d: d["relationships"][0].__setitem__("role", {"state": "unwritten"}))
def duplicate_entry(r): edit(r + REL, lambda d: d["relationships"].append(dict(d["relationships"][0])))
def role_neither(r): edit(r + REL, lambda d: d["relationships"][0]["role"].__setitem__("value", "neither"))
def byrole_missing_role(r): sub(g(r, "records/company-relationship.ts"), 'writer: ROLE_WRITER, none: false, note: "tracked', 'writer: { byRole: { competitor: "1.1.1.1" } }, none: false, note: "tracked')
def byrole_third_writer(r): sub(g(r, "records/company-relationship.ts"), 'writer: ROLE_WRITER, none: true, note: "none when tracked"', 'writer: byRole("1.1.1.1", "1.1.1.10"), none: true, note: "none when tracked"')

V1 = "/engine/catalog/companies/stripe/v1.json"
V2 = "/engine/catalog/companies/stripe/v2.json"
def pin_missing_version(r): edit(r + REL, lambda d: d["relationships"][0]["company_version_at_entry"].__setitem__("value", 9))
def claim_pin_missing_version(r): edit(r + REL, lambda d: d["relationships"][0]["claims[]"]["value"][0].__setitem__("judged_against_company_version", 7))
def edit_sealed_v1(r):
    # edit v1 and re-seal nothing: the chain in v2 breaks
    edit(r + V1, lambda d: d["properties"]["name"].__setitem__("value", "Stripe Inc"))
def edit_tip_v2(r): edit(r + V2, lambda d: d["properties"]["strategy.positioning"].__setitem__("value", "Changed"))
def rewrite_chain_keep_lock(r):
    # an editor changes v1 and repairs v2's previous_sha256, but not the lock
    edit(r + V1, lambda d: d["properties"]["name"].__setitem__("value", "Stripe Inc"))
    h = hashlib.sha256(open(r + V1, "rb").read()).hexdigest()
    edit(r + V2, lambda d: d.__setitem__("previous_sha256", h))
def remove_sealed_version(r): os.remove(r + V1)
def catalog_written_by_activity(r): edit(r + V2, lambda d: d["properties"]["domain"].__setitem__("writer", "1.1.1.1"))
def catalog_schema_writer_activity(r): sub(g(r, "records/company.ts"), '"name": prop({ type: str(), writer: "naive.catalog-writer"', '"name": prop({ type: str(), writer: "1.1.1.1"')
def activity_writes_catalog(r): sub(g(r, "02-analyze-and-evaluate-competition.ts"), '    { record: "venture/venture-profile", properties: ["industry"] },', '    { record: "venture/venture-profile", properties: ["industry"] },\n    { record: "1.1/company", properties: ["key_people[]"] },')

def anticipated_in_catalog(r): edit(r + V2, lambda d: d["properties"].__setitem__("anticipated_moves[]", {"state": "unwritten"}))
def old_next_move_in_catalog(r): edit(r + V1, lambda d: d["properties"].__setitem__("next_move", {"state": "unwritten"}))
def anticipated_pin_missing(r): edit(r + REL, lambda d: d["relationships"][0].__setitem__("anticipated_moves[]", {"state": "written", "value": [{"move": "Launch a cheaper tier", "kind": "expected-next-move", "judged_against_company_version": 5, "sources": [{"url": "https://example.org/x", "fetched_at": "2026-12-12T14:00:00Z", "quote": "q", "page_hash": "sha256:0000", "source_class": "official-primary", "basis": "stated"}]}], "writer": "1.1.1.2", "at": "2026-12-12T17:00:00Z"}))
def anticipated_wrong_writer(r): edit(r + REL, lambda d: d["relationships"][0].__setitem__("anticipated_moves[]", {"state": "written", "value": None, "writer": "1.1.1.1", "at": "2026-12-12T17:00:00Z"}))

TALLY = [0, 0]   # caught, tried (temp-copy trials)
def trial(name, fn):
    d = tempfile.mkdtemp(); copy_root(d + "/s"); r = d + "/s"
    fn(r); rc, out = checker(r)
    TALLY[1] += 1; TALLY[0] += rc != 0
    print("== temp copy:", name, "-> exit", rc, "|", (out[1] if len(out) > 1 else out)); shutil.rmtree(d)
def trial2(name, code, fn):
    """A break that must be caught by rule code (it may trip others too). Prints the first line of that rule."""
    d = tempfile.mkdtemp(); copy_root(d + "/s"); r = d + "/s"
    fn(r); rc, out = checker(r)
    hit = [l for l in out if l.startswith(code + " ")]
    TALLY[1] += 1; TALLY[0] += rc != 0 and bool(hit)
    print("== temp copy:", name, "-> exit", rc, "|", code, "fired:", bool(hit), "|", (hit[0] if hit else out[:2])); shutil.rmtree(d)
def control(name, fn):
    """A legal change: the checker must PASS."""
    d = tempfile.mkdtemp(); copy_root(d + "/s"); r = d + "/s"
    fn(r); rc, out = checker(r)
    print("== temp copy (control, expect PASS):", name, "-> exit", rc, "|", out[-1] if out else out); shutil.rmtree(d)
    return rc == 0
def two_writers(r): sub(g(r, "records/company.ts"), '"key_people[]": prop({ type: keyPeople, writer: "naive.catalog-writer"', '"key_people[]": prop({ type: keyPeople, writer: ["naive.catalog-writer", "1.1.1.3"]')
def instance_undefined(r): tpl_edit(r, "/engine/catalog/companies/template.ts", lambda d: d["properties"].__setitem__("name", {"state": "UNDEFINED"}))
def null_not_allowed(r): tpl_edit(r, "/engine/catalog/companies/template.ts", lambda d: d["properties"].__setitem__("name", {"state": "written", "value": None, "writer": "1.1.1.1", "at": "2026-12-12T14:00:00Z"}))
def open_written(r):   # the industry id writer made UNDEFINED again; payments v1 has it written
    ind = g(r, "records/industry.ts")
    sub(ind, 'import { record, prop, str, int, enumOf } from', 'import { record, prop, str, int, enumOf, undef } from')
    sub(ind, '"id": prop({ type: str(), writer: W, none: false, note: "the industry slug', '"id": prop({ type: str(), writer: undef("P01", "open"), none: false, note: "the industry slug')
def approved_before_write(r): edit(r + "/engine/catalog/industries/payments/v1.json", lambda d: d["review"]["naive.catalog-writer"].__setitem__("at", "2026-12-12T13:00:00Z"))
def missing_empty(r): os.remove(r + "/engine/catalog/signals/template.ts")
def read_bad(r): sub(g(r, "01-identify-competitors.ts"), 'properties: ["performance-of-existing-products-services-against-market-opportunities"]', 'properties: ["no-such-property"]')
def two_scopes(r): sub(os.path.join(r, "engine/scope-classification.ts"), '"relationships[].status": T("decided by Torian: tenant")', '"relationships[].status": ["catalog", "tenant"]')
def no_scope(r): sub(os.path.join(r, "engine/scope-classification.ts"), '    "domain": C("decided by Torian: catalog"),\n', '')
def tenant_prop_in_catalog_instance(r): tpl_edit(r, "/engine/catalog/companies/template.ts", lambda d: d["properties"].__setitem__("status", {"state": "unwritten"}))
def dangling_pointer(r): edit(r + EE + "/companies/stripe.json", lambda d: d["key"].__setitem__("companyId", {"state": "written", "value": "no-such-company"}))
def pointer_to_tenant(r):
    m = os.path.join(r, "engine/scope-classification.ts")
    sub(m, '"1.1/company-relationship": "company.catalog" as RecordId', '"1.1/company-relationship": "company-relationship.tenant" as RecordId')
def missing_catalog_id(r): tpl_edit(r, EE + "/companies/template.ts", lambda d: d["key"].pop("companyId"))
def code_in_tree(r): open(r + EE + "/helper.ts", "w").write("export const x = 1\n")
def pdf_in_tree(r): open(r + EE + "/companies/stripe.pdf", "wb").write(b"%PDF")
def readme_ok(r): pass
for n, fn in [("C1 two writers on one property", two_writers), ("C3 read of a property that does not exist", read_bad), ("C4 instance contains UNDEFINED", instance_undefined),
              ("C4 NULL on a property that cannot be none", null_not_allowed), ("C4 written cell on an open property", open_written),
              ("C4 approval older than the write", approved_before_write), ("C28 record kind with no template.ts (signals)", missing_empty),
              ("C5 property with two scopes", two_scopes), ("C5 property with no scope", no_scope),
              ("C7 tenant property inside a catalog instance", tenant_prop_in_catalog_instance),
              ("C6 tenant catalogId names no catalog entity", dangling_pointer), ("C6 tenant record points at a tenant record", pointer_to_tenant),
              ("C6 tenant key without catalogId", missing_catalog_id),
              ("C8 a .ts file in the data tree", code_in_tree),
              ("C8 a .pdf in the venture tree (rendered documents go to public/)", pdf_in_tree),
              ("C12 competitor-role entry whose status was written by 1.1.1.3", role_writer_mismatch), ("C12 entry with unwritten role", role_unwritten),
              ("C12 two entries for the same (product, company)", duplicate_entry), ("C12 role neither", role_neither),
              ("C12 entry property missing a writer for the substitute role", byrole_missing_role), ("C12 role writer that does not list the property", byrole_third_writer),
              ("C15 entry pin names a company version that does not exist", pin_missing_version), ("C15 claim pin names a company version that does not exist", claim_pin_missing_version),
              ("C14 sealed v1 edited", edit_sealed_v1), ("C14 latest version v2 edited", edit_tip_v2),
              ("C14 v1 edited and v2 chain repaired, lock not", rewrite_chain_keep_lock), ("C14 sealed version v1 removed", remove_sealed_version),
              ("C13 catalog version cell written by 1.1.1.1", catalog_written_by_activity), ("C13 catalog company schema property written by 1.1.1.1", catalog_schema_writer_activity),
              ("C13 a 1.1.1 activity writes the catalog company", activity_writes_catalog),
              ("C7 anticipated_moves[] put in a catalog company version", anticipated_in_catalog), ("C4 old next_move put back in a catalog company version", old_next_move_in_catalog),
              ("C15 anticipated move pin names a company version that does not exist", anticipated_pin_missing), ("C12 anticipated_moves[] written by 1.1.1.1 instead of 1.1.1.2", anticipated_wrong_writer)]:
    trial(n, fn)

# ---- real tree, break 3 (C8): a .ts file dropped into the data tree
drop = os.path.join(ROOT, "venture/acme/strategy/business-concept/helper.ts")
open(drop, "w").write("export const x = 1\n")
rc, out = checker(ROOT)
print("== real tree, break 3 (C8: helper.ts dropped into tree/): exit", rc); [print(" ", l) for l in out[:3]]
os.remove(drop)
print("== reverted, file gone:", not os.path.exists(drop), "|", checker(ROOT)[1][-1])

# ---- real tree, break 4 (C9): a report skill reads a field that does not exist
skill = os.path.join(ENGINE, "report-skills/competitor-landscape.ts"); h2 = sha(skill)
sub(skill, '"relationships[].claims[]", "relationships[].strategy.price_position"', '"relationships[].claims[]", "relationships[].no_such_field"')
rc, out = checker(ROOT)
print("== real tree, break 4 (C9: report skill reads company-relationship.tenant#relationships[].no_such_field): exit", rc); [print(" ", l) for l in out[:3]]
sub(skill, '"relationships[].claims[]", "relationships[].no_such_field"', '"relationships[].claims[]", "relationships[].strategy.price_position"')
print("== reverted, hash identical:", sha(skill) == h2, "|", checker(ROOT)[1][-1])

# ---- real tree, break 5 (C34): a hand-written .md report dropped into public/ (only sealed snapshots of a report.ts live there)
os.makedirs(os.path.join(ROOT, "venture/acme/public/strategy/business-concept/companies"), exist_ok=True)
md = os.path.join(ROOT, "venture/acme/public/strategy/business-concept/companies/competitor-landscape.md")
open(md, "w").write("# report\n")
rc, out = checker(ROOT)
print("== real tree, break 5 (C34: competitor-landscape.md in public/): exit", rc); [print(" ", l) for l in out[:3]]
os.remove(md); shutil.rmtree(os.path.join(ROOT, "venture/acme/public/strategy"))
print("== reverted, file gone:", not os.path.exists(md), "|", checker(ROOT)[1][-1])

# ---- real tree, break 6 (C10): the standard report reads a record outside its baseline
sub(skill, '{ record: "comparison-dimensions.tenant", fields: ["dimensions[]"] },', '{ record: "comparison-dimensions.tenant", fields: ["dimensions[]"] },\n    { record: "person.catalog", fields: "*" },')
rc, out = checker(ROOT)
print("== real tree, break 6 (C10: competitor-landscape reads person.catalog, not in baseline 1.1.1; was market-analysis.tenant until answer 1 made it essential): exit", rc); [print(" ", l) for l in out[:3]]
sub(skill, '{ record: "comparison-dimensions.tenant", fields: ["dimensions[]"] },\n    { record: "person.catalog", fields: "*" },', '{ record: "comparison-dimensions.tenant", fields: ["dimensions[]"] },')
print("== reverted, hash identical:", sha(skill) == h2, "|", checker(ROOT)[1][-1])

# ---- real tree, break 7 (C11): a catalog instance put into the venture tree
src = os.path.join(ROOT, "engine/catalog/companies/stripe/v2.json")
dst = os.path.join(ROOT, "venture/acme/strategy/business-concept/companies/catalog-stripe.json")
shutil.copyfile(src, dst)
rc, out = checker(ROOT)
print("== real tree, break 7 (C11: catalog stripe/v2.json copied into venture/acme/.../companies/): exit", rc); [print(" ", l) for l in out[:4]]
os.remove(dst)
print("== reverted, file gone:", not os.path.exists(dst), "|", checker(ROOT)[1][-1])

# ---- real tree, break 8 (C11): a function folder removed
gone = os.path.join(ROOT, "venture/acme/strategy/business-concept/README.md")
shutil.move(gone, os.path.join(ROOT, "README-moved.md"))
rc, out = checker(ROOT)
print("== real tree, break 8 (C33: strategy/business-concept/README.md removed, so the L2 folder is not built): exit", rc); [print(" ", l) for l in out[:3]]
shutil.move(os.path.join(ROOT, "README-moved.md"), gone)
print("== reverted, README back:", os.path.isfile(gone), "|", checker(ROOT)[1][-1])

# ---- real tree, break 9 (C12): a competitor-role entry whose cell writer is the substitute-role writer
rel = os.path.join(ROOT, "venture/acme/strategy/business-concept/companies/stripe.json"); h3 = sha(rel); orig = open(rel).read()
edit(rel, lambda d: d["relationships"][0]["status"].__setitem__("writer", "1.1.1.3"))
rc, out = checker(ROOT)
print("== real tree, break 9 (C12: companies/stripe.json relationships[0].status writer 1.1.1.1 -> 1.1.1.3, role competitor): exit", rc); [print(" ", l) for l in out[:3]]
open(rel, "w").write(orig)
print("== reverted, hash identical:", sha(rel) == h3, "|", checker(ROOT)[1][-1])

# ---- real tree, break 10 (C14): sealed catalog version v1 edited
v1 = os.path.join(ROOT, "engine/catalog/companies/stripe/v1.json"); h4 = sha(v1); orig4 = open(v1).read()
edit(v1, lambda d: d["properties"]["name"].__setitem__("value", "Stripe Inc"))
rc, out = checker(ROOT)
print("== real tree, break 10 (C14: catalog stripe/v1.json name edited after v2 sealed it): exit", rc); [print(" ", l) for l in out[:3]]
open(v1, "w").write(orig4)
print("== reverted, hash identical:", sha(v1) == h4, "|", checker(ROOT)[1][-1])

# ---- real tree, break 11 (C15): entry pin names a version that does not exist
edit(rel, lambda d: d["relationships"][0]["company_version_at_entry"].__setitem__("value", 9))
rc, out = checker(ROOT)
print("== real tree, break 11 (C15: company_version_at_entry 1 -> 9; v3 exists since answer 9): exit", rc); [print(" ", l) for l in out[:3]]
open(rel, "w").write(orig)
print("== reverted, hash identical:", sha(rel) == h3, "|", checker(ROOT)[1][-1])

# ---- real tree, break 12 (C13): catalog company schema property given to 1.1.1.1
h5 = sha(comp)
sub(comp, '"name": prop({ type: str(), writer: "naive.catalog-writer"', '"name": prop({ type: str(), writer: "1.1.1.1"')
rc, out = checker(ROOT)
print("== real tree, break 12 (C13: company.name writer naive.catalog-writer -> 1.1.1.1): exit", rc); [print(" ", l) for l in out[:4]]
sub(comp, '"name": prop({ type: str(), writer: "1.1.1.1"', '"name": prop({ type: str(), writer: "naive.catalog-writer"')
print("== reverted, hash identical:", sha(comp) == h5, "|", checker(ROOT)[1][-1])


# ---- T02 to T04 breaks (Dec 12, 2026)
TR = EE + "/trends/instant-payments-adoption.json"
SR = EE + "/segments/us-adults-25-34.json"
TV1 = "/engine/catalog/trends/instant-payments-adoption/v1.json"
def trend_pin_missing(r): edit(r + TR, lambda d: d["properties"]["trend_version_at_entry"].__setitem__("value", 5))
def segment_pin_missing(r): edit(r + SR, lambda d: d["properties"]["segment_version_at_entry"].__setitem__("value", 2))
def edit_sealed_trend_v1(r): edit(r + TV1, lambda d: d["properties"]["text"].__setitem__("value", "Changed"))
def stored_landscape_in_venture(r):
    os.makedirs(r + EE, exist_ok=True)
    json.dump({"kind": "landscape", "scope": "tenant", "key": {}, "properties": {}, "review": {}}, open(r + EE + "/landscape.json", "w"))
def catalog_fields_in_venture_trend(r):
    edit(r + TR, lambda d: d["properties"].__setitem__("text", {"state": "written", "value": "Adoption of instant payments keeps rising", "writer": "naive.catalog-writer", "at": "2026-12-12T14:30:00Z"}))
def trend_wrong_category_writer(r):
    def f(d):
        for k in ("relevance", "impact", "trend_version_at_entry"): d["properties"][k]["writer"] = "1.1.1.5"
        d["review"] = {"1.1.1.5": d["review"].pop("1.1.1.4")}
    edit(r + TR, f)
def segment_catalog_written_by_activity(r): sub(g(r, "records/demographic-segment.ts"), '"count": prop({ type: int(), writer: "naive.catalog-writer"', '"count": prop({ type: int(), writer: "1.1.1.9"')
for n, fn in [("T02 C15 trend pin names a trend version that does not exist", trend_pin_missing),
              ("T04 C15 segment pin names a segment version that does not exist", segment_pin_missing),
              ("T02 C14 sealed trend version v1 edited", edit_sealed_trend_v1),
              ("T03 C16 stored landscape record in the venture", stored_landscape_in_venture),
              ("T02 C7 catalog field text in a venture trend relationship", catalog_fields_in_venture_trend),
              ("T02 C4 trend relationship written by 1.1.1.5 but the pinned trend is economic (1.1.1.4)", trend_wrong_category_writer),
              ("T04 C13 segment catalog property written by 1.1.1.9", segment_catalog_written_by_activity)]:
    trial(n, fn)


# ---- B02/B04 (Dec 12, 2026): baseline completeness drops when a trend or segment relationship is missing.
# The baseline cannot reach "complete" in the scaffold (comparison-dimensions.json is the empty default: a venture-wide file whose tenant key is unwritten),
# so the drop is shown per record: the relationship goes from present (draft) to "does not exist".
def baseline_lines(root):
    r = subprocess.run(["node", "engine/tools/check.ts"], cwd=root, capture_output=True, text=True)
    return r.returncode, [l.strip() for l in r.stdout.splitlines() if l.strip().startswith(("missing", "ok ")) or l.startswith("baseline ")]
drop_ok = 0
for name, victim, rec in [("trend relationship", EE + "/trends/instant-payments-adoption.json", "trend-relationship.tenant"),
                          ("segment relationship", EE + "/segments/us-adults-25-34.json", "segment-relationship.tenant")]:
    d = tempfile.mkdtemp(); copy_root(d + "/s"); r = d + "/s"
    rc0, before = baseline_lines(r)
    os.remove(r + victim)
    rc1, after = baseline_lines(r)
    b4 = [l for l in before if rec in l]; af = [l for l in after if rec in l]
    dropped = rc1 == 0 and bool(af) and "does not exist" in af[0] and "does not exist" not in b4[0]
    drop_ok += dropped
    print("== temp copy: baseline, remove the", name, "-> checker exit", rc1, "| before:", b4[0] if b4 else None, "| after:", af[0] if af else None, "| dropped:", dropped, "|", after[0])
    shutil.rmtree(d)
print("== baseline drop tests:", drop_ok, "/ 2")

# ---- B06 (Dec 12, 2026): the standard report now reads signals.catalog (in the baseline); a read of a non-baseline record is still caught by C10
def report_reads_non_baseline(r):
    sub(os.path.join(r, "engine/report-skills/competitor-landscape.ts"), '{ record: "signals.catalog", fields: ["competitor", "rounds[]", "launches[]", "first_seen", "last_seen"] },', '{ record: "signals.catalog", fields: ["competitor", "rounds[]", "launches[]", "first_seen", "last_seen"] },\n    { record: "person.catalog", fields: "*" },')
for n, fn in [("B06 C10 standard report reads person.catalog, not in baseline 1.1.1", report_reads_non_baseline)]:
    trial(n, fn)

# ---- t865u (Dec 12, 2026): versioned signals and industry, baseline pin manifest
BM = EE + "/baselines/1.1.1-v1.json"
def bm_edit(r, fn): edit(r + BM, fn)
def pin_missing_catalog_version(r): bm_edit(r, lambda d: d["pins"]["signals.catalog"].__setitem__("stripe", 4))
def pin_missing_industry_version(r): bm_edit(r, lambda d: d["pins"]["industry.catalog"].__setitem__("payments", 2))
def baseline_missing_pin(r): bm_edit(r, lambda d: d["pins"]["trend.catalog"].pop("instant-payments-adoption"))
def baseline_missing_record_pins(r): bm_edit(r, lambda d: d["pins"].pop("signals.catalog"))
def manifest_has_catalog_field(r): bm_edit(r, lambda d: d.__setitem__("company_name", "Stripe"))
def seal(r):
    edit(r + BM, lambda d: d.__setitem__("state", "sealed"))
    json.dump({"1.1.1-v1": sha(r + BM)}, open(r + EE + "/sealed.lock.json", "w"))
def sealed_baseline_edited(r):
    seal(r); bm_edit(r, lambda d: d["pins"]["company.catalog"].__setitem__("stripe", 1))
def sealed_baseline_edited_and_relocked_state(r):
    seal(r); bm_edit(r, lambda d: d.__setitem__("state", "draft"))
def report_renders_latest(r):
    sub(os.path.join(r, "engine/report-skills/competitor-landscape.ts"), '  rendersFrom: "baseline-pins",', '')
def signals_sealed_edited(r):
    edit(r + "/engine/catalog/signals/stripe/v1.json", lambda d: d["properties"]["last_seen"].__setitem__("value", "2026-12-13T00:00:00Z"))
def signals_written_by_projector(r):
    edit(r + "/engine/catalog/signals/stripe/v1.json", lambda d: d["properties"]["competitor"].__setitem__("writer", "platform:signal-projector"))
for n, fn in [("C17 baseline pin names a signals version that does not exist", pin_missing_catalog_version),
              ("C17 baseline pin names an industry version that does not exist", pin_missing_industry_version),
              ("C17 baseline does not pin an included trend", baseline_missing_pin),
              ("C17 baseline does not pin signals at all", baseline_missing_record_pins),
              ("C17 manifest carries a catalog field", manifest_has_catalog_field),
              ("C18 sealed baseline edited", sealed_baseline_edited),
              ("C18 sealed baseline set back to draft", sealed_baseline_edited_and_relocked_state),
              ("C19 standard report does not declare rendersFrom baseline-pins", report_renders_latest),
              ("C14 sealed signals version edited", signals_sealed_edited),
              ("C13 signals version written by the signal projector", signals_written_by_projector)]:
    trial(n, fn)


# ---- answers update (Torian, Dec 12, 2026, pt879u): scales, approval, products, regulation, markets, venture-wide records
def relock(r, d, eid):
    lk = r + "/engine/catalog/versions.lock.json"; l = json.load(open(lk))
    vs = sorted(glob.glob(r + "/engine/catalog/" + d + "/" + eid + "/v*.json"), key=lambda x: int(os.path.basename(x)[1:-5]))
    l[d][eid]["tip_sha256"] = sha(vs[-1]); json.dump(l, open(lk, "w"), indent=2)
SC = "/engine/scales.ts"
IND = "/engine/catalog/industries/payments/v1.json"
REG = "/engine/catalog/industry-regulations/payments--US/v1.json"
V3 = "/engine/catalog/companies/stripe/v3.json"
MKT = EE + "/markets/us-online-payments.json"
VP = "/venture/acme/venture.json"
JUR = EE + "/jurisdictions.json"
def scale_level_undescribed(r): sub(r + SC, '{ level: "light", description: "registration, disclosure or standard rules, with no prior approval needed" }', '{ level: "light", description: "" }')
def scale_enum_differs(r): sub(g(r, "records/industry.ts"), '"rivalry": prop({ type: rated("rivalry")', '"rivalry": prop({ type: cell(enumOf(["low", "high"]))')
def scale_missing(r): sub(r + SC, 'clockspeed: "clockspeed", ', '')
def scale_number_as_enum(r): sub(g(r, "records/industry.ts"), '"time_to_revenue_days": prop({ type: cell(int())', '"time_to_revenue_days": prop({ type: rated("clockspeed")')
def catalog_approved_by_venture(r): edit(r + IND, lambda d: d["review"]["naive.catalog-writer"].__setitem__("by", "founder")); relock(r, "industries", "payments")
def catalog_reviewed_by_activity(r):
    edit(r + REG, lambda d: d.__setitem__("review", {"1.1.1.5": {"state": "draft"}})); relock(r, "industry-regulations", "payments--US")
def tenant_approved_by_naive(r): edit(r + REL, lambda d: d["review"].__setitem__("1.1.1.1", {"state": "approved", "by": "naive", "at": "2026-12-12T18:00:00Z"}))
def seal_with_drafts(r): seal(r)
def against_product_missing(r): edit(r + REL, lambda d: d["relationships"][0].__setitem__("against_company_product", {"state": "written", "value": "payments", "writer": "1.1.1.1", "at": "2026-12-12T17:30:00Z"}))
def against_product_ok(r):
    def f(d):
        e = d["relationships"][0]
        e["against_company_product"] = {"state": "written", "value": "payments", "writer": "1.1.1.1", "at": "2026-12-12T17:30:00Z"}
        e["company_version_at_entry"]["value"] = 3
    edit(r + REL, f)
def against_product_unknown_id(r):
    def f(d):
        e = d["relationships"][0]
        e["against_company_product"] = {"state": "written", "value": "radar", "writer": "1.1.1.1", "at": "2026-12-12T17:30:00Z"}
        e["company_version_at_entry"]["value"] = 3
    edit(r + REL, f)
def product_ids_repeat(r):
    edit(r + V3, lambda d: d["properties"]["products[]"]["value"][1].__setitem__("id", "payments")); relock(r, "companies", "stripe")
def regulation_id_mismatch(r): edit(r + REG, lambda d: d["properties"]["jurisdiction"].__setitem__("value", "CA")); relock(r, "industry-regulations", "payments--US")
def regulation_unknown_industry(r):
    os.rename(r + "/engine/catalog/industry-regulations/payments--US", r + "/engine/catalog/industry-regulations/lending--US")
    def f(d):
        d["key"]["id"]["value"] = "lending--US"; d["properties"]["id"]["value"] = "lending--US"; d["properties"]["industry"]["value"] = "lending"
    edit(r + "/engine/catalog/industry-regulations/lending--US/v1.json", f)
    lk = r + "/engine/catalog/versions.lock.json"; l = json.load(open(lk))
    l["industry-regulations"] = {"lending--US": {"latest": 1, "tip_sha256": sha(r + "/engine/catalog/industry-regulations/lending--US/v1.json")}}
    json.dump(l, open(lk, "w"), indent=2)
def dependencies_read_dropped(r): sub(g(r, "pointers.ts"), '"product-service-offering-modifications", "dependencies[]"]', '"product-service-offering-modifications"]')
def venture_wide_given_pointer(r): sub(r + "/engine/scope-classification.ts", '"1.1/comparison-dimensions": null,', '"1.1/comparison-dimensions": "company.catalog" as RecordId,')
def market_pin_missing(r): edit(r + MKT, lambda d: d["properties"]["market_version_at_entry"].__setitem__("value", 9))
def industry_pin_missing(r): edit(r + VP, lambda d: d["properties"]["industry"]["value"].__setitem__("version", 4))
def baseline_missing_regulation_pin(r): bm_edit(r, lambda d: d["pins"].pop("industry-regulation.catalog"))
def new_jurisdiction_unpinned(r): edit(r + JUR, lambda d: d["properties"]["jurisdictions[]"].__setitem__("value", ["US", "CA"]))
def baseline_missing_market_pin(r): bm_edit(r, lambda d: d["pins"]["market.catalog"].pop("us-online-payments"))
def activity_writes_industry(r): sub(g(r, "05-identify-political-and-regulatory-factors.ts"), '  writes: [\n', '  writes: [\n    { record: "1.1/industry", properties: ["clockspeed"] },\n')
def industry_cell_by_activity(r): edit(r + IND, lambda d: d["properties"]["rivalry"].__setitem__("writer", "1.1.1.2")); relock(r, "industries", "payments")
def regulation_back_on_industry(r): edit(r + IND, lambda d: d["properties"].__setitem__("regulation", {"state": "unwritten"})); relock(r, "industries", "payments")
def total_size_in_venture(r): edit(r + MKT, lambda d: d["properties"].__setitem__("total_market_size", {"state": "unwritten"}))
def person_pointer_in_key_people(r): edit(r + V3, lambda d: d["properties"]["key_people[]"].__setitem__("value", ["patrick-collison"])); relock(r, "companies", "stripe")
def market_on_unknown_market(r): edit(r + MKT, lambda d: d["key"].__setitem__("marketId", {"state": "written", "value": "eu-payments"}))
for n, code, fn in [
    ("A5 C20 a scale level has no description", "C20", scale_level_undescribed),
    ("A5 C20 industry rivalry enum is not the rivalry scale", "C20", scale_enum_differs),
    ("A5 C20 clockspeed cell has no adopted scale", "C20", scale_missing),
    ("A5 C20 time_to_revenue_days is a number scale but typed as levels", "C20", scale_number_as_enum),
    ("A6 C21 catalog version approved by the venture, not naive", "C21", catalog_approved_by_venture),
    ("A6 C21 catalog version reviewed as an activity part", "C21", catalog_reviewed_by_activity),
    ("A6 C21 venture part approved by naive", "C21", tenant_approved_by_naive),
    ("A6 C21 baseline sealed while pinned records are draft", "C21", seal_with_drafts),
    ("A9 C22 against_company_product not in the pinned company version (v1 has no products)", "C22", against_product_missing),
    ("A9 C22 against_company_product names an unknown product id of v3", "C22", against_product_unknown_id),
    ("A9 C22 product ids repeat inside stripe v3", "C22", product_ids_repeat),
    ("A4 C23 regulation id is not <industry>--<jurisdiction>", "C23", regulation_id_mismatch),
    ("A4 C23 regulation names an industry that is not in the catalog", "C23", regulation_unknown_industry),
    ("A7 C3 04/08 read 2.1.1 dependencies[], which the pointer record no longer lists", "C3", dependencies_read_dropped),
    ("A10 C6 venture-wide comparison-dimensions given a catalog pointer", "C6", venture_wide_given_pointer),
    ("A10 C15 market analysis pins a market version that does not exist", "C15", market_pin_missing),
    ("A11 C15 industry pointer pins an industry version that does not exist", "C15", industry_pin_missing),
    ("A10 C6 market analysis names a market that is not in the catalog", "C6", market_on_unknown_market),
    ("A4 C17 baseline does not pin industry-regulation", "C17", baseline_missing_regulation_pin),
    ("A4 C17 venture adds jurisdiction CA; payments--CA is included but not pinned", "C17", new_jurisdiction_unpinned),
    ("A10 C17 baseline does not pin the included market", "C17", baseline_missing_market_pin),
    ("A11 C13 a 1.1.1 activity writes the catalog industry again", "C13", activity_writes_industry),
    ("A11 C13 industry version cell written by 1.1.1.2", "C13", industry_cell_by_activity),
    ("A4 C4 regulation put back on the industry record", "C4", regulation_back_on_industry),
    ("A10 C7 total_market_size copied into the venture market analysis", "C7", total_size_in_venture),
    ("A2 C4 key_people[] holds person pointers instead of names", "C4", person_pointer_in_key_people)]:
    trial2(n, code, fn)
# ---- ownership update (pt886u, Dec 12, 2026): R0, R1, R3, R4, R5
BC = EE
BS = "/venture/acme/strategy/business-strategy"
JUR_ = EE + "/jurisdictions.json"
def mv(r, src, dst):
    os.makedirs(os.path.dirname(r + dst), exist_ok=True); shutil.move(r + src, r + dst)
def move_sub(r): mv(r, REL, BC + "/research/competitors/2026/stripe.json")
def move_flat(r): mv(r, REL, BC + "/stripe.json")
def reintroduce_l3(r):
    for c in ("companies", "trends", "segments", "markets"): mv(r, BC + "/" + c, BC + "/external-environment/" + c)
def jur_nested(r): mv(r, JUR_, BC + "/reference/jurisdictions.json")
def baseline_nested(r): mv(r, BM, BC + "/baselines/history/1.1.1-v1.json")
def cross_l2(r): mv(r, REL, BS + "/stripe.json")
def in_l1(r): mv(r, REL, "/venture/acme/strategy/stripe.json")
def in_l1_without_l2(r): mv(r, REL, "/venture/acme/products/stripe.json")
def unknown_l2(r): mv(r, REL, "/venture/acme/strategy/misc/stripe.json")
def venture_json_moved(r): mv(r, VP, BC + "/venture.json")
def venture_wide_at_root(r): mv(r, JUR_, "/venture/acme/jurisdictions.json")
def jur_cross_l2(r): mv(r, JUR_, "/venture/acme/strategy/business-models/jurisdictions.json")
def jur_misnamed(r): mv(r, JUR_, BC + "/juris.json")
def no_kind(r): edit(r + REL, lambda d: d.pop("kind"))
def old_record_field(r): edit(r + REL, lambda d: (d.pop("kind"), d.__setitem__("record", "company-relationship.tenant")))
def unknown_kind(r): edit(r + REL, lambda d: d.__setitem__("kind", "no-such-kind"))
def baseline_cross_l2(r): mv(r, BM, BS + "/baselines/1.1.1-v1.json")
def baseline_other_process(r): bm_edit(r, lambda d: d.__setitem__("process", "1.2.3"))
def lock_misplaced(r): seal(r); mv(r, BC + "/sealed.lock.json", BC + "/baselines/sealed.lock.json")
def baseline_misnamed(r): mv(r, BM, BC + "/baselines/v1.json")
def lock_orphan_key(r): json.dump({"1.1.1-v9": "0" * 64}, open(r + BC + "/sealed.lock.json", "w"))
def owner_l3(r): sub(g(r, "records/company.ts"), '  owner: "1.1",', '  owner: "1.1.1",')
def owner_undefined(r):
    f = g(r, "records/person.ts"); sub(f, '  owner: "1.1",', '  owner: undef("R98", "owner not decided"),')
def owner_unknown_l2(r): sub(g(r, "records/company.ts"), '  owner: "1.1",', '  owner: "9.9",')
def part_undefined_writer(r):
    f = os.path.join(r, "engine/venture-records/venture-profile.ts")
    sub(f, 'import { record, prop, str, int, obj, vaultRef }', 'import { record, prop, str, int, obj, vaultRef, undef }'); sub(f, 'type: str(), writer: "1.1.4.1", none: false', 'type: str(), writer: undef("R99", "open"), none: false')
def part_two_writers(r): sub(os.path.join(r, "engine/venture-records/venture-profile.ts"), 'writer: "1.1.1.2", none: false', 'writer: ["1.1.1.2", "1.1.4.1"], none: false')
def writer_outside_l2(r): sub(g(r, "records/jurisdictions.ts"), 'writer: "1.1.4.1"', 'writer: "1.2.5"')
def writer_undeclared(r): sub(g(r, "records/jurisdictions.ts"), 'writer: "1.1.4.1"', 'writer: "1.1.9.9"')
def skill_owner_mismatch(r): sub(os.path.join(r, "engine/report-skills/competitor-landscape.ts"), '  owner: "1.1",', '  owner: "1.2",')
def pointer_owner_process(r): sub(g(r, "pointers.ts"), 'route: "foundation/icp", owner: "3.1"', 'route: "foundation/icp", owner: "3.1.1"')
def vp_industry_unknown(r): edit(r + VP, lambda d: d["properties"]["industry"]["value"].__setitem__("id", "no-such-industry"))
def baseline_no_industry_pin(r): bm_edit(r, lambda d: d["pins"].pop("industry.catalog"))
def activity_writes_other_part(r): sub(g(r, "05-identify-political-and-regulatory-factors.ts"), '  writes: [\n', '  writes: [\n    { record: "venture/venture-profile", properties: ["name"] },\n')
for n, code, fn in [
    ("R3 C25 record moved under another L2 folder (business-strategy)", "C25", cross_l2),
    ("R3 C25 record placed directly in an L1 folder", "C25", in_l1),
    ("R3 C25 record placed in an L1 folder that has no L2 folder for it (products)", "C25", in_l1_without_l2),
    ("R3 C25 record under a folder that is not a fixed L2 folder of strategy", "C25", unknown_l2),
    ("R4 C25 venture.json moved below the venture root", "C25", venture_json_moved),
    ("R0 C25 jurisdictions (owned by 1.1) placed at the venture root", "C25", venture_wide_at_root),
    ("R0 C25 jurisdictions moved under L2 business-models", "C25", jur_cross_l2),
    ("R3 C8 venture-wide record file not named by its kind", "C8", jur_misnamed),
    ("R3 C4 record file without kind", "C4", no_kind),
    ("R3 C4 record file with the old record field instead of kind", "C4", old_record_field),
    ("R3 C4 record file with an unknown kind", "C4", unknown_kind),
    ("R5 C25 baseline placed under another L2 folder", "C25", baseline_cross_l2),
    ("R5 C25 baseline whose process is outside its L2", "C25", baseline_other_process),
    ("R5 C25 sealed.lock.json below the L2 root", "C25", lock_misplaced),
    ("R5 C18 baseline file not named <process>-v<N>.json", "C18", baseline_misnamed),
    ("R5 C18 sealed lock names a baseline that does not exist", "C18", lock_orphan_key),
    ("R1 C24 record owner is a process id (1.1.1), not an L2 id", "C24", owner_l3),
    ("R1 C24 record owner UNDEFINED", "C24", owner_undefined),
    ("R1 C24 record owner is not a PCF L2 group (9.9)", "C24", owner_unknown_l2),
    ("R1 C24 part with an UNDEFINED writer", "C24", part_undefined_writer),
    ("R1 C1 part with two writers", "C1", part_two_writers),
    ("R1 C24 part written by a process outside the owner's L2", "C24", writer_outside_l2),
    ("R1 C2 part written by a process that does not exist", "C2", writer_undeclared),
    ("R1 C24 report skill owner differs from the L2 of its baseline", "C24", skill_owner_mismatch),
    ("R1 C24 pointer record owner is a process id", "C24", pointer_owner_process),
    ("R4 C15 venture profile industry pin to an unknown catalog industry", "C15", vp_industry_unknown),
    ("R4 C17 baseline does not pin the industry that venture.json points to", "C17", baseline_no_industry_pin),
    ("R4 C2 an activity writes a venture profile part owned by another writer", "C2", activity_writes_other_part)]:
    trial2(n, code, fn)

# ---- conventions batch (Torian, Dec 12, 2026, pt906u; decisions 1-21): one deliberate break per rule C26-C38, then controls
import re
VA = "/venture/acme"
L3F = "/engine/functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/01-assess-the-external-environment"
def put(r, rel, text, mode="w"):
    os.makedirs(os.path.dirname(r + rel), exist_ok=True); open(r + rel, mode).write(text)
def app(r, rel, text): put(r, rel, text, "a")
def resub(path, pat, new):
    s = open(path).read(); t, n = re.subn(pat, new, s); assert n == 1, (path, pat, n); open(path, "w").write(t)
TPL = 'import { template, type Template } from "@naive/engine/effect/conventions.ts"\nexport default template("%s") satisfies Template\n'
def c26_report_at_l1(r): shutil.copyfile(r + EE + "/companies/report.ts", r + VA + "/strategy/report.ts")
def c26_proxy_missing(r): os.remove(r + VA + "/proxy.ts")
def c26_proxy_in_l2(r): shutil.copyfile(r + VA + "/proxy.ts", r + EE + "/proxy.ts")
def c27_no_satisfies(r): sub(r + EE + "/companies/template.ts", " satisfies Template", "")
def c27_no_render(r): sub(r + EE + "/companies/report.ts", '  render: "snapshot",\n', "")
def c27_route_writes(r): app(r, EE + "/route.ts", 'import { Proxy } from "@naive/engine/effect/services.ts"\nexport const w = Proxy\n')
def c27_config_fact(r): sub(r + VA + "/naive.config.ts", "  vault: envVault,\n", '  vault: envVault,\n  label: "Acme",\n')
def c28_trends_template_removed(r): os.remove(r + EE + "/trends/template.ts")
def c28_template_wrong_folder(r): put(r, EE + "/trends/template.ts", TPL % "company-relationship")
def c28_template_unknown_kind(r): put(r, EE + "/companies/template.ts", TPL % "no-such-kind")
def c29_underscore_file(r): put(r, EE + "/_notes.json", "{}\n")
def c29_old_empty_back(r): put(r, "/engine/catalog/companies/_empty.json", "{}\n")
def c30_gitignore(r): put(r, VA + "/.gitignore", ".env\n")
def c30_example_value(r): put(r, VA + "/.env.example", "NAIVE_VAULT_TOKEN=abc123\n")
def c30_process_env(r): app(r, VA + "/proxy.ts", "export const t = process.env.NAIVE_VAULT_TOKEN\n")
def c30_plain_config(r): app(r, VA + "/naive.config.ts", 'import { Config } from "effect"\nexport const tok = Config.String("NAIVE_VAULT_TOKEN")\n')
def c30_unwrap(r): app(r, VA + "/global-error.ts", 'import { Redacted } from "effect"\nexport const leak = (x: Redacted.Redacted<string>) => Redacted.value(x)\n')
def c31_raw_tax_id(r): edit(r + VP, lambda d: d["properties"]["legal_entity"].__setitem__("value", {"name": "Acme Inc.", "jurisdiction": "US-DE", "tax_id": "12-3456789"}))
def c31_schema_ssn(r): sub(os.path.join(r, "engine/venture-records/venture-profile.ts"), "tax_id: vaultRef() }, [\"form\", \"tax_id\"]", "tax_id: vaultRef(), ssn: str() }, [\"form\", \"tax_id\", \"ssn\"]")
def c32_export_record(r): edit(r + VA + "/package.json", lambda d: d["exports"].__setitem__("./strategy/business-concept/companies/stripe.json", "./strategy/business-concept/companies/stripe.json"))
def c32_dependency(r): edit(r + VA + "/package.json", lambda d: d["dependencies"].__setitem__("next", "16.0.0"))
def c32_app_import(r): app(r, EE + "/route.ts", 'import { x } from "../../../../apps/web/lib.ts"\n')
def c32_react(r): app(r, VA + "/layout.ts", 'import React from "react"\n')
def c33_l2_unbuilt(r): os.remove(r + EE + "/README.md")
def c34_reports_back(r): put(r, EE + "/reports/landscape.pdf", "%PDF")
def c34_draft_snapshot(r): put(r, VA + "/public/strategy/business-concept/companies/competitor-landscape.1.1.1-v1.html", "<html></html>")
def c34_nested_public(r): put(r, EE + "/public/x.html", "<html></html>")
def c34_on_demand_saved(r):
    sub(r + EE + "/companies/report.ts", 'render: "snapshot",', 'render: "on-demand",'); seal(r)
    put(r, VA + "/public/strategy/business-concept/companies/competitor-landscape.1.1.1-v1.html", "<html></html>")
def c35_icon_dangling(r): put(r, VA + "/icon.ts", 'import type { AssetPointer } from "@naive/engine/effect/conventions.ts"\nexport default { points_to: "marketing-and-sales/develop-and-manage-brand/icon.json" } satisfies AssetPointer\n')
def c36_failures_removed(r): os.remove(r + EE + "/failures.json")
def c36_other_l2_failure(r): edit(r + EE + "/failures.json", lambda d: d["properties"].__setitem__("failures[]", {"state": "written", "value": [{"process": "1.2.1", "error": "StoreError", "message": "x", "action": "stop", "attempts": 1, "trace_id": "0" * 32, "at": "2026-12-12T19:00:00Z"}], "writer": "platform:error-boundary", "at": "2026-12-12T19:00:00Z"}))
def c36_schema_writer(r): resub(g(r, "records/failures.ts"), r'writer: "platform:error-boundary"', 'writer: "1.1.1.1"')
ICP = '{ record: "3.1/icp", from: ["3.1.1.2"], need: "start"'
def c37_seal_unsealed(r): sub(r + L3F + "/inputs.ts", ICP, '{ record: "3.1/icp", from: ["3.1.1.2"], need: "seal"'); seal(r)
def c37_undeclared(r): resub(r + L3F + "/inputs.ts", r'    \{ record: "3\.2/offering".*\n', "")
def c37_bad_label(r): sub(r + L3F + "/inputs.ts", ICP, '{ record: "3.1/icp", from: ["3.1.1.2"], need: "maybe"')
RF = "/engine/effect/refusal.ts"
def c38_no_next(r): sub(r + RF, '"not-built": { gate: "proxy", rule: "C33", next: ["escalate", "wait"], ', '"not-built": { gate: "proxy", rule: "C33", ')
def c38_empty_next(r): sub(r + RF, '"unknown-kind": { gate: "proxy", rule: "C4", next: ["escalate"]', '"unknown-kind": { gate: "proxy", rule: "C4", next: []')
def c38_silent_gate(r): app(r, "/engine/effect/inputs.ts", 'export const silent = () => new NotReady({ process: "x", input: "y", from: [] } as never)\n')
def c38_code_unexplained(r): resub(r + RF, r'  "raw-sensitive": \{.*\n', "")
def c38_unknown_rule(r): sub(r + RF, '"unknown-kind": { gate: "proxy", rule: "C4"', '"unknown-kind": { gate: "proxy", rule: "C99"')
for n, code, fn in [
    ("C26 report.ts in an L1 folder", "C26", c26_report_at_l1), ("C26 required proxy.ts missing at the root", "C26", c26_proxy_missing),
    ("C26 proxy.ts (root only) in an L2 folder", "C26", c26_proxy_in_l2),
    ("C27 template.ts without satisfies Template", "C27", c27_no_satisfies), ("C27 report.ts without a render mode", "C27", c27_no_render),
    ("C27 route.ts reaches the Proxy", "C27", c27_route_writes), ("C27 naive.config.ts holds the venture name", "C27", c27_config_fact),
    ("C28 trends/template.ts removed", "C28", c28_trends_template_removed), ("C28 a company-relationship template among trend records", "C28", c28_template_wrong_folder),
    ("C28 a template of an unknown kind", "C28", c28_template_unknown_kind),
    ("C29 a file named _notes.json outside a _folder", "C29", c29_underscore_file), ("C29 an old _empty.json put back", "C29", c29_old_empty_back),
    ("C30 .gitignore without .env.*", "C30", c30_gitignore), ("C30 .env.example holds a value", "C30", c30_example_value),
    ("C30 proxy.ts reads process.env", "C30", c30_process_env), ("C30 a secret read as plain Config.String", "C30", c30_plain_config),
    ("C30 venture code unwraps a Redacted secret", "C30", c30_unwrap),
    ("C31 a raw EIN in legal_entity.tax_id", "C31", c31_raw_tax_id), ("C31 an ssn field typed str()", "C31", c31_schema_ssn),
    ("C32 package.json exports a record file", "C32", c32_export_record), ("C32 a dependency on next", "C32", c32_dependency),
    ("C32 route.ts imports app code", "C32", c32_app_import), ("C32 layout.ts imports react", "C32", c32_react),
    ("C33 strategy/business-concept/README.md removed (records in an unbuilt L2)", "C33", c33_l2_unbuilt),
    ("C34 the retired reports/ folder is back", "C34", c34_reports_back), ("C34 public/ holds a snapshot of a draft baseline", "C34", c34_draft_snapshot),
    ("C34 a public/ folder below the root", "C34", c34_nested_public), ("C34 an on-demand report saved into public/", "C34", c34_on_demand_saved),
    ("C35 icon.ts points at no brand-asset record", "C35", c35_icon_dangling),
    ("C36 failures.json removed from the 1.1 folder", "C36", c36_failures_removed), ("C36 a 1.2.1 failure in the 1.1 failures record", "C36", c36_other_l2_failure),
    ("C36 failures[] written by 1.1.1.1 instead of the error boundary", "C36", c36_schema_writer),
    ("C37 baseline sealed while seal input 1.2/icp is unsealed", "C37", c37_seal_unsealed), ("C37 upstream input 3.2/offering not declared", "C37", c37_undeclared),
    ("C37 an input labelled maybe", "C37", c37_bad_label),
    ("C38 refusal not-built without next actions", "C38", c38_no_next), ("C38 refusal unknown-kind with an empty next list", "C38", c38_empty_next),
    ("C38 a NotReady raised without its refusal", "C38", c38_silent_gate), ("C38 refusal code raw-sensitive with no entry", "C38", c38_code_unexplained),
    ("C38 a refusal naming rule C99", "C38", c38_unknown_rule)]:
    trial2(n, code, fn)

def k_drafts(r):
    for f, t in (("/_drafts/x.ts", "export const x = 1\n"), ("/_drafts/y.pdf", "%PDF"), ("/_drafts/z.md", "# z\n"), ("/_drafts/sub/_bad.json", "{ not json")): put(r, EE + f, t)
def k_layout_l1(r): shutil.copyfile(r + EE + "/layout.ts", r + VA + "/strategy/layout.ts")
def k_boundaries_below(r):
    shutil.copyfile(r + EE + "/error.ts", r + EE + "/companies/error.ts"); shutil.copyfile(r + EE + "/companies/loading.ts", r + EE + "/trends/loading.ts")
    put(r, EE + "/companies/route.ts", 'import { serveFolder, type Route } from "@naive/engine/effect/conventions.ts"\nexport default serveFolder("strategy/business-concept/companies") satisfies Route\n')
def k_public_asset(r): put(r, VA + "/public/assets/logo.png", "PNG")
def k_seal_label_draft(r): sub(r + L3F + "/inputs.ts", ICP, '{ record: "3.1/icp", from: ["3.1.1.2"], need: "seal"')
def k_start_label(r): sub(r + L3F + "/inputs.ts", ICP, '{ record: "3.1/icp", from: ["3.1.1.2"], need: "start"')
def k_route_export(r): edit(r + VA + "/package.json", lambda d: d["exports"].__setitem__("./strategy/business-concept/route.ts", "./strategy/business-concept/route.ts"))
CONV_CONTROLS = [("D7a a _drafts/ folder holding .ts, .pdf, .md and a broken _bad.json", k_drafts), ("D11 layout.ts in the L1 folder strategy/", k_layout_l1),
                 ("D12/16/13 error.ts, loading.ts and route.ts in collection folders", k_boundaries_below), ("D14 an asset under public/assets/", k_public_asset),
                 ("D20 1.2/icp labelled seal while the baseline is a draft", k_seal_label_draft), ("D20 1.2/icp labelled start", k_start_label),
                 ("D8 package.json exports one route.ts by path", k_route_export)]

# ---- tsc gate trials (gate 1): each change must make tsc fail; the untouched copy must pass
TSC = find_up(os.path.dirname(os.path.abspath(__file__)), os.path.join("node_modules", ".bin", "tsc"))
def tsc(r, proj): o = subprocess.run([TSC, "-p", r + proj], capture_output=True, text=True); return o.returncode, [l for l in o.stdout.splitlines() if "error TS" in l]
def tsc_trial(name, fn, proj, want_fail):
    d = tempfile.mkdtemp(); copy_root(d + "/s"); r = d + "/s"
    if fn: fn(r)
    rc, errs = tsc(r, proj); ok = (rc != 0) == want_fail
    print("== tsc trial:", name, "-> exit", rc, "| errors", len(errs), "|", (errs[0][:200] if errs else ""), "|", "as expected" if ok else "UNEXPECTED"); shutil.rmtree(d)
    return ok
def t_widen(r): resub(r + "/engine/effect/writers.ts", r"export type KindsOwnedBy<L2 extends string> = .*", "export type KindsOwnedBy<L2 extends string> = string")
def t_raw_reject(r): sub(r + "/engine/effect/proxy.ts", ", detail, refusal: refusalOf(", ", detail, unused: refusalOf(")
TSC_TRIALS = [tsc_trial("untouched engine", None, "/engine", False), tsc_trial("untouched venture", None, VA, False),
              tsc_trial("KindsOwnedBy widened to string (writer gate opened)", t_widen, "/engine", True),
              tsc_trial("naive.config.ts holds a venture fact (label)", c27_config_fact, VA, True),
              tsc_trial("an input labelled maybe", c37_bad_label, "/engine", True),
              tsc_trial("ProxyRejected raised without its refusal", t_raw_reject, "/engine", True)]
TSC_RESULTS = str(sum(TSC_TRIALS)) + "/" + str(len(TSC_TRIALS)) + " as expected"
CTRL = [control("R3 move companies/stripe.json to a deeper subfolder of its L2", move_sub),
        control("R3 move companies/stripe.json to the L2 root (flat)", move_flat),
        control("R3 re-add the optional L3 folder external-environment/ around the collections", reintroduce_l3),
        control("R3 move jurisdictions.json to a subfolder of its L2", jur_nested),
        control("R5 move the baseline to a subfolder of its L2", baseline_nested)]
CONV_CTRL = [control(n, fn) for n, fn in CONV_CONTROLS]
ctrl = control("A9 against_company_product payments on an entry that pins stripe v3", against_product_ok)

# answer 1: removing the market analysis drops market-analysis.tenant to "does not exist" in the baseline
d = tempfile.mkdtemp(); copy_root(d + "/s"); r = d + "/s"
_, before = baseline_lines(r); os.remove(r + MKT); rc1, after = baseline_lines(r)
b4 = [l for l in before if "market-analysis.tenant" in l]; af = [l for l in after if "market-analysis.tenant" in l]
ma_drop = rc1 == 0 and bool(af) and "does not exist" in af[0] and "does not exist" not in b4[0]
print("== temp copy: baseline, remove the market analysis -> checker exit", rc1, "| before:", b4[0] if b4 else None, "| after:", af[0] if af else None, "| dropped:", ma_drop)
shutil.rmtree(d)
def c39_start_cycle(r):
    sub(r + "/engine/graph.ts", "export const EXTRA: readonly ProcessDecl[] = []",
        'export const EXTRA: readonly ProcessDecl[] = [{ process: "3.1.1.2", inputs: [{ record: "1.1/company-relationship", from: ["1.1.1"], need: "start", readBy: ["3.1.1.2"] }] }]')
def c40_seal_cycle(r):
    sub(r + "/engine/graph.ts", "export const EXTRA: readonly ProcessDecl[] = []",
        'export const EXTRA: readonly ProcessDecl[] = [{ process: "1.1.4.1", inputs: [{ record: "1.1/company-relationship", from: ["1.1.1"], need: "seal", readBy: ["1.1.4.1"] }] }]')
def c41_later_phase(r):
    sub(r + L3F + "/inputs.ts", '{ record: "3.1/icp", from: ["3.1.1.2"], need: "start"', '{ record: "3.1/icp", from: ["1.2"], need: "start"')
def c42_scope(r):
    sub(r + L3F + "/inputs.ts", '{ record: "venture/venture-profile", from: ["1.1.4.1", "1.2.5"], need: "seal"', '{ record: "venture/venture-profile", from: ["1.1.4.1", "1.2.5"], need: "start"')
def c43_unmapped(r):
    sub(r + "/engine/graph.ts", '["1.1.4", "2.2.1", "3.1.1", "1.1.1", "1.1.2", "3.2.1"]', '["1.1.4", "2.2.1", "1.1.1", "1.1.2", "3.2.1"]')
def c44_banned(r):
    p = r + "/engine/graph.ts"
    s = open(p).read()
    open(p, "w").write(s + "\n// " + "te" + "los\n")
def c45_no_producer(r):
    sub(r + L3F + "/inputs.ts", '{ record: "1.1.2/customer-needs", from: ["1.1.2"], need: "seal"', '{ record: "1.1.2/customer-needs", from: [], need: "seal"')
for n, code, fn in [
    ("C39 a start cycle between 1.1.1 and 3.1.1.2", "C39", c39_start_cycle),
    ("C40 a seal cycle between 1.1.1 and 1.1.4.1", "C40", c40_seal_cycle),
    ("C41 1.1.1 starts on an ICP written by 1.2, a later phase", "C41", c41_later_phase),
    ("C42 venture profile labelled start without a scope reason", "C42", c42_scope),
    ("C43 3.1.1 removed from the Discovery mapping", "C43", c43_unmapped),
    ("C44 the retired goals term written into the engine", "C44", c44_banned),
    ("C45 customer-needs with no producing process", "C45", c45_no_producer),
]:
    trial2(n, code, fn)
print("== temp-copy breaks caught:", TALLY[0], "/", TALLY[1], "| control passes:", ctrl, sum(CTRL), "/", len(CTRL), "ownership controls", sum(CONV_CTRL), "/", len(CONV_CTRL), "conventions controls", "| market-analysis drop:", ma_drop)
print("== tsc gate trials:", TSC_RESULTS)
