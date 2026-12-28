// A decision a person settles in a run is signed on Postgres as it is on the business's files (./postgres-keeper.ts,
// `signed` in ../decisions.ts): who decided, when, in which phase, whose words it is, and the exact content of each record
// its reasons cite. What a signature proves on files it proves here too, so what cannot be proved is refused by name.
//   node packages/naive/src/engine/program/signed-on-postgres-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { Competitor } from "../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import type { DecisionRecord as Decision, Venture } from "../../records/types/records.d.ts";
import { makeJobTables } from "../../store/postgres/jobs.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive, type Value } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { create, modify, placeOf } from "./acts.ts";
import { Keeper } from "./keeper.ts";
import { onPostgres } from "./postgres-keeper.ts";
import { activity, every, has, process as program, task } from "./program.ts";
import { programLayer, runProgram, type RunTrace, type Said } from "./run.ts";

// The router is reached by path, as held-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const DAY = "2026-12-01T09:00:00Z", FOUNDER = "test-founder", ID = "d-price";
const RIVAL = { id: "test-rival", name: "Test rival" }, RIVAL_FILE = "competitors/test-rival.json";
const VENTURE = { id: "test-business", name: "Test business", parent: null, phase: "discovery", owner: "self", status: "active", layers: { purpose: false, knowledge: false, operations: false, evidence: false } } as unknown as Venture;
const textOf = (v: unknown): string => `${JSON.stringify(v, null, 2)}\n`;
const sha = (s: string): string => createHash("sha256").update(s).digest("hex");

/** Everything the run said. */
const told = (t: RunTrace): string => [t.why, ...t.lines.map((l) => l.note)].join("\n");

type Cites = readonly string[];
/** One activity: code drafts an open decision, and a person settles it. */
const deciding = (cites: Cites, ends: "decided" | "withdrawn" = "decided") => program({ id: "4.2.4", level: 3 }, {
  maxTries: 1,
  activities: {
    "4.2.4.1": activity({ title: "Settle the price", entry: has(placeOf(Competitor)), exit: every(placeOf(DecisionRecord), "is settled", (r) => (r.value.status === ends ? null : `still ${String(r.value.status)}`)), tasks: {
      "4.2.4.1.N1": task.code.compute({ title: "Draft it", act: create(DecisionRecord), reads: [], compute: () => [{ id: ID, value: {
        id: ID, question: "Test value: what do we charge?", status: "open", answer: "Test value: ten a month", provenance: { drafted_by: { kind: "agent", id: "test-agent" } },
        reasons: [{ claim: "Test value: the rival charges twelve", kind: "for", citations: cites.map((ref) => ({ ref })) }],
      } }] }),
      "4.2.4.1.N2": task.person({
        title: "Settle it", act: modify(DecisionRecord, ["status", "answer"]), reads: [DecisionRecord], asks: { id: "settle", text: "Is this the price?" },
        fill: [], mayFill: ["answer"], only: (r) => r.value.status === "open", confirm: () => ({ status: ends }),
      }),
    } }),
  },
});
type Left = { readonly trace: RunTrace; readonly decision: Decision | undefined };
type How = { readonly cites?: Cites; readonly ends?: "decided" | "withdrawn"; readonly said?: Said; readonly phase?: boolean; readonly key?: "founder" | "ai"; readonly by?: string; readonly between?: Value };

const onFiles = async ({ cites = [], ends, said = { answer: "confirm" }, by = FOUNDER }: How): Promise<Left> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-signed-")), keep = (at: string, v: unknown) => { const f = ventureFile(dir, at); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, textOf(v)); };
  writeFileSync(join(dir, "venture.json"), textOf(VENTURE));
  keep("people/people.json", { venture: "test-business", mode: "solo", people: [{ id: FOUNDER, name: FOUNDER, role: "founder" }], updated: "2026-12-01" });
  keep(RIVAL_FILE, RIVAL);
  const p = deciding(cites, ends), rt = ManagedRuntime.make(programLayer(p, dir, {}, layerMemory));
  try {
    const asked = await rt.runPromise(runProgram(p, dir));
    const trace = await rt.runPromise(runProgram(p, dir, { answer: { run: asked.run!, wait: String(asked.waitsOn), by, ...said } }));
    return { trace, decision: JSON.parse(readFileSync(ventureFile(dir, `decisions/${ID}.decision.json`), "utf8")) as Decision };
  } finally { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); }
};

const pg = await startPostgres(), clock = process.env["NAIVE_NOW"];
process.env["NAIVE_NOW"] = DAY;
after(() => { if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock; return pg.stop(); });

/** A business of its own in a database of its own, with the records the case needs. */
const business = async ({ phase = true }: How) => {
  const db = await pg.database(), dir = mkdtempSync(join(tmpdir(), "naive-signed-pg-"));
  writeFileSync(join(dir, "naive.config.json"), "{}");
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({
    business: { id: "test-business", name: "Test business" }, people: [{ id: FOUNDER, name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" }],
    rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  await Effect.runPromise(makeJobTables(Redacted.make(pg.url("owner", db))));
  process.env["NAIVE_JOBS_URL"] = pg.url("naive_jobs", db);
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  const services = await app.runPromise(Effect.context<Layer.Success<typeof RecordsLive> | Layer.Success<ReturnType<typeof PgClient.layer>>>());
  const as = <A, E>(key: string, work: (_r: typeof Records.Service, _who: Effect.Success<ReturnType<typeof Records.Service["connect"]>>) => Effect.Effect<A, E>) =>
    app.runPromise(Effect.gen(function* () { const r = yield* Records; return yield* work(r, yield* r.connect(key)); }));
  const keep = (type: string, id: string, value: Value, base = 0, key = "key-founder") => as(key, (r, who) => r.change(who, { type, id, base, value, reads: [] }));
  await keep("competitor", RIVAL.id, RIVAL);
  if (phase) await keep("venture", "test-business", VENTURE as unknown as Value);
  const go = (p: ReturnType<typeof deciding>, key: string, answer?: Parameters<typeof runProgram>[2]) => runPromise(onPostgres(key, () => Effect.gen(function* () {
    const { runs } = (yield* Keeper)(dir);
    return yield* runProgram(p, dir, answer).pipe(Effect.provide(programLayer(p, dir, {}, runs.engine ?? undefined)), runs.within);
  })).pipe(Effect.provideContext(services), Effect.timeout("30 seconds")));
  const decision = async () => (await as("key-founder", (r, who) => r.list(who, "decision-record"))).find((k) => k.id === ID);
  /** Writes one decision straight through the keeper, as a run or as the person who answers it. */
  const writes = (value: Value, person?: string) => runPromise(onPostgres("key-founder", () => Effect.flatMap(Keeper, (k) =>
    k(dir).write({ run: "00000000-0000-0000-0000-000000000001", task: "4.2.4.1.N1", actor: "program:4.2.4", ...(person ? { person } : {}) }, placeOf(DecisionRecord), { id: ID, value }, [], []))).pipe(Effect.provideContext(services)));
  return { keep, go, writes, decision, stop: async () => { await app.dispose(); rmSync(dir, { recursive: true, force: true }); } };
};
const onTables = async (how: How): Promise<Left & { readonly via: string | null | undefined }> => {
  const { cites = [], ends, said = { answer: "confirm" }, key = "founder", by = FOUNDER, between } = how, b = await business(how), p = deciding(cites, ends);
  try {
    const asked = await b.go(p, "key-founder");
    assert.equal(asked.outcome, "waiting", asked.why);
    if (between) await b.keep("competitor", RIVAL.id, between, 1);
    const trace = await b.go(p, `key-${key}`, { answer: { run: asked.run!, wait: String(asked.waitsOn), by, ...said } }).catch((e: unknown): RunTrace => ({ ...asked, why: String(e) }));
    const d = await b.decision();
    return { trace, decision: d?.value as Decision | undefined, via: d?.via };
  } finally { await b.stop(); }
};

describe("a decision a person settles is signed on Postgres as on files", () => {
  test("a yes to the drafted words carries who, when, the phase, whose words, and each cited record as it was", async () => {
    const how = { cites: [RIVAL_FILE, "d-earlier"] }, files = await onFiles(how), tables = await onTables(how);
    assert.equal(tables.trace.outcome, files.trace.outcome, tables.trace.why);
    assert.deepEqual(tables.decision, files.decision);
    const pv = tables.decision?.provenance;
    assert.deepEqual({ ...pv, reasons: undefined }, { drafted_by: { kind: "agent", id: "test-agent" }, approved_by: FOUNDER, approved_at: DAY, phase: "discovery", wording: "approved", via: "program", reasons: undefined });
    assert.deepEqual(pv?.reasons?.[0]?.citations, [{ ref: RIVAL_FILE, version: sha(textOf(RIVAL)) }, { ref: "d-earlier" }]);
    assert.equal(tables.via, null, "the version is the person's own, not a run's");
  });

  test("words the person changed are signed as changed", async () => {
    const how = { said: { answer: "confirm", fill: { answer: "Test value: eleven a month" } } } as const, files = await onFiles(how), tables = await onTables(how);
    assert.equal(tables.decision?.provenance?.wording, "changed", tables.trace.why);
    assert.deepEqual(tables.decision, files.decision);
  });

  test("a withdrawal carries who withdrew it and when, and needs no phase", async () => {
    const files = await onFiles({ ends: "withdrawn" }), tables = await onTables({ ends: "withdrawn", phase: false });
    assert.equal(tables.decision?.withdrawn_by, FOUNDER, tables.trace.why);
    assert.deepEqual(tables.decision, files.decision);
  });

  test("a cited record is frozen as it stands when the person answers, not when it was drafted", async () => {
    const now = { ...RIVAL, name: "Test rival, renamed" }, { decision, trace } = await onTables({ cites: [RIVAL_FILE], between: now });
    assert.equal(decision?.provenance?.reasons?.[0]?.citations?.[0]?.version, sha(textOf(now)), trace.why);
  });

  test("with no phase held for the business nothing is signed, and the decision stays open", async () => {
    const { decision, trace } = await onTables({ phase: false });
    assert.match(told(trace), /phase/);
    assert.equal(decision?.status, "open");
    assert.equal(decision?.provenance?.approved_by, undefined);
  });

  test("a reason that cites a file Postgres does not keep is refused by name, never signed without it", async () => {
    const { decision, trace } = await onTables({ cites: ["raw/sources/test-source/text.md"] });
    assert.match(told(trace), /raw\/sources\/test-source\/text\.md/);
    assert.equal(decision?.status, "open");
  });

  test("a cited record that is gone is signed without a version, as on files", async () => {
    const how = { cites: ["competitors/test-gone.json"] }, files = await onFiles(how), tables = await onTables(how);
    assert.equal(tables.decision?.status, "decided", tables.trace.why);
    assert.deepEqual(tables.decision, files.decision);
  });

  for (const [who, how] of [["an assistant with its own key", { key: "ai" }], ["somebody else's name", { by: "test-other" }]] as const) test(`${who} signs nothing`, async () => {
    const { decision } = await onTables(how);
    assert.equal(decision?.status, "open");
    assert.equal(decision?.provenance?.approved_by, undefined);
  });

  const open: Value = { id: ID, question: "Test value: what do we charge?", status: "open", answer: "Test value: ten a month", provenance: { drafted_by: { kind: "agent", id: "test-agent" } } };
  const settled: Value = { ...open, status: "decided", provenance: { drafted_by: { kind: "agent", id: "test-agent" }, approved_by: FOUNDER, approved_at: DAY, phase: "discovery" } };
  for (const [what, before, value] of [
    ["a new decision", null, settled], ["an open one", open, settled], ["one that only names who approved it", open, { ...open, provenance: settled["provenance"] }],
  ] as const) test(`what a run settles under a person's name waits for them: ${what}`, async () => {
    const b = await business({});
    try {
      if (before) await b.keep("decision-record", ID, before);
      const did = await b.writes(value);
      assert.equal(did.ok && did.held, true, JSON.stringify(did));
      assert.deepEqual((await b.decision())?.value, before ?? undefined);
    } finally { await b.stop(); }
  });

  test("a person cannot settle a decision that was withdrawn, as on files", async () => {
    const b = await business({}), gone = { ...open, status: "withdrawn", withdrawn_by: FOUNDER, withdrawn_at: DAY };
    try {
      await b.keep("decision-record", ID, gone);
      assert.equal((await b.writes(settled, FOUNDER)).ok, false);
      assert.deepEqual((await b.decision())?.value, gone);
    } finally { await b.stop(); }
  });
});
