// A function's process on Postgres (process.ts): one test for each kind of step, each on a database of its own.
// The business is Magnanimity, our own. Nothing in these records was decided there: every record, person and
// program below is test data, named so, and stands only so that a step has something to run on.
//   node packages/naive/src/store/postgres/process-test.ts    (needs a Postgres whose owner is NAIVE_TEST_OWNER_URL)
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { PgClient } from "@effect/sql-pg";
import { Config, ConfigProvider, Effect, Layer, ManagedRuntime } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { activity, every, has, process as processOf, type Program, type ProgramDef, task } from "../../engine/program/program.ts";
import { SourceReaderFake } from "../../engine/program/sources.ts";
import { next } from "./process.ts";
import { Records, RecordsLive, type Session, type Value } from "./records.ts";
import { type Can, found, makeTables } from "./tables.ts";

const OWNER = process.env.NAIVE_TEST_OWNER_URL ?? "postgres://slice:slice@127.0.0.1/postgres";
const TODAY = "2026-12-24";
const opened: (() => Promise<void>)[] = [];
after(async () => { for (const close of opened.toReversed()) await close(); });

const pg = (url: string) => PgClient.layerConfig({ url: Config.Redacted("URL") }).pipe(Layer.provide(ConfigProvider.layer(ConfigProvider.fromUnknown({ URL: url }))));
let made = 0;
/** A new database with Magnanimity in it and three test people: an owner, an operator with an AI, and an investor who may read one type. */
const magnanimity = async (o: { readonly gated?: readonly string[]; readonly rights?: Readonly<Record<string, readonly Can[]>> } = {}) => {
  const name = `naive_process_${process.pid}_${++made}`, at = (user: string) => { const u = new URL(OWNER); u.pathname = `/${name}`; if (user) { u.username = "naive_app"; u.password = "local"; } return u.href; };
  const root = ManagedRuntime.make(pg(OWNER));
  const run = (text: string) => root.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.unsafe(text)));
  await run(`create database ${name}`);
  opened.push(async () => { await run(`drop database ${name} with (force)`); await root.dispose(); });
  const owner = ManagedRuntime.make(Layer.merge(pg(at("")), NodeFs));
  await owner.runPromise(makeTables.pipe(Effect.andThen(found({
    business: { id: "magnanimity", name: "Magnanimity" },
    people: [...["owner", "operator", "investor"].map((role) => ({ id: `test-${role}`, name: `Test ${role}`, role, key: `test-${role}`, aiKey: `test-${role}-ai` }))],
    rights: { owner: { "*": ["read", "write", "approve"] }, operator: { "*": ["read", "write"] }, investor: o.rights ?? { goal: ["read"] } }, gated: o.gated ?? [],
  }))));
  await owner.dispose();
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(pg(at("app"))), Layer.merge(SourceReaderFake({}))));
  opened.push(() => app.dispose());
  const who = (person: string, via: string | null = null): Session => ({ business: "magnanimity", person, via });
  const records = await app.runPromise(Records);
  return {
    owner: who("test-owner"), operator: who("test-operator"), ai: who("test-operator", "their AI"), investorAi: who("test-investor", "their AI"), records,
    go: <A, E>(work: Effect.Effect<A, E, "naive/Records" | "naive/SourceReader" | SqlClient.SqlClient>) => app.runPromise(work),
    /** Runs it and gives the message it was refused with. */
    refused: (work: Effect.Effect<unknown, { readonly message: string }, "naive/Records" | "naive/SourceReader" | SqlClient.SqlClient>) => app.runPromise(work.pipe(Effect.flip, Effect.map((e) => e.message))),
    put: (type: string, id: string, value: Value, by: Session = who("test-owner")) => app.runPromise(Effect.gen(function* () {
      const n = (yield* records.list(by, type)).find((k) => k.id === id)?.n ?? 0;
      return yield* records.change(by, { type, id, base: n, value, reads: [] });
    })),
    all: (type: string) => app.runPromise(records.list(who("test-owner"), type)),
    one: async (type: string, id: string) => (await app.runPromise(records.list(who("test-owner"), type))).find((k) => k.id === id)?.value,
  };
};
const program = (def: ProgramDef, id = "6.9.9"): Program => processOf({ id, level: 3 }, def);
const CASES = "support/cases";
const supportCase = (id: string, more: Value = {}): Value => ({ id, channel: "email", kind: "question", summary: `Test data: question ${id}`, opened: "2026-12-20", status: "new", ...more });

const takeOn = program({ activities: { "6.9.9.1": activity({
  title: "Take on a case", entry: has(CASES), exit: every(CASES, "is taken on", (r) => (r.value.status === "open" ? null : "nobody took it on")),
  tasks: { "6.9.9.1.N1": task.person({ title: "Take it on", reads: [CASES], writes: CASES, asks: { id: "take-on", text: "Take this case on?" }, confirm: { status: "open" }, only: (r) => r.value.status === "new" }) },
}) } });

test("an AI that goes on with a process never gives the yes a person was asked for", async () => {
  const b = await magnanimity();
  await b.put("support-case", "c1", supportCase("c1"));
  const v = await b.go(next(takeOn, b.ai, TODAY));
  assert.equal(v.next.do, "wait for a person");
  assert.equal((await b.one("support-case", "c1"))?.status, "new");
});

test("a no to a person's question stands, and the same question is not asked again", async () => {
  const b = await magnanimity({ gated: ["support-case"] });
  const c = await b.put("support-case", "c1", supportCase("c1"));
  if ("waits" in c) await b.go(b.records.decide(b.operator, c.waits, true).pipe(Effect.ignore));
  const v = await b.go(next(takeOn, b.ai, TODAY));
  assert.ok(v.next.do === "wait for a person");
  await b.go(b.records.decide(b.owner, v.next.drafts[0]!.draft, false, "test reason"));
  const after = await b.go(next(takeOn, b.ai, TODAY));
  assert.equal(after.next.do, "nothing");
  assert.match(after.next.why, /test-owner said no to c1: test reason/);
});
