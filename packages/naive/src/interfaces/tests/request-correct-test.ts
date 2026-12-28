// A process puts new facts in a request it raised itself (EE-345, a `modifyRaised` act, engine/program/acts.ts): that is a
// correction and never a second ask, so its new words stand, in a folder as on Postgres, and also while the request
// waits for a person as a draft. An element that joined the request loses nothing by it (ImportRequest.tla, OneRequest).
// Only the runner can say that a write is a correction: the same words from any other caller join as a second ask does.
//
//   node packages/naive/src/interfaces/tests/request-correct-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { NodeFs } from "../../core/effect/fs.ts";
import { asProgramRun } from "../../core/effect/program-run.ts";
import { theRouter } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import { modifyRaised, placeOf } from "../../engine/program/acts.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { onPostgres } from "../../engine/program/postgres-keeper.ts";
import { activity, every, has, process as program, task } from "../../engine/program/program.ts";
import { programLayer, runProgram } from "../../engine/program/run.ts";
import { Request } from "../../records/types/request.record.ts";
import type { Answer } from "../../router/router.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
await import("../../router/router.ts");
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);

const place = placeOf(Request), ABOUT = "Capacity for four orders", BASIS = "test-orders/four";
/** What the process asked for first, and the same request once the element of another process has joined it. */
const RAISED: Value = { id: "capacity", wants: "obligation", about: "Capacity for three orders", from: "4.2.4.2", basis: ["test-orders/three"], status: "requested" };
const JOINED: Value = { ...RAISED, basis: ["test-orders/three", "test-stock/low", "9.2.2.1@run-9"] };
const NEW = ["4.2.4.2", ABOUT, [BASIS]], BOTH = ["4.2.4.2", ABOUT, ["test-orders/three", "test-stock/low", "9.2.2.1@run-9", BASIS]];
const words = (r: { readonly from?: unknown; readonly about?: unknown; readonly basis?: unknown } | null | undefined) => [r?.from, r?.about, r?.basis];

/** One activity of the process 4.2.4: code reads its own request back and puts today's facts in it. */
const corrects = program({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: {
    "4.2.4.1": activity({ title: "Ask for what is needed now", entry: has(place), exit: every(place, "says what is needed now", (r) => (r.value["about"] === ABOUT ? null : `it still says ${JSON.stringify(r.value["about"])}`)), tasks: {
      "4.2.4.1.N1": task.code.compute({ title: "Correct it", act: modifyRaised(Request, ["about", "basis"]), reads: [Request], compute: (f) => (f.records.get(place) ?? []).map((r) => ({ id: r.id, value: { ...r.value, about: ABOUT, basis: [BASIS] } })) }),
    } }),
  },
});

const LIVE = "operations/requests/capacity.json", HELD = "_drafts/operations__requests__capacity.json.draft";
const folder = (files: Record<string, unknown>) => {
  const ws = mkdtempSync(join(tmpdir(), "own-request-")), dir = join(ws, "ventures/kiln");
  for (const [file, v] of Object.entries({ "venture.json": { id: "kiln", name: "Kiln", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} }, ...files })) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), JSON.stringify(v));
  }
  const read = (file: string) => (existsSync(join(dir, file)) ? JSON.parse(readFileSync(join(dir, file), "utf8")) as Value : null);
  const run = async () => {
    const rt = ManagedRuntime.make(programLayer(corrects, dir, {}, layerMemory));
    try { return await rt.runPromise(runProgram(corrects, dir)); } finally { await rt.dispose(); }
  };
  const send = async (input: object, by: object): Promise<Answer> => (await runPromise(theRouter()!({ venture: "kiln", workspace: ws, route: "operations/requests/capacity", action: "write", input, ...by }))) as Answer;
  return { run, send, live: () => read(LIVE), held: () => read(HELD) };
};

test("in a folder the process's new words and sources replace its old ones, and a second run changes nothing", async () => {
  const b = folder({ [LIVE]: RAISED });
  const t = await b.run();
  assert.deepEqual(words(b.live()), NEW);
  assert.equal(t.outcome, "done", t.why);
  await b.run();
  assert.deepEqual(words(b.live()), NEW);
});
test("in a folder an element that joined stays named, with the sources it brought, and a second run changes nothing", async () => {
  const b = folder({ [LIVE]: JOINED });
  const t = await b.run();
  assert.deepEqual(words(b.live()), BOTH);
  assert.equal(t.outcome, "done", t.why);
  await b.run();
  assert.deepEqual(words(b.live()), BOTH);
});
test("a request another process raised is left as it stands", async () => {
  const b = folder({ [LIVE]: { ...RAISED, from: "9.2.2.1" } });
  await b.run();
  assert.deepEqual(words(b.live()), ["9.2.2.1", "Capacity for three orders", ["test-orders/three"]]);
});
test("a correction the gate holds for a person waits in the new words, and the next one replaces it", async () => {
  const b = folder({ [LIVE]: JOINED, "people/people.json": { people: [{ id: "maya", name: "Maya" }] }, "naive.config.json": { gate: { rules: [{ id: "hold", routes: ["operations/requests/[id]"], then: "draft" }] } } });
  const mark = (run: string) => asProgramRun({ actor: "agent", actor_id: "program:4.2.4" }, { run, task: "4.2.4.1.N1", corrects: true });
  assert.equal((await b.send({ ...JOINED, about: "Capacity for five orders" }, mark("run-1"))).ok, true);
  assert.equal((await b.send({ ...JOINED, about: ABOUT, basis: [BASIS] }, mark("run-2"))).ok, true);
  assert.deepEqual(words(b.live()), words(JOINED), "the live request waits for the person's yes");
  assert.deepEqual(words(b.held()), BOTH);
});
test("a caller that says it corrects is not believed: its ask joins as a second ask, and the first words stand", async () => {
  const b = folder({ [LIVE]: RAISED });
  await b.send({ ...RAISED, about: ABOUT, basis: [BASIS] }, { actor_id: "strategy-agent", via: "program", corrects: true });
  assert.deepEqual(words(b.live()), ["4.2.4.2", "Capacity for three orders", ["test-orders/three", BASIS]]);
});

const pg = await startPostgres(), clock = process.env["NAIVE_NOW"];
process.env["NAIVE_NOW"] = "2026-12-01T09:00:00Z";
after(() => { if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock; return pg.stop(); });

/** The same program on Postgres, started with the founder's key, from the request as it stood. */
const onDatabase = async (first: Value) => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "own-request-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "test-business", name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [] })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  try {
    await app.runPromise(Effect.gen(function* () { const r = yield* Records; yield* r.change(yield* r.connect("key-founder"), { type: "request", id: "capacity", base: 0, value: first, reads: [] }); }));
    const services = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | Layer.Success<ReturnType<typeof PgClient.layer>>>());
    const t = await runPromise(onPostgres("key-founder", () => Effect.gen(function* () {
      const { runs } = (yield* Keeper)(dir);
      return yield* runProgram(corrects, dir).pipe(Effect.provide(programLayer(corrects, dir, {}, runs.engine ?? undefined)), runs.within);
    })).pipe(Effect.provideContext(services), Effect.timeout("30 seconds")));
    const versions = await app.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* r.history(yield* r.connect("key-founder"), "request", "capacity"); }));
    return { t, last: versions.at(-1)?.value };
  } finally { await app.dispose(); rmSync(dir, { recursive: true, force: true }); }
};
for (const [name, first, then] of [["the new words and sources replace the old ones", RAISED, NEW], ["an element that joined stays named, with the sources it brought", JOINED, BOTH]] as const)
  test(`on Postgres as in a folder ${name}`, async () => {
    const { t, last } = await onDatabase(first);
    assert.deepEqual(words(last), then, t.why);
    assert.equal(t.outcome, "done", t.why);
  });
