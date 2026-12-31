// What a person did is a person's to say on Postgres too: an assistant, or a program that speaks for somebody, that fills or
// changes a field the schema marks as a person's act (x-person-act, records/person-acts.ts) writes a draft that waits, as on
// the business's files (EE-683). The writes are plain SQL sent as naive_app, past all of our own code, and every marked field
// of every record type is held to the answer the files' door gives.
//   node packages/naive/src/store/postgres/person-acts-test.ts
// It needs a Postgres it may make databases on, at NAIVE_OWNER_URL. With none it starts one of its own, and removes it.
import { after, describe, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { heldTypes } from "../../../importers/person-moves.ts";
import { readSchema, listSchemas } from "../../records/index.ts";
import { claimsPersonAct, personActMarks, type PersonActMark } from "../../records/person-acts.ts";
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
type Did = { readonly saved?: object; readonly waits?: string; readonly unchanged?: object };
/** Plain SQL as whoever holds the key, with a name for the program that speaks when one does. */
const as = <A,>(key: string, via: string | null, ask: (sql: SqlClient.SqlClient) => Effect.Effect<A, unknown>): Promise<A> => app.runPromise(Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient;
  return yield* sql.withTransaction(Effect.andThen(sql`select * from sign_in(${key}, ${via})`, ask(sql)));
}));
const change = (key: string, type: string, id: string, from: number, value: Value, via: string | null = null): Promise<Did> =>
  as(key, via, (sql) => Effect.map(sql<{ did: Did }>`select change(${type}, ${id}, ${from}, ${JSON.stringify(value)}::text::json, null, null) as did`, (rows) => rows[0]!.did));
const live = (type: string, id: string): Promise<Value | undefined> =>
  as("key-founder", null, (sql) => Effect.map(sql<{ value: Value }>`select value from version where type = ${type} and id = ${id} order by n desc limit 1`, (rows) => rows[0]?.value));
const yes = (draft: string): Promise<unknown> => as("key-founder", null, (sql) => sql`select decide(${draft}::uuid, true, 'Test value: yes')`);

let made = 0;
/** What becomes of a write over a record a person left like `was`, by the assistant's own key and by a program that speaks for the founder. */
const tries = async (type: string, was: Value | null, now: Value): Promise<string> => {
  const seen = new Set<string>();
  for (const via of [null, "program:4.2.4"]) {
    const id = `test-${++made}`;
    if (was) assert.ok((await change("key-founder", type, id, 0, { ...was, id })).saved, "the person's own write is live");
    const did = await change(via ? "key-founder" : "key-ai", type, id, was ? 1 : 0, { ...now, id }, via);
    if (did.waits) assert.deepEqual(await live(type, id), was ? { ...was, id } : undefined, "what waits changed nothing");
    seen.add(did.waits ? "waits" : "live");
  }
  return [...seen].join(" and ");
};

const count = { place: "Test shelf", lines: [{ item: "test-item", counted: 4 }] };
const before = { version: "1", approved_by: "test-founder" };
const pages = (...entries: readonly Value[]): Value => ({ entries });

describe("what a person did waits for a person", () => {
  for (const [what, type, was, now] of [
    ["a new stock count that names who counted", "stock-count", null, { ...count, counted_by: "test-founder" }],
    ["a stock count that names who counted, where none was named", "stock-count", count, { ...count, counted_by: "test-founder" }],
    ["another name under a count", "stock-count", { ...count, counted_by: "test-founder" }, { ...count, counted_by: "test-other" }],
    ["who approved an earlier version of a page, a list inside a list", "publications", pages({ id: "a" }), pages({ id: "a", previous: [before] })],
    ["that approval copied to another page", "publications", pages({ id: "a", previous: [before] }, { id: "b" }), pages({ id: "a", previous: [before] }, { id: "b", previous: [before] })],
    ["a page reworded under an approval", "publications", pages({ id: "a", title: "Test page", approved_by: "test-founder" }), pages({ id: "a", title: "Test page, changed", approved_by: "test-founder" })],
  ] as const) test(what, async () => { assert.equal(await tries(type, was, now), "waits"); });

  test("once a person says yes to it, the record holds it", async () => {
    const id = `test-${++made}`, said = { ...count, counted_by: "test-founder", id };
    const did = await change("key-ai", "stock-count", id, 0, said);
    assert.ok(did.waits);
    await yes(did.waits);
    assert.deepEqual(await live("stock-count", id), said);
  });
});

describe("what says nothing about a person is live at once, as before", () => {
  for (const [what, type, was, now] of [
    ["a count that names nobody", "stock-count", null, count],
    ["an empty name", "stock-count", count, { ...count, counted_by: "" }],
    ["another field beside a name a person wrote", "stock-count", { ...count, counted_by: "test-founder" }, { ...count, counted_by: "test-founder", place: "Test shelf 2" }],
    ["a name taken away", "stock-count", { ...count, counted_by: "test-founder" }, count],
    ["a new page beside an approved one", "publications", pages({ id: "a", previous: [before] }), pages({ id: "a", previous: [before] }, { id: "b" })],
  ] as const) test(what, async () => { assert.equal(await tries(type, was, now), "live"); });

  test("a person writes it themselves", async () => {
    assert.ok((await change("key-founder", "stock-count", `test-${++made}`, 0, { ...count, counted_by: "test-founder" })).saved);
  });
});

/** A record in which only this field is filled. Each list on the way holds one entry with a name beside it. */
const holding = (at: readonly string[], value: unknown, beside: string): unknown => {
  const [key, ...rest] = at;
  if (key === undefined) return value;
  const inner = holding(rest, value, beside);
  if (key === "[]") return [typeof inner === "object" && inner !== null && !Array.isArray(inner) ? { test_beside: beside, ...inner } : inner];
  return { [key]: inner };
};

test("every marked field of every record type gets the answer the files' door gives", async () => {
  const cases: { type: string; what: string; was: string | null; now: string; files: boolean }[] = [];
  let marks = 0;
  for (const type of listSchemas().map((f) => f.replace(".schema.json", ""))) {
    const schema = readSchema(type);
    if (JSON.stringify(schema).includes('"x-person-act"')) assert.ok(personActMarks(schema).length > 0, `${type} marks a field and the tables are told of none`);
    const told: object | undefined = heldTypes([type])[0];
    assert.deepEqual(told && "acts" in told ? told.acts : [], personActMarks(schema), `${type}: what the tables are told is what the schema marks`);
    for (const { at, unless } of personActMarks(schema) as readonly PersonActMark[]) {
      marks++;
      const one = holding(at, "test-one", "a"), other = holding(at, "test-other", "a"), moved = holding(at, "test-one", "b"), blank = holding(at, "", "a");
      for (const [what, was, now] of [
        ["new", null, one], ["filled", {}, one], ["the same", one, one], ["another", one, other], ["the entry beside it", one, moved], ["emptied", one, blank], ["taken away", one, {}],
        ...(unless ?? []).map((word) => ["set by Naive", {}, holding(at, word, "a")] as const),
      ] as const) cases.push({ type, what: `${type} ${at.join(".")}: ${what}`, was: was === null ? null : JSON.stringify(was), now: JSON.stringify(now), files: claimsPersonAct(schema, was, now) !== null });
    }
  }
  assert.ok(marks > 0, "some fields are marked");
  assert.ok(cases.some((c) => c.files) && cases.some((c) => !c.files), "the files' door gives both answers");
  const said = (await pg.sql(db, Effect.flatMap(SqlClient.SqlClient, (sql) => sql`
    select c.nth::int, claims_act(c.v ->> 'type', (c.v ->> 'was')::jsonb, (c.v ->> 'now')::jsonb) as tables
    from jsonb_array_elements(${JSON.stringify(cases)}::text::jsonb) with ordinality c(v, nth) order by c.nth`))) as readonly { readonly nth: number; readonly tables: boolean }[];
  assert.deepEqual(said.filter((r) => r.tables !== cases[r.nth - 1]!.files).map((r) => `${cases[r.nth - 1]!.what}: ${r.tables} on Postgres`), []);
  assert.equal(said.length, cases.length);
});
