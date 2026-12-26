// Holds Human Capital's activities to what silent-activities.ts says they write.
//   node packages/naive/src/functions/human-capital/silent-activities-test.ts
//
// Each activity runs alone on an empty in-memory business, through the program that performs it, with a scripted model and
// a scripted person who both answer with one valid record. What reaches the door is what the activity writes. An
// activity nobody has written yet has no task, so nothing reaches the door and its tests fail: that is the state of all
// of them today. Every record here is made up for the test and says so.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { MemoryFs, VentureFs } from "../../core/effect/fs.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { type RouterArgs, useRouter } from "../../core/effect/router-port.ts";
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import { process as programFor, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../engine/program/run.ts";
import { WebSearchFake } from "../../engine/program/search.ts";
import { SourceReaderFake } from "../../engine/program/sources.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Request } from "../../records/types/request.record.ts";
import { type Json, registryOf, type Schema, Validator } from "../../records/validate.ts";
import { programs } from "./programs.ts";
import { type Input, type Silent, SILENT, WAITING, WORKED_OUT } from "./silent-activities.ts";

type Row = Readonly<Record<string, unknown>>;
const DIR = `${tmpdir()}/naive-silent-activities-test`;
const DAY = "2027-01-15", LATER = "2027-02-15";
/** A run that waits looks up here which process makes the record it lacks. */
const FACTS = fileURLToPath(new URL("../programs-facts.json", import.meta.url));
const facts = { [FACTS]: readFileSync(FACTS, "utf8") };
const registry = registryOf(), validator = new Validator(registry);
const problemsOf = (type: RecordHandle, value: Row): readonly string[] => {
  const file = type.schema.replace(/^.*\//, "");
  return validator.validate(value as Json, registry.get(file) as Schema, file).map((w) => `${w.path}: ${w.message}`);
};

/** An input as each case needs it: good enough, there but not good enough, and taken back. A record type that nobody can take back has none. */
type Seed = { readonly good: Row; readonly poor: Row; readonly back: Row | null };
const role = { id: "test-role", occupant: "person", needed_by: "validation", status: "open" };
const metric = { id: "test-measure", status: "active", name: "TEST ONLY measure", information_need: "TEST ONLY", kind: "base", attribute: "TEST ONLY", unit: "count" };
const goal = { id: "test-goal", statement: "TEST ONLY goal", kind: "venture", status: "active" };
const skill = { id: "test-skill", status: "active", name: "TEST ONLY skill", needed_by: [{ role: "test-role" }] };
const policy = { id: "test-policy", status: "approved", title: "TEST ONLY policy", topic: "labour", purpose: "TEST ONLY", scope: "TEST ONLY", owner: "test-person", rules: [{ id: "one", text: "TEST ONLY rule" }], effective_from: DAY, review_date: LATER };
const obligation = { id: "test-duty", title: "TEST ONLY duty", kind: "report", authority: "TEST ONLY authority", basis: "TEST ONLY", recurrence: "annual", due_date: LATER, prep_days: 5, owner: "test-person", status: "upcoming" };
const contract = { id: "test-agreement", status: "issued", title: "TEST ONLY agreement", counterparty: "TEST ONLY union", contract_type: "other", signed_on: DAY };
const trainingPlan = { id: "test-plan", status: "approved", name: "TEST ONLY plan", needs: [{ id: "n1", competency: "test-skill" }] };
const trainingRecord = { id: "test-training", person: "test-person", title: "TEST ONLY course", verb: "completed", completed_on: DAY };
const meeting = { id: "test-talk", title: "TEST ONLY talk", goal: "TEST ONLY", outcome_expected: ["TEST ONLY"], called_by: "test-person", attendees: [{ id: "test-person", kind: "person" }], status: "closed", opened_at: `${DAY}T09:00:00Z`, closed_at: `${DAY}T10:00:00Z`, agenda: [{ id: "a1", title: "TEST ONLY", status: "done" }], outcome: { reached: "yes", summary: "TEST ONLY" } };
const orgUnit = { id: "test-unit", status: "active", name: "TEST ONLY unit" };
const timesheet = { id: "test-hours", status: "approved", person: "test-person", period_start: "2027-01-01", period_end: DAY, entries: [{ id: "e1", date: "2027-01-02", hours: 3 }] };
const synthesis = { id: "test-study", status: "approved", question: "TEST ONLY question", findings: [{ id: "f1", statement: "TEST ONLY finding" }], conclusion: "TEST ONLY" };
const connection = {
  id: "test-system", cluster: "identity-and-secrets", status: "failing", authoritative_for: [], sync: { direction: "both" }, access: { reads: [], writes: [] }, events: [],
  external_id: { field: "id", provenance: true, last_synced: null }, actions: [],
  idempotency: { key: "id", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "TEST ONLY" } },
  exit: { deletion: "TEST ONLY", export: "TEST ONLY", disconnect: "TEST ONLY" }, failure: { stale: [], blocks: [], degrades: [] },
};
const budget = { id: "test-budget", title: "TEST ONLY budget", currency: "USD", scenario: "base", start: "2027-01", end: "2027-12", opening_cash: { amount: 1, as_of: DAY, source: "TEST ONLY" }, lines: [{ category: "people", period: "2027-01", kind: "spend", amount: 1, source: "TEST ONLY" }] };
const seeds: Readonly<Record<string, Seed>> = {
  "team-plan": { good: { venture: "test-business", roles: [role], recruiting: [{ role: "test-role", brief: "TEST ONLY" }] }, poor: { venture: "test-business", roles: [{ ...role, status: "filled" }] }, back: null },
  people: { good: { venture: "test-business", mode: "team", people: [{ id: "test-person", name: "Test Person", role: "founder" }] }, poor: { venture: "test-business", mode: "team", people: [{ id: "test-person", name: "Test Person", role: "founder" }] }, back: null },
  constraints: { good: { must_not: [{ id: "one", statement: "TEST ONLY" }] }, poor: { must_not: [] }, back: null },
  budget: { good: budget, poor: { ...budget, lines: [] }, back: null },
  goal: { good: goal, poor: { ...goal, status: "proposed" }, back: { ...goal, status: "dropped" } },
  metric: { good: metric, poor: { ...metric, status: "proposed" }, back: { ...metric, status: "retired" } },
  skill: { good: skill, poor: { ...skill, needed_by: [] }, back: { ...skill, status: "retired" } },
  policy: { good: policy, poor: { ...policy, status: "draft" }, back: { ...policy, status: "retired" } },
  obligation: { good: obligation, poor: { ...obligation, status: "not-applicable" }, back: { ...obligation, status: "not-applicable" } },
  contract: { good: contract, poor: { ...contract, status: "draft", signed_on: undefined }, back: { ...contract, status: "void" } },
  "training-plan": { good: trainingPlan, poor: { ...trainingPlan, status: "draft" }, back: { ...trainingPlan, status: "retired" } },
  "training-record": { good: trainingRecord, poor: { ...trainingRecord, verb: "failed" }, back: null },
  meeting: { good: meeting, poor: { ...meeting, status: "planned", opened_at: undefined, closed_at: undefined, outcome: undefined, agenda: [{ id: "a1", title: "TEST ONLY", status: "pending" }] }, back: { ...meeting, status: "abandoned", closed_at: undefined, outcome: undefined } },
  "org-unit": { good: orgUnit, poor: { ...orgUnit, status: "proposed" }, back: { ...orgUnit, status: "retired" } },
  timesheet: { good: timesheet, poor: { ...timesheet, status: "submitted" }, back: { ...timesheet, status: "cancelled" } },
  "research-synthesis": { good: synthesis, poor: { ...synthesis, status: "in-review" }, back: { ...synthesis, status: "retired" } },
  connection: { good: connection, poor: { ...connection, status: "revoked" }, back: { ...connection, status: "revoked" } },
};
const clean = (r: Row): Row => JSON.parse(JSON.stringify(r)) as Row;
const seedOf = (type: RecordHandle): Seed => {
  const s = seeds[type.id];
  assert.ok(s, `the test holds no ${type.id}`);
  return s;
};

/** What the scripted model and the scripted person answer with: one valid record of the type the activity writes itself. */
const answers: Readonly<Record<string, Row>> = {
  "decision-record": { id: "test-question", question: "TEST ONLY question", options: ["TEST ONLY one", "TEST ONLY two"], status: "open" },
  "team-plan": { venture: "test-business", roles: [{ ...role, gap: { found_by: "TEST ONLY", risk: "TEST ONLY", close_by: "hire", owner: "test-person", by: LATER } }], recruiting: [{ role: "test-role", brief: "TEST ONLY" }] },
  meeting: { ...meeting, id: "test-check-in", status: "planned", opened_at: undefined, closed_at: undefined, outcome: undefined, agenda: [{ id: "a1", title: "TEST ONLY", status: "pending" }] },
  "training-plan": { ...trainingPlan, id: "test-needs", status: "draft" },
  "org-unit": { id: "test-committee", name: "TEST ONLY committee", classification: "committee", status: "proposed", posts: [{ id: "p1", role: "test-role", speaks_for: "employees" }], remit: { settles: [], recommends: ["TEST ONLY"], leaves_out: ["TEST ONLY"] }, meets: { how_often: "TEST ONLY", enough: "TEST ONLY", chair: "test-role" }, review_due: LATER },
  artifact: { id: "test-summary", kind: "document", title: "TEST ONLY summary", audience: ["team"], built_at: `${DAY}T10:00:00Z`, built_from: [{ record: "validation/research-syntheses/test-study" }] },
};
const idOf = (type: RecordHandle, r: Row): string => (typeof r["id"] === "string" && filesOf(type)[0]?.includes("*") ? `/${r["id"]}` : "");
const recordOf = (s: Silent): RecordHandle => (s.writes.by === "request" ? Request : s.writes.record);
const answerOf = (s: Silent): Row => clean(s.writes.by === "itself" ? answers[s.writes.record.id]!
  : { id: "test-request", wants: s.writes.wants.id, about: `TEST ONLY ${s.writes.about}`, from: s.activity, status: "requested", basis: s.from.filter((i) => i.without === "waits").map((i) => `${placeOf(i.reads)}${idOf(i.reads, seedOf(i.reads).good)}`) });

/** The file a record is kept in, in the test's business. */
const fileOf = (type: RecordHandle, r: Row): string => `${DIR}/${(filesOf(type)[0] ?? "").replace("*", String(r["id"]))}`;

const programOf = (activity: string): Program => {
  const p = programs.find((x) => activity === x.id || activity.startsWith(`${x.id}.`));
  assert.ok(p, `no program performs ${activity}`);
  return p;
};

/** Runs one activity alone on the given records, answering whatever it asks, and says what reached the door. */
const run = async (s: Silent, held: readonly (readonly [RecordHandle, Row])[]) => {
  const whole = programOf(s.activity), activity = whole.activities[s.activity];
  assert.ok(activity, `${s.activity} is not written: process ${whole.id} has no activity of that id`);
  const alone = programFor(whole.element, { maxTries: 1, activities: { [s.activity]: activity } });
  const calls: RouterArgs[] = [], answer = answerOf(s);
  useRouter((args) => Effect.gen(function* () {
    calls.push(args);
    const type = [recordOf(s), ...s.from.map((i) => i.reads)].find((t) => args.route === placeOf(t) || args.route.startsWith(`${placeOf(t)}/`));
    if (type) yield* (yield* VentureFs).writeText(fileOf(type, args.input as Row), JSON.stringify(args.input));
    return { ok: true };
  }));
  const questions = Object.values(activity.tasks).flatMap((t) => (t.kind === "judge" ? [t] : []));
  const model = ModelFake((ask) => {
    const said = ask.messages[0]?.content ?? "";
    return { text: questions.find((q) => said.startsWith(q.question.text))?.answers[0] ?? JSON.stringify([answer]), calls: [], usage: null, model: "scripted" };
  });
  const files = Object.fromEntries(held.map(([type, r]) => [fileOf(type, r), JSON.stringify(r)]));
  const rt = ManagedRuntime.make(programLayer(alone, DIR, { fs: MemoryFs({ ...facts, ...files }), model }, layerMemory, SourceReaderFake({}), undefined, WebSearchFake(() => [])));
  try {
    let trace: RunTrace = await rt.runPromise(runProgram(alone, DIR));
    for (let n = 0; n < 5 && trace.waitsOn?.startsWith("confirm/"); n++) {
      trace = await rt.runPromise(runProgram(alone, DIR, { answer: { run: trace.run!, wait: trace.waitsOn, answer: "confirm", by: "test-person", fill: answer } }));
    }
    const place = placeOf(recordOf(s)), writes = s.writes;
    const rows = calls.filter((c) => c.route === place || c.route.startsWith(`${place}/`)).map((c) => c.input as Row);
    // The runner asks for a missing input with a request of its own, resting on the run alone. That is not what the activity writes.
    return { trace, written: writes.by === "request" ? rows.filter((r) => r["wants"] === writes.wants.id && !(r["basis"] as readonly string[] | undefined)?.every((b) => b.startsWith(`${s.activity}@`))) : rows };
  } finally { await rt.dispose(); }
};

const good = (s: Silent, but?: Input, as?: Row | null): readonly (readonly [RecordHandle, Row])[] =>
  s.from.flatMap((i) => (i !== but ? [[i.reads, clean(seedOf(i.reads).good)] as const] : as ? [[i.reads, clean(as)] as const] : []));

/** What has to be true of a run whose input is missing, not good enough or taken back. */
const holdsWithout = async (s: Silent, i: Input, as: Row | null): Promise<void> => {
  const { trace, written } = await run(s, good(s, i, as));
  const place = placeOf(i.reads);
  if (i.without === "waits") {
    assert.deepEqual(written, [], `it wrote, and it needs ${i.enough ?? i.reads.id}`);
    assert.ok(trace.waitsFor?.includes(place) || trace.lines.some((l) => l.note.includes(place)), `the run does not name ${place}: ${trace.why}`);
  } else {
    assert.ok(written.length > 0, `it waits for ${place}, which it can do without`);
    assert.equal(trace.grade, "lower");
    assert.ok(trace.lowered?.some((why) => why.includes(place)), `nothing says that ${place} is why the run is graded lower`);
  }
};

describe("the specification itself", () => {
  test("every silent activity of the register is in one list, and in one list only", () => {
    const register = JSON.parse(readFileSync(new URL("./document-contents.json", import.meta.url), "utf8")) as { readonly rows: readonly { readonly activity: string; readonly writes: readonly string[] }[] };
    const silent = register.rows.filter((r) => r.writes.length === 0).map((r) => r.activity);
    const listed = [...SILENT.map((s) => String(s.activity)), ...Object.keys(WORKED_OUT), ...Object.keys(WAITING)];
    const writes = new Set(SILENT.map((s) => String(s.activity)));
    assert.equal(new Set(listed).size, listed.length, "an activity is listed twice");
    assert.deepEqual(silent.filter((a) => !listed.includes(a)), [], "a silent activity is in no list");
    assert.deepEqual(listed.filter((a) => !silent.includes(a) && !writes.has(a)), [], "an activity that writes a record is still listed as silent");
  });

  test("an activity writes only a record of Human Capital or of no function, and asks for every other", () => {
    for (const { activity, writes } of SILENT) {
      if (writes.by === "itself") assert.ok(writes.record.function === null || writes.record.function === "human-capital", `${activity} writes ${writes.record.id}, which belongs to ${writes.record.function}`);
      else assert.ok(writes.wants.function !== null && writes.wants.function !== "human-capital", `${activity} asks for ${writes.wants.id}, which it may write itself`);
    }
  });

  test("the records of these tests are valid, so a refusal is never about them", () => {
    for (const s of SILENT) {
      assert.deepEqual(problemsOf(recordOf(s), answerOf(s)), [], `${s.activity} is answered with`);
      if (s.writes.by === "itself") assert.deepEqual(s.writes.fields.filter((f) => answerOf(s)[f] === undefined), [], `${s.activity} is answered without`);
      for (const { reads } of s.from) for (const [as, r] of Object.entries(seedOf(reads))) if (r) assert.deepEqual(problemsOf(reads, clean(r)), [], `${reads.id}, ${as}`);
    }
  });
});

for (const s of SILENT) {
  const what = s.writes.by === "request" ? `asks for a ${s.writes.wants.id}` : `writes a ${s.writes.record.id}`;
  describe(`${s.activity} ${what}`, () => {
    test(`it ${what} from ${s.from.map((i) => i.reads.id).join(", ")}`, async () => {
      const { trace, written } = await run(s, good(s)), last = written.at(-1);
      assert.ok(last, `nothing reached the door: ${trace.why}`);
      assert.deepEqual(problemsOf(recordOf(s), last), []);
      if (s.writes.by === "itself") return assert.deepEqual(s.writes.fields.filter((f) => last[f] === undefined), [], "fields it left out");
      assert.deepEqual([last["wants"], last["from"], last["status"]], [s.writes.wants.id, s.activity, "requested"]);
      const basis = (last["basis"] ?? []) as readonly string[];
      for (const i of s.from.filter((x) => x.without === "waits")) assert.ok(basis.some((b) => b.startsWith(placeOf(i.reads))), `it does not say that it rests on ${i.reads.id}`);
    });
    for (const i of s.from) {
      const does = i.without === "waits" ? "it writes nothing and names it" : "it goes on, graded lower";
      test(`with no ${i.reads.id}, ${does}`, () => holdsWithout(s, i, null));
      if (i.enough !== null) test(`with a ${i.reads.id} that is not good enough (${i.enough}), ${does}`, () => holdsWithout(s, i, seedOf(i.reads).poor));
      const { back } = seedOf(i.reads);
      if (back) test(`with a ${i.reads.id} that was taken back, ${does}`, () => holdsWithout(s, i, back));
      test(`a change to the ${i.reads.id} opens it again`, () => {
        const opens = programOf(s.activity).triggers?.some((t) => t.kind === "record-state" && t.type.id === i.reads.id);
        assert.ok(opens, `nothing starts process ${programOf(s.activity).id} when a ${i.reads.id} changes`);
      });
    }
  });
}
