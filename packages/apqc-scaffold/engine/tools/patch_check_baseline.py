s = open("engine/tools/check.ts").read()
anchor = "// ---- report"
new = r"""// ---- C10 baselines: standard reports read only records in their baseline; every essential record exists as a stored record schema
const baseDir = join(root, "baselines")
const { baselines } = (await import(pathToFileURL(join(baseDir, "baseline-1-1-1.ts")).href)) as { baselines: readonly any[] }
const { evaluateBaseline } = (await import(pathToFileURL(join(baseDir, "completeness.ts")).href)) as { evaluateBaseline: (b: any, i: any[]) => any }
const skills = new Map<string, any>()
for (const sf of skillFiles) { const m = (await import(pathToFileURL(join(skillsDir, sf)).href)) as { reportSkill?: any }; if (m.reportSkill) skills.set(m.reportSkill.id, m.reportSkill) }
for (const b of baselines) {
  const inBaseline = new Set<string>([...b.essential.map((e: any) => e.record), ...b.undecided.map((u: any) => u.record)])
  for (const e of b.essential) if (!stored.some((x) => x.id === e.record)) fail("C10", "baseline " + b.process + ": essential record " + e.record + " has no stored record schema")
  if (b.standardReports.length < 1 || b.standardReports.length > 2) fail("C10", "baseline " + b.process + ": a baseline has one or two standard reports")
  for (const id of b.standardReports) {
    const sk = skills.get(id)
    if (!sk) { fail("C10", "baseline " + b.process + ": standard report " + id + " has no skill"); continue }
    if (sk.standard !== true || sk.baseline !== b.process) fail("C10", "standard report " + id + " is not marked standard for baseline " + b.process)
    for (const r of sk.reads) if (!inBaseline.has(r.record)) fail("C10", "standard report " + id + " reads " + r.record + ", which is not in baseline " + b.process)
  }
}
for (const [id, sk] of skills) if (sk.standard === true && !baselines.some((b) => b.standardReports.includes(id))) fail("C10", "skill " + id + " is marked standard but no baseline lists it")

// completeness of each tenant's baseline, evaluated on the instances in tree/
const treeInstances: any[] = []
for (const f of files) { try { const d = JSON.parse(readFileSync(f, "utf8")); d.path = "tree/" + f.slice(treeRoot.length + 1); treeInstances.push(d) } catch {} }
const completenessLines: string[] = []
for (const b of baselines) {
  const c = evaluateBaseline(b, treeInstances)
  completenessLines.push("baseline " + b.process + " v" + b.version + " for acme: " + (c.complete ? "complete" : "incomplete"))
  for (const r of c.records) completenessLines.push("  " + (r.ok ? "ok     " : "missing") + " " + r.record + (r.reasons.length ? ": " + r.reasons.join("; ") : ""))
  completenessLines.push("  undecided (not counted): " + c.undecided.join(", "))
}

"""
s = s.replace(anchor, new + anchor, 1)
s = s.replace('console.log("PASS C1 C2 C3 C4 C5 C6 C7 C8 C9")', 'for (const l of completenessLines) console.log(l)\nconsole.log("PASS C1 C2 C3 C4 C5 C6 C7 C8 C9 C10")')
s = s.replace("//   C9  every field a report skill reads exists in the schema", "//   C9  every field a report skill reads exists in the schema\n//   C10 standard reports read only records in their baseline; every essential record of a baseline has a stored schema")
open("engine/tools/check.ts", "w").write(s)
