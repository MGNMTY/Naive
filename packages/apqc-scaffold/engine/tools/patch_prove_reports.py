
p = "engine/tools/prove_checker.py"
s = open(p).read()
s = s.replace('print("== reverted, file gone:", not os.path.exists(drop), "|", checker(ROOT)[1][-1])', '''print("== reverted, file gone:", not os.path.exists(drop), "|", checker(ROOT)[1][-1])

# ---- real tree, break 4 (C9): a report skill reads a field that does not exist
skill = os.path.join(ENGINE, "report-skills/competitor-landscape.ts"); h2 = sha(skill)
sub(skill, '"kind", "status", "dropped_reason", "claims[]"', '"kind", "status", "dropped_reason", "no_such_field"')
rc, out = checker(ROOT)
print("== real tree, break 4 (C9: report skill reads competitor.tenant#no_such_field): exit", rc); [print(" ", l) for l in out[:3]]
sub(skill, '"kind", "status", "dropped_reason", "no_such_field"', '"kind", "status", "dropped_reason", "claims[]"')
print("== reverted, hash identical:", sha(skill) == h2, "|", checker(ROOT)[1][-1])

# ---- real tree, break 5 (C8): a .md report outside README, inside reports/
md = os.path.join(ROOT, "tree/tenants/acme/strategy/business-concept/external-environment/reports/competitor-landscape.md")
open(md, "w").write("# report\\n")
rc, out = checker(ROOT)
print("== real tree, break 5 (C8: competitor-landscape.md inside reports/): exit", rc); [print(" ", l) for l in out[:3]]
os.remove(md)
print("== reverted, file gone:", not os.path.exists(md), "|", checker(ROOT)[1][-1])''', 1)
s = s.replace('for n, fn in [', '''def pdf_outside_reports(r): open(r + EE + "/competitors/stripe.pdf", "wb").write(b"%PDF")
def pdf_inside_reports(r): open(r + EE + "/reports/landscape.pdf", "wb").write(b"%PDF")
def readme_ok(r): pass
for n, fn in [(''', 1)
s = s.replace('("C8 a .ts file in the data tree", code_in_tree)]', '("C8 a .ts file in the data tree", code_in_tree),\n              ("C8 a .pdf outside reports/", pdf_outside_reports)]')
open(p, "w").write(s)
