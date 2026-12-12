
s = open("tools/check.ts").read()
s = s.replace('''import { isUndefined, isOpen, conforms, slugOf } from "../model.ts"
import type { RecordSchema, ElementDecl, PointerRecord, Read, Undefined } from "../model.ts"''', '''//   C5  every property has exactly one scope (catalog or tenant) or is marked UNDEFINED, in the classification list
//   C6  every tenant record has a valid pointer to a catalog record
//   C7  catalog records hold no tenant-relative property, and tenant records no catalog property (by the classification list)
import { isUndefined, isOpen, conforms, slugOf } from "../model.ts"
import type { RecordSchema, ElementDecl, PointerRecord, Read, Undefined, StoredSchema, ScopeOrUndefined } from "../model.ts"
import type { Classified } from "../scope-classification.ts"''')
s = s.replace('''const { schemas } = (await load("records/index.ts")) as { schemas: readonly RecordSchema[] }''', '''const { schemas, stored } = (await load("records/index.ts")) as { schemas: readonly RecordSchema[]; stored: readonly StoredSchema[] }
const { classification, recordScopeOverrides, tenantPointsTo } = (await import(pathToFileURL(join(root, "scope-classification.ts")).href)) as {
  classification: Readonly<Record<string, Readonly<Record<string, Classified>>>>
  recordScopeOverrides: Readonly<Record<string, { scope: "catalog" | "tenant"; why: string }>>
  tenantPointsTo: Readonly<Record<string, string | Undefined>>
}''')
a = s.index("const slugToSchema")
b = s.index("// ---- report")
new = open("/tmp/newblock.txt").read()
s = s[:a] + new + s[b:]
s = s.replace('''console.log("instances checked " + instances)''', '''console.log("scope: catalog " + nCat + ", tenant " + nTen + ", UNDEFINED " + nUnd + " (" + [...scopeGaps.entries()].sort().map(([k, v]) => k + "x" + v).join(" ") + ")")
console.log("stored records " + stored.length + " (catalog " + stored.filter((x) => x.scope === "catalog").length + ", tenant " + stored.filter((x) => x.scope === "tenant").length + "); tenant records whose catalog target is UNDEFINED: " + (tenantGaps.join(", ") || "none"))
console.log("instances checked " + instances)''')
s = s.replace('console.log("PASS C1 C2 C3 C4")', 'console.log("PASS C1 C2 C3 C4 C5 C6 C7")')
open("tools/check.ts", "w").write(s)
