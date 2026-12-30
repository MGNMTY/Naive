// Proves the acceptance tests of what the silent activities write (./silent-activities-test.ts): an activity built as
// specified passes, and each wrong build is found. No business runs these programs. A stand-in reads the specification for
// the values its code settles, so this shows that the runner and the door allow what is specified and that the test sees
// a fault. It does not show that the activity's own code is easy to write.
//   node packages/naive/src/functions/assets/silent-activities-run-test.ts [activity]
import { test } from "node:test";
import assert from "node:assert/strict";
import { create, modify, modifyRaised, placeOf } from "../../engine/program/acts.ts";
import { activity, process as programOf, task, type Facts, type Program, type Rec, type Task } from "../../engine/program/program.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { MaintenancePlan } from "../../records/types/maintenance-plan.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { WorkOrder } from "../../records/types/work-order.record.ts";
import type { Json } from "../../records/validate.ts";
import { programs } from "./programs.ts";
import { problemsIn, problemsOf, same } from "./run-silent-activity-for-tests.ts";
import { RUNS, type Held, type Left, type Value } from "./silent-activities-runs.ts";
import { SPECIFIED, type Specified } from "./silent-activities.ts";

/** What is wrong with a build, and the words the test has to find it by, so that no fault passes for another. */
const FAULTS = {
  "writes nothing": [{ nothing: true }, /^with every input there and good: (no .* was written|maintenance-plan .* is .* and not)/],
  "lets the model settle what code or a person settles": [{ copies: true }, /^with every input there and good: .* is .* and not/],
  "makes up a price": [{ invents: true }, /^with nobody answering: a cost was filled in/],
  "never looks at a changed input again": [{ deaf: true }, /^after .* changed: .* is .* and not/],
  "goes on with an input that was taken back": [{ reads: "dead" }, /^with .* taken back: /],
  "goes on with an input that is not good enough": [{ reads: "poor" }, /^with .* where .*: /],
  "never reads an input it can go on without": [{ skips: true }, /^with every input there and good: /],
  "writes one request too many": [{ extra: true }, /^with every input there and good: .* was written too/],
  "does not show the model what it reads": [{ blind: true }, /^with every input there and good: the model was never shown/],
} as const;
type Fault = Partial<Record<"nothing" | "copies" | "deaf" | "overwrites" | "extra" | "blind" | "invents" | "skips", true>> & { readonly reads?: "dead" | "poor" };

const isSet = (x: Json | undefined): boolean => x !== undefined && x !== null && (!Array.isArray(x) || x.length > 0);
const lines = (v: Value, k: string): readonly Value[] => { const x = v[k]; return Array.isArray(x) ? x as readonly Value[] : []; };
/** Whether a record is good enough for an activity that cannot go on without it. */
const FIT: Readonly<Record<string, (_v: Value) => boolean>> = {
  goal: (v) => v["status"] === "active", requirement: (v) => lines(v, "constrains").includes("assets" as never), permit: (v) => isSet(v["conditions"]), metric: (v) => isSet(v["target"]), "metric-reading": (v) => v["count"] !== 0,
  "10.2.1.1 maintenance-plan": (v) => isSet(v["period"]), "10.2.1.3 maintenance-plan": (v) => lines(v, "capital_lines").some((l) => isSet(l["cost"])), "10.2.2.1 maintenance-plan": (v) => lines(v, "capital_lines").some((l) => isSet(l["cost"])),
  "10.2.1.3 budget": (v) => String(v["end"]) >= "2027-06", "10.3.1.2 maintenance-plan": (v) => isSet(v["approach"]), "10.3.2.7 maintenance-plan": (v) => lines(v, "targets").some((t) => isSet(t["metric"])),
  "10.4.9 obligation": (v) => ["report", "filing", "tax"].includes(String(v["kind"])), "10.4.11.4 obligation": (v) => v["kind"] !== "tax",
  "10.4.11.2 hazardous-substance": (v) => isSet(v["hazard_classes"]), "10.4.11.6 hazardous-substance": (v) => isSet(v["hazard_classes"]),
};
const recordsOf = (f: Facts, at: string): readonly Rec[] => f.records.get(at) ?? [];

const build = (s: Specified, x: Fault): Program => {
  const run = RUNS.find((r) => r.activity === s.activity), process = programs.find((p) => p.id === s.process);
  assert.ok(run, `${s.activity} says what a run leaves`); assert.ok(process, `${s.process} has a program`);
  const read = (f: Facts): Held => Object.fromEntries(s.inputs.map((i) => {
    // The inspection it opens is a work order too, and one nobody has carried out says nothing about the last.
    const found = recordsOf(f, placeOf(i.record)).map((r) => r.value as Value).filter((v) => s.activity !== "10.4.11.5" || i.record !== WorkOrder || isSet(v["performed"]));
    return [i.record.id, x.skips && i.missing === "goes on" ? undefined : found.find((v) => x.reads === "dead" || i.takenBack === undefined || v["status"] !== i.takenBack)];
  }));
  const ready = (f: Facts): boolean => { const h = read(f); return s.inputs.filter((i) => i.missing === "waits").every((i) => {
    const v = h[i.record.id];
    return v !== undefined && (x.reads === "poor" || i.poor.does === "goes on" || (FIT[`${s.activity} ${i.record.id}`] ?? FIT[i.record.id] ?? (() => true))(v));
  }); };
  const idle = (f: Facts): boolean => s.nothingWhen !== undefined && Object.entries(s.nothingWhen.fields).every(([k, v]) => same(read(f)[s.nothingWhen?.record.id ?? ""]?.[k], v));
  const there = (f: Facts, l: Left): Value | undefined => recordsOf(f, placeOf(l.record)).find((r) => r.id === l.id)?.value as Value | undefined;
  const settled = (v: Value): boolean => ["decided", "approved"].includes(String(v["status"]));
  const wrong = (f: Facts, l: Left): boolean => { const v = there(f, l); return v !== undefined && (x.overwrites || l.record === MaintenancePlan || !settled(v)) && Object.keys(l.value).some((k) => k !== "status" && !same(v[k], l.value[k])); };
  const main = (f: Facts): readonly Left[] => ready(f) && !idle(f) ? run.leaves(read(f)) : [];
  const more = (f: Facts): readonly Left[] => { const d = main(f)[0]; return d && run.answered && there(f, d)?.["answer"] === run.answered.answer ? run.answered.leaves(read(f)) : []; };
  const shows = (f: Facts): Readonly<Record<string, unknown>> => x.blind ? { note: "something changed" } : read(f);

  const id = s.activity, tasks: Record<string, Task> = {}, reads = s.inputs.filter((i) => i.missing === "waits").map((i) => i.record), mayRead = s.inputs.filter((i) => i.missing !== "waits").map((i) => i.record);
  const words = (worker: readonly string[], of: (_f: Facts) => readonly Left[], n: number): void => {
    // What code settles goes in beside the model's words, and wins over anything the model says of the same field.
    const settles = (l: Left): Value => x.copies ? {} : Object.fromEntries(Object.entries(l.value).filter(([k]) => k !== "id" && !worker.includes(k)));
    const kind = s.writes[n]?.record === DecisionRecord ? "decision" : "request";
    const all = { mayRead: [...mayRead, ...(kind === "decision" ? [DecisionRecord] : [Request])], reads, prompt: { id: `${kind}-words`, text: "Word it." } };
    const each = (want: (_f: Facts, _l: Left) => boolean) => (f: Facts) => of(f).filter((l) => want(f, l)).map((l) => ({ about: l.id, inputs: shows(f), fixed: settles(l) }));
    const isNew = each((f, l) => there(f, l) === undefined), stale = each((f, l) => !x.deaf && wrong(f, l));
    if (kind === "decision") {
      const given = x.copies ? ["question", "class", "due", "status", "answer", "decided_by"] : [];
      tasks[`${id}.N${n * 2 + 1}`] = task.worker.generate({ title: "Open it", ...all, act: create(DecisionRecord), fills: ["id", ...worker, ...given], each: isNew });
      tasks[`${id}.N${n * 2 + 2}`] = task.worker.generate({ title: "Draw it up again", ...all, act: modify(DecisionRecord, ["candidates", "reasons", "question", "due"]), fills: ["id", ...worker], each: stale });
    } else {
      const given = x.copies ? ["wants", "status", "from", "raised", "basis"] : [];
      tasks[`${id}.N${n * 2 + 1}`] = task.worker.generate({ title: "Ask", ...all, act: create(Request), fills: ["id", ...worker, ...given], each: isNew });
      tasks[`${id}.N${n * 2 + 2}`] = task.worker.generate({ title: "Ask again", ...all, act: modifyRaised(Request, ["about", "basis"]), fills: ["id", ...worker], each: stale });
    }
  };
  const first = s.writes[0]?.record;
  if (first === MaintenancePlan) {
    const field = s.activity === "10.2.1.1" ? "capital_lines" as const : "assumptions" as const, act = modify(MaintenancePlan, [field]);
    const line = (f: Facts, l: Left): Value | undefined => lines(there(f, l) ?? {}, field).find((y) => y["id"] === lines(l.value, field).at(-1)?.["id"]);
    /** The line as code may know it: no price before a person has given one, and no word on the money before that. */
    const known = (f: Facts, r: Rec): Json => {
      const l = main(f)[0], want = l ? lines(l.value, field) : [], now = l ? line(f, l) : undefined, words = lines(r.value as Value, field).at(-1);
      return want.map((y, n) => { if (n < want.length - 1) return y; const { cost: _cost, funding, ...rest } = y; return { ...rest, item: (words?.["item"] ?? y["item"]) as Json, ...(x.invents || x.copies ? { cost: words?.["cost"] as Json } : now?.["cost"] ? { cost: now["cost"] as Json, ...(funding ? { funding: funding as Json } : {}) } : {}) }; });
    };
    const lacks = (f: Facts): readonly Left[] => main(f).filter((l) => field === "assumptions" ? !same(there(f, l)?.[field], l.value[field]) && !(x.deaf && lines(there(f, l) ?? {}, field).length > 1) : line(f, l) === undefined || (!x.deaf && line(f, l)?.["cost"] !== undefined && !same(there(f, l)?.[field], l.value[field])));
    tasks[`${id}.N1`] = task.worker.generate({ title: "Write it in the plan", act, reads, mayRead, fills: ["id", field], prompt: { id: "plan-words", text: "Word it." }, each: (f) => lacks(f).map((l) => ({ about: l.id, inputs: shows(f) })), finish: (r, f) => field === "assumptions" ? r : { id: r.id, value: { ...r.value, [field]: known(f, r) } } });
    if (field === "capital_lines") {
      const priced = (v: Value): boolean => lines(v, field).at(-1)?.["cost"] !== undefined;
      // What a person says it costs settles whether cash covers it, so both are written with their yes.
      const paid = (f: Facts, v: Value): Json => lines(v, field).map((y) => { const w = main(f).flatMap((l) => lines(l.value, field)).find((z) => z["id"] === y["id"])?.["funding"]; return w && y["cost"] ? { ...y, funding: w } : y; });
      tasks[`${id}.N2`] = task.person({ title: "Say what it costs", act, reads: [MaintenancePlan], asks: { id: "price", text: "What does it cost?" }, fill: [field], only: (r, f) => main(f).length > 0 && lines(r.value as Value, field).length > 1 && !priced(r.value as Value), confirm: (r, f) => ({ [field]: paid(f, r.value as Value) }) });
      tasks[`${id}.N3`] = task.code.compute({ title: "See whether cash still covers it", act, reads, mayRead, compute: (f) => main(f).filter((l) => priced(there(f, l) ?? {}) && !x.invents && !x.copies && !x.deaf && !same(there(f, l)?.[field], l.value[field])).map((l) => ({ id: l.id, value: { ...there(f, l), [field]: l.value[field] ?? null } })) });
    }
  } else if (first === WorkOrder) {
    const act = modify(WorkOrder, ["summary", "site", "reason", "due"]);
    tasks[`${id}.N1`] = task.code.compute({ title: "Open the inspection", act: create(WorkOrder), reads, mayRead, compute: (f) => main(f).filter((l) => !there(f, l)).map((l) => ({ id: l.id, value: l.value })) });
    tasks[`${id}.N2`] = task.code.compute({ title: "Bring it up to date", act, reads, mayRead, compute: (f) => x.deaf ? [] : main(f).filter((l) => wrong(f, l)).map((l) => ({ id: l.id, value: { ...there(f, l), ...l.value, status: there(f, l)?.["status"] ?? null } })) });
  } else {
    words(run.worker, main, 0);
    if (run.answered) words(run.answered.worker, more, 1);
  }
  if (x.extra) tasks[`${id}.N9`] = task.code.compute({ title: "Ask for more", act: create(Request), reads, mayRead: [Request], compute: (f) => ready(f) ? [{ id: "one-too-many", value: { id: "one-too-many", wants: "policy", about: "TEST nobody asked for this", from: id, status: "requested" } }] : [] });
  if (x.nothing) for (const k of Object.keys(tasks)) delete tasks[k];
  const places = [...new Set([...s.inputs, ...s.writes].map((y) => placeOf(y.record)))];
  const finished = (f: Facts): boolean => idle(f) || x.nothing === true || (main(f).length > 0 && [...main(f), ...more(f)].every((l) => {
    const v = there(f, l);
    if (v === undefined || (l.record === DecisionRecord && v["status"] !== "decided")) return false;
    return x.deaf || x.copies || x.invents || !wrong(f, l);
  }));
  const { element, id: _id, ...def } = process;
  return programOf(element, { ...def, triggers: [], maxTries: 1, activities: { [id]: activity({
    title: "A stand-in", entry: { says: "it has what it cannot do without", reads: reads.map(placeOf), holds: ready }, exit: { says: "it is written", reads: places, check: (f) => finished(f) ? { ok: true, why: "written" } : { ok: false, why: "not written yet" } }, tasks,
  }) } });
};

const only = process.argv[2];
for (const s of SPECIFIED) {
  if (only && only !== s.activity) continue;
  const run = RUNS.find((r) => r.activity === s.activity);
  test(`${s.activity}: built as specified, it passes`, async () => { assert.deepEqual(await problemsOf(s, build(s, {})), []); });
  for (const [says, [fault, words]] of Object.entries(FAULTS)) {
    const waits = s.inputs.filter((i) => i.missing === "waits");
    // A fault an activity cannot have: no model to copy, no input that is taken back or poor or optional, no price to give.
    if (("copies" in fault || "blind" in fault) && !run?.worker.length) continue;
    if ("copies" in fault && s.activity === "10.3.1.2") continue;
    if ("reads" in fault && fault.reads === "poor" && !waits.some((i) => i.poor.does === "waits")) continue;
    if ("reads" in fault && fault.reads === "dead" && !s.inputs.some((i) => i.takenBack)) continue;
    if ("skips" in fault && waits.length === s.inputs.length) continue;
    if ("invents" in fault && s.activity !== "10.2.1.1") continue;
    test(`${s.activity}: a build that ${says} is found`, async () => {
      const found: string[] = [];
      for await (const ps of problemsIn(s, build(s, fault))) { found.push(...ps); if (ps.some((p) => words.test(p))) return; }
      assert.fail(`it was not found by its own fault: ${found.join("\n") || "nothing was found"}`);
    });
  }
  test(`${s.activity}: a build that rewrites what a person settled changes nothing live, because the door holds it`, async () => { assert.deepEqual(await problemsOf(s, build(s, { overwrites: true })), []); });
}
