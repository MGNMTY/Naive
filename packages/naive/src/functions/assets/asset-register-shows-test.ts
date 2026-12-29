// The asset register document shows the fields the document register added to assets and leases, each under its own
// heading, leaves a section out when no record holds it, and shows nobody a record they may not read (EE-773). On a real
// Postgres, with TEST ONLY records.
//   node packages/naive/src/functions/assets/asset-register-shows-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { PgClient } from "@effect/sql-pg";
import { Effect, Layer, ManagedRuntime, Redacted } from "effect";
import { NodeFs } from "../../core/effect/fs.ts";
import { documentFrom } from "../../engine/document-records.ts";
import type { Json } from "../../records/validate.ts";
import { startPostgres } from "../../store/postgres/postgres-for-tests.ts";
import { Records, RecordsLive } from "../../store/postgres/records.ts";
import { found, makeRecordTables, makeTables } from "../../store/postgres/tables.ts";
import { TEST_RECORDS } from "./test-records.ts";

const FOUNDER = "test-key-founder", HELPER = "test-key-helper";
const pg = await startPostgres();
/** A business of its own, where a helper may read assets and not leases. */
const business = async () => {
  const db = await pg.database();
  await pg.sql(db, makeTables.pipe(Effect.andThen(makeRecordTables), Effect.andThen(found({
    business: { id: "test-business", name: "TEST business" },
    people: [{ id: "test-person", name: "Test Person", role: "founder", key: FOUNDER }, { id: "test-helper", name: "Test Helper", role: "helper", key: HELPER }],
    rights: { founder: { "*": ["read", "write", "approve"] }, helper: { "fixed-asset": ["read"] } }, gated: [],
  })), Effect.provide(NodeFs)));
  const app = ManagedRuntime.make(RecordsLive.pipe(Layer.provideMerge(PgClient.layer({ url: Redacted.make(pg.url("naive_app", db)) }))));
  after(() => app.dispose());
  return {
    write: (type: string, value: Readonly<Record<string, Json>>) => app.runPromise(Effect.gen(function* () {
      const records = yield* Records;
      return yield* records.change(yield* records.connect(FOUNDER), { type, id: String(value["id"]), base: 0, value: value as never, reads: [], task: "test" });
    })),
    register: (key: string) => app.runPromise(Effect.gen(function* () {
      const records = yield* Records;
      return (yield* documentFrom(yield* records.connect(key), "asset-register", { at: "2026-12-29T03:00:00Z", business: "TEST" })).markdown;
    })),
  };
};
after(() => pg.stop());

/** The rows of one section's table, each value under its own heading and without the mark of its source, or null when the section is not there. */
const table = (markdown: string, title: string): readonly Readonly<Record<string, string>>[] | null => {
  const part = markdown.split(/^## /m).find((s) => s.startsWith(`${title}\n`));
  if (part === undefined) return null;
  const [heads = [], , ...rows] = part.split("\n").filter((l) => l.startsWith("|")).map((l) => l.slice(1, -1).split(" | ").map((c) => c.trim().replace(/ \[\^\d+\]$/, "")));
  return rows.map((r) => Object.fromEntries(heads.map((h, i) => [h, r[i] ?? ""])));
};
/** Every section the register's fields added, with the row the test records give it. */
const ADDED: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  "Who handed each asset to whom": { Asset: "TEST laptop", Date: "2026-12-26", "Released by": "test-person", "Accepted by": "test-helper" },
  "The space each lease covers": { Counterparty: "TEST landlord", Space: "TEST studio", Area: "40", Unit: "sqm", "May be used for": "TEST office use", "Shared rights": "TEST shared hall" },
  "What is paid on top of the rent": { Counterparty: "TEST landlord", Charge: "TEST service charge", Amount: "80", Cadence: "monthly" },
  "What the landlord gives": { Counterparty: "TEST landlord", Incentive: "TEST first month free", Worth: "900", Until: "2026-01-31" },
  "The right to renew": { Counterparty: "TEST landlord", Months: "12", Rent: "TEST at the rent then paid", "Give notice by": "2027-09-30" },
};
const written = async () => { const b = await business(); await b.write("fixed-asset", TEST_RECORDS["fixed-asset"]!); await b.write("lease", TEST_RECORDS["lease"]!); return b; };

test("each asset shows its model, whose it is, who services it, its order, since when it is out of service and what it replaced", async () => {
  const [row] = table(await (await written()).register(FOUNDER), "Fixed assets") ?? [];
  const seen = Object.fromEntries(["Asset", "Model", "Belongs to", "Serviced by", "Purchase order", "Out of service since", "Took the place of"].map((h) => [h, row?.[h]]));
  assert.deepEqual(seen, { Asset: "TEST laptop", Model: "TEST maker, model 1", "Belongs to": "test-lessor", "Serviced by": "test-repairer", "Purchase order": "test-order", "Out of service since": "2026-12-26", "Took the place of": "test-old-laptop" });
});

test("each added section shows one row for what the record holds, every value under its own heading", async () => {
  const made = await (await written()).register(FOUNDER);
  assert.deepEqual(Object.fromEntries(Object.keys(ADDED).map((t) => [t, table(made, t)])), Object.fromEntries(Object.entries(ADDED).map(([t, r]) => [t, [r]])));
});

test("an added section is left out when no record holds anything for it, though the asset and the lease are there", async () => {
  const b = await business();
  const without = (r: Readonly<Record<string, Json>>, ...fields: string[]) => Object.fromEntries(Object.entries(r).filter(([k]) => !fields.includes(k)));
  await b.write("fixed-asset", without(TEST_RECORDS["fixed-asset"]!, "handovers"));
  await b.write("lease", without(TEST_RECORDS["lease"]!, "premises", "other_charges", "incentives", "renewal_options"));
  const made = await b.register(FOUNDER);
  assert.equal(table(made, "Leases")?.length, 1);
  assert.deepEqual(Object.keys(ADDED).filter((t) => table(made, t) !== null), []);
});

test("somebody who may read assets and not leases sees who handed an asset over, and nothing a lease holds", async () => {
  const made = await (await written()).register(HELPER);
  assert.deepEqual(Object.keys(ADDED).filter((t) => (table(made, t) ?? []).length > 0), ["Who handed each asset to whom"]);
  assert.doesNotMatch(made, /TEST landlord|TEST studio|TEST service charge|TEST first month free|TEST at the rent/);
});
