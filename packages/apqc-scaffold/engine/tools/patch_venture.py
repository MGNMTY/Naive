s = open("engine/tools/check.ts").read()
def rep(a, b, count=1):
    global s
    assert a in s, a
    s = s.replace(a, b, count)

rep('''const treeRoot = resolve(root, "..", "tree")
const allFiles = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? allFiles(join(dir, e.name)) : [join(dir, e.name)])) : [])
const treeFiles = allFiles(treeRoot)
const files = treeFiles.filter((f) => f.endsWith(".json")).sort()''',
'''// The customer's venture tree (deliverable) and our internal catalog.
const scaffoldRoot = resolve(root, "..")
const ventureRoot = join(scaffoldRoot, "venture")
const catalogRoot = join(root, "catalog")
const allFiles = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? allFiles(join(dir, e.name)) : [join(dir, e.name)])) : [])
const ventureFiles = allFiles(ventureRoot)
const catalogFiles = allFiles(catalogRoot)
const treeFiles = [...ventureFiles, ...catalogFiles]
const labelOf = (f: string) => f.slice(scaffoldRoot.length + 1)
const files = treeFiles.filter((f) => f.endsWith(".json")).sort()''')
rep('const label = "tree/" + f.slice(treeRoot.length + 1)', 'const label = labelOf(f)')
rep('''// placement: tenant instances under tree/tenants/, catalog instances under tree/catalog/
for (const f of files) {
  let rec = ""; try { rec = JSON.parse(readFileSync(f, "utf8")).record } catch { continue }
  const rel = f.slice(treeRoot.length + 1)
  if (rec.endsWith(".tenant") && !rel.startsWith("tenants/")) fail("C8", rel + ": a tenant instance is outside tree/tenants/")
  if (rec.endsWith(".catalog") && !rel.startsWith("catalog/")) fail("C8", rel + ": a catalog instance is outside tree/catalog/")
}''',
'''// placement: tenant instances under venture/, catalog instances under engine/catalog/
for (const f of files) {
  let rec = ""; try { rec = JSON.parse(readFileSync(f, "utf8")).record } catch { continue }
  if (rec.endsWith(".tenant") && !f.startsWith(ventureRoot + "/")) fail("C8", labelOf(f) + ": a tenant instance is outside venture/")
  if (rec.endsWith(".catalog") && !f.startsWith(catalogRoot + "/")) fail("C11", labelOf(f) + ": a catalog instance is outside engine/catalog/")
}''')
rep('fail("C8", f.slice(treeRoot.length + 1) + ": named "', 'fail("C8", labelOf(f) + ": named "')
rep('''if (!existsSync(treeRoot)) fail("C8", "tree/ does not exist")
const CODE_EXT = /\\.(ts|tsx|js|jsx|mjs|cjs|py|sh|bash|rb|pl|go|rs|java|c|cpp|h|php|lua|sql)$/i
for (const f of treeFiles) {
  const rel = f.slice(treeRoot.length + 1)''',
'''if (!existsSync(ventureRoot)) fail("C8", "venture/ does not exist")
const CODE_EXT = /\\.(ts|tsx|js|jsx|mjs|cjs|py|sh|bash|rb|pl|go|rs|java|c|cpp|h|php|lua|sql)$/i
for (const f of ventureFiles) {
  const rel = labelOf(f)''')
rep('fail("C8", rel + ": code file; the data tree never holds code")', 'fail("C8", rel + ": code file; the venture tree never holds code")')
rep('are not allowed anywhere in the data tree', 'are not allowed anywhere in the venture tree')

# C11 before completeness
rep("// completeness of each tenant's baseline", '''// ---- C11 the venture tree holds no catalog instance, and the 13 function folders exist with READMEs
const FUNCTIONS = ["strategy", "products", "marketing-and-sales", "supply-chain", "service-delivery", "customer-service", "people", "technology", "finance", "assets", "risk-and-compliance", "external-relationships", "business-capabilities"]
for (const f of ventureFiles.filter((x) => x.endsWith(".json"))) {
  let d: any; try { d = JSON.parse(readFileSync(f, "utf8")) } catch { continue }
  if (d.scope === "catalog" || String(d.record ?? "").endsWith(".catalog")) fail("C11", labelOf(f) + ": a catalog instance is in the venture tree")
}
const ventureDirs = existsSync(ventureRoot) ? readdirSync(ventureRoot, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : []
for (const v of ventureDirs) {
  if (!existsSync(join(ventureRoot, v, "README.md"))) fail("C11", "venture/" + v + "/README.md is missing")
  const subs = readdirSync(join(ventureRoot, v), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
  for (const fn of FUNCTIONS) if (!subs.includes(fn)) fail("C11", "venture/" + v + "/" + fn + "/ is missing")
  for (const fn of subs) if (!FUNCTIONS.includes(fn)) fail("C11", "venture/" + v + "/" + fn + "/ is not one of the 13 functions")
  for (const fn of FUNCTIONS) if (subs.includes(fn) && !existsSync(join(ventureRoot, v, fn, "README.md"))) fail("C11", "venture/" + v + "/" + fn + "/README.md is missing")
}
if (ventureDirs.length === 0) fail("C11", "venture/ has no venture folder")
if (existsSync(join(scaffoldRoot, "tree"))) fail("C11", "tree/ still exists")

// completeness of each tenant's baseline''')
rep('evaluated on the instances in tree/', 'evaluated on the instances in venture/ and engine/catalog/')
rep('d.path = "tree/" + f.slice(treeRoot.length + 1)', 'd.path = labelOf(f)')
rep('console.log("data tree files " + treeFiles.length', 'console.log("venture + catalog files " + treeFiles.length')
rep('console.log("PASS C1 C2 C3 C4 C5 C6 C7 C8 C9 C10")', 'console.log("PASS C1 C2 C3 C4 C5 C6 C7 C8 C9 C10 C11")')
rep("//   C8  the data tree holds records (.json), READMEs (.md) and saved documents only inside reports/; never code", "//   C8  the venture tree holds records (.json), READMEs (.md) and saved documents only inside reports/; never code\n//   C11 the venture tree holds no catalog instance, and the 13 function folders exist with READMEs")
open("engine/tools/check.ts", "w").write(s)

m = open("engine/tools/make-instances.ts").read()
m = m.replace('const tree = resolve(root, "..", "tree")', 'const scaffold = resolve(root, "..")')
m = m.replace('const EE = "tenants/acme/strategy/business-concept/external-environment"', 'const EE = "venture/acme/strategy/business-concept/external-environment"')
m = m.replace('"catalog/', '"engine/catalog/')
m = m.replace('const f = join(tree, rel)', 'const f = join(scaffold, rel)')
m = m.replace("relative to tree/", "relative to the scaffold root")
open("engine/tools/make-instances.ts", "w").write(m)

p = open("engine/tools/prove_checker.py").read()
p = p.replace("/tree/tenants/acme/", "/venture/acme/").replace("/tree/catalog/", "/engine/catalog/").replace('"tree/tenants/acme/', '"venture/acme/').replace("engine/ and tree/", "engine/ and venture/")
p = p.replace('print("== reverted, hash identical:", sha(skill) == h2, "|", checker(ROOT)[1][-1])\n', 'print("== reverted, hash identical:", sha(skill) == h2, "|", checker(ROOT)[1][-1])\n', 1)
p += '''
# ---- real tree, break 7 (C11): a catalog instance put into the venture tree
src = os.path.join(ROOT, "engine/catalog/companies/stripe.json")
dst = os.path.join(ROOT, "venture/acme/strategy/business-concept/external-environment/competitors/catalog-stripe.json")
shutil.copyfile(src, dst)
rc, out = checker(ROOT)
print("== real tree, break 7 (C11: catalog stripe.json copied into venture/acme/.../competitors/): exit", rc); [print(" ", l) for l in out[:4]]
os.remove(dst)
print("== reverted, file gone:", not os.path.exists(dst), "|", checker(ROOT)[1][-1])

# ---- real tree, break 8 (C11): a function folder removed
gone = os.path.join(ROOT, "venture/acme/finance")
shutil.move(gone, os.path.join(ROOT, "finance-moved"))
rc, out = checker(ROOT)
print("== real tree, break 8 (C11: venture/acme/finance removed): exit", rc); [print(" ", l) for l in out[:3]]
shutil.move(os.path.join(ROOT, "finance-moved"), gone)
print("== reverted, folder back:", os.path.isdir(gone), "|", checker(ROOT)[1][-1])
'''
open("engine/tools/prove_checker.py", "w").write(p)
