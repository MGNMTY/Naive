# Migration generator for the ownership update (Torian, Dec 12, 2026, pt886u). Run once, on the tree as of the answers update.
# - every record file declares its kind (record "x.scope" -> kind "x", scope kept)
# - the optional L3 folder external-environment/ is dropped: its collections move up into the L2 folder business-concept/
# - jurisdictions.json sits at the L2 level, written by 1.1.4.1
# - venture.json (venture profile) at the venture root, holding the industry pointer; the industries/ collection is gone
# - baselines: business-concept/baselines/1.1.1-v1.json, kind baseline; sealed.lock.json at the L2 folder root
# - catalog version files are rewritten with kind, so their hash chains and the lock are recomputed
import json, hashlib, pathlib, shutil, os
ROOT = pathlib.Path(__file__).resolve().parents[2]
CAT = ROOT / "engine/catalog"
BC = ROOT / "venture/acme/strategy/business-concept"
EE = BC / "external-environment"
VR = ROOT / "venture/acme"
def dump(p, d):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(d, indent=2) + "\n")
def sha(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def W(v, w, at): return {"state": "written", "value": v, "writer": w, "at": at}
def to_kind(d):
    if "record" in d:
        rec = d.pop("record"); kind = rec.rsplit(".", 1)[0]
        if kind == "baseline-manifest": kind = "baseline"
        d = {"kind": kind, **d}
    return d
# 1. move the L3 folder's contents up, drop industries/
for name in ["companies", "trends", "segments", "markets", "baselines", "reports"]:
    shutil.move(str(EE / name), str(BC / name))
shutil.move(str(EE / "comparison-dimensions.json"), str(BC / "comparison-dimensions.json"))
shutil.move(str(EE / "jurisdictions.json"), str(BC / "jurisdictions.json"))
shutil.rmtree(EE / "industries")
(EE / "README.md").unlink()
EE.rmdir()
# 2. rename record -> kind in every venture and catalog JSON
for base in (VR, CAT):
    for p in sorted(base.rglob("*.json")):
        if p.name in ("versions.lock.json", "sealed.lock.json"): continue
        d = json.loads(p.read_text()); dump(p, to_kind(d))
# 3. jurisdictions: writer 1.1.4.1
jp = BC / "jurisdictions.json"; d = json.loads(jp.read_text())
d["properties"]["jurisdictions[]"]["writer"] = "1.1.4.1"; d["review"] = {"1.1.4.1": {"state": "draft"}}
dump(jp, d)
# 4. venture profile at the venture root
T4 = "2026-12-12T14:40:00Z"
dump(VR / "venture.json", {"kind": "venture-profile", "scope": "tenant", "key": {"tenant": {"state": "written", "value": "acme"}},
     "properties": {"name": W("Acme", "1.1.4.1", "2026-12-12T14:20:00Z"), "legal_entity": W(None, "1.2.5", "2026-12-12T14:30:00Z"),
                    "industry": W({"id": "payments", "version": 1}, "1.1.1.2", T4)},
     "review": {"1.1.4.1": {"state": "draft"}, "1.2.5": {"state": "draft"}, "1.1.1.2": {"state": "draft"}}})
# 5. baselines: <process>-v<N>.json
bd = BC / "baselines"
v1 = bd / "v1.json"; d = json.loads(v1.read_text()); d["kind"] = "baseline"
v1.unlink(); dump(bd / "1.1.1-v1.json", d)
os.replace(bd / "sealed.lock.json", BC / "sealed.lock.json")
# 6. catalog version chains: recompute previous_sha256 in order, then the lock
lock = json.loads((CAT / "versions.lock.json").read_text())
for sect, ents in lock.items():
    for eid in ents:
        vs = sorted((CAT / sect / eid).glob("v*.json"), key=lambda x: int(x.stem[1:]))
        prev = None
        for vf in vs:
            d = json.loads(vf.read_text()); d["previous_sha256"] = sha(prev) if prev else None; dump(vf, d); prev = vf
        ents[eid] = {"latest": len(vs), "tip_sha256": sha(prev)}
dump(CAT / "versions.lock.json", lock)
print("ok")
