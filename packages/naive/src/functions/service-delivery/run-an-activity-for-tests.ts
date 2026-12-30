// Runs one Service Delivery activity alone, on a practice business, and says everything that is not as its case has it.
// Real: the program and its tasks, the runner, the router with its gate, and the files. The model is a stand-in that has no
// answer, because none of these activities may ask one. It stays here until the shared runner is in engine/program.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import type { ProgramFacts } from "../../engine/program/facts.ts";
import { makerOf } from "../../engine/program/lacks.ts";
import type { Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../engine/program/run.ts";
import { ROWS, type Input } from "./what-silent-activities-write.ts";

process.env["NAIVE_NOW"] = "2026-12-01T09:00:00Z";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(import.meta.dirname, "../../router/router.ts"));

export type Rec = Readonly<Record<string, unknown>>;
/** Records by type. */
export type Records = Readonly<Record<string, readonly Rec[]>>;
/** A record a run has to leave: every field it has and no other, and for a text in the activity's own words the phrases it has to hold. */
export interface Leaf { readonly record: string; readonly value: Rec & { readonly id: string }; readonly says?: Readonly<Record<string, readonly string[]>>; /** For the same texts, what they must not hold. */ readonly never?: Readonly<Record<string, readonly string[]>> }
/** The records of one type set aside, or put in place of the ones with their ids, and what the run then has to leave. */
export interface Turn { readonly record: string; readonly put: readonly Rec[] | null; readonly leaves: readonly Leaf[]; /** What the run has to say. */ readonly said?: string }
export interface Case {
  readonly given: Records;
  readonly leaves: readonly Leaf[];
  /** The inputs it begins without. One it cannot begin without is tried by itself, and needs no turn. */
  readonly without: readonly Turn[];
  readonly notGoodEnough: readonly Turn[];
  /** After a first run. */
  readonly changed: readonly Turn[];
  /** After a first run: an input is gone or no longer calls for anything, so a person is asked. `leaves` are the records that are asked about. */
  readonly takenBack: readonly Turn[];
}

/** Where each record type's records are kept. */
const HOME: Readonly<Record<string, string>> = {
  "service-offer": "service-delivery/offers", "service-engagement": "service-delivery/engagements", "service-level": "business/service-levels",
  "service-system": "service-delivery/service-systems", "service-run": "service-delivery/service-runs",
  forecast: "finance/forecasts", invoice: "finance/invoices", budget: "finance/budget", skill: "people/skills", "training-plan": "people/training-plans", "training-record": "people/training-records",
  opportunity: "sales/opportunities", supplier: "supply-chain/suppliers", "fixed-asset": "assets/register", goal: "strategy/goals", survey: "support/surveys",
  "sales-order": "sales/orders", customer: "customers", "support-case": "support/cases", obligation: "legal/obligations", connection: "it/connections", lease: "assets/leases",
  request: "operations/requests", "decision-record": "decisions",
};
export const fileOf = (type: string, id: string): string => {
  if (type === "people") return "people/people.json";
  if (!HOME[type]) throw new Error(`these tests do not know where a ${type} is kept: add it to HOME`);
  return `${HOME[type]}/${id}${type === "decision-record" ? ".decision" : ""}.json`;
};

type Files = ReadonlyMap<string, Rec>;
type Answer = "yes" | "no" | null;
interface Step { readonly put?: Records; readonly away?: readonly string[]; readonly set?: readonly (readonly [string, Rec])[]; readonly answer?: Answer }
interface After { readonly files: Files; readonly trace: RunTrace; readonly asked: readonly string[]; readonly modelAsked: number }

/** What raises.ts keeps on a record withdrawn because its cause was gone. */
const GONE = "withdrawn because nothing called for it";
/** What the practice person says with a no. A yes takes the record as it stands, so it carries no words. */
const SAID = "The person says so";

/** The program with one activity and nothing else, so what is read is what this activity leaves and never a neighbour. */
const alone = (p: Program, activity: string): Program => {
  const { requires: _requires, ...rest } = p, one = p.activities[activity];
  // A process with no activities under it is one piece of work, held under its own number.
  if (!one) throw new Error(`${p.id} has no activity ${activity}`);
  return { ...rest, activities: { [activity]: one } };
};

/** Runs the activity once per step, each on the business the step before it left. A program that runs once for each record of a type is run for the one `subject` names. `at` is told where the business is. */
export const runs = async (program: Program, activity: string, steps: readonly Step[], subject?: string, at?: (_dir: string) => void): Promise<readonly After[]> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-service-delivery-")), only = alone(program, activity), out: After[] = [];
  at?.(dir);
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  const files = (): Files => new Map(readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".json") && f !== "venture.json" && !f.startsWith(".naive")).toSorted().map((f) => [f, JSON.parse(readFileSync(join(dir, f), "utf8")) as Rec]));
  put("venture.json", { id: "practice", name: "Practice", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  let modelAsked = 0;
  const model = ModelFake(() => { modelAsked++; return { text: "[]", calls: [], usage: null, model: "stand-in" }; });
  const rt = ManagedRuntime.make(programLayer(only, dir, { model }, layerMemory));
  const run = (more = {}): Promise<RunTrace> => rt.runPromise(runProgram(only, dir, subject === undefined ? more : { ...more, subject }).pipe(Effect.timeout("20 seconds")));
  try {
    for (const s of steps) {
      for (const type of s.away ?? []) for (const f of files().keys()) if (f === fileOf("people", "") ? type === "people" : type !== "people" && f.startsWith(`${dirname(fileOf(type, "x"))}/`)) rmSync(join(dir, f));
      for (const [type, records] of Object.entries(s.put ?? {})) for (const r of records) put(fileOf(type, String(r["id"])), r);
      // One the activity never wrote cannot be answered: the first run has already said it is not there.
      for (const [f, fields] of s.set ?? []) if (existsSync(join(dir, f))) put(f, { ...JSON.parse(readFileSync(join(dir, f), "utf8")) as Rec, ...fields });
      let trace = await run();
      const asked: string[] = [];
      for (let n = 0; n < 5 && trace.outcome === "waiting" && trace.run && trace.waitsOn !== undefined; n++) {
        const q = trace.lines.findLast((l) => l.wait === trace.waitsOn)?.question;
        if (q?.kind !== "confirm") break;
        asked.push(...q.records.map((r) => r.id));
        if (!s.answer) break;
        const answer = s.answer === "yes" ? "confirm" as const : "reject" as const;
        trace = await run({ answer: { run: trace.run, wait: String(trace.waitsOn), answer, by: "practice-person", ...(answer === "reject" ? { why: SAID } : {}), records: Object.fromEntries(q.records.map((r) => [r.id, { answer, ...(answer === "reject" ? { why: SAID } : {}) }])) } });
      }
      out.push({ files: files(), trace, asked, modelAsked });
    }
    return out;
  } finally { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); }
};

const isObj = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === "object" && v !== null && !Array.isArray(v);
const same = (a: unknown, b: unknown): boolean => Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i]))
  : isObj(a) && isObj(b) ? Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k])) : a === b;
/** The door writes on each reason of a decision who gave it. What an activity writes is given by this function's own agent. */
const GIVER = { kind: "agent", id: "service-delivery-agent" };
/** A decision's reasons without who gave them, as the activity handed them over. */
const asHanded = (f: string, r: Rec): Rec => !f.startsWith("decisions/") || !Array.isArray(r["reasons"]) ? r
  : { ...r, reasons: r["reasons"].map((x: unknown) => isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k]) => k !== "given_by")) : x) };
/** Everything in the folder that is not as it was given or as a leaf has it: a record too many, one too few, or a field that is wrong, missing or uncalled for. */
const unlike = (got: Files, given: Files, leaves: readonly Leaf[], wants: string | null = null): readonly string[] => {
  const want = new Map<string, Leaf["value"] | Rec>(given), says = new Map<string, NonNullable<Leaf["says"]>>(), never = new Map<string, NonNullable<Leaf["never"]>>();
  for (const l of leaves) { const f = fileOf(l.record, l.value.id); want.set(f, l.value); if (l.says) says.set(f, l.says); if (l.never) never.set(f, l.never); }
  const out: string[] = [];
  let asked = false;
  for (const f of new Set([...want.keys(), ...got.keys()])) {
    // A decision that was there before the run already says who gave each reason, and it has to say the same after it.
    const a = want.get(f), left = got.get(f), b = left && (a && !same(asHanded(f, a), a) ? left : asHanded(f, left));
    if (left !== b && a && !given.has(f) && !(left?.["reasons"] as readonly Rec[]).every((x) => same(x["given_by"], GIVER))) out.push(`${f}: a reason does not say that ${GIVER.id} gave it`);
    // The runner itself raises the request for a record that is missing.
    if (!a && b && wants && !asked && f.startsWith(`${HOME["request"]!}/wants-${wants}`) && b["wants"] === wants) { asked = true; continue; }
    if (!a) { out.push(`${f} was written, and nothing asks for it`); continue; }
    if (!b) { out.push(`${f} is not there`); continue; }
    const phrases = says.get(f) ?? {};
    for (const [k, bad] of Object.entries(never.get(f) ?? {})) { const held = bad.filter((p) => JSON.stringify(b[k] ?? "").includes(p)); if (held.length) out.push(`${f}: ${k} says ${held.join(", ")}, which has no place in it`); }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b), ...Object.keys(phrases)])) {
      if (phrases[k]) { const text = JSON.stringify(b[k] ?? ""), missing = phrases[k].filter((p) => !text.includes(p)); if (missing.length) out.push(`${f}: ${k} does not say ${missing.join(", ")}: ${text}`); }
      else if (!same(a[k], b[k])) out.push(`${f}: ${k} is ${JSON.stringify(b[k]) ?? "not there"} and not ${JSON.stringify(a[k]) ?? "left out"}`);
    }
  }
  if (wants && !asked) out.push(`the missing ${wants} was not asked for`);
  return out;
};
const said = (t: RunTrace): string => [t.why, ...t.lines.map((l) => l.note)].join("\n");
const without = (given: Records, type: string): Records => Object.fromEntries(Object.entries(given).filter(([t]) => t !== type));
const over = (given: Records, t: Turn): Records => { const rest = without(given, t.record); if (t.put === null) return rest; const ids = new Set(t.put.map((r) => r["id"])); return { ...rest, [t.record]: [...(given[t.record] ?? []).filter((r) => t.record !== "people" && !ids.has(r["id"])), ...t.put] }; };
const filed = (given: Records): Files => new Map(Object.entries(given).flatMap(([type, rs]) => rs.map((r) => [fileOf(type, String(r["id"])), r] as const)));
const step = (t: Turn, answer: Answer = null): Step => t.put === null ? { away: [t.record], answer } : { put: { [t.record]: t.put }, answer };

const FACTS = JSON.parse(readFileSync(join(import.meta.dirname, "../programs-facts.json"), "utf8")) as ProgramFacts;
const placeOf = (type: string): string => type === "people" ? type : dirname(fileOf(type, "x"));
/** Whether another process can make the missing record from what is there. The runner then waits for that one and asks nobody. */
const comesByItself = (program: Program, type: string, there: Records): boolean =>
  makerOf(FACTS, program.id, placeOf(type), new Set(Object.entries(there).filter(([, rs]) => rs.length).map(([t]) => placeOf(t)))) !== null;

/** Everything that is not as the case has it, in words. Empty when the activity is built as agreed. `required` are the inputs it cannot begin without. */
export const problemsOf = async (program: Program, activity: string, c: Case, required: readonly string[]): Promise<readonly string[]> => {
  const out: string[] = [];
  const hold = (when: string, got: After, given: Files, leaves: readonly Leaf[], asked: readonly string[] = [], wants: string | null = null) => {
    out.push(...unlike(got.files, given, leaves, wants).map((p) => `${when}: ${p}`));
    if (!same([...got.asked].toSorted(), [...asked].toSorted())) out.push(`${when}: a person is asked about ${got.asked.join(", ") || "nothing"} and not ${asked.join(", ") || "nothing"}`);
    // A write over a record a person approved is not live, and leaves them a draft to clear that nobody asked for.
    for (const l of got.trace.lines) if (l.note.includes("held as a draft")) out.push(`${when}: ${l.task} writes over a record a person has approved`);
    if (got.modelAsked) out.push(`${when}: a model is asked, and code settles all of this`);
  };
  const given = filed(c.given);
  // The same records again: nothing is written and nobody is asked.
  const [first, second] = await runs(program, activity, [{ put: c.given }, {}]);
  hold("with every input in order", first!, given, c.leaves); hold("run again on the same records", second!, given, c.leaves);
  // A record written again with what it already says leaves the same file, so only the run itself tells of it.
  out.push(...second!.trace.lines.filter((l) => l.op === "write").map((l) => `run again on the same records: ${l.task} writes ${l.node} again`));
  const oneRun = async (when: string, records: Records, t: Pick<Turn, "leaves" | "said">, wants: string | null = null) => {
    const [got] = await runs(program, activity, [{ put: records }]);
    hold(when, got!, filed(records), t.leaves, [], wants);
    if (t.said && !said(got!.trace).includes(t.said)) out.push(`${when}: the run does not say "${t.said}": ${got!.trace.why}`);
  };
  for (const type of required) {
    const there = without(c.given, type), comes = comesByItself(program, type, there);
    await oneRun(`with no ${type}`, there, comes ? { leaves: [], said: `waits on ${placeOf(type)} exists` } : { leaves: [] }, comes ? null : type);
  }
  for (const t of c.without) await oneRun(`with no ${t.record}`, without(c.given, t.record), t);
  for (const t of c.notGoodEnough) await oneRun(`with a ${t.record} not good enough`, over(c.given, t), t);
  const ids = (ls: readonly Leaf[]) => ls.map((l) => l.value.id);
  for (const t of c.changed) {
    const [, got] = await runs(program, activity, [{ put: c.given }, step(t)]);
    hold(`after a ${t.record} changed`, got!, filed(over(c.given, t)), t.leaves);
    // A person answered first: what they answered stays as it was, whatever changes.
    for (const status of [{ request: "approved", "decision-record": "decided" }, { request: "rejected", "decision-record": "deferred" }] as const) {
      const answered = c.leaves.map((l) => ({ l, set: { status: status[l.record as keyof typeof status] } }));
      const [before, after] = await runs(program, activity, [{ put: c.given }, { ...step(t), set: answered.map(({ l, set }) => [fileOf(l.record, l.value.id), set] as const) }]);
      const kept = new Map(filed(over(c.given, t)));
      for (const { l, set } of answered) { const f = fileOf(l.record, l.value.id); kept.set(f, { ...before!.files.get(f), ...set }); }
      hold(`after a person answered with ${status.request} and a ${t.record} changed`, after!, kept, t.leaves.filter((l) => !ids(c.leaves).includes(l.value.id)));
    }
  }
  for (const t of c.takenBack) {
    const when = `after a ${t.record} was taken back`, now = filed(over(c.given, t)), about = ids(t.leaves), stay = c.leaves.filter((l) => !about.includes(l.value.id));
    const [, silent] = await runs(program, activity, [{ put: c.given }, step(t)]);
    // Questions are put one after another, so until the first is answered only it is asked.
    hold(`${when} and nobody answered`, silent!, now, c.leaves, silent!.asked.length && silent!.asked.every((id) => about.includes(id)) ? silent!.asked : about);
    const [, yes, later, back] = await runs(program, activity, [{ put: c.given }, step(t, "yes"), {}, { away: [t.record], put: { [t.record]: c.given[t.record] ?? [] } }]);
    const withdrawn = (l: Leaf): Leaf => ({ ...l, value: { ...l.value, status: "withdrawn", ...(l.record === "decision-record" ? { note: GONE, withdrawn_by: "practice-person", withdrawn_at: "2026-12-01T09:00:00Z" } : { basis: [...(l.value["basis"] as readonly string[]), GONE] }) } });
    hold(`${when} and a person withdrew it`, yes!, now, [...stay, ...t.leaves.map(withdrawn)], about);
    hold(`${when}, a person withdrew it, and it ran again`, later!, now, [...stay, ...t.leaves.map(withdrawn)]);
    // The cause is back, and the withdrawn record is closed, so it is raised anew beside it.
    const again = (l: Leaf): Leaf => ({ ...l, value: { ...l.value, ...(l.value["basis"] ? { basis: (l.value["basis"] as readonly string[]).map((b) => about.some((id) => b.endsWith(`/${id}`)) ? `${b}-again` : b) } : {}), id: `${l.value.id}-again` } });
    hold(`${when}, a person withdrew it, and its cause came back`, back!, given, [...stay, ...t.leaves.map(withdrawn), ...c.leaves.filter((l) => about.includes(l.value.id)).map(again)]);
    const [, no, then] = await runs(program, activity, [{ put: c.given }, step(t, "no"), {}]);
    const kept = (l: Leaf): Leaf => ({ ...l, value: { ...l.value, ...(l.record === "request" ? { basis: [...(l.value["basis"] as readonly string[]), "kept by a person"] } : { note: "kept by a person" }) } });
    hold(`${when} and a person kept it`, no!, now, [...stay, ...t.leaves.map(kept)], about);
    hold(`${when}, a person kept it, and it ran again`, then!, now, [...stay, ...t.leaves.map(kept)]);
  }
  return out;
};

/** What a case leaves untried: each input the agreed row names has to be tried missing, not good enough, changed and taken back. */
const untried = (row: { readonly inputs: readonly Input[] }, c: Case): readonly string[] => row.inputs.flatMap((i) => {
  const has = (ts: readonly Turn[], gone?: boolean) => ts.some((t) => t.record === i.record && (gone === undefined || (t.put === null) === gone));
  return [
    ...(c.given[i.record]?.length ? [] : [`${i.record} given in order`]), ...(has(c.notGoodEnough) ? [] : [`${i.record} not good enough`]), ...(has(c.changed, false) ? [] : [`${i.record} changed`]),
    ...(i.required ? (has(c.takenBack) ? [] : [`${i.record} taken back`]) : [...(has(c.without) ? [] : [`${i.record} missing`]), ...(has(c.changed, true) ? [] : [`${i.record} taken back, so written again without it`])]),
  ];
});
/** Holds one activity to its row of the agreed specification. */
export const holds = (program: Program, id: string, c: Case): void => {
  const row = ROWS.find((r) => r.activity === id);
  if (!row || !("writes" in row)) throw new Error(`the specification says nothing ${id} writes`);
  test(`${id} ${row.name}: the case tries every input missing, not good enough, changed and taken back`, () => assert.deepEqual(untried(row, c), []));
  test(`${id} ${row.name}: does what was agreed`, async () => assert.deepEqual(await problemsOf(program, id, c, row.inputs.filter((i) => i.required).map((i) => i.record)), []));
};
