// What a worker, a signing key, a raw source and a time box were given stays so on Postgres as in a business folder, for the founder too:
// a worker's reach never widens and an ended one stays ended, a key is never handed to somebody else, a raw source stays
// as it came, and a time box ends after it starts. The writes are plain SQL sent as naive_app with the founder's own key. The rules are held to what a
// folder says (../../engine/agents/workers.ts, ../../engine/kinds/signing-key.ts and ../../engine/time-box-span.ts).
//   node packages/naive/src/store/postgres/as-given-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { inspect } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { workerWriteRefusal } from "../../engine/agents/workers.ts";
import { signingKeyAdmission, type KeyFacts } from "../../engine/kinds/signing-key.ts";
import { timeBoxSpan } from "../../engine/time-box-span.ts";
import type { Worker } from "../../records/types/records.d.ts";
import { startPostgres } from "./postgres-for-tests.ts";
import { found, makeTables } from "./tables.ts";

const pg = await startPostgres(), db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(found({
  business: { id: "test-business", name: "Test business" }, people: [{ id: "test-founder", name: "Test founder", role: "founder", key: "key-founder", aiKey: "key-ai" }],
  rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));
const app = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }));
after(async () => { await app.dispose(); await pg.stop(); });

type Value = Readonly<Record<string, unknown>>;
type Did = { readonly saved?: object; readonly waits?: string };
const change = (key: string, type: string, id: string, from: number, value: Value): Promise<Did> => app.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.withTransaction(Effect.andThen(
  sql`select * from sign_in(${key}, ${null})`,
  Effect.map(sql<{ did: Did }>`select change(${type}, ${id}, ${from}, ${JSON.stringify({ ...value, id })}::text::json, null, null) as did`, (rows) => rows[0]!.did)))));
/** Whether an act was refused in these words. The driver keeps Postgres's own words under the error it gives. */
const refused = (act: Promise<unknown>, words: RegExp): Promise<void> => assert.rejects(act, (e) => { assert.match(inspect(e, { depth: 8 }), words); return true; });
const saved = async (type: string, id: string, ...values: readonly Value[]): Promise<void> => { for (const [n, v] of values.entries()) assert.ok((await change("key-founder", type, id, n, v)).saved, `version ${n + 1} of ${id} is saved`); };

const AT = "2026-12-01T09:00:00Z", BY = "test-founder";
const asked: Value = { id: "w", role: "builder", mode: "durable", level: 3, sponsor: BY, writes: ["strategy/goals/*"], started_at: AT, status: "proposed", deployed_by: BY };
const active: Value = { ...asked, status: "active", activated_by: BY, activated_at: AT };
const key: Value = { id: "k", holder: { kind: "person", id: BY }, alg: "ed25519", public_key: "test", status: "proposed", proposed_at: AT };
const sprint: Value = { id: "s", kind: "sprint", title: "Test sprint", goal: "Test value", starts: AT, ends: "2026-12-15T09:00:00Z", status: "active", functions: ["strategy"] };

describe("what was given stays", () => {
  test("a worker's reach narrows and never widens, and it keeps what it was deployed as", async () => {
    await saved("worker", "reach", asked, active);
    await refused(change("key-founder", "worker", "reach", 2, { ...active, writes: ["**"] }), /reach's writes never widen: \*\* is not in what it was given/);
    await refused(change("key-founder", "worker", "reach", 2, { ...active, writes: ["strategy/goals/*", "finance/**"] }), /never widen: finance\/\*\*/);
    await refused(change("key-founder", "worker", "reach", 2, { ...active, sponsor: "somebody" }), /reach keeps the sponsor it was deployed with/);
    assert.ok((await change("key-founder", "worker", "reach", 2, { ...active, writes: ["strategy/goals/one"] })).saved);
  });
  test("a worker that ended stays as it ended", async () => {
    const ended = { ...active, status: "ended" };
    await saved("worker", "over", asked, active, ended);
    await refused(change("key-founder", "worker", "over", 3, { ...ended, note: "Test value" }), /over has ended and stays as it ended/);
  });
  test("a signing key is never handed to somebody else, nor given another public key", async () => {
    await saved("signing-key", "held", key);
    await refused(change("key-founder", "signing-key", "held", 1, { ...key, holder: { kind: "person", id: "somebody" } }), /held's holder never changes once written/);
    await refused(change("key-founder", "signing-key", "held", 1, { ...key, public_key: "other" }), /held's public_key never changes once written/);
  });
  test("a signing key is not made active here, because these tables check no signature", async () => {
    const live = { ...key, status: "active", activated: { person: BY, by: "bootstrap", at: AT } };
    await saved("signing-key", "first", key);
    await refused(change("key-founder", "signing-key", "first", 1, live), /first is not made active here: a key signs its activation, and these tables check no signature/);
    await refused(change("key-founder", "signing-key", "straight-in", 0, live), /signing-key does not go from absent to active/);
    assert.ok((await change("key-founder", "signing-key", "first", 1, { ...key, status: "revoked", revoked: { person: BY, by: null, at: AT, why: "Test value" } })).saved);
  });
  test("a role's permissions are not made active here, because these tables hold no limit to measure them by", async () => {
    const drafted = { role: "it-agent", status: "drafted", writes: ["it/**"] }, live = { ...drafted, status: "active", activated_by: BY, activated_at: AT };
    await saved("permission", "it-agent", drafted, { ...drafted, writes: ["it/systems/*"] });
    for (const writes of [[], ["it/systems/*"], ["**"]]) await refused(change("key-founder", "permission", "it-agent", 2, { ...live, writes }), /it-agent's permissions are not made active here: these tables hold neither the reach the role has nor what the founder handed over/);
    await refused(change("key-founder", "permission", "it-agent", 0, live), /./);
  });
  test("the words a person adds to an assistant's draft are judged too", async () => {
    await saved("worker", "drafted", asked, active);
    const { waits } = await change("key-ai", "worker", "drafted", 2, { ...active, writes: ["strategy/goals/one"] });
    assert.ok(waits);
    await refused(app.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => sql.withTransaction(Effect.andThen(sql`select * from sign_in(${"key-founder"}, ${null})`,
      sql`select decide(${waits}, true, null, ${JSON.stringify({ ...active, id: "drafted", writes: ["**"] })}::text::json)`)))), /never widen/);
  });
  test("a raw source is kept as it came, and one text is kept once", async () => {
    const source = { origin: "Test value", url: "https://example.com/a", sha256: "a".repeat(64) };
    await saved("raw-source", "first", source);
    await refused(change("key-founder", "raw-source", "first", 1, { ...source, title: "Test value: other" }), /first is raw and immutable: add a new capture, do not edit this one/);
    await refused(change("key-founder", "raw-source", "second", 0, source), /raw\/sources\/first already holds this text/);
    assert.ok((await change("key-founder", "raw-source", "second", 0, { ...source, sha256: "b".repeat(64) })).saved);
    await saved("idea-dump", "thought", { text: "Test value" });
    await refused(change("key-founder", "idea-dump", "thought", 1, { text: "Test value: other" }), /raw and immutable/);
  });
  test("a time box ends after it starts, and its days are days", async () => {
    await saved("time-box", "fine", sprint);
    for (const ends of ["2026-01-01T09:00:00Z", AT, "soon", undefined]) await refused(change("key-founder", "time-box", "backwards", 0, { ...sprint, ends }), /a time box must end after it starts/);
  });
});

/** The refusals of the tables, asked of the rule itself so that every pair can be tried. */
const inTables = async (type: string, pairs: readonly (readonly [Value | null, Value])[]): Promise<readonly (string | null)[]> => {
  const rows = await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql`
    select not_as_given(${type}, p -> 1 ->> 'id', nullif(p -> 0, 'null'), p -> 1) as why from jsonb_array_elements(${JSON.stringify(pairs)}::text::jsonb) with ordinality x(p, n) order by n`)) as readonly { readonly why: string | null }[];
  return rows.map((r) => r.why);
};
/** Each example beside itself with each field left out or changed, which is where the folder's rule reads fields. */
const pairsOf = (examples: readonly Value[], more: (v: Value) => readonly Value[] = () => []): readonly (readonly [Value, Value])[] => examples.flatMap((was) =>
  [was, ...more(was), ...Object.keys(was).filter((k) => k !== "id" && k !== "status").flatMap((k) => [Object.fromEntries(Object.entries(was).filter(([f]) => f !== k)), { ...was, [k]: Array.isArray(was[k]) ? [] : "Test value: other" }])].map((now) => [was, now] as const));
const agree = (pairs: readonly (readonly [Value | null, Value])[], tables: readonly (string | null)[], folder: (was: Value | null, now: Value) => string | null): void => {
  const apart = pairs.flatMap(([was, now], n) => (folder(was, now) === tables[n] ? [] : [{ was, now, folder: folder(was, now), tables: tables[n] }]));
  assert.deepEqual(apart.slice(0, 2), [], `${apart.length} of ${pairs.length} writes are judged another way than in a folder`);
};
describe("the tables and a business folder give one answer, in the same words", () => {
  const globs = ["**", "*", "strategy/**", "strategy/*", "strategy/goals/*", "strategy/goals/**", "strategy/goals/one", "strategy/goals/one/two", "strategy/goals.x", "strategy", "finance/*", "a+b/*", "a+b/c", "aab/c"];
  test("for a worker, over every pair of reaches", async () => {
    const pairs = [...globs.flatMap((from) => globs.map((to) => [{ ...active, writes: [from, "finance/spend"] }, { ...active, writes: [to] }] as const)), ...pairsOf([asked, active, { ...active, status: "suspended" }, { ...active, status: "ended" }])];
    agree(pairs, await inTables("worker", pairs), (was, now) => workerWriteRefusal({ stored: was as unknown as Worker, input: now as unknown as Worker, person: true, by: BY }));
  });
  test("for a signing key whose status stays", async () => {
    const pairs = pairsOf([key, { ...key, status: "active", activated: { person: BY, by: "bootstrap" }, expires: AT }, { ...key, status: "revoked", revoked: { person: BY, why: "Test value" } }]);
    agree(pairs, await inTables("signing-key", pairs), (was, now) => { const said = signingKeyAdmission(was, now, { kind: "person", id: BY } as never, { identity: { keys: [], roots: [] }, signed: null } as unknown as KeyFacts); return said.then === "pass" ? null : said.why; });
  });
  test("for a time box", async () => {
    const days = [AT, "2026-12-15", "2026-12-01", "2026-12-01T09:00:00+02:00", "soon", "", null, 5], pairs = days.flatMap((starts) => days.map((ends) => [null, { ...sprint, starts, ends }] as const));
    agree(pairs, await inTables("time-box", pairs), (_was, now) => timeBoxSpan(now["starts"], now["ends"]));
  });
});
