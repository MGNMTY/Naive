// Process order is computed from data dependencies. There is no precedence list.
// A start edge is a solid dependency: a draft of the record is enough to start.
// A seal edge is a dashed dependency: the baseline cannot seal until that record is sealed.
// A writer id ending in @prior is an earlier round's sealed baseline, a different record, and not an edge.
import inputs111 from "./functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/01-assess-the-external-environment/inputs.ts"

export const PHASES = ["discovery", "validation", "beachhead", "scale", "platform"] as const
export type Phase = (typeof PHASES)[number]

export type Need = "start" | "seal"
export type InputDecl = { readonly record: string; readonly from: readonly string[]; readonly need: Need; readonly readBy: readonly string[] }
export type ProcessDecl = { readonly process: string; readonly inputs: readonly InputDecl[] }
export type WriteDecl = { readonly record: string; readonly properties: readonly string[] }
export type ElementWrite = { readonly id: string; readonly name: string; readonly level: number | string; readonly writes: readonly { readonly record: string; readonly properties: readonly string[] | { readonly gap: string } }[] }

// Processes mapped to Discovery. 3.2.1 is here because the gate's third question needs the offering it writes.
export const DISCOVERY_MAPPED: readonly string[] = ["1.1.4", "2.2.1", "3.1.1", "1.1.1", "1.1.2", "3.2.1"]

export const PROCESS_PHASE: Readonly<Record<string, readonly Phase[]>> = {
  "1.1.4": ["discovery"],
  "1.1.1": ["discovery"],
  "1.1.2": ["discovery"],
  "2.2.1": ["discovery"],
  "3.1.1": ["discovery"],
  "3.2.1": ["discovery"],
  "1.2": ["validation", "beachhead"],
}

// What each element outside the 1.1.1 files writes. 1.1.1's own writes are read from its element modules.
export const ELEMENT_WRITES: readonly { readonly id: string; readonly name: string; readonly level: number; readonly parent: string; readonly writes: readonly WriteDecl[] }[] = [
  { id: "1.1.4.1", name: "Define the strategic vision", level: 4, parent: "1.1.4", writes: [
    { record: "1.1/mission", properties: ["statement"] },
    { record: "1.1/jurisdictions", properties: ["jurisdictions[]"] },
    { record: "venture/venture-profile", properties: ["name"] },
  ] },
  { id: "2.2.1", name: "Perform discovery research", level: 3, parent: "2.2", writes: [
    { record: "1.1/problem", properties: ["statement", "pain", "frequency"] },
  ] },
  { id: "3.1.1.2", name: "Identify market segments", level: 4, parent: "3.1.1", writes: [
    { record: "3.1/icp", properties: ["segment", "where_to_find"] },
  ] },
  { id: "1.1.2", name: "Survey market and determine customer needs and wants", level: 3, parent: "1.1", writes: [
    { record: "1.1.2/customer-needs", properties: ["needs[]", "pain"] },
  ] },
  { id: "3.2.1.1", name: "Define offering and positioning", level: 4, parent: "3.2.1", writes: [
    { record: "3.2/offering", properties: ["customer", "need", "category"] },
  ] },
  { id: "1.2", name: "Target segment (beachhead choice)", level: 3, parent: "1.2", writes: [
    { record: "1.2/target-segment", properties: ["segment", "why"] },
  ] },
]

const OTHER: readonly ProcessDecl[] = [
  { process: "1.1.4", inputs: [{ record: "1.1/mission", from: ["founder"], need: "start", readBy: ["1.1.4.1"] }] },
  { process: "2.2.1", inputs: [] },
  { process: "3.1.1.2", inputs: [
    { record: "3.1/icp", from: ["founder"], need: "start", readBy: ["3.1.1.2"] },
    { record: "1.1.2/customer-needs@prior", from: ["1.1.2@prior"], need: "seal", readBy: ["3.1.1.2"] },
  ] },
  { process: "1.1.2", inputs: [{ record: "3.1/icp", from: ["3.1.1.2"], need: "start", readBy: ["1.1.2"] }] },
  { process: "3.2.1", inputs: [{ record: "3.2/offering", from: ["founder"], need: "start", readBy: ["3.2.1.1"] }] },
  { process: "1.2", inputs: [
    { record: "discovery/d5", from: ["person"], need: "start", readBy: ["1.2"] },
    { record: "3.1/icp", from: ["3.1.1.2"], need: "seal", readBy: ["1.2"] },
  ] },
]

// Proofs append a cycle here. Empty on the real tree.
export const EXTRA: readonly ProcessDecl[] = []

const SCOPE = /(offering|icp|customer|industry|jurisdiction|segment|place)(\/|$)/
export const START_REASONS: readonly { readonly process: string; readonly record: string; readonly reason: string }[] = [
  { process: "1.1.4", record: "1.1/mission", reason: "the founder's mission is the seed that sets what 1.1.4 frames" },
  { process: "1.2", record: "discovery/d5", reason: "the previous phase's gate; every process in the next phase reads it to start" },
]

export const SEEDS = ["1.1/mission", "3.2/offering", "3.1/icp"] as const

export const GATE_QUESTIONS = [
  { id: "problem-real", asks: "Is the problem real, and frequent or painful enough that people already try to solve it?", records: [
    { record: "1.1/problem", writer: "2.2.1" },
    { record: "1.1.2/customer-needs", writer: "1.1.2" },
    { record: "1.1/company-relationship", writer: "1.1.1.1" },
  ] },
  { id: "who-has-it", asks: "Who has it, named well enough to find more of them?", records: [
    { record: "3.1/icp", writer: "3.1.1.2" },
  ] },
  { id: "fit-to-test", asks: "Does a solution fit the problem well enough to test it with those people?", records: [
    { record: "3.2/offering", writer: "3.2.1.1" },
    { record: "foundation/pre-registration", writer: "UNDEFINED", gap: "G43" },
  ] },
] as const

// Migration only. Discovery's exit list is derived; this table says what each legacy name became.
export const LEGACY = [
  { legacy: "ideas/graph", result: "deleted", pcf: null, writer: null, why: "no Discovery element writes an idea graph, and the gate does not ask for one" },
  { legacy: "people/founders", result: "deleted", pcf: null, writer: null, why: "the gate's who is the customer, not the founders, and no mapped element writes this record" },
  { legacy: "foundation/goals", result: "deleted", pcf: null, writer: null, why: "the three gate questions do not ask for goals" },
  { legacy: "foundation/pre-registration", result: "gap", pcf: null, writer: null, gap: "G43", why: "question 3 needs a registered test, and no PCF element writes one" },
  { legacy: "foundation/icp", result: "replaced", pcf: "3.1/icp", writer: "3.1.1.2", why: "3.1.1.2 Identify market segments writes the ICP" },
  { legacy: "foundation/problem", result: "replaced", pcf: "1.1/problem", writer: "2.2.1", why: "2.2.1 Perform discovery research writes the problem" },
  { legacy: "purpose/competitor", result: "replaced", pcf: "1.1/company-relationship", writer: "1.1.1.1", why: "1.1.1.1 Identify competitors writes who else serves them" },
  { legacy: "markets", result: "deleted", pcf: "1.1/market-analysis", writer: "1.1.1.9", why: "1.1.1.9 still writes market analysis, and the three gate questions do not ask for market size" },
  { legacy: "validation/interviews", result: "replaced", pcf: "1.1.2/customer-needs", writer: "1.1.2", why: "1.1.2 writes what the interviews found, which is the customer-needs record" },
  { legacy: "evidence", result: "deleted", pcf: null, writer: null, why: "question 3 asks whether the solution is fit enough to test, not for a finished experiment result" },
] as const

export type Edge = { readonly from: string; readonly to: string; readonly record: string; readonly need: Need }

const asDecl = (d: { process: string; inputs: readonly { record: string; from: readonly string[]; need: string | { gap: string }; readBy: readonly string[] }[] }): ProcessDecl => ({
  process: d.process,
  inputs: d.inputs.flatMap((i) => (i.need === "start" || i.need === "seal" ? [{ record: i.record, from: i.from, need: i.need, readBy: i.readBy }] : [])),
})

export const declarations = (): readonly ProcessDecl[] => [asDecl(inputs111), ...OTHER, ...EXTRA]

export const processOf = (id: string): string => {
  const parts = id.split(".")
  return parts.length >= 4 ? parts.slice(0, 3).join(".") : id
}

export const phaseOf = (id: string): readonly Phase[] | null => {
  const keys = Object.keys(PROCESS_PHASE).sort((a, b) => b.length - a.length)
  const hit = keys.find((k) => id === k || id.startsWith(k + "."))
  return hit ? PROCESS_PHASE[hit]! : null
}

const liveWriter = (id: string): boolean => !id.endsWith("@prior")

export const edgesOf = (need: Need, decls = declarations()): readonly Edge[] => {
  const out: Edge[] = []
  for (const d of decls) for (const i of d.inputs) if (i.need === need) for (const w of i.from) if (liveWriter(w)) out.push({ from: w, to: d.process, record: i.record, need })
  return out
}

export const cyclesOf = (edges: readonly Edge[]): readonly (readonly string[])[] => {
  const adj = new Map<string, string[]>()
  for (const e of edges) {
    const next = adj.get(e.to) ?? []
    next.push(e.from)
    adj.set(e.to, next)
  }
  const found: string[][] = []
  const stack: string[] = []
  const on = new Set<string>()
  const visit = (n: string) => {
    if (on.has(n)) {
      const i = stack.indexOf(n)
      if (i >= 0) found.push(stack.slice(i).concat(n))
      return
    }
    on.add(n)
    stack.push(n)
    for (const m of adj.get(n) ?? []) visit(m)
    stack.pop()
    on.delete(n)
  }
  for (const n of adj.keys()) visit(n)
  const seen = new Set<string>()
  return found.filter((c) => {
    const key = [...c].sort().join(">")
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

const indexOf = (p: Phase) => PHASES.indexOf(p)

export const laterPhaseStarts = (decls = declarations()): readonly { readonly reader: string; readonly writer: string; readonly record: string }[] => {
  const out: { reader: string; writer: string; record: string }[] = []
  for (const e of edgesOf("start", decls)) {
    const reader = phaseOf(e.to)
    const writer = phaseOf(e.from)
    if (!reader || !writer) continue
    const readerLatest = Math.max(...reader.map(indexOf))
    const writerEarliest = Math.min(...writer.map(indexOf))
    if (writerEarliest > readerLatest) out.push({ reader: e.to, writer: e.from, record: e.record })
  }
  return out
}

export const scopeMisses = (decls = declarations()): readonly { readonly process: string; readonly record: string }[] => {
  const out: { process: string; record: string }[] = []
  for (const d of decls) for (const i of d.inputs) if (i.need === "start" && !SCOPE.test(i.record) && !START_REASONS.some((r) => r.process === d.process && r.record === i.record)) out.push({ process: d.process, record: i.record })
  return out
}

export const functionOf = (id: string): string | null => /^(\d+)/.exec(id)?.[1] ?? null

export type ExitRow = { readonly element: string; readonly level: number | string; readonly name: string; readonly record: string; readonly properties: readonly string[]; readonly why: string }

const propsOf = (p: readonly string[] | { readonly gap: string } | undefined): readonly string[] => (Array.isArray(p) ? p : [])

const named = new Map(ELEMENT_WRITES.map((e) => [e.id, e]))

export const deriveDiscovery = (live: readonly ElementWrite[]) => {
  const byElement = new Map<string, { name: string; level: number | string; writes: Map<string, readonly string[]> }>()
  const addWrite = (id: string, name: string, level: number | string, record: string, properties: readonly string[]) => {
    const cur = byElement.get(id) ?? { name, level, writes: new Map<string, readonly string[]>() }
    cur.writes.set(record, properties)
    byElement.set(id, cur)
  }
  for (const e of ELEMENT_WRITES) for (const w of e.writes) addWrite(e.id, e.name, e.level, w.record, w.properties)
  for (const e of live) for (const w of e.writes) addWrite(e.id, e.name, e.level, w.record, propsOf(w.properties))

  const rows: ExitRow[] = []
  const have = new Set<string>()
  const include = (element: string, record: string, why: string) => {
    const key = element + " " + record
    if (have.has(key)) return
    have.add(key)
    const info = byElement.get(element)
    const namedEl = named.get(element)
    rows.push({
      element,
      level: info?.level ?? namedEl?.level ?? (element.split(".").length >= 4 ? 4 : 3),
      name: info?.name ?? namedEl?.name ?? element,
      record,
      properties: info?.writes.get(record) ?? [],
      why,
    })
  }

  const gaps: { legacy: string; gap: string; why: string }[] = []
  for (const q of GATE_QUESTIONS) for (const r of q.records) {
    if (r.writer === "UNDEFINED") gaps.push({ legacy: r.record, gap: "gap" in r ? r.gap : "G43", why: q.id })
    else include(r.writer, r.record, q.id)
  }

  const decls = declarations()
  const external: string[] = []
  const followed = new Set<string>()
  const follow = (processId: string) => {
    if (followed.has(processId)) return
    followed.add(processId)
    const decl = decls.find((d) => d.process === processId || processOf(d.process) === processId)
    if (!decl) return
    for (const i of decl.inputs) if (i.need === "seal") for (const w of i.from) {
      if (!liveWriter(w)) continue
      const proc = processOf(w)
      if (DISCOVERY_MAPPED.includes(proc)) {
        include(w, i.record, "seal of " + processId)
        follow(proc)
      } else external.push(i.record + " from " + w)
    }
  }
  for (const row of [...rows]) follow(processOf(row.element))

  const required = [...new Set(rows.map((r) => processOf(r.element)))]
  const missingFromMap = required.filter((p) => !DISCOVERY_MAPPED.includes(p))
  return { rows, gaps, external, required, missingFromMap }
}

export const entryProcesses = (decls = declarations()): readonly string[] =>
  decls.filter((d) => d.inputs.filter((i) => i.need === "start").every((i) => (SEEDS as readonly string[]).includes(i.record))).map((d) => d.process)

export const otherFunctions = (process: string, decls = declarations()): number => {
  const own = functionOf(process)
  const deps = new Set<string>()
  const decl = decls.find((d) => d.process === process)
  for (const i of decl?.inputs ?? []) if (i.need === "start") for (const w of i.from) {
    const fn = functionOf(w)
    if (fn && fn !== own) deps.add(fn)
  }
  return deps.size
}

export const readySet = (records: readonly string[], decls = declarations()): readonly string[] =>
  decls.filter((d) => d.inputs.filter((i) => i.need === "start").every((i) => records.includes(i.record))).map((d) => d.process)

export const nike = () => {
  const records = ["1.1/mission"]
  const ready = readySet(records)
  return { records, ready, strategy: ready.filter((p) => functionOf(p) === "1"), blocked: readySet(records).includes("1.1.1") ? [] : ["1.1.1"] }
}
