// Runs one Human Capital activity alone, on a test business, for the tests of what it writes (silent-activities.ts).
// Real: the program and its tasks, the runner, the router with its gate, and the files of the business. Two stand-ins.
//   - The model gives only the fields the specification leaves to a worker, and nothing else, so code has to supply its own.
//   - The person only says yes. No field of these activities is a person's to give, so the person gives none.
// A run proves what is done with a model's answer, and never that a model would give it.
//
// Every record here is made up for the test and says so.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { filesOf, placeOf } from "../../engine/program/acts.ts";
import { process as programFor, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../engine/program/run.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import type { Field, Given, Input, Silent } from "./silent-activities.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

export type Row = Readonly<Record<string, unknown>>;
type Kept = Readonly<{ type: RecordHandle; value: Row }>;
const isRow = (v: unknown): v is Row => typeof v === "object" && v !== null && !Array.isArray(v);
/** A value as a record file holds it: a field set to undefined is not there. */
const clean = (v: unknown): Row => { const kept: unknown = JSON.parse(JSON.stringify(v)); return isRow(kept) ? kept : {}; };

/** The time of a first run, and of the run after a change. */
export const FIRST = "2027-01-15T09:00:00Z", SECOND = "2027-02-20T09:00:00Z";
const DAY = "2027-01-10", LATER = "2027-03-15";

/** An input as each case needs it: good enough, there but not good enough, and taken back. A record type nobody can take back has none. `other` is what the field it tells says after a change. */
type Seed = { readonly good: Row; readonly poor: Row; readonly back: Row | null; readonly other: string | number };
const role = { id: "test-role", occupant: "person", needed_by: "validation", status: "open", why: "TEST ONLY somebody has to bake" };
const metric = { id: "test-measure", status: "active", name: "TEST ONLY loaves a day", information_need: "TEST ONLY", kind: "base", attribute: "TEST ONLY", unit: "count" };
const goal = { id: "test-goal", statement: "TEST ONLY open a second oven", kind: "venture", status: "active" };
const skill = { id: "test-skill", status: "active", name: "TEST ONLY shaping dough", needed_by: [{ role: "test-role" }] };
const policy = { id: "test-policy", status: "approved", title: "TEST ONLY rest between shifts", topic: "labour", purpose: "TEST ONLY", scope: "TEST ONLY", owner: "test-person", rules: [{ id: "one", text: "TEST ONLY rule" }], effective_from: DAY, review_date: LATER };
const obligation = { id: "test-duty", title: "TEST ONLY report of hours", kind: "report", authority: "TEST ONLY authority", basis: "TEST ONLY", recurrence: "annual", due_date: LATER, prep_days: 5, owner: "test-person", status: "upcoming" };
const contract = { id: "test-agreement", status: "issued", title: "TEST ONLY bakers agreement", counterparty: "TEST ONLY union", contract_type: "other", signed_on: DAY };
const trainingPlan = { id: "test-plan", status: "approved", name: "TEST ONLY spring lessons", needs: [{ id: "n1", competency: "test-skill" }] };
const trainingRecord = { id: "test-training", person: "test-person", title: "TEST ONLY first week course", verb: "completed", completed_on: DAY };
const planned = { id: "test-talk", title: "TEST ONLY talk", goal: "TEST ONLY", outcome_expected: ["TEST ONLY"], called_by: "test-person", attendees: [{ id: "test-person", kind: "person" }], status: "planned", agenda: [{ id: "a1", title: "TEST ONLY", status: "pending" }] };
const held = { status: "closed", opened_at: `${DAY}T09:00:00Z`, closed_at: `${DAY}T10:00:00Z`, outcome: { reached: "yes", summary: "TEST ONLY mornings are too short" } };
const meeting = { ...planned, ...held, agenda: [{ id: "a1", title: "TEST ONLY", status: "done" }] };
const orgUnit = { id: "test-unit", status: "active", name: "TEST ONLY night bakery" };
const timesheet = { id: "test-hours", status: "approved", person: "test-person", period_start: "2027-01-01", period_end: "2027-01-13", entries: [{ id: "e1", date: "2027-01-02", hours: 3 }] };
const synthesis = { id: "test-study", status: "approved", question: "TEST ONLY why do people leave?", findings: [{ id: "f1", statement: "TEST ONLY finding" }], conclusion: "TEST ONLY" };
const connection = {
  id: "test-system", title: "TEST ONLY shift planner", cluster: "identity-and-secrets", status: "failing", authoritative_for: [], sync: { direction: "both" }, access: { reads: [], writes: [] }, events: [],
  external_id: { field: "id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "id", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "TEST ONLY" } },
  exit: { deletion: "TEST ONLY", export: "TEST ONLY", disconnect: "TEST ONLY" }, failure: { stale: [], blocks: [], degrades: [] },
};
const budget = { id: "test-budget", title: "TEST ONLY budget", currency: "USD", scenario: "base", start: "2027-01", end: "2027-12", opening_cash: { amount: 1, as_of: DAY, source: "TEST ONLY" }, lines: [{ category: "people", period: "2027-01", kind: "spend", amount: 48211, source: "TEST ONLY" }] };
const people = { venture: "test-business", mode: "team", people: [{ id: "test-person", name: "Test Person", role: "test-baker" }] };
const teamPlan = { venture: "test-business", roles: [role] };
const constraints = { must_not: [{ id: "one", statement: "TEST ONLY no work at night" }] };
const SEEDS: Readonly<Record<string, Seed>> = {
  "team-plan": { good: teamPlan, poor: { ...teamPlan, roles: [{ ...role, status: "filled" }] }, back: null, other: "TEST ONLY somebody has to sell" },
  people: { good: people, poor: people, back: null, other: "test-seller" },
  constraints: { good: constraints, poor: { must_not: [] }, back: null, other: "TEST ONLY no work on Sunday" },
  budget: { good: budget, poor: { ...budget, lines: [] }, back: null, other: 59322 },
  goal: { good: goal, poor: { ...goal, status: "proposed" }, back: { ...goal, status: "dropped" }, other: "TEST ONLY open a second shop" },
  metric: { good: metric, poor: { ...metric, status: "proposed" }, back: { ...metric, status: "retired" }, other: "TEST ONLY loaves a week" },
  skill: { good: skill, poor: { ...skill, needed_by: [] }, back: { ...skill, status: "retired" }, other: "TEST ONLY scoring dough" },
  policy: { good: policy, poor: { ...policy, status: "draft" }, back: { ...policy, status: "retired" }, other: "TEST ONLY breaks in a shift" },
  obligation: { good: obligation, poor: { ...obligation, status: "not-applicable" }, back: { ...obligation, status: "not-applicable" }, other: "TEST ONLY report of wages" },
  contract: { good: contract, poor: { ...contract, status: "draft", signed_on: undefined }, back: { ...contract, status: "void" }, other: "TEST ONLY drivers agreement" },
  "training-plan": { good: trainingPlan, poor: { ...trainingPlan, status: "draft" }, back: { ...trainingPlan, status: "retired" }, other: "TEST ONLY summer lessons" },
  "training-record": { good: trainingRecord, poor: { ...trainingRecord, verb: "failed" }, back: null, other: "TEST ONLY second week course" },
  meeting: { good: meeting, poor: planned, back: { ...meeting, status: "abandoned", closed_at: undefined, outcome: undefined }, other: "TEST ONLY evenings are too long" },
  "org-unit": { good: orgUnit, poor: { ...orgUnit, status: "proposed" }, back: { ...orgUnit, status: "retired" }, other: "TEST ONLY day bakery" },
  timesheet: { good: timesheet, poor: { ...timesheet, status: "submitted" }, back: { ...timesheet, status: "cancelled" }, other: "2027-01-12" },
  "research-synthesis": { good: synthesis, poor: { ...synthesis, status: "in-review" }, back: { ...synthesis, status: "retired" }, other: "TEST ONLY why do people stay?" },
  connection: { good: connection, poor: { ...connection, status: "revoked" }, back: { ...connection, status: "revoked" }, other: "TEST ONLY holiday planner" },
};
export const seedOf = (type: RecordHandle): Seed => {
  const s = SEEDS[type.id];
  if (!s) throw new Error(`the test holds no ${type.id}`);
  return { ...s, good: clean(s.good), poor: clean(s.poor), back: s.back && clean(s.back) };
};

/** Every value at a path of a record, such as `lines[].amount`. */
export const valuesAt = (v: unknown, path: string): readonly unknown[] => path.split(".").reduce<readonly unknown[]>((at, step) => at.flatMap((x) => {
  const next = isRow(x) ? x[step.replace("[]", "")] : undefined;
  return next === undefined ? [] : step.endsWith("[]") && Array.isArray(next) ? next : [next];
}), [v]);
/** A record with the value at a path replaced. */
const withAt = (v: unknown, [step = "", ...rest]: readonly string[], to: unknown): unknown => {
  if (step === "") return to;
  const key = step.replace("[]", ""), was = isRow(v) ? v[key] : undefined;
  return { ...(isRow(v) ? v : {}), [key]: Array.isArray(was) ? was.map((x) => withAt(x, rest, to)) : withAt(was, rest, to) };
};
export const changed = (i: Input): Row => clean(withAt(seedOf(i.reads).good, i.tells.split("."), seedOf(i.reads).other));

/** What a worker's words look like in each field they fill. The words name the inputs they come from, so a change to one is a change to the words. */
const SHAPES: Readonly<Record<string, (_words: string) => unknown>> = {
  about: (w) => w, options: (w) => [`One: ${w}`, `Two: ${w}`], agenda: (w) => [{ id: "a1", title: w, status: "pending" }], needs: (w) => [{ id: "n1", competency: "test-skill", good_when: w }],
  posts: (w) => [{ id: "p1", role: "test-role", speaks_for: "employees", note: w }], remit: (w) => ({ settles: [], recommends: [w], leaves_out: ["TEST ONLY pay talks"] }), meets: (w) => ({ how_often: w, enough: "TEST ONLY", chair: "test-role" }),
};
/** The inputs a worker's field comes from, of those that are good. */
const sourcesOf = (f: Field & { readonly by: "worker" }, good: readonly { readonly input: Input; readonly value: Row }[]) => good.filter((g) => f.from === "every input" || f.from.some((t) => t.id === g.input.reads.id));
type Good = readonly { readonly input: Input; readonly value: Row }[];
const oneFile = (type: RecordHandle): boolean => !filesOf(type)[0]?.includes("*");
/** The record a run is to leave, field by field: code's by its own rule, and a worker's as the stand-in words it. */
export const expected = (s: Silent, good: Good, now: string, first: string): { readonly all: Row; readonly worker: Row } => {
  const given: Given = { now, first, inputs: good.map(({ input, value }) => ({ type: input.reads.id, place: placeOf(input.reads), id: oneFile(input.reads) ? null : String(value["id"]), value })) };
  const words = (f: Field & { readonly by: "worker" }): string => `TEST ONLY about ${sourcesOf(f, good).flatMap((g) => valuesAt(g.value, g.input.tells)).join(", ")}`;
  const fields = Object.entries(s.writes.fields(s.activity)).map(([k, f]) => {
    const shape = SHAPES[k];
    if (f.by === "worker" && !shape) throw new Error(`the test has no words for ${k}`);
    return { k, by: f.by, value: f.by === "code" ? f.is(given) : shape?.(words(f)) };
  });
  const row = (xs: typeof fields): Row => clean(Object.fromEntries(xs.map(({ k, value }) => [k, value])));
  return { all: row(fields), worker: row(fields.filter((f) => f.by === "worker")) };
};

/** What a person's answer adds to each record an activity writes: it is approved, answered or held. */
const ANSWERED: Readonly<Record<string, Row>> = {
  request: { status: "approved" }, meeting: held, "training-plan": { status: "approved" }, "org-unit": { status: "active" }, artifact: { approved_by: "test-person" },
  "decision-record": { status: "decided", answer: "The second one", decided_by: "test-person", decided_at: "2027-01-20T09:00:00Z", provenance: { drafted_by: { kind: "agent", id: "human-capital-agent" }, approved_by: "test-person", approved_at: "2027-01-20T09:00:00Z", phase: "validation" } },
};
/** A record as it stands once a person answered it. A talk that was held has worked its agenda. */
export const answered = (type: RecordHandle, was: Row): Row => clean({ ...was, ...ANSWERED[type.id], ...(type.id === "meeting" && Array.isArray(was["agenda"]) ? { agenda: was["agenda"].map((a: Row) => ({ ...a, status: "done" })) } : {}) });

const same = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isRow(a) && isRow(b)) return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]));
  return a === b;
};
const fileOf = (type: RecordHandle, value: Row): string => (filesOf(type)[0] ?? "").replace("*", String(value["id"]));
const draftOf = (file: string): string => `_drafts/${file.replaceAll("/", "__")}.draft`;

/** The program with this one activity, so what is read is what this activity leaves and never a neighbour. */
const alone = (p: Program, activity: string): Program => {
  const own = p.activities[activity];
  if (p.id === activity) return programFor(p.element, { ...p, requires: {} });
  if (!own) throw new Error(`${activity} is not written: process ${p.id} has no activity of that id`);
  return programFor(p.element, { ...p, requires: {}, activities: { [activity]: own } });
};

type Run = { readonly put: readonly Kept[]; readonly offers: Row; readonly now: string };
export type Ran = { readonly trace: RunTrace; readonly shown: string; /** The files as they are now, by path. */ readonly files: ReadonlyMap<string, Row>; /** The files as the test left them before the last run. */ readonly before: ReadonlyMap<string, Row>; /** The files after the first run, once a person accepted what it left. */ readonly left: ReadonlyMap<string, Row> };
/** The most a person is asked in one run before the test gives up on it. */
const MOST_ASKED = 5;
/** What Naive keeps about its own runs, which no activity writes. */
const ITS_OWN = /^(venture\.json$|\.naive\/)/;

/** Runs the activity once for each of `runs`, each on what the one before it left with the given records put over it. */
export const runActivity = async (p: Program, activity: string, runs: readonly Run[]): Promise<Ran> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-hc-activity-")), clock = process.env["NAIVE_NOW"];
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), `${JSON.stringify(v, null, 2)}\n`); };
  const read = (rel: string): Row => { const v: unknown = JSON.parse(readFileSync(join(dir, rel), "utf8")); return isRow(v) ? v : {}; };
  const files = (): ReadonlyMap<string, Row> => new Map(readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((f) => /\.(json|draft)$/.test(f) && !ITS_OWN.test(f)).map((f) => [f, read(f)]));
  put("venture.json", { id: "test-business", name: "Test business", parent: null, phase: "validation", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  let offers: Row = {}, shown = "";
  const model = ModelFake((ask) => {
    shown += JSON.stringify(ask);
    const word = /exactly one word on the first line: ([a-z-]+)/i.exec(JSON.stringify(ask.messages))?.[1];
    return { text: word ? `${word}\nThe test says so.` : JSON.stringify([offers]), calls: [], usage: null, model: "stand-in" };
  });
  /** A person's yes to each held draft: it is live, and the draft is gone. */
  const accept = (): void => {
    if (!existsSync(join(dir, "_drafts"))) return;
    const all = readdirSync(join(dir, "_drafts"));
    for (const f of all.filter((x) => x.endsWith(".draft"))) {
      put(f.slice(0, -6).replaceAll("__", "/"), read(`_drafts/${f}`));
      for (const beside of all.filter((x) => x.startsWith(f))) rmSync(join(dir, "_drafts", beside));
    }
  };
  const program = alone(p, activity), rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  const step = (answer?: WaitAnswer): Promise<RunTrace> => rt.runPromise(runProgram(program, dir, answer ? { answer } : {}).pipe(Effect.timeout("20 seconds")));
  /** Runs until no yes is asked of a person any more. */
  const go = async (): Promise<RunTrace> => {
    let t = await step();
    for (let n = 0; n < MOST_ASKED && t.run !== undefined && t.waitsOn?.startsWith("confirm/"); n++) t = await step({ run: t.run, wait: t.waitsOn, answer: "confirm", by: "test-person" });
    return t;
  };
  try {
    let trace: RunTrace | null = null, before: ReadonlyMap<string, Row> = new Map(), left: ReadonlyMap<string, Row> = new Map();
    for (const [n, run] of runs.entries()) {
      // Before a later run a person accepts what the first one left waiting, and the first one ends.
      if (n > 0) { accept(); await go(); left = files(); }
      process.env["NAIVE_NOW"] = run.now;
      for (const { type, value } of run.put) { const f = fileOf(type, value); put(f, { ...(existsSync(join(dir, f)) ? read(f) : {}), ...value }); }
      before = files(); offers = run.offers; shown = "";
      trace = await go();
    }
    if (!trace) throw new Error("no run was asked for");
    return { trace, shown, files: files(), before, left };
  } finally {
    await rt.dispose(); rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

/** The request the runner raises by itself for a record type that has none (`requestIdFor`). It rests on the run alone, and is not what an activity writes. */
const raisedByRunner = (activity: string, file: string, r: Row): boolean => /(^|\/|__)wants-[a-z-]+\.json(\.draft)?$/.test(file) && Array.isArray(r["basis"]) && r["basis"].every((b) => String(b).startsWith(`${activity}@`));
/** Every file a run added or changed, but for `but`. */
const touched = (activity: string, ran: Ran, but: readonly string[]): readonly string[] =>
  [...ran.files].filter(([f, r]) => !but.includes(f) && !same(r, ran.before.get(f)) && !raisedByRunner(activity, f, r)).map(([f]) => f).concat([...ran.before.keys()].filter((f) => !ran.files.has(f)));
/** Whether a value is there as itself, and not inside a longer number or word. */
const isShown = (shown: string, v: unknown): boolean => new RegExp(`(?<![\\w.-])${String(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-]|\\.\\d)`).test(shown);

/** A run that used up its tries is stuck: it asks a person to try again, because the activity did not do its work. */
const stuck = ({ trace }: Ran): readonly string[] => (trace.waitsOn?.startsWith("end-or-retry/") ? [`the run did not finish: ${trace.why}`] : []);

/** What is wrong with the record a run left, field by field, and with everything else it touched. */
const wrongRecord = (s: Silent, want: Row, ran: Ran, good: Good): readonly string[] => {
  const type = s.writes.record, file = fileOf(type, want), got = ran.files.get(draftOf(file)) ?? ran.files.get(file), out: string[] = [];
  if (!got) out.push(`no ${type.id} ${String(want["id"])} was written: ${ran.trace.why}`);
  else {
    for (const [k, v] of Object.entries(want)) if (!same(got[k], v)) out.push(`${k} is ${JSON.stringify(got[k])} and not ${JSON.stringify(v)}`);
    for (const k of Object.keys(got)) if (!(k in want) && !ADDED_BY_THE_DOOR.includes(k)) out.push(`${k} was filled in, and nothing says it is to be: ${JSON.stringify(got[k])}`);
  }
  const drawn = Object.values(s.writes.fields(s.activity)).flatMap((f) => (f.by === "worker" ? sourcesOf(f, good) : []));
  for (const { input, value } of new Set(drawn)) for (const v of valuesAt(value, input.tells)) if (!isShown(ran.shown, v)) out.push(`the model was never shown ${input.reads.id}.${input.tells}, which its words come from`);
  return [...out, ...stuck(ran), ...touched(s.activity, ran, [file, draftOf(file)]).map((f) => `${f} was written too`)];
};
/** Fields the router stamps on a record itself. */
const ADDED_BY_THE_DOOR: readonly string[] = ["provenance"];

export type Case = "good" | "missing" | "not good enough" | "taken back" | "changed" | "answered";
const goodOf = (s: Silent, but?: Input, as?: Row): Good => s.from.flatMap((i) => (i !== but ? [{ input: i, value: seedOf(i.reads).good }] : as ? [{ input: i, value: as }] : []));
const kept = (good: Good): readonly Kept[] => good.map(({ input, value }) => ({ type: input.reads, value }));

/**
 * Everything a program does otherwise than the specification says, in words, in one case: every input good, one of them
 * in a state it can be in, or one of them changed after a person answered the record. Empty once the activity is built to it.
 */
export const problemsOf = async (s: Silent, program: Program, when: Case, i?: Input): Promise<readonly string[]> => {
  const all = goodOf(s), first = expected(s, all, FIRST, FIRST), good: Run = { put: kept(all), offers: first.worker, now: FIRST };
  if (when === "good" || !i) return wrongRecord(s, first.all, await runActivity(program, s.activity, [good]), all);
  if (when === "changed") {
    const now = goodOf(s, i, changed(i)), want = expected(s, now, SECOND, FIRST);
    return wrongRecord(s, want.all, await runActivity(program, s.activity, [good, { put: kept(now), offers: want.worker, now: SECOND }]), now);
  }
  if (when === "answered") {
    const now = goodOf(s, i, changed(i)), type = s.writes.record, stands = answered(type, first.all), file = fileOf(type, stands);
    const ran = await runActivity(program, s.activity, [good, { put: [...kept(now), { type, value: stands }], offers: expected(s, now, SECOND, FIRST).worker, now: SECOND }]);
    // Where new wording waits is not decided, so a draft of it or another record of the same type may appear. The answered record may not move.
    const live = ran.files.get(file), beside = (f: string): boolean => f === draftOf(file) || f.replace(/^_drafts\//, "").replaceAll("__", "/").startsWith(`${dirname(file)}/`);
    return [
      ...(ran.left.has(file) ? [] : ["the first run wrote no record for a person to answer"]),
      ...[...new Set([...Object.keys(live ?? {}), ...Object.keys(stands)])].filter((k) => k !== "proposed" && !ADDED_BY_THE_DOOR.includes(k) && !same(live?.[k], stands[k])).map((k) => `a person answered the ${type.id}, and its ${k} was changed to ${JSON.stringify(live?.[k])}`),
      ...stuck(ran), ...touched(s.activity, ran, []).filter((f) => f !== file && !beside(f)).map((f) => `${f} was written too`),
    ];
  }
  const seed = seedOf(i.reads), as = when === "missing" ? undefined : when === "taken back" ? seed.back ?? undefined : seed.poor;
  const rest = goodOf(s, i), want = expected(s, rest, FIRST, FIRST), put = [...kept(rest), ...(as ? [{ type: i.reads, value: as }] : [])], place = placeOf(i.reads);
  const waits = i.without === "waits", ran = await runActivity(program, s.activity, [{ put, offers: waits ? first.worker : want.worker, now: FIRST }]), { trace } = ran;
  if (waits) return [
    ...touched(s.activity, ran, []).map((f) => `${f} was written, and it needs ${i.enough ?? `a ${i.reads.id}`}`),
    ...(trace.waitsFor?.includes(place) || trace.lines.some((l) => l.note.includes(place)) ? [] : [`the run does not name ${place}: ${trace.why}`]),
  ];
  return [...wrongRecord(s, want.all, ran, rest), ...(trace.grade === "lower" && trace.lowered?.some((why) => why.includes(place)) ? [] : [`nothing says that the run is graded lower because of ${place}`])];
};
