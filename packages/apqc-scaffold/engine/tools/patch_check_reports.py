s = open("engine/tools/check.ts").read()
old_start = s.index("// ---- C8 no code in the data tree")
old_end = s.index("// ---- report")
new = r"""// ---- C8 the data tree holds records (.json), READMEs (.md) and, only inside reports/, saved documents of any format.
// Code files are never allowed. A .md file that is not README.md fails everywhere, reports/ included.
if (!existsSync(treeRoot)) fail("C8", "tree/ does not exist")
const CODE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs|py|sh|bash|rb|pl|go|rs|java|c|cpp|h|php|lua|sql)$/i
for (const f of treeFiles) {
  const rel = f.slice(treeRoot.length + 1)
  const base = rel.split("/").pop()!
  const ext = base.includes(".") ? base.slice(base.lastIndexOf(".")).toLowerCase() : ""
  const inReports = rel.split("/").slice(0, -1).includes("reports")
  if (CODE_EXT.test(base)) { fail("C8", rel + ": code file; the data tree never holds code"); continue }
  if (ext === ".json") continue
  if (ext === ".md") { if (base !== "README.md") fail("C8", rel + ": .md files other than README.md are not allowed anywhere in the data tree"); continue }
  if (inReports) continue   // a saved report in any document format
  fail("C8", rel + ": only .json records and README.md are allowed here; other document formats only inside reports/")
}

// ---- C9 report skills: every field a report skill reads exists in the stored schema
const skillsDir = join(root, "report-skills")
const skillFiles = existsSync(skillsDir) ? readdirSync(skillsDir).filter((f) => f.endsWith(".ts")).sort() : []
let skillReads = 0
for (const sf of skillFiles) {
  const mod = (await import(pathToFileURL(join(skillsDir, sf)).href)) as { reportSkill?: any }
  const sk = mod.reportSkill
  if (!sk) { fail("C9", sf + ": does not export reportSkill"); continue }
  if (sk.approvedOnly !== true) fail("C9", sf + ": approvedOnly must be true")
  if (!Array.isArray(sk.sections) || sk.sections.length === 0) fail("C9", sf + ": no sections")
  if (!(typeof sk.formatSuggestion === "string" || isUndefined(sk.formatSuggestion))) fail("C9", sf + ": formatSuggestion must be a suggestion or UNDEFINED")
  for (const r of sk.reads ?? []) {
    skillReads++
    const st = stored.find((x) => x.id === r.record)
    if (!st) { fail("C9", sf + ": reads " + r.record + ", which is not a stored record"); continue }
    if (r.fields === "*") continue
    for (const fld of r.fields) if (!(fld in st.properties)) fail("C9", sf + ": reads " + r.record + "#" + fld + ", which does not exist in that record")
  }
}
console.log("report skills " + skillFiles.length + ", reads checked " + skillReads)

"""
s = s[:old_start] + new + s[old_end:]
s = s.replace('console.log("PASS C1 C2 C3 C4 C5 C6 C7 C8")', 'console.log("PASS C1 C2 C3 C4 C5 C6 C7 C8 C9")')
s = s.replace("//   C8  the data tree holds only .json and .md files, and instances sit in the right half of it", "//   C8  the data tree holds records (.json), READMEs (.md) and saved documents only inside reports/; never code\n//   C9  every field a report skill reads exists in the schema")
open("engine/tools/check.ts", "w").write(s)
