// Prints the ready set and the derived Discovery exit list. Both are computed. Neither is stored.
import { children } from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/01-assess-the-external-environment/element.ts"
import { deriveDiscovery, entryProcesses, functionOf, LEGACY, nike, otherFunctions, readySet } from "../graph.ts"

const live = children.map((e) => ({ id: e.id, name: e.name, level: e.level, writes: e.writes }))
const derived = deriveDiscovery(live)
const example = nike()
const entry = entryProcesses()

console.log("nike records: " + example.records.join(", "))
console.log("nike ready: " + example.ready.join(", "))
console.log("nike strategy (function 1): " + example.strategy.join(", "))
console.log("1.1.1 ready under nike: " + (example.ready.includes("1.1.1") ? "yes" : "no"))
console.log("entry processes: " + entry.join(", "))
for (const p of [...new Set([...entry, ...example.ready, "1.1.1", "1.2"])]) {
  console.log("process " + p + " function " + functionOf(p) + " other-function starts " + otherFunctions(p) + " phase-mapped " + (example.ready.includes(p) ? "ready-in-nike" : "not-ready-in-nike"))
}
console.log("discovery exit:")
for (const r of derived.rows) console.log("  " + r.element + " L" + r.level + " " + r.name + " writes " + r.record + " [" + r.properties.join(", ") + "] because " + r.why)
console.log("gaps: " + derived.gaps.map((g) => g.legacy + " " + g.gap).join(", "))
console.log("external seals: " + (derived.external.join("; ") || "none"))
console.log("legacy migration:")
for (const row of LEGACY) console.log("  " + row.legacy + " " + row.result + " " + (row.pcf ?? "none"))

const need = ["3.1.1.2", "1.1.1.1", "2.2.1", "1.1.2", "3.2.1.1", "1.1.4.1"]
const got = new Set(derived.rows.map((r) => r.element))
const missing = need.filter((id) => !got.has(id))
const problems: string[] = []
if (!example.ready.includes("1.1.4")) problems.push("1.1.4 should be ready from the mission seed")
if (!example.ready.includes("2.2.1")) problems.push("2.2.1 should be ready with no start inputs")
if (example.ready.includes("1.1.1")) problems.push("1.1.1 should not be ready from the mission alone")
if (missing.length) problems.push("derived exit omitted " + missing.join(", "))
if (derived.required.includes("1.2")) problems.push("1.2 is validation and beachhead, not a Discovery exit")
if (!derived.gaps.some((g) => g.gap === "G43")) problems.push("G43 should name the pre-registration gap")
if (problems.length) {
  console.log("READY-SET FAIL")
  for (const p of problems) console.log("  " + p)
  process.exit(1)
}
console.log("READY-SET PASS")
