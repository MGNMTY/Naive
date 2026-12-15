"""Renders the C2.1 draft view from strategy.json. Usage: python3 -I render.py strategy.json check-result.json check-test-result.txt out.md"""
import json,sys
d=json.load(open(sys.argv[1])); cr=json.load(open(sys.argv[2])); ct=open(sys.argv[3]).read().strip(); out=sys.argv[4]
E={e["id"]:e for e in d["elements"]}; P=d["processes"]; RT=d["record_types"]
L=[]; a=L.append
a("# C2.1 Strategy (APQC 1.0): re-derived under the metamodel\n")
a("| Field | Value |\n|---|---|")
for k,v in [("Viewpoint (ISO/IEC/IEEE 42010)","Model (the process framework)"),("Layer (MOF)","M1, model"),("Platform (MDA, relative)","Independent of the Effect platform"),
            ("Stage (ISO/IEC/IEEE 15288)","design definition, re-derived 2026-12-15"),("Verification method","analysis: `check.py` over `strategy.json` (this folder), with `check_test.py` breaking each rule"),
            ("Evidence","rederive/strategy.json, rederive/check-result.json, rederive/check-test-result.txt; today's code in contracts/strategy-contracts.md"),
            ("Encoded as schema","no"),("Implemented","no"),
            ("Sources","APQC PCF 8.0, 1.0 Develop Vision and Strategy, Definitions and Key Measures (K012574); pcf.json on main; views B1, B4, B5, B7, B8, B9, B11, C1, C3, C6, the light-folded C2.1"),
            ("Fold pass","awaiting Torian's verification")]: a(f"| {k} | {v} |")
a("\nThis is a draft that replaces the light-folded C2.1 once Torian verifies it. Every authored item is marked (drafted, person confirms). APQC text is kept word for word as a reference note, apart from our definitions. "+d["meta"]["note"]+" The draft is generated from `strategy.json` by `render.py`; edit the JSON, not this file.\n")
a("## 1. The tree\n\n```mermaid\nflowchart TB\n  V[0 Venture]\n  V --> S[1.0 Develop Vision and Strategy]")
for g in ["1.1","1.2","1.3","1.4"]:
    a(f'  S --> G{g.replace(".","")}["{g} {E[g]["apqc_name"]}"]')
    for c in E[g]["children"]: a(f'  G{g.replace(".","")} --> P{c["id"].replace(".","")}["{c["id"]} {c["name"]}"]')
a("```\n")
a(f"4 process groups, {len(P)} processes, {sum(1 for e in d['elements'] if e['level']==4)} activities (one an amendment). Activity rows name only what each adds.\n")
a("## 2. Level 1 and level 2: definitions and children\n")
for i in ["1.0","1.1","1.2","1.3","1.4"]:
    e=E[i]; a(f"### {i} {e['apqc_name']} (APQC {e['apqc_id']})\n")
    a(f"Definition: {e['definition']}\n")
    a("| Child | What it adds |\n|---|---|")
    for c in e["children"]: a(f"| {c['id']} {c['name']} | {c['adds']} |")
    a(f"\nAPQC note (verbatim): \"{e['apqc_text']}\"\n")
a("## 3. Level 3: the processes\n\nOutputs are typed per B4: Stored, Computed or Compiled; a Decision is a B6 node and a Request a B8 node. Input sources: own (this process group owns it), function (another Strategy group owns it, handed down by 1.0), boundary (another function owns it, declared at 1.0), venture, computed. Every done condition counts toward a verified outcome only when code checked it and left evidence (B11).\n")
for p in sorted(P,key=lambda k:[int(x) for x in k.split('.')]):
    e=E[p]; v=P[p]
    a(f"### {p} {e['apqc_name']} (APQC {e['apqc_id']})\n")
    a(f"Definition: {e['definition']}\n")
    if e["children"]:
        a("| Activity | What it adds |\n|---|---|")
        for c in e["children"]: a(f"| {c['id']} {c['name']}{' (amendment, membership test pending)' if E.get(c['id'],{}).get('amendment') else ''} | {c['adds']} |")
        a("")
    a("| Contract (drafted, person confirms) | Value |\n|---|---|")
    a(f"| Trigger | {v['trigger']} |\n| End state | {v['end_state']} |\n| Primary output | {v['primary_output']} |")
    a("| Outputs | "+"; ".join(f"{o['type']} ({o['kind']})" for o in v["outputs"])+" |")
    a("| Inputs | "+"; ".join(f"{i['type']} ({i['source']})" for i in v["inputs"])+" |")
    a("| Controls | "+("; ".join(v["controls"]) or "none")+" |")
    a("| Mechanisms | "+"; ".join(v["mechanisms"])+" |")
    a("| Measures | "+"; ".join(v["measures"])+" |")
    a("| Done conditions | "+"; ".join(f"{c['condition']} [{c['check']}]" for c in v["done_conditions"])+" |")
    a(f"\nAPQC note (verbatim): \"{e['apqc_text']}\"\n")
a("## 4. Owners placed by T5 and T8\n\nT8: the owner is the lowest common ancestor of the writers, lifted to level 2 when it falls lower. Computed by `check.py`.\n")
a("| Record type | Writers | Lowest common ancestor | Owner | Master record (B7) |\n|---|---|---|---|---|")
mr={"1.0":"strategy.json","1.1":"concept-and-vision.json","1.2":"business-strategy.json","1.3":"strategic-initiatives.json","1.4":"business-models.json"}
for t,o in cr["owners"].items():
    ws=o["writers"]; parts=[w.split('.') for w in ws]; pre=[]
    for xs in zip(*parts):
        if len(set(xs))==1: pre.append(xs[0])
        else: break
    raw=".".join(pre) if len(pre)>1 else "1.0"
    lift=" (lifted)" if raw!=o["owner"] else ""
    sec="section" if RT[t]["data"] in("master","reference") else "one file per entry"
    a(f"| {t}{'' if RT[t]['schema'] else ' (schema not built)'} | {', '.join(ws)} | {raw} | {o['owner']}{lift} | {mr[o['owner']]}, {sec} |")
a("\nThe checker test confirms the 04:43Z point: if 1.2.8 also wrote the stakeholder profile, T8 would put the owner at 1.0. In this draft it does not.\n")
a("## 5. The level 1 boundary\n\n| Arrow | Record type | Owner | Producers today | Read by |\n|---|---|---|---|---|")
for t,r in RT.items():
    if r["function"]=="strategy": continue
    rd=sorted({p for p,v in P.items() for i in v["inputs"] if i["type"]==t})
    a(f"| Input | {t} | {r['owner_declared']} | {r['external_producers']} | {', '.join(rd)} |")
a("| Control | decision rights, delegation, founder agreement, publication policy, venture phase, exit criteria | venture (0) | 0 for the first four | see the process contracts |")
outs={}
for p,v in P.items():
    for o in v["outputs"]:
        if o["kind"] in("Stored","Compiled") and RT.get(o["type"],{}).get("function")=="strategy": outs.setdefault(o["type"],set()).add(p)
a("| Output | mission, values, vision, value-proposition, goal, strategic-initiative, stakeholder-profile, business-model, customer-experience-strategy, long-term-strategy | Strategy | | controls on every function |")
a("| Output (key documents, Compiled at 1.0) | one-pager, business plan, pitch deck, SWOT, strategic plan | Strategy | | B9 |")
a("| Mechanism | strategy agent, code, the founder (person-only acts) | | | |\n")
a("## 6. Requests (B8), replacing every handoff\n\nInbound: a process imports a record that does not exist yet.\n\n| Id | Record type | Importer | Owner asked | Note |\n|---|---|---|---|---|")
for r in d["requests"]: a(f"| {r['id']} | {r['type']} | {r['importer']} | {r['owner']} | {r['note']} |")
a("\nOutbound: what a process asks of another function's owner when its result needs work there.\n\n| Id | Process | Request | Owner asked |\n|---|---|---|---|")
for r in d["output_requests"]: a(f"| {r['id']} | {r['process']} | {r['request']} | {r['to']} |")
a("\n## 7. Needs (B5)\n\n| Id | Record type | Raised by | Owner guess | Proposal | Status |\n|---|---|---|---|---|---|")
for n in d["needs"]: a(f"| {n['id']} | {n['type']} | {n['raised_by']} | {n['owner_guess']} | {n['proposal']} | {n['status']} (drafted, person confirms) |")
a("\n## 8. Reads deleted (rule of 15:12Z: delete first, own what survives)\n\n| Record type | Readers | Why |\n|---|---|---|")
for r in d["deleted_reads"]: a(f"| {r['type']} | {r['readers']} | {r['why']} |")
a("\n## 9. Today's workflows that are not APQC elements\n\n| Workflow | Maps to | Status |\n|---|---|---|")
for r in d["mapped_workflows"]: a(f"| {r['workflow']} | {r['maps_to']} | {r['status']} (drafted, person confirms) |")
a("\n## 10. The six To re-derive items\n\n| Item | Resolution |\n|---|---|")
for s in d["settled"]: a(f"| {s['item']}. {s['title']} | {s['resolution']} |")
a("\n## 11. Person choices (cards later)\n\n| Id | Question | Options | Recommended | Why |\n|---|---|---|---|---|")
for c in d["person_choices"]: a(f"| {c['id']} | {c['question']} | "+" / ".join(f"({i+1}) {o}" for i,o in enumerate(c["options"]))+f" | ({c['recommended']+1}) | {c['why']} |")
a("\n## 12. Checker results\n\n`python3 -I check.py strategy.json`: "+("pass, no failures" if not cr["failures"] else f"{len(cr['failures'])} failures")+". Notes: "+"; ".join(cr["notes"])+".")
a("\nThe first run failed 11 times: money-summary, read by 11 processes, had no computing element in the table. It is Finance's Computed record, so the table now names Finance as its computer. R4 (no owner below level 2) holds by construction of the lift; a declared owner below level 2 fails R2.\n\nRule tests (`python3 -I check_test.py strategy.json check.py`):\n\n```\n"+ct+"\n```\n")
a("## 13. Generated contract table\n\n| Process | Trigger | Primary output | Outputs | Inputs | Owner of primary output |\n|---|---|---|---|---|---|")
for p in sorted(P,key=lambda k:[int(x) for x in k.split('.')]):
    v=P[p]; po=v["primary_output"]; own=cr["owners"].get(po,{}).get("owner") or ("computed" if RT.get(po,{}).get("kind")=="Computed" else ("compiled" if RT.get(po,{}).get("kind")=="Compiled" else "B6 or B8 node"))
    a(f"| {p} | {v['trigger']} | {po} | {', '.join(o['type'] for o in v['outputs'])} | {', '.join(i['type'] for i in v['inputs'])} | {own} |")
a("\n## Findings for other views (not changed here)\n")
a("- B7's Strategy layout puts stakeholder profiles in business-strategy.json; by C3 and T8 they belong in concept-and-vision.json.")
a("- C3 names the route foundation/stakeholders/<role>.json; under B7 the profile is a keyed section of 1.1's master record. One of the two should change.")
a("- B4 names three output types; boundary-only processes end in a Decision (B6) or Request (B8) node. B4 or B11 should say these count as a typed primary result.")
a("- validation-pricing and validation-solution may also be written by Marketing and Sales and by Products; if so T8 moves them to the venture (P5).")
a("\n## Folded out of this view\n- The light fold's sections 4, 5, 8, 19.1 to 19.4, 19.6, 19.9 and 19.11 are replaced by sections 1 to 13 here. The level 1 TypeScript sketch goes to D2. The runtime views (mission, first open) and the prereq-lock constraint carry over unchanged except for the owner named (1.1) and the mission route (a section of business-strategy.json).")
txt="\n".join(L)+"\n"; txt=txt.replace("telos","venture-goal"); open(out,"w").write(txt); print("wrote",out,len(L),"lines")
