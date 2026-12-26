// The twenty-three record types Assets owns, written through the door on a real Postgres: each filled record becomes a row in
// its own table, reads back whole, and is refused with nothing left behind when a field is wrong. TEST ONLY records.
//   node packages/naive/src/functions/assets/on-its-own-tables-test.ts
import { isDeepStrictEqual } from "node:util";
import { PgClient } from "@effect/sql-pg";
import { Effect, Exit, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { documentFrom } from "../../engine/document-records.ts";
import { readSchema } from "../../records/index.ts";
import type { Json } from "../../records/validate.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { tableFor } from "../../store/postgres/shape/table-from-schema.ts";
import { TEST_RECORDS } from "./test-records.ts";

type Row = Readonly<Record<string, unknown>>;
const KEY = "test-key-founder";
const pg = await startPostgres();
const db = await pg.database();
await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
  business: { id: "magnanimity", name: "Magnanimity" },
  people: [{ id: "test-person", name: "Test Person", role: "founder", key: KEY }],
  rights: { founder: { "*": ["read", "write", "approve"] } }, gated: [],
})), Effect.provide(NodeFs)));

const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
const write = (type: string, id: string, base: number, value: Json) => app.runPromise(Effect.exit(Effect.gen(function* () {
  const records = yield* Records;
  const who = yield* records.connect(KEY);
  return yield* records.change(who, { type, id, base, value: value as never, reads: [], task: "test" });
})));
/** What the founder's own connection reads, under the same rights as the app. */
const ask = (q: string) => app.runPromise(Effect.gen(function* () {
  const records = yield* Records, sql = yield* SqlClient.SqlClient;
  const who = yield* records.connect(KEY);
  return yield* records.as(who, sql.unsafe<Row>(q));
}).pipe(Effect.orDie));

const types = Object.keys(TEST_RECORDS);
const tableOf = new Map(types.map((t) => [t, tableFor(t, readSchema(t) as never)]));
const nameOf = (type: string) => tableOf.get(type)?.name ?? type;
/** The record as its row holds it: each column under its field's name, with what waits in `rest`. */
const rowAsRecord = async (type: string, id: string): Promise<Record<string, unknown> | null> => {
  const table = tableOf.get(type);
  const [row] = await ask(`select to_jsonb(t) as row from ${nameOf(type)} t where id = '${id}'`);
  if (!table || !row) return null;
  const kept = row["row"] as Record<string, unknown>;
  const columns = Object.fromEntries(table.columns.map((c) => [c.field, kept[c.name]]).filter(([, v]) => v !== null && v !== undefined));
  return { id, ...columns, ...(kept["rest"] as Record<string, unknown>) };
};

/** Runs one check on every type at once, and keeps what went wrong. */
const problems = async (check: (type: string, record: { readonly [k: string]: Json }) => Promise<string | null>) =>
  (await Promise.all(Object.entries(TEST_RECORDS).map(([t, r]) => check(t, r)))).filter((x): x is string => x !== null);
const idOf = (record: { readonly [k: string]: Json }) => String(record["id"]);

const cases: readonly (readonly [string, () => Promise<readonly string[]>])[] = [
  ["each of the twenty-three filled records is kept by the door", () => problems(async (t, r) => {
    const out = await write(t, idOf(r), 0, r);
    return Exit.isSuccess(out) ? null : `${t}: ${String(out.cause)}`;
  })],
  ["each one reads back from its own table exactly as it was written", () => problems(async (t, r) => {
    const back = await rowAsRecord(t, idOf(r));
    const lost = Object.keys(r).filter((k) => !isDeepStrictEqual(back?.[k], r[k]));
    return lost.length === 0 ? null : `${t}: ${lost.map((k) => `${k} was ${JSON.stringify(r[k])}, is ${JSON.stringify(back?.[k])}`).join("; ")}`;
  })],
  ["a wrong value is refused and leaves no row", () => problems(async (t, r) => {
    const out = await write(t, "test-wrong", 0, { ...r, id: "test-wrong", not_a_field: "TEST" });
    const back = await rowAsRecord(t, "test-wrong");
    return Exit.isFailure(out) && back === null ? null : `${t} kept a record with a field its schema does not name`;
  })],
  ["two writers on one record at the same moment: one is kept, the other is told", () => problems(async (t, r) => {
    const both = await Promise.all([write(t, idOf(r), 1, r), write(t, idOf(r), 1, r)]);
    const kept = both.filter(Exit.isSuccess).length;
    return kept === 1 ? null : `${t}: ${kept} writers were kept`;
  })],
  ["the new fields answer a question in SQL: who does the open jobs, and what waits on an earlier one", async () => {
    const [row] = await ask(`select assigned_to, follows, planned_start::text as starts from ${nameOf("work-order")} where assigned_to = 'test-helper'`);
    return row?.["follows"] === "test-inspection" && row["starts"] === "2026-12-22" ? [] : [JSON.stringify(row ?? null)];
  }],
  ["and one asked of a list kept whole: the renewals that must be claimed by a day", async () => {
    const rows = await ask(`select l.id, o ->> 'notice_by' as claim_by from ${nameOf("lease")} l, jsonb_array_elements(l.rest -> 'renewal_options') o where (o ->> 'notice_by')::date <= date '2027-12-31'`);
    return rows.length === 1 && rows[0]?.["claim_by"] === "2027-09-30" ? [] : [JSON.stringify(rows)];
  }],
  ["the asset register is drawn from these rows: who holds, owns and services each asset, and what each lease covers, charges, gives and lets the business renew", async () => {
    const made = await app.runPromise(Effect.gen(function* () {
      const records = yield* Records;
      return yield* documentFrom(yield* records.connect(KEY), "asset-register", { at: "2026-12-26T03:00:00Z", business: "TEST" });
    }).pipe(Effect.orDie));
    const said = ["TEST maker, model 1", "test-lessor", "test-repairer", "test-order", "test-old-laptop", "test-helper", "TEST studio", "TEST office use", "TEST shared hall", "TEST service charge", "TEST first month free", "TEST at the rent then paid", "2027-09-30"];
    return said.filter((x) => !made.markdown.includes(x)).map((x) => `the register does not say ${x}`);
  }],
];

let held = 0;
for (const [says, run] of cases) {
  const wrong = await run();
  if (wrong.length === 0) { held += 1; console.log(`pass  ${says}`); } else console.log(`FAIL  ${says}\n      ${wrong.join("\n      ")}`);
}
console.log(`${held} of ${cases.length} hold, on ${String((await ask("select version() as v"))[0]?.["v"]).split(" on ")[0]}`);
for (const t of types) console.log(`  ${nameOf(t)}: ${tableOf.get(t)?.columns.length} columns, kept whole: ${tableOf.get(t)?.inRest.join(", ")}`);
await app.dispose();
await pg.stop();
if (held !== cases.length) process.exitCode = 1;
