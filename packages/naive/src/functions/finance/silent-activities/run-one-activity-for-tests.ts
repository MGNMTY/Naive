// Runs one activity alone, on a test business, and says everything that is not as its specification has it
// (./what-an-activity-writes.ts). Finance's specifications are held to it.
//
//   casesOf(specified, example)      every run the specification calls for, with the whole business each must leave
//   problemsOf(..., inFolders)       those runs made on the program, and everything that came out wrong
//   onPostgres()                     the same runs on a real Postgres, where a run finds and leaves its records in tables
//
// Real: the program and its tasks, the runner, the door with its rules and rights, and the files or the tables. What the
// business holds already is put in place, and what a person answers goes in through the door. Two stand-ins. The model answers with the fields
// the specification leaves to a model and offers made up values for the others, so a run proves what is done with an
// answer and never that a model would give it. The person says what the example has them say.
//
// Not tried, because the runner has neither: that a wait ends after its days, and which of the five reasons an input is
// missing for. A missing input is tried as one nobody has made.
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { NodeFs } from "../../../core/effect/fs.ts";
import { ModelFake } from "../../../core/effect/model.ts";
import { configFile, ventureFile } from "../../../core/venture-paths.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { makeJobTables } from "../../../store/postgres/jobs.ts";
import { startPostgres } from "../../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../../store/postgres/tables.ts";
import { filesOf, placeOf } from "../../../engine/program/acts.ts";
import { requestIdFor } from "../../../engine/program/request-id.ts";
import { Keeper, type Writer } from "../../../engine/program/keeper.ts";
import { onPostgres as asPerson } from "../../../engine/program/postgres-keeper.ts";
import { process as programOf, type Program } from "../../../engine/program/program.ts";
import { onlyIdOf } from "../../../engine/program/records.ts";
import { programLayer, runProgram, type RunTrace, type WaitAnswer } from "../../../engine/program/run.ts";
import { type Answer, type Example, type Figures, holds, type InState, type Rec, type Result, type Specified, TEST_NOW } from "./what-an-activity-writes.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../../../", import.meta.url).pathname, "router/router.ts"));

/** The program with one activity and nothing else, so what is read is what this activity leaves and never a neighbour. */
const alone = (p: Program, activity: string): Program => {
  const { element, id: _id, ...def } = p, own = def.activities[activity];
  // A process that is one piece of work has no activities to pick from: the whole program is what runs.
  if (p.id === activity) return programOf(element, { ...def, requires: {} });
  if (!own) throw new Error(`${p.id} has no activity ${activity}`);
  return programOf(element, { ...def, requires: {}, activities: { [activity]: own } });
};
type Value = Readonly<Record<string, unknown>>;
const isJson = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** A value as a record file holds it: a field set to undefined is not there. */
export const asKept = (v: unknown): Record<string, unknown> => { const kept: unknown = JSON.parse(JSON.stringify(v)); return isJson(kept) ? kept : {}; };
export const fileOf = (r: Pick<Rec, "record" | "id">): string => (filesOf(r.record)[0] ?? `${placeOf(r.record)}/*.json`).replace("*", r.id);
/** The business with one input put in a state: its records gone, or some of their fields replaced. */
export const inState = (business: readonly Rec[], s: Pick<InState, "input" | "set">): readonly Rec[] =>
  business.flatMap((r) => r.record.id !== s.input.id ? [r] : s.set === null ? [] : [{ ...r, value: asKept({ ...r.value, ...s.set }) }]);

const filed = (...layers: readonly (readonly Rec[])[]): readonly Rec[] => [...new Map(layers.flat().map((r) => [fileOf(r), { ...r, value: asKept(r.value) }])).values()];

/** Who gives each field of a record type, by its top field: a person where only one can know any part of it, a model where any part is its words, and code for the rest. */
export type Giver = "code" | "model" | "person";
export const topOf = (path: string): string => (path.split(".")[0] ?? "").replace(/\[\]$/, "");
export const giversOf = (a: Specified): ReadonlyMap<string, ReadonlyMap<string, { readonly by: Giver; readonly from: readonly string[] }>> => {
  const out = new Map<string, Map<string, { by: Giver; from: readonly string[] }>>(), rank = { code: 0, model: 1, person: 2 } as const;
  for (const w of a.writes) for (const f of w.fields) {
    const by: Giver = f.by === "answered by a person" ? "person" : f.by === "answered by a model" ? "model" : "code";
    const fields = out.get(w.record.id) ?? new Map<string, { by: Giver; from: readonly string[] }>(), top = topOf(f.field), was = fields.get(top);
    // Only the words of a model have to come from what it was shown, so only their sources are kept.
    fields.set(top, { by: was && rank[was.by] > rank[by] ? was.by : by, from: [...was?.from ?? [], ...(by === "model" ? f.from : [])] });
    out.set(w.record.id, fields);
  }
  return out;
};
/** What a model might say in a field that is not its to give. It has the field's own shape, so only who gave it is wrong. */
const madeUp = (v: unknown): unknown => typeof v === "string" ? (/^\d{4}-\d\d-\d\d/.test(v) ? v.replace(/^\d{4}/, "1999") : `${v}-made-up`) : typeof v === "number" ? v + 1 : typeof v === "boolean" ? !v : Array.isArray(v) ? v.map(madeUp) : isJson(v) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, madeUp(x)])) : v;

const valuesAt = (v: unknown, path: readonly string[]): readonly string[] => {
  if (Array.isArray(v)) return v.flatMap((x) => valuesAt(x, path));
  const [head, ...rest] = path;
  if (head !== undefined) return isJson(v) ? valuesAt(v[head.replace(/\[\]$/, "")], rest) : [];
  return isJson(v) ? Object.values(v).flatMap((x) => valuesAt(x, [])) : v === undefined || v === null || typeof v === "boolean" ? [] : [String(v)];
};
/** Every single value the business holds at a path such as `invoice.lines[].total`, in words. */
export const valuesOf = (business: readonly Rec[], from: string): readonly string[] => { const [type = "", ...path] = from.split("."); return business.filter((r) => r.record.id === type).flatMap((r) => valuesAt(asKept(r.value), path)); };
/** Whether a value is there as itself: a number inside a longer one or inside a date is another value. */
const standsAlone = (text: string, v: string): boolean => /[^0-9.]/.test(v) ? text.includes(v) || text.includes(JSON.stringify(JSON.stringify(v).slice(1, -1)).slice(1, -1)) : new RegExp(`(?<![\\d.-])${v.replaceAll(".", "\\.")}(?![\\d-]|\\.\\d)`).test(text);


/** What a person asked does in a run: says what the example has them say, says nothing, or says no. */
type Person = "answers" | "silent" | "says no";
/** One run: what is put over the business before it, what the model is ready to answer with, what a person does and the time it is. */
type Run = { readonly put: readonly Rec[]; readonly offers: readonly Rec[]; readonly tells: readonly Rec[]; readonly person: Person; readonly now: string };
/** Some runs, one after another on one business, and what must stand after the last. */
export type Case = {
  readonly when: string;
  readonly runs: readonly [Run, ...Run[]];
  /** The whole business as the last run finds it. */
  readonly start: readonly Rec[];
  /** The whole business after it. */
  readonly want: readonly Rec[];
  /** The figures the last run says. Null means it says none of the example's. */
  readonly says: Figures | null;
  /** What the last run leaves of its own: the records it makes or changes. */
  readonly leaves: readonly Rec[];
  /** The input the activity must not go on from, and what its specification says it does. */
  readonly waits?: { readonly input: RecordHandle; readonly answer: Answer | undefined };
  /** The type of the input that is not in order, whose words the model then need not be shown. */
  readonly without?: string;
};
const dayOf = (now: string): string => now.slice(0, 10);
const weekAfter = (now: string): string => new Date(Date.parse(now) + 7 * 86_400_000).toISOString().replace(".000Z", "Z");

/** Who a reason of ours is recorded as given by, unless the example names somebody. The door writes it, and no model. */
const OUR_AGENT = { kind: "agent", id: "finance-agent" };
const reasonsIn = (v: Readonly<Record<string, unknown>> | null | undefined): readonly unknown[] => Array.isArray(v?.["reasons"]) ? v["reasons"] : [];
const overReasons = (r: Rec, change: (_x: Record<string, unknown>) => Record<string, unknown>): Rec => Array.isArray(r.value["reasons"]) ? { ...r, value: { ...r.value, reasons: reasonsIn(r.value).map((x) => isJson(x) ? change(x) : x) } } : r;
/** A record as a run leaves it: each reason the run adds says who gave it, and one that already stood stays as it was. */
const given = (stood: readonly unknown[]) => (r: Rec): Rec => overReasons(r, (x) => stood.some((s) => same(s, x)) ? x : { given_by: OUR_AGENT, ...x });
/** The same with nobody named, as a model answers it. */
const byNobody = (r: Rec): Rec => overReasons(r, (x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== "given_by")));
/** The example with every record a run leaves as it is kept. A reason stood already only where the same record held it. */
const asLeft = (e: Example): Example => {
  const left = (rs: readonly Rec[]): readonly Rec[] => rs.map((r) => given(reasonsIn(e.business.find((b) => fileOf(b) === fileOf(r))?.value))(r));
  const all = <C extends { readonly then?: Result | undefined }>(cs: readonly C[]): readonly C[] => cs.map((c) => c.then ? { ...c, then: { ...c.then, leaves: left(c.then.leaves) } } : c);
  return {
    ...e, then: { ...e.then, leaves: left(e.then.leaves) }, missing: all(e.missing), notGoodEnough: all(e.notGoodEnough), takenBack: all(e.takenBack), changed: all(e.changed),
    ...(e.anotherDay?.then ? { anotherDay: { ...e.anotherDay, then: { ...e.anotherDay.then, leaves: left(e.anotherDay.then.leaves) } } } : {}),
    ...(e.answered ? { answered: e.answered.map((a) => ({ ...a, leaves: left(a.leaves) })) } : {}),
  };
};

/** Every run a specification calls for, each with the whole business it must leave. Pure. */
export const casesOf = (a: Specified, example: Example): readonly Case[] => {
  const e = asLeft(example);
  const givers = giversOf(a), first = e.now ?? TEST_NOW;
  const giverOf = (r: Rec, k: string): Giver => givers.get(r.record.id)?.get(k)?.by ?? "code";
  /** The model's words, and made up values wherever code or a person settles the field. */
  const offered = (rs: readonly Rec[]): readonly Rec[] => rs.map((r) => ({ ...r, value: Object.fromEntries(Object.entries(asKept(r.value)).map(([k, v]) => [k, k === "id" || giverOf(r, k) === "model" ? v : madeUp(v)])) }));
  const told = (rs: readonly Rec[]): readonly Rec[] => rs.map((r) => ({ ...r, value: Object.fromEntries(Object.entries(r.value).filter(([k]) => giverOf(r, k) === "person")) }));
  const run = (put: readonly Rec[], leaves: readonly Rec[], now: string | undefined, person: Person = "answers"): Run => ({ put, offers: offered(leaves.map(byNobody)), tells: told(leaves), person, now: now ?? first });
  const start = run(e.business, e.then.leaves, e.now), done = filed(e.business, e.then.leaves);
  const plain = (when: string, runs: Case["runs"], before: readonly Rec[], then: Result): Case => ({ when, runs, start: filed(before), want: filed(before, then.leaves), says: then.says, leaves: then.leaves });

  const later = e.anotherDay?.now ?? weekAfter(first), newDay = <T>(v: T): T => JSON.parse(JSON.stringify(v).replaceAll(dayOf(first), dayOf(later))) as T;
  const then: Result = e.anotherDay?.then ?? { leaves: e.then.leaves.map((r) => ({ record: r.record, id: newDay(r.id), value: newDay(r.value) })), says: newDay(e.then.says) };
  const asksPerson = e.then.leaves.some((r) => Object.keys(r.value).some((k) => giverOf(r, k) === "person"));

  const states = ([
    ["missing", e.missing, (type: string) => a.reads.find((r) => r.record.id === type)?.missing.nobodyLooked],
    ["not good enough", e.notGoodEnough, (type: string) => a.reads.find((r) => r.record.id === type)?.notGoodEnough],
    ["taken back", e.takenBack, (type: string) => a.reads.find((r) => r.record.id === type)?.takenBack],
  ] as const).flatMap(([state, cases, answerOf]) => cases.map((c): Case => {
    const when = `with ${c.input.id} ${state}`, business = inState(e.business, c), without = c.input.id;
    if (c.then) return { ...plain(when, [run(business, c.then.leaves, c.now)], business, c.then), without };
    // The model is ready to answer as if all were well, so a run that goes on regardless is found.
    return { when, runs: [run(business, e.then.leaves, c.now)], start: filed(business), want: filed(business), says: null, leaves: [], without, waits: { input: c.input, answer: answerOf(c.input.id) } };
  }));
  const over = (c: Pick<InState, "input" | "set">): readonly Rec[] => inState(e.business, c).filter((r) => r.record.id === c.input.id);
  const changed = e.changed.map((c): Case => {
    // An input the first run changed itself keeps what that run wrote, with the change over it.
    const mine = e.then.leaves.filter((r) => r.record.id === c.input.id && e.business.some((b) => fileOf(b) === fileOf(r))).map((r) => ({ ...r, value: asKept({ ...r.value, ...c.set }) }));
    const put = filed(over(c), mine);
    return plain(`after ${c.input.id} changed`, [start, run(put, c.then.leaves, c.now)], filed(done, put), c.then);
  });
  const answered = (e.answered ?? []).map((x): Case => {
    const mine = e.then.leaves.filter((r) => r.record.id === x.record.id).map((r) => ({ ...r, value: asKept({ ...r.value, ...x.set }) })), put = filed(over({ input: x.input, set: x.change }), mine);
    // The model is ready to draw the answered record up again, as it would an open one, so a run that asks it to is found.
    const tempting = (e.changed.find((c) => c.input.id === x.input.id)?.then.leaves ?? []).filter((r) => !x.leaves.some((l) => fileOf(l) === fileOf(r)));
    return { ...plain(`after a person answered the ${x.record.id} and ${x.input.id} changed`, [start, run(put, [...x.leaves, ...tempting], x.now)], filed(done, put), { leaves: x.leaves, says: {} }) };
  });
  return [
    plain("with every input in order", [start], e.business, e.then),
    plain("run once more with nothing changed", [start, run([], e.then.leaves, e.now)], done, { leaves: [], says: e.then.says }),
    plain("on another day", [run(e.business, then.leaves, later)], e.business, then),
    ...(asksPerson ? (["silent", "says no"] as const).map((person): Case => ({ ...plain(person === "silent" ? "with nobody answering" : "with a person who says no", [{ ...start, person }], e.business, e.then) })) : []),
    ...states, ...changed, ...answered,
  ];
};

/** Where a test business keeps its records, and what runs there. */
type Business = {
  /** Puts records there as the founder, through the door. */
  readonly put: (_rs: readonly Rec[]) => Promise<void>;
  /** The founder's yes to every draft that is held. True when there was one. */
  readonly yes: () => Promise<boolean>;
  readonly run: (_answer?: WaitAnswer) => Promise<RunTrace>;
  /** Every record of any type, by the file it has or would have, a held draft standing where it would go. */
  readonly all: () => Promise<ReadonlyMap<string, Value>>;
  readonly close: () => Promise<void>;
};
/** Opens a new empty business for one program, with the model it asks. */
export type Place = (_p: Program, _model: ReturnType<typeof ModelFake>, _types: readonly RecordHandle[]) => Promise<Business>;

const FOUNDER = "test-founder", WAIT = "60 seconds";
/** What the runner and the router keep for themselves, and the request the runner raises by itself for a record type that has none. */
const notARecord = (file: string): boolean => /^(venture\.json$|\.naive\/)/.test(file);
const byPerson = (task: string): Writer => ({ run: "test", task, actor: FOUNDER, person: FOUNDER });
/** Whether a record is the request the runner raises by itself for a record type nobody has made (./import.ts). */
const raisedByTheRunner = (v: Value): boolean => typeof v["wants"] === "string" && v["id"] === requestIdFor({ id: v["wants"] }) && v["about"] === `${v["wants"]} is missing`;
const sayYes = (dir: string, places: readonly string[]) => Effect.gen(function* () {
  const keeper = (yield* Keeper)(dir);
  let any = false;
  for (const place of places) for (const r of yield* keeper.held(place)) {
    const answers = yield* keeper.answers(place, r.id), did = yield* keeper.write(byPerson("yes"), place, { id: r.id, value: r.value }, [], answers);
    if (!did.ok) return yield* Effect.die(new Error(`the door does not take a yes to ${place}/${r.id}: ${did.error ?? "no reason given"}`));
    yield* keeper.settle(place, r.id, FOUNDER);
    any = true;
  }
  return any;
});

/** What the business says of itself. A decision is signed in its phase. */
const VENTURE = { id: "test-business", name: "Test business", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: false, knowledge: false, operations: false, evidence: false }, core: { promise: "Test promise", competence: "Test competence" } };

/** A business in a folder of its own, removed when it closes. */
export const inFolders: Place = async (p, model, types) => {
  const dir = mkdtempSync(join(tmpdir(), "naive-activity-")), places = [...new Set(types.map(placeOf))];
  const read = (rel: string): Value => { const v: unknown = JSON.parse(readFileSync(join(dir, rel), "utf8")); return isJson(v) ? v : {}; };
  writeFileSync(ventureFile(dir, "venture.json"), JSON.stringify(VENTURE));
  const rt = ManagedRuntime.make(programLayer(p, dir, { model }, layerMemory));
  return {
    // Put in place and not sent through the door: what a business already holds came from its bank, its tools and other
    // processes, and the door rightly refuses a founder who writes those facts by hand.
    put: async (rs) => { for (const x of rs) { const at = join(dir, fileOf(x)); mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, `${JSON.stringify(asKept(x.value), null, 2)}\n`); } },
    yes: () => rt.runPromise(sayYes(dir, places)),
    run: (answer) => rt.runPromise(runProgram(p, dir, answer ? { answer } : {}).pipe(Effect.timeout(WAIT))),
    all: async () => {
      const files = new Map<string, Value>(), drafts = existsSync(join(dir, "_drafts")) ? readdirSync(join(dir, "_drafts")) : [];
      for (const f of readdirSync(dir, { recursive: true, encoding: "utf8" })) if (f.endsWith(".json") && !f.startsWith("_drafts") && !notARecord(f)) files.set(f, read(f));
      for (const f of drafts) if (f.endsWith(".draft")) files.set(f.slice(0, -".draft".length).replaceAll("__", "/"), read(`_drafts/${f}`));
      return files;
    },
    close: async () => { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); },
  };
};

type Moves = { readonly moves: readonly { readonly type: string; readonly list: string; readonly at: string; readonly first: string; readonly rows: readonly string[] | null }[] };
/** What a new record held on its way to where it stands, since the tables take each only from one state to the next: a tool is declared, then a person connects it, and only then can it fail. */
const onItsWay = (type: string, value: Value): readonly Value[] => {
  const { moves } = JSON.parse(readFileSync(new URL("../../../store/postgres/person-moves.json", import.meta.url), "utf8")) as Moves, m = moves.find((x) => x.type === type && x.list === "");
  if (!m?.rows) return [];
  const steps = m.rows.map((r) => r.split(">")), ways: string[][] = [["absent"]], end = String(value[m.at] ?? m.first), seen = new Set<string>();
  for (const way of ways) {
    const at = way.at(-1) ?? "";
    if (at === end) return way.slice(1, -1).map((state) => ({ ...value, [m.at]: state }));
    if (!seen.has(at)) ways.push(...steps.flatMap(([from, to = ""]) => (from === at ? [[...way, to]] : [])));
    seen.add(at);
  }
  return [];
};

/** A real Postgres of its own for as many businesses as are asked for, each with every right for its founder and no gate. */
export const onPostgres = async (): Promise<{ readonly place: Place; readonly stop: () => Promise<void> }> => {
  const pg = await startPostgres(), db = await pg.database(), jobs = process.env["NAIVE_JOBS_URL"];
  await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  const held = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | SqlClient.SqlClient>()), dir = mkdtempSync(join(tmpdir(), "naive-activity-"));
  writeFileSync(configFile(dir), "{}");
  let made = 0;
  const place: Place = async (p, model, types) => {
    const n = ++made, key = `test-key-${n}`, places = [...new Set(types.map(placeOf))], handles = new Map(types.map((t) => [t.id, t]));
    await pg.sql(db, found({ business: { id: `test-business-${n}`, name: "Test business" }, people: [{ id: FOUNDER, name: "Test founder", role: "founder", key }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [] }));
    /** Work as the founder, on their records in the tables. */
    const as = <A>(work: (_engine: Parameters<typeof programLayer>[3]) => Effect.Effect<A, unknown, Layer.Success<ReturnType<typeof programLayer>>>): Promise<A> =>
      Effect.runPromise(asPerson(key, () => Effect.gen(function* () { const { engine } = (yield* Keeper)(dir).runs; return yield* work(engine ?? undefined).pipe(Effect.provide(programLayer(p, dir, { model }, engine ?? undefined))); })).pipe(Effect.provideContext(held)) as Effect.Effect<A, unknown>);
    /** Each record as a version of its own, with the business it names being this one, over what stands there. A record the tables refuse is a fault of the example. */
    const own = `test-business-${n}`, named = <T>(v: T, from: string, to: string): T => JSON.parse(JSON.stringify(v).replaceAll(JSON.stringify(from), JSON.stringify(to))) as T;
    const put = (rs: readonly { readonly type: string; readonly id: string; readonly value: Value }[]): Promise<void> => app.runPromise(Effect.gen(function* () {
      const r = yield* Records, who = yield* r.connect(key);
      for (const x of rs) {
        const base = (yield* r.history(who, x.type, x.id)).at(-1)?.n ?? 0;
        for (const [n, value] of [...base ? [] : onItsWay(x.type, x.value), x.value].entries()) yield* r.change(who, { type: x.type, id: x.id, base: base + n, value: named(value, VENTURE.id, own), reads: [] }).pipe(Effect.mapError((e) => new Error(`the tables do not take the test ${x.type} ${x.id}: ${String(e)}`)));
      }
    }));
    await put([{ type: "venture", id: own, value: VENTURE }]);
    return {
      put: (rs) => put(rs.map((x) => ({ type: x.record.id, id: onlyIdOf(placeOf(x.record)) ?? x.id, value: asKept(x.value) }))),
      yes: () => as(() => sayYes(dir, places)),
      run: (answer) => as(() => runProgram(p, dir, answer ? { answer } : {}).pipe(Effect.timeout(WAIT))),
      all: () => app.runPromise(Effect.gen(function* () {
        const r = yield* Records, sql = yield* SqlClient.SqlClient, who = yield* r.connect(key);
        const kept = yield* r.as(who, sql<{ type: string; id: string; value: Value }>`select distinct on (type, id) type, id, value from version where type <> 'venture' order by type, id, n desc`), waiting = yield* r.waiting(who);
        return new Map([...kept, ...waiting].map((x) => { const record = handles.get(x.type); return [record ? fileOf({ record, id: x.id }) : `${x.type}/${x.id}`, JSON.parse(JSON.stringify(x.value).replaceAll(own, VENTURE.id)) as Value] as const; }));
      })),
      close: async () => {},
    };
  };
  return { place, stop: async () => { await app.dispose(); pg.stop(); rmSync(dir, { recursive: true, force: true }); if (jobs === undefined) delete process.env["NAIVE_JOBS_URL"]; else process.env["NAIVE_JOBS_URL"] = jobs; } };
};

/** The most questions one run may ask a person before the test gives up on it. */
const MOST_ASKED = 5;
/** The question of its own a run waits on a person with: a yes to a record, and not a list of what the run lacks. */
const asking = (t: RunTrace) => { const q = t.waitsOn === undefined ? undefined : t.lines.findLast((l) => l.wait === t.waitsOn)?.question; return q?.kind === "confirm" ? q : null; };

/** What the last run of a case did, every record the business then has, and all the model was shown in it. */
type Ran = { readonly trace: RunTrace; readonly files: ReadonlyMap<string, Value>; readonly shown: string };

const play = async (p: Program, a: Specified, c: Case, place: Place): Promise<Ran> => {
  const clock = process.env["NAIVE_NOW"], types = [...a.reads.map((r) => r.record), ...a.writes.map((w) => w.record), ...c.want.map((r) => r.record)];
  let answers: readonly Rec[] = [], shown = "";
  const model = ModelFake((ask) => {
    const text = JSON.stringify(ask.messages), about = /Write only the one record whose [a-z_]+ is (?:\\+")([^"\\]+)/.exec(text)?.[1];
    const wanted = answers.filter((r) => text.includes(`JSON array of ${placeOf(r.record)} records`) && (about === undefined || Object.values(r.value).includes(about)));
    shown += JSON.stringify(ask);
    const word = /exactly one word on the first line: ([a-z-]+)/i.exec(text)?.[1];
    return { text: word ? `${word}\nThe test says so.` : JSON.stringify(wanted.map((r) => asKept(r.value))), calls: [], usage: null, model: "stand-in" };
  });
  process.env["NAIVE_NOW"] = c.runs[0].now;
  const business = await place(alone(p, String(a.activity)), model, types);
  /** Runs until nothing is asked of a person any more, or the person has nothing to say. */
  const go = async (r: Run): Promise<RunTrace> => {
    let t = await business.run();
    for (let n = 0; n < MOST_ASKED && r.person !== "silent" && t.outcome === "waiting" && t.run; n++) {
      const q = asking(t);
      if (!q) break;
      const may = new Set([...q.fill, ...q.mayFill ?? []]);
      const records = Object.fromEntries(q.records.map((x) => [x.id, r.person === "says no" ? { answer: "reject" as const, why: "The test says no." }
        : { answer: "confirm" as const, fill: Object.fromEntries(Object.entries(asKept(r.tells.find((y) => y.id === x.id && y.record.id === q.type)?.value ?? {})).filter(([k]) => may.has(k))) }]));
      t = await business.run({ run: t.run, wait: String(t.waitsOn), answer: r.person === "says no" ? "reject" : "confirm", by: FOUNDER, ...(r.person === "says no" ? { why: "The test says no." } : {}), records });
    }
    return t;
  };
  try {
    let trace: RunTrace | null = null, before: Run | null = null;
    for (const r of c.runs) {
      // Before a later run, a person accepts what the first one left waiting, and the first one ends.
      if (before && await business.yes()) await go(before);
      process.env["NAIVE_NOW"] = r.now;
      await business.put(r.put);
      answers = r.offers; shown = "";
      trace = await go(r);
      before = r;
    }
    if (!trace) throw new Error("no run was asked for");
    return { trace, shown, files: new Map([...await business.all()].filter(([, v]) => !raisedByTheRunner(v))) };
  } finally {
    await business.close();
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

/** Whether two values say the same, whatever order their fields are in. */
export const same = (a: unknown, b: unknown): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isJson(a) && isJson(b)) return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && same(a[k], b[k]));
  return a === b;
};
/** What the door writes on a record by itself: when it was changed and who signed it. Held only as far as the example names it. */
const DOORS = ["provenance", "updated"];
const asWanted = (k: string, want: unknown, got: unknown): boolean => same(want, got) || (DOORS.includes(k) && (want === undefined || (isJson(want) && isJson(got) && Object.keys(want).every((x) => same(want[x], got[x])))));
/** Everything a run left that it should not have, or left out: every record of the business, whole. */
const unlike = (c: Case, ran: Ran): readonly string[] => {
  const want = new Map(c.want.map((r) => [fileOf(r), r.value]));
  return [...new Set([...want.keys(), ...ran.files.keys()])].flatMap((file) => {
    const a = want.get(file), b = ran.files.get(file);
    if (!b) return [`${file} was not written`];
    if (!a) return [`${file} was written, and nothing asks for it`];
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !asWanted(k, a[k], b[k])).map((k) => `${file}: ${k} is ${JSON.stringify(b[k]) ?? "not there"} and not ${JSON.stringify(a[k]) ?? "left out"}`);
  });
};

/** The value a run said for a figure, or undefined when it said none. */
const saidIn = (t: RunTrace, what: string): unknown => {
  for (const line of t.lines.flatMap((l) => l.note.split("\n"))) {
    const at = line.indexOf(`${what}: `);
    if (at < 0) continue;
    try { return JSON.parse(line.slice(at + what.length + 2)); } catch { return line.slice(at + what.length + 2); }
  }
  return undefined;
};
const wrongFigures = (t: RunTrace, figures: Figures): readonly string[] => Object.entries(figures).flatMap(([what, want]) => {
  const got = saidIn(t, what);
  if (want === null) return got === undefined ? [] : [`it says "${what}" is ${JSON.stringify(got)}, and it cannot know`];
  return same(got, JSON.parse(JSON.stringify(want))) ? [] : [`"${what}" is ${got === undefined ? "not said" : JSON.stringify(got)} and not ${JSON.stringify(want)}`];
});
/** Whether a waiting run says which input it waits for: by its type, its place, or a question about it. */
const names = (t: RunTrace, type: RecordHandle): boolean => {
  const said = [...(t.waitsFor ?? []), ...(t.wants ?? []), ...t.lines.flatMap((l) => l.wait === undefined ? [] : [l.note, JSON.stringify(l.question ?? "")])].join("\n");
  return said.includes(type.id) || said.includes(placeOf(type)) || said.includes(type.id.replaceAll("-", " "));
};

/** The records an element says it stores, by type. */
const storedBy = (element: { readonly outputs: unknown }): ReadonlySet<string> => {
  const slot = element.outputs, value: unknown = Array.isArray(slot) ? slot : isJson(slot) ? slot["value"] : [];
  return new Set((Array.isArray(value) ? value : []).flatMap((o: unknown) => isJson(o) && isJson(o["record"]) && typeof o["record"]["schema"] === "string" ? [String(o["record"]["id"])] : []));
};


/**
 * What a run did wrong when nobody answered it, or a person said no. What follows from an answer is rightly not there, so
 * only this is held: it asked, it filled in nothing that only a person can say, and it left no record of another kind.
 */
const wrongUnanswered = (a: Specified, c: Case, ran: Ran, person: Person): readonly string[] => {
  const givers = giversOf(a), was = new Map(c.start.map((r) => [fileOf(r), r.value])), may = new Map(c.want.map((r) => [fileOf(r), r])), out: string[] = [];
  // A no may be written down, such as a status of rejected. What a yes would have said may not.
  const said = (v: unknown, r: Rec, k: string): boolean => person === "silent" || same(v, r.value[k]);
  if (person === "silent" && !asking(ran.trace)) out.push("the run does not ask a person");
  for (const [file, now] of ran.files) {
    const r = may.get(file);
    if (!r) { out.push(`${file} was written, and nothing asks for it`); continue; }
    for (const [k, v] of Object.entries(now)) if (givers.get(r.record.id)?.get(k)?.by === "person" && !same(v, was.get(file)?.[k]) && said(v, r, k)) out.push(`${file}: ${k} was filled in, and only a person can say it`);
  }
  return [...out, ...[...was.keys()].filter((file) => !ran.files.has(file)).map((file) => `${file} is gone`)];
};
const wrongIn = (a: Specified, e: Example, c: Case, ran: Ran): readonly string[] => {
  const person = c.runs.at(-1)?.person ?? "answers";
  if (person !== "answers") return wrongUnanswered(a, c, ran, person);
  const out = unlike(c, ran).map((p) => c.waits ? `${p}, and it must write nothing` : p);
  if (c.says) out.push(...wrongFigures(ran.trace, c.says));
  else for (const what of Object.keys(e.then.says)) if (saidIn(ran.trace, what) !== undefined) out.push(`it says "${what}", and it must say nothing`);
  if (c.waits) {
    if (c.waits.answer?.do === "stop") { if (asking(ran.trace)) out.push("the run asks a person, and it must stop"); }
    else if (!names(ran.trace, c.waits.input)) out.push(`the run does not say it waits for ${c.waits.input.id}`);
    return out;
  }
  // The input fields a model's words are said to come from have to be put before it.
  const givers = giversOf(a), from = new Set(ran.shown === "" ? [] : c.leaves.flatMap((r) => [...givers.get(r.record.id)?.entries() ?? []].flatMap(([k, g]) => k in r.value ? g.from : [])));
  for (const f of from) { const vs = valuesOf(c.start, f); if (!f.startsWith(`${c.without}.`) && vs.length > 0 && !vs.some((v) => standsAlone(ran.shown, v))) out.push(`the model was never shown ${f}, which its words come from`); }
  return out;
};
/** Whether a program starts again by itself when a record of a type changes: it listens for the type, or it runs again and again. */
const startsAgain = (p: Program, type: RecordHandle): boolean => (p.triggers ?? []).some((t) => t.kind === "record-state" ? t.type.id === type.id : t.kind === "schedule" && t.every !== "once");

/**
 * Everything that is not as the specification says, in words. Empty once the activity is built to it. After every run
 * the whole business is compared, so a record nobody asked for is found as surely as one that is missing.
 */
export const problemsOf = async (a: Specified, e: Example, element: { readonly outputs: unknown }, p: Program, place: Place = inFolders): Promise<readonly string[]> => {
  const stored = storedBy(element), out: string[] = [...new Set(a.writes.map((w) => w.record.id))].filter((type) => !stored.has(type)).map((type) => `the element does not name ${type} among its outputs`);
  for (const r of a.reads) if (r.changed.do === "start again" && !startsAgain(p, r.record)) out.push(`nothing starts the process again when ${r.record.id} changes`);
  for (const c of casesOf(a, e)) out.push(...wrongIn(a, e, c, await play(p, a, c, place)).map((w) => `${c.when}: ${w}`));
  return out;
};
