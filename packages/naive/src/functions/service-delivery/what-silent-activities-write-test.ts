// The specification of what each silent Service Delivery activity should write (what-silent-activities-write.ts), and
// the acceptance test of each one.
//   node packages/naive/src/functions/service-delivery/what-silent-activities-write-test.ts            is the specification whole and true to the records
//   node packages/naive/src/functions/service-delivery/what-silent-activities-write-test.ts --accept   does each activity write it (every one fails until it is built)
//   node packages/naive/src/functions/service-delivery/what-silent-activities-write-test.ts --accept 5.1.1.4   one activity
//
// Every record is practice text made to test the shape. It stands for no business and no person.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { useRouter } from "../../core/effect/router-port.ts";
import { create } from "../../engine/program/acts.ts";
import { activity, has, process as processOf, task, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram } from "../../engine/program/run.ts";
import { Request } from "../../records/types/request.record.ts";
import { ServiceEngagement } from "../../records/types/service-engagement.record.ts";
import { validateValue } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";
import { ROWS } from "./what-silent-activities-write.ts";

process.env.NAIVE_NOW = "2026-12-01T09:00:00Z";
const args = process.argv.slice(2), accept = args.includes("--accept"), asked = args.find((a) => /^\d/.test(a));
let pass = 0, fail = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  if (cond) { pass++; console.log(`ok ${pass + fail} - ${what}`); }
  else { fail++; console.log(`not ok ${pass + fail} - ${what}`); if (saw !== undefined) console.log(`  saw: ${JSON.stringify(saw)}`); }
};

type Rec = Readonly<Record<string, unknown>>;
/** Where a record type's records are kept, and the schema that judges one. */
const HOME: Readonly<Record<string, string>> = {
  "service-offer": "service-delivery/offers", "service-engagement": "service-delivery/engagements", "service-level": "service-delivery/service-levels",
  forecast: "finance/forecasts", invoice: "finance/invoices", skill: "people/skills", "training-plan": "people/training-plans",
  request: "operations/requests", "decision-record": "decisions",
};
const pathOf = (type: string, id: string) => type === "people" ? "people/people.json" : `${HOME[type]}/${id}${type === "decision-record" ? ".decision" : ""}.json`;

// The practice records each case starts from.
const OFFER = { id: "practice-review", name: "Practice review", outcome: "The customer has a report", includes: ["One report"], price_model: "fixed", status: "offered" };
const DONE = { id: "report", description: "Practice report", acceptance: "The customer reads it and says yes", status: "accepted" };
const JOB = { id: "practice-job", client: "practice-customer", title: "Practice job", offer: OFFER.id, start: "2026-10-01", status: "active", deliverables: [{ ...DONE, status: "in-progress" }] };
const PERSON = { id: "practice-person", name: "Practice Person", role: "service-delivery-worker-1", hours_per_week: 20 };
const TEAM = { venture: "practice", mode: "team", people: [PERSON] };
const WRITER = { id: "writer", role: "writer", hours_per_week: 30 };
const HELD = { ...WRITER, holder: { kind: "person", id: PERSON.id }, starts: "2026-10-01", ends: "2027-03-31" };
const DEMAND = { id: "practice-forecast", kind: "demand", scenario: "base", period_start: "2026-10-01", period_end: "2026-12-31", assumptions: ["Every job runs to its end"], lines: [{ period: "2026-Q4", measure: "delivery hours a week", quantity: 10 }] };
const PLAN = { id: "practice-plan", name: "Practice plan", needs: [{ id: "writing", competency: "writing", level: 2 }] };
const SKILLED = { ...OFFER, skills: [{ skill: "writing", level: 2, hours: 30 }] };

/** One acceptance case: the records it starts from, the record the activity has to leave, and the required input whose absence it has to say. */
interface Case { readonly given: readonly (readonly [string, Rec])[]; readonly leaves: readonly { readonly record: "request" | "decision-record"; readonly id: string; readonly has: Rec }[]; readonly without: string }
const request = (id: string, type: string, from: string, ...basis: string[]) => ({ record: "request" as const, id, has: { wants: type, from, status: "requested", raised: "2026-12-01", basis } });
const decision = (id: string, options: number) => ({ record: "decision-record" as const, id, has: { status: "open", options } });

const CASES: Readonly<Record<string, Case>> = {
  "5.1.1.1": { given: [["service-offer", { ...OFFER, owner: PERSON.id }]], leaves: [decision("delivery-governance", 2)], without: "service-offer" },
  "5.1.1.3": { given: [["service-offer", { ...OFFER, review_due: "2026-11-30" }]], leaves: [decision("delivery-direction-practice-review", 4)], without: "service-offer" },
  "5.1.1.4": { given: [["service-engagement", { ...JOB, deliverables: [DONE], status: "closed", closed_on: "2026-11-28", closed_by: PERSON.id }]], leaves: [request("satisfaction-practice-job", "survey", "5.1.1.4", "service-engagement/practice-job")], without: "service-engagement" },
  "5.2.1.3": { given: [["service-engagement", { ...JOB, end: "2027-02-28" }]], leaves: [request("service-demand-2027-q1", "forecast", "5.2.1.3", "service-engagement/practice-job")], without: "service-engagement" },
  "5.2.1.4": { given: [["service-engagement", { ...JOB, assignments: [HELD], end: "2027-02-28" }]], leaves: [decision("agreed-demand-2027-q1", 2), request("service-demand-2027-q1", "forecast", "5.2.1.4", "decision-record/agreed-demand-2027-q1")], without: "service-engagement" },
  "5.2.1.6": { given: [["forecast", DEMAND], ["service-engagement", { ...JOB, assignments: [HELD] }]], leaves: [request("revise-practice-forecast", "forecast", "5.2.1.6", "forecast/practice-forecast", "service-engagement/practice-job")], without: "forecast" },
  "5.2.1.7": { given: [["forecast", { ...DEMAND, period_start: "2026-07-01", period_end: "2026-09-30" }], ["service-engagement", { ...JOB, start: "2026-07-01", assignments: [{ ...HELD, starts: "2026-07-01" }] }]], leaves: [decision("forecasting-method", 3)], without: "forecast" },
  "5.2.2.1": { given: [["service-offer", SKILLED]], leaves: [request("skill-writing", "skill", "5.2.2.1", "service-offer/practice-review")], without: "service-offer" },
  "5.2.2.3": { given: [["service-engagement", { ...JOB, assignments: [WRITER] }]], leaves: [decision("cover-practice-job-writer", 4)], without: "service-engagement" },
  "5.2.2.4": { given: [["service-engagement", { ...JOB, assignments: [{ ...WRITER, starts: "2026-12-01", ends: "2027-01-31" }] }], ["decision-record", { id: "cover-practice-job-writer", question: "How should we cover writer on Practice job?", options: ["hire", "subcontract", "defer the work", "decline the work"], status: "decided", answer: "subcontract" }]], leaves: [request("subcontract-practice-job-writer", "requisition", "5.2.2.4", "decision-record/cover-practice-job-writer")], without: "decision-record" },
  "5.2.2.6": { given: [["people", TEAM], ["service-engagement", { ...JOB, assignments: [HELD] }]], leaves: [request("overbooked-practice-person", "shift-schedule", "5.2.2.6", "people/practice-person", "service-engagement/practice-job")], without: "people" },
  "5.2.3.1": { given: [["service-offer", SKILLED], ["skill", { id: "writing", name: "Writing", held_by: [{ person: PERSON.id, level: 1 }] }]], leaves: [request("training-writing", "training-plan", "5.2.3.1", "service-offer/practice-review", "skill/writing")], without: "skill" },
  "5.2.3.2": { given: [["service-offer", { ...OFFER, process: "practice-steps" }]], leaves: [request("how-to-practice-review", "knowledge-article", "5.2.3.2", "service-offer/practice-review")], without: "service-offer" },
  "5.2.3.3": { given: [["training-plan", { ...PLAN, actions: [{ id: "shadow", need: "writing", method: "coaching" }] }]], leaves: [request("schedule-practice-plan", "training-plan", "5.2.3.3", "training-plan/practice-plan")], without: "training-plan" },
  "5.2.3.4": { given: [["training-plan", { ...PLAN, actions: [{ id: "shadow", need: "writing", method: "coaching", starts: "2026-11-20" }] }]], leaves: [request("trained-practice-plan-shadow", "training-record", "5.2.3.4", "training-plan/practice-plan")], without: "training-plan" },
  "5.2.3.5": { given: [["training-plan", { ...PLAN, actions: [{ id: "lesson", need: "writing", method: "course", starts: "2026-11-20" }] }]], leaves: [request("trained-practice-plan-lesson", "training-record", "5.2.3.5", "training-plan/practice-plan")], without: "training-plan" },
  "5.3.1": { given: [["service-offer", { ...OFFER, equipment: [{ what: "A laptop", quantity: 1 }] }]], leaves: [request("equipment-practice-review", "fixed-asset", "5.3.1", "service-offer/practice-review")], without: "service-offer" },
  "5.3.4": { given: [["service-engagement", { ...JOB, deliverables: [{ ...DONE, status: "delivered", due: "2026-11-10", delivered_on: "2026-11-20" }] }], ["service-level", { id: "practice-promise", name: "Practice promise", offer: OFFER.id, status: "approved", targets: [{ id: "on-time", measures: "Delivered by the due day", target: "Every time" }], remedy: "A tenth of the price back" }]], leaves: [request("remedy-practice-job-report", "invoice", "5.3.4", "service-engagement/practice-job", "service-level/practice-promise"), request("tell-practice-job-report", "interaction", "5.3.4", "service-engagement/practice-job")], without: "service-engagement" },
  "5.4.3.2": { given: [["service-engagement", { ...JOB, deliverables: [DONE], budget: 1000, currency: "USD" }], ["invoice", { id: "practice-invoice", direction: "issued", customer: JOB.client, issue_date: "2026-10-05", currency: "USD", lines: [{ description: "First half", line_amount: { value: 400, currency: "USD" } }], payable_amount: { value: 400, currency: "USD" }, status: "issued" }]], leaves: [request("final-practice-job", "invoice", "5.4.3.2", "service-engagement/practice-job", "invoice/practice-invoice")], without: "service-engagement" },
};

/** Runs one activity alone, on the real runner, over a temporary folder that holds only the case's records. */
const ran = async (program: Program, id: string, given: Case["given"], want: Case["leaves"]) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-silent-"));
  const put = (rel: string, v: unknown) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "practice", name: "Practice" });
  for (const [type, v] of given) put(pathOf(type, String(v["id"])), v);
  useRouter((a) => Effect.sync(() => { put(`${a.route}${a.route.startsWith("decisions/") ? ".decision" : ""}.json`, a.input); return { ok: true }; }));
  const one = program.activities[id], { requires: _r, ...rest } = program;
  const alone: Program = { ...rest, activities: one ? { [id]: one } : {} };
  const rt = ManagedRuntime.make(programLayer(alone, dir, { model: ModelFake(() => ({ text: "[]", calls: [], usage: null, model: "fake" })) }, layerMemory));
  try {
    const run = await rt.runPromise(Effect.result(runProgram(alone, dir)));
    const left = want.map((w): Rec | null => { const at = join(dir, pathOf(w.record, w.id)); return existsSync(at) ? JSON.parse(readFileSync(at, "utf8")) as Rec : null; });
    const asks = join(dir, HOME["request"]!);
    return { left, said: run._tag === "Success" ? run.success.why : String(run.failure), requests: existsSync(asks) ? readdirSync(asks) : [] };
  } finally { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); }
};
/** What is wrong with the record the case expects, or null when it is there as specified. */
const lacks = (got: Rec | null, want: Case["leaves"][number]): string | null => {
  if (!got) return `no ${want.record} ${want.id} was written`;
  const bad = validateValue(`${want.record}.schema.json`, got);
  if (bad.status !== 0) return bad.stdout + bad.stderr;
  for (const [k, v] of Object.entries(want.has)) {
    const saw = got[k];
    if (k === "options") { if (!Array.isArray(saw) || saw.length < Number(v)) return `${k} offers fewer than ${v}`; }
    else if (k === "basis") { const missing = (v as string[]).filter((b) => !Array.isArray(saw) || !saw.includes(b)); if (missing.length) return `basis does not name ${missing.join(", ")}`; }
    else if (JSON.stringify(saw) !== JSON.stringify(v)) return `${k} is ${JSON.stringify(saw)}, not ${JSON.stringify(v)}`;
  }
  return null;
};
const accepts = async (program: Program, id: string, c: Case) => {
  const full = await ran(program, id, c.given, c.leaves);
  for (const [n, want] of c.leaves.entries()) { const why = lacks(full.left[n] ?? null, want); ok(`${id} leaves the ${want.record} ${want.id}`, why === null, { why, run: full.said }); }
  const bare = await ran(program, id, c.given.filter(([type]) => type !== c.without), c.leaves);
  ok(`${id} asks for the missing ${c.without} and writes nothing else`, bare.requests.join() === `wants-${c.without}.json` && bare.left.every((r) => r === null), { requests: bare.requests, run: bare.said });
};

if (accept) {
  const only = Object.entries(CASES).filter(([id]) => !asked || id === asked);
  if (!only.length) { console.log(`no acceptance test for ${asked}`); process.exit(2); }
  for (const [id, c] of only) {
    const program = programs.find((p) => id === p.id || id.startsWith(`${p.id}.`));
    if (!program) { ok(`${id} has a program`, false); continue; }
    await accepts(program, id, c);
  }
} else {
  // The specification covers every silent activity and no other, and each row is of one kind.
  const typed = (o: unknown): boolean => typeof o === "object" && o !== null && !("owed" in o) && "id" in o;
  const slot = (v: unknown): readonly { readonly record?: unknown }[] => { const x = (v as { value?: unknown } | undefined)?.value; return Array.isArray(x) ? x as { record?: unknown }[] : []; };
  const leaves = elements.filter((e) => !elements.some((x) => x.parent === e.id) && Number(e.level) >= 3);
  const silent = leaves.filter((e) => !slot(e.outputs).some((o) => typed(o.record))).map((e) => e.id).toSorted();
  // Two activities name a record of their own and also ask for another's.
  const asking = [...silent, "5.3.1", "5.3.4"].toSorted();
  ok("the specification has one row for each activity that names no record type, and the two that also ask", JSON.stringify(asking) === JSON.stringify(ROWS.map((r) => r.activity).toSorted()), { asking, rows: ROWS.map((r) => r.activity) });

  const props = (type: string): Rec => { const s = JSON.parse(readFileSync(join(import.meta.dirname, "../../records", `${type}.schema.json`), "utf8")) as { properties: Record<string, { items?: { properties?: Rec } }> }; return { ...s.properties, ...(type === "people" ? s.properties["people"]?.items?.properties : {}) }; };
  const rows = ROWS.flatMap((r) => ("writes" in r ? [r] : []));
  const unknown = rows.flatMap((r) => [
    ...r.writes.flatMap((w) => Object.keys(w.fields).filter((f) => !(f in props(w.record))).map((f) => `${r.activity} writes ${w.record}.${f}`)),
    ...r.inputs.flatMap((i) => i.reads.filter((f) => !(f in props(i.record))).map((f) => `${r.activity} reads ${i.record}.${f}`)),
  ]);
  ok("every field a row writes or reads is a field of that record type today", unknown.length === 0, unknown);
  const named = (id: string) => slot(elements.find((e) => e.id === id)?.inputs).map((i) => (i.record as { readonly id?: string } | undefined)?.id);
  const strayed = rows.flatMap((r) => r.inputs.filter((i) => !named(r.activity).includes(i.in_place_of ?? i.record)).map((i) => `${r.activity} ${i.record}`));
  ok("every input is one its element names today, or says which of them it stands in place of", strayed.length === 0, strayed);
  const blank = rows.flatMap((r) => r.inputs.filter((i) => [i.missing, i.not_good_enough, i.changed, i.taken_back].some((x) => !x.trim())).map((i) => `${r.activity} ${i.record}`));
  ok("every input says what the activity does when it is missing, not good enough, changed or taken back", blank.length === 0, blank);
  ok("every activity that writes has at least one input it cannot begin without", rows.every((r) => r.inputs.some((i) => i.required)));
  const classes = new Set((JSON.parse(readFileSync(join(import.meta.dirname, "../../../template/governance/decision-rights.json"), "utf8")) as { classes: { id: string }[] }).classes.map((c) => c.id));
  const strange = rows.flatMap((r) => r.writes).filter((w) => w.record === "decision-record" && !classes.has(w.fields["class"] ?? ""));
  ok("every decision names a class the business's decision rights hold", strange.length === 0, strange);

  // Each acceptance test is for a row that writes, and its practice records are ones the schemas take.
  ok("every activity that writes has an acceptance test, and no other has", JSON.stringify(rows.map((r) => r.activity).toSorted()) === JSON.stringify(Object.keys(CASES).toSorted()));
  const refused = Object.entries(CASES).flatMap(([id, c]) => c.given.map(([type, v]) => [id, type, validateValue(`${type}.schema.json`, v)] as const)).filter(([, , r]) => r.status !== 0);
  ok("every practice record is valid", refused.length === 0, refused.map(([id, type, r]) => `${id} ${type} ${r.stdout}${r.stderr}`));
  const off = rows.filter((r) => { const c = CASES[r.activity]!; return c.leaves.map((l) => l.record).toSorted().join() !== r.writes.map((w) => w.record).toSorted().join() || !r.inputs.some((i) => i.required && i.record === c.without); });
  ok("each acceptance test looks for the records its row writes and takes away an input its row requires", off.length === 0, off.map((r) => r.activity));

  // The acceptance test can be passed: 5.1.1.4 written here as its row says, on the real runner. Only the test holds it.
  const c = CASES["5.1.1.4"]!;
  const written = processOf({ id: "5.1.1", level: 3 }, { title: "practice", activities: { "5.1.1.4": activity({
    title: "practice", entry: has(HOME["service-engagement"]!), exit: { says: "a survey is asked for each closed engagement", reads: [HOME["request"]!], check: (f) => (f.records.get(HOME["request"]!) ?? []).some((r) => r.value["wants"] === "survey") ? { ok: true, why: "asked" } : { ok: false, why: "no survey was asked for" } },
    tasks: { "5.1.1.4.N1": task.code.compute({ title: "Ask for the survey", act: create(Request), reads: [ServiceEngagement], compute: (f) => (f.records.get(HOME["service-engagement"]!) ?? []).filter((r) => r.value["closed_on"]).map((r) => ({
      id: `satisfaction-${r.id}`, value: { id: `satisfaction-${r.id}`, wants: "survey", about: `how satisfied the customer of ${String(r.value["title"])} is with what was delivered`, from: "5.1.1.4", basis: [`service-engagement/${r.id}`], raised: f.today, status: "requested" },
    })) }) },
  }) } });
  await accepts(written, "5.1.1.4", c);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
