// Holds two of Finance's documents, the budget and spend against budget, to the fields its register added (EE-773).
// Each value is written through the door of a real local Postgres and read back out of the document that fetches it.
// Every record is made up for the test and says so.
//   node packages/naive/src/functions/finance/documents-test.ts
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { NodeFs } from "../../core/effect/fs.ts";
import { type Made, documentFrom } from "../../engine/document-records.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { Budget } from "../../records/types/budget.record.ts";
import { SpendRegister } from "../../records/types/spend-register.record.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";

const DB = `naive_fin_docs_${process.pid}`, OWNER = "naive_fin_docs_owner", B = "test-business", KEY = "test-key-founder";
const budget = {
  id: "test-budget", title: "TEST ONLY budget", currency: "USD", scenario: "base", start: "2027-01", end: "2027-12",
  opening_cash: { amount: 1300, as_of: "2027-01-01", source: "money/test-account" },
  lines: [{ category: "test-software", period: "2027-02", kind: "spend", amount: 131, source: "estimate", owner: "test-owner", account: "test-ledger-account", project: "test-project" }],
};
const spend = {
  id: "test-spend", vendor: "TEST ONLY vendor", purpose: "TEST ONLY purpose", amount: 191, currency: "USD", cadence: "monthly", account: "test-account", function: "finance", status: "active", last_charged: "2027-01-09", campaign: "test-campaign",
  quantity: { value: 17, unit: "TEST ONLY seats" },
};

type Copies = Readonly<Record<"budget" | "spend-vs-budget", Made>>;
let empty: Copies, full: Copies, stop = async (): Promise<void> => {};

before(async () => {
  const pg = await startPostgres();
  const server = ManagedRuntime.make(PgClient.layer({ url: Redacted.make(pg.url("owner", "postgres")) }));
  await server.runPromise(Effect.flatMap(SqlClient.SqlClient, (sql) => Effect.gen(function* () {
    yield* sql.unsafe(`do $$ begin if not exists (select 1 from pg_roles where rolname = '${OWNER}') then create role ${OWNER}; end if; end $$`);
    yield* sql.unsafe(`create database ${DB} owner ${OWNER}`);
  })));
  const owner = ManagedRuntime.make(Layer.merge(PgClient.layer({ url: Redacted.make(pg.url("owner", DB)), startupParameters: { role: OWNER } }), NodeFs));
  await owner.runPromise(makeTables);
  await owner.runPromise(makeRecordTables);
  await owner.runPromise(found({
    business: { id: B, name: "Test business" },
    people: [{ id: `${B}-founder`, name: "Test founder", role: "owner", key: KEY, aiKey: "test-key-ai" }],
    rights: { owner: { "*": ["read", "write", "approve"] } }, gated: [],
  }));
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", DB)) }))));
  stop = async () => { await app.dispose(); await owner.dispose(); await server.dispose(); pg.stop(); };
  const copy = (id: string) => app.runPromise(Effect.gen(function* () {
    const s = yield* (yield* Records).connect(KEY);
    return yield* documentFrom(s, id, { at: "2027-01-15T10:00:00Z", business: "Test business" });
  }));
  const copies = async (): Promise<Copies> => ({ budget: await copy("budget"), "spend-vs-budget": await copy("spend-vs-budget") });
  const write = (type: RecordHandle, id: string, value: object) => app.runPromise(Effect.gen(function* () {
    const r = yield* Records, s = yield* r.connect(KEY);
    yield* r.change(s, { type: type.id, id, base: 0, value: value as never, reads: [], task: "write" });
  }));
  empty = await copies();
  await write(Budget, budget.id, budget);
  await write(SpendRegister, spend.id, spend);
  full = await copies();
});
after(() => stop());

/** The text of one section, from its heading to the next. */
const section = (copy: Made, title: string): string => copy.markdown.split(`## ${title}\n`)[1]?.split("\n## ")[0] ?? "";
const holds = (kind: keyof Copies, title: string, values: readonly string[]): void => {
  const text = section(full[kind], title);
  assert.deepEqual(values.filter((v) => !text.includes(v)), [], `not in "${title}": ${text}`);
  assert.deepEqual(values.filter((v) => section(empty[kind], title).includes(v)), [], "said with no record behind it");
};

test("the budget shows who may spend each line, and the account and project it belongs to", () => {
  holds("budget", "Budget lines", ["test-software", "test-owner", "test-ledger-account", "test-project"]);
});
test("spend against budget shows how much each charge buys and for which campaign, and who answers for the planned line", () => {
  holds("spend-vs-budget", "What the business spends", ["TEST ONLY vendor", "17", "TEST ONLY seats", "test-campaign"]);
  holds("spend-vs-budget", "What the budget planned", ["test-software", "test-ledger-account", "test-owner"]);
});
/** The cells of a section's table: its header, then its rows. */
const cells = (kind: keyof Copies, title: string): readonly (readonly string[])[] =>
  section(full[kind], title).split("\n").filter((l) => l.startsWith("|") && !/^\|[\s|:-]+$/.test(l)).map((l) => l.split("|").slice(1, -1).map((c) => c.replace(/\s*\[\^\d+\]/g, "").trim()));
const stillShows = (kind: keyof Copies, title: string, before: Readonly<Record<string, string>>): void => {
  const [head = [], row = []] = cells(kind, title);
  assert.deepEqual(Object.fromEntries(Object.keys(before).map((c) => [c, head.includes(c) ? row[head.indexOf(c)] : "no such column"])), before);
};
test("every column that was there before is still there, with its value", () => {
  const line = { Period: "2027-02", Category: "test-software", Kind: "spend", Amount: "131", Basis: "estimate" };
  stillShows("budget", "Budget lines", line);
  stillShows("spend-vs-budget", "What the budget planned", line);
  stillShows("spend-vs-budget", "What the business spends", { Vendor: "TEST ONLY vendor", "What for": "TEST ONLY purpose", Amount: "191", Currency: "USD", Cadence: "monthly", Function: "finance", "Last charged": "2027-01-09", Status: "active" });
});
