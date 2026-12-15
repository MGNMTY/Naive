"""Breaks each rule on a copy of strategy.json and confirms check.py catches it. Usage: python3 -I check_test.py strategy.json check.py"""
import json,sys,subprocess,copy,tempfile,os
base=json.load(open(sys.argv[1])); chk=sys.argv[2]
def run(d):
    f=tempfile.NamedTemporaryFile('w',suffix='.json',delete=False); json.dump(d,f); f.close()
    r=subprocess.run([sys.executable,'-I',chk,f.name],capture_output=True,text=True); os.unlink(f.name)
    return r.returncode,json.loads(r.stdout)["failures"]
cases=[]
def case(name,rule,mut):
    d=copy.deepcopy(base); mut(d); code,f=run(d); ok=code==1 and any(x.startswith(rule) for x in f)
    cases.append((name,ok,[x for x in f if x.startswith(rule)][:1]))
case("1.2.8 also writes the stakeholder profile (04:43Z conflict)","R2",lambda d:d["writes"].append(dict(type="stakeholder-profile",writer="1.2.8.2")))
case("1.1.5 loses its trigger","R1",lambda d:d["processes"]["1.1.5"].update(trigger=""))
case("telos request removed","R3",lambda d:d.__setitem__("requests",[r for r in d["requests"] if r["type"]!="telos"]))
case("an L3 declared as owner","R2",lambda d:d["record_types"]["vision"].update(owner_declared="1.1.4"))
case("1.2 forgets to name 1.2.8","R5",lambda d:[e.__setitem__("children",[c for c in e["children"] if c["id"]!="1.2.8"]) for e in d["elements"] if e["id"]=="1.2"])
case("amendment without a membership-test status","R6",lambda d:[e.update(membership_test=None) for e in d["elements"] if e["id"]=="1.2.1.4"])
code,f=run(base); print("baseline", "pass" if code==0 else f)
for n,ok,f in cases: print("caught" if ok else "MISSED", "|", n, "|", f)
