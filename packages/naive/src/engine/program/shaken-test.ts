// What a record was written from may change under it. A program sees that on the record (`shaken`), on a folder through the
// real router and on a real Postgres, and writes it again. What must hold: only a record the write was worked out from
// counts, a record written again is no longer shaken, and what a person's yes put live rests on what its draft was written from.
//   node packages/naive/src/engine/program/shaken-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { NodeFs } from "../../core/effect/fs.ts";
import { runPromise } from "../../core/effect/run.ts";
import { VentureLayer } from "../../core/effect/runtime.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { Goal } from "../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../records/types/knowledge-article.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { versionOf } from "../../store/records.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeTables } from "../../store/postgres/tables.ts";
import { create, modify, placeOf } from "./acts.ts";
import { folderKeeper } from "./folder-keeper.ts";
import type { Writer } from "./keeper.ts";
import { postgresKeeper } from "./postgres-keeper.ts";
import { activity, has, process, task, type Facts, type Rec } from "./program.ts";
import { programLayer, runProgram } from "./run.ts";

// The router is reached by path, as door-migration-test.ts reaches it, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

const REQUESTS = placeOf(Request), GOALS = placeOf(Goal), ARTICLES = placeOf(KnowledgeArticle);
const goal = (statement: string) => ({ id: "more-bread", statement, status: "active", kind: "venture", owner: "founder" });
const mine = (f: Facts): Rec | undefined => f.records.get(REQUESTS)?.find((r) => r.id === "wants-metric-bread");
const written = (f: Facts): boolean => { const r = mine(f); return r !== undefined && r.shaken === undefined; };
/** Asks for a measure from a goal, and writes the open request again when the goal has changed. */
const program = process({ id: "13.5.2", level: 3 }, {
  maxTries: 1,
  activities: { "13.5.2.1": activity({ title: "Ask", renews: true, entry: has(GOALS), exit: { says: "the request fits the goal", reads: [REQUESTS], check: (f) => (written(f) ? { ok: true, why: "it does" } : { ok: false, why: `shaken by ${mine(f)?.shaken?.join(", ")}` }) }, tasks: {
    "13.5.2.1.N1": task.code.compute({ title: "Ask", act: create(Request), reads: [Goal], mayRead: [Request, KnowledgeArticle], compute: (f) => (mine(f) ? [] : [{ id: "wants-metric-bread", value: { id: "wants-metric-bread", wants: "metric", about: String(f.records.get(GOALS)?.[0]?.value["statement"]), from: "13.5.2.1", status: "requested" } }]) }),
    "13.5.2.1.N2": task.code.compute({ title: "Ask again", act: modify(Request, ["about"]), reads: [Goal], mayRead: [Request], compute: (f) => { const r = mine(f); return r?.shaken ? [{ id: r.id, value: { ...r.value, about: String(f.records.get(GOALS)?.[0]?.value["statement"]) } }] : []; } }),
  } }) },
});
const business = () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-shaken-")), at = (rel: string) => join(dir, rel);
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(at(rel)), { recursive: true }); writeFileSync(at(rel), JSON.stringify(v)); };
  put("venture.json", { id: "test-shop", name: "Test shop", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(`${GOALS}/more-bread.json`, goal("Bake more bread"));
  const rt = ManagedRuntime.make(programLayer(program, dir, { model: ModelFake(() => { throw new Error("no model is asked"); }) }, layerMemory));
  return { put, run: () => rt.runPromise(runProgram(program, dir)), about: () => (existsSync(at(`${REQUESTS}/wants-metric-bread.json`)) ? (JSON.parse(readFileSync(at(`${REQUESTS}/wants-metric-bread.json`), "utf8")) as { about: string }).about : null), log: () => readFileSync(at("provenance.jsonl"), "utf8").trim().split("\n").length, end: async () => { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); } };
};

test("a record is written again when what it was written from changes, and only then", async () => {
  const b = business();
  assert.equal((await b.run()).outcome, "done");
  assert.equal(b.about(), "Bake more bread");
  const lines = b.log();
  assert.equal((await b.run()).outcome, "done");
  assert.equal(b.log(), lines, "nothing changed, so nothing is written");
  b.put(`${GOALS}/more-bread.json`, goal("Bake better bread"));
  assert.equal((await b.run()).outcome, "done");
  assert.equal(b.about(), "Bake better bread");
  const after = b.log();
  assert.equal((await b.run()).outcome, "done");
  assert.equal(b.log(), after, "it was written from the goal as it stands, so it is not shaken any more");
  b.put(`${GOALS}/more-bread.json`, { ...goal("Bake better bread"), owner: "test-baker" });
  assert.equal((await b.run()).outcome, "done", "drawn up again it says the same, so the run is not stuck on it");
  assert.equal(b.log(), after, "and nothing is written twice");
  await b.end();
});

test("a record it was not written from says nothing, though the program reads that type", async () => {
  const b = business();
  await b.run();
  const lines = b.log();
  b.put(`${ARTICLES}/how.json`, { id: "how", title: "How", issue: "It stops", resolution: "Start it", status: "in-review", audience: "customer" });
  assert.equal((await b.run()).outcome, "done");
  assert.equal(b.log(), lines);
  await b.end();
});

test("what a person's yes put live rests on what its draft was written from, and a record that is gone counts as changed", async () => {
  const dir = mkdtempSync(join(tmpdir(), "naive-shaken-")), put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), typeof v === "string" ? v : JSON.stringify(v)); };
  const live = `${REQUESTS}/wants-metric-bread.json`, draft = `_drafts/${live.replaceAll("/", "__")}.draft`, from = `${GOALS}/more-bread.json`;
  put("venture.json", { id: "test-shop", name: "Test shop" });
  put(live, { id: "wants-metric-bread", wants: "metric", about: "Bake more bread", from: "13.5.2.1", status: "requested" });
  put(from, goal("Bake more bread"));
  put("provenance.jsonl", [{ entity: draft, activity: "draft", derived_from: [`${from}@${versionOf(goal("Bake more bread"))}`] }, { entity: live, activity: "accept", derived_from: [draft] }].map((l) => JSON.stringify(l)).join("\n"));
  const shaken = async () => [...await runPromise(folderKeeper(dir).shaken(REQUESTS, [GOALS]))];
  assert.deepEqual(await shaken(), []);
  put(from, goal("Bake better bread"));
  assert.deepEqual(await shaken(), [["wants-metric-bread", [`${GOALS}/more-bread`]]]);
  rmSync(join(dir, from));
  assert.deepEqual(await shaken(), [["wants-metric-bread", [`${GOALS}/more-bread`]]]);
  rmSync(dir, { recursive: true, force: true });
});

const pg = await startPostgres();
after(() => { pg.stop(); });
test("on Postgres it is the version each write rests on that says so", async () => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(found({ business: { id: "test-shop", name: "Test shop" }, rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [], people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "test-key-founder" }] })), Effect.provide(NodeFs)));
  const rt = ManagedRuntime.make(Layer.merge(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))), VentureLayer(tmpdir())));
  try {
    const seen = await rt.runPromise(Effect.gen(function* () {
      const records = yield* Records, who = yield* records.connect("test-key-founder"), keeper = postgresKeeper(records, yield* SqlClient.SqlClient, who, null);
      const by: Writer = { run: "r1", task: "13.5.2.1.N1", actor: "capabilities-agent" }, asks = (about: string): Rec => ({ id: "wants-metric-bread", value: { id: "wants-metric-bread", wants: "metric", about, from: "13.5.2.1", status: "requested" } });
      const from = Effect.fnUntraced(function* (...places: readonly string[]) {
        return (yield* Effect.forEach(places, (p) => Effect.map(keeper.read(p), (rs) => rs.map((r) => `${p}/${r.id}@${versionOf(r.value)}`)))).flat();
      });
      const shaken = Effect.map(keeper.shaken(REQUESTS, [GOALS]), (m) => [...m]);
      const save = (base: number, statement: string) => records.change(who, { type: "goal", id: "more-bread", base, value: goal(statement), reads: [] });
      yield* save(0, "Bake more bread");
      const wrote = [yield* keeper.write(by, REQUESTS, asks("Bake more bread"), yield* from(GOALS), [])];
      const first = yield* shaken;
      yield* save(1, "Bake better bread");
      const second = yield* shaken;
      wrote.push(yield* keeper.write(by, REQUESTS, asks("Bake better bread"), yield* from(GOALS, REQUESTS), []));
      return { wrote, first, second, third: yield* shaken };
    }).pipe(Effect.orDie));
    assert.deepEqual(seen, { wrote: [{ ok: true }, { ok: true }], first: [], second: [["wants-metric-bread", [`${GOALS}/more-bread`]]], third: [] });
  } finally { await rt.dispose(); }
});
