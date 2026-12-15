"""Checks strategy.json (the C2.1 re-derivation table). Usage: python3 -I check.py strategy.json
Rules: R1 every L3 has trigger, end state, outputs and its primary output among them.
R2 every Stored Strategy record type has exactly one owner by T8 (LCA of writers, lifted to level 2), equal to the declared owner.
R3 every input has a producer, a request or a need. R4 no owner below level 2.
R5 every parent names all its children (APQC children plus amendments). R6 every element maps to an APQC id or is an amendment with a membership-test status."""
import json,sys
d=json.load(open(sys.argv[1])); fails=[]; info=[]
def level(i):
    if i=="0": return 0
    if i=="1.0": return 1
    return i.count(".")+1
def lca(ws):
    if "0" in ws: return "0"
    parts=[w.split(".") for w in ws]; pre=[]
    for xs in zip(*parts):
        if len(set(xs))==1: pre.append(xs[0])
        else: break
    if len(pre)<=1: return "1.0"
    return ".".join(pre[:2])  # lift: never below level 2
E={e["id"]:e for e in d["elements"]}; P=d["processes"]; RT=d["record_types"]
# R1
for p,v in P.items():
    for k in ("trigger","end_state","outputs","primary_output"):
        if not v.get(k): fails.append(f"R1 {p}: missing {k}")
    if v["primary_output"] not in [o["type"] for o in v["outputs"]]: fails.append(f"R1 {p}: primary output not among outputs")
    for o in v["outputs"]:
        if o["kind"] not in ("Stored","Computed","Compiled","Decision","Request"): fails.append(f"R1 {p}: output {o['type']} has untyped kind {o['kind']}")
# R2 + R4
writers={}
for w in d["writes"]: writers.setdefault(w["type"],[]).append(w["writer"])
owners={}
for t,r in RT.items():
    if r["kind"]!="Stored" or r["function"]!="strategy": continue
    ws=writers.get(t,[])
    if not ws: fails.append(f"R2 {t}: no writer, so no owner"); continue
    o=lca(ws); owners[t]=(o,ws)
    if o!=r["owner_declared"]: fails.append(f"R2 {t}: T8 gives {o}, declared {r['owner_declared']}")
    if level(o)>2: fails.append(f"R4 {t}: owner {o} below level 2")
    for w in ws:
        if w!="0" and not w.startswith(o.replace(".0","") if o=="1.0" else o): fails.append(f"R2 {t}: writer {w} outside owner {o}")
# every Stored output of a process is written by an activity under it, and vice versa
for p,v in P.items():
    for o in v["outputs"]:
        if o["kind"]=="Stored" and not any(w==p or w.startswith(p+".") for w in writers.get(o["type"],[])):
            fails.append(f"R2 {p}: declares output {o['type']} but no activity under it writes it")
# R3
req={(r["type"],r["importer"]) for r in d["requests"]}; needs={n["type"] for n in d["needs"]}
for p,v in P.items():
    for i in v["inputs"]:
        t=i["type"]; r=RT.get(t)
        if r is None: fails.append(f"R3 {p}: input {t} has no record type entry"); continue
        if t in needs: continue
        if r["kind"] in ("Computed","Compiled"):
            if t not in d["computes"]: fails.append(f"R3 {p}: {t} has no computing element")
            continue
        if r["function"]=="strategy":
            if not writers.get(t): fails.append(f"R3 {p}: {t} has no writer")
            continue
        if (r.get("external_producers") or 0)>0: continue
        if (t,p) not in req: fails.append(f"R3 {p}: {t} has 0 producers and no request or need")
# R5
for e in d["elements"]:
    if e["level"]>=4: continue
    named={c["id"] for c in e["children"]}
    actual={x["id"] for x in d["elements"] if x["id"]!=e["id"] and x["level"]==e["level"]+1 and (x["id"].startswith(e["id"]+".") if e["id"]!="1.0" else True)}
    if named!=actual: fails.append(f"R5 {e['id']}: names {sorted(named-actual)} extra, {sorted(actual-named)} missing")
    for c in e["children"]:
        if not c.get("adds"): fails.append(f"R5 {e['id']}: child {c['id']} says nothing it adds")
# R6
for e in d["elements"]:
    if e["amendment"]:
        if not e.get("membership_test"): fails.append(f"R6 {e['id']}: amendment without membership-test status")
        else: info.append(f"R6 {e['id']}: amendment, membership test {e['membership_test']}")
    elif not e.get("apqc_id"): fails.append(f"R6 {e['id']}: no APQC id and not an amendment")
print(json.dumps(dict(owners={t:dict(owner=o,writers=w) for t,(o,w) in owners.items()},failures=fails,notes=info),indent=1))
sys.exit(1 if fails else 0)
