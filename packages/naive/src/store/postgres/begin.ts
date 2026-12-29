// Begins a business: its row, its founder and their key, and the business's own record, in one write or not at all.
// The record says what the business is and how far it has come, and rules read it, so a business begun here is never without one.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { CannotRun } from "../../core/effect/errors.ts";
import { VentureFs } from "../../core/effect/fs.ts";
import { asRefused, Records, RecordsLive, type Value } from "./records.ts";

export type Beginning = {
  readonly business: { readonly id: string; readonly name: string; /** Its IANA time zone, when it is known. */ readonly timeZone?: string };
  readonly founder: { readonly id: string; readonly name: string; readonly key: string; readonly aiKey?: string };
  /** The functions it starts with, by id. */
  readonly departments: readonly string[];
  /** How long the keys last, as Postgres writes it. 90 days when it is not said. */
  readonly stays?: string;
};
/** What a business says of itself on its first day. Only its founder moves the phase after that. */
const itself = ({ business: { id, name, timeZone }, founder, departments }: Beginning): Value => ({
  id, name, parent: null, phase: "discovery", owner: "self", status: "active", departments, ...(timeZone === undefined ? {} : { timeZone }),
  functions: Object.fromEntries(departments.map((d) => [d, { owner: founder.id }])),
  layers: { purpose: false, knowledge: false, operations: false, evidence: false },
});
/**
 * Runs as naive_begin, for somebody whose address was just proved to be theirs. Of its own, that role can only begin a
 * business (./begin.sql), so it takes the app's role, and the record is written through the same door and the same rules as
 * every later change, signed in with the founder's own key. Gives the record's first version.
 */
export const beginBusiness = Effect.fn("beginBusiness")(function* (b: Beginning) {
  const sql = yield* SqlClient.SqlClient, { business, founder } = b;
  return yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`select begin_business(${business.id}, ${business.name}, ${founder.id}, ${founder.name}, ${founder.key}, ${founder.aiKey ?? null}, ${b.stays ?? "90 days"}::interval)`;
    yield* sql`set local role naive_app`;
    const made = yield* Effect.gen(function* () {
      const records = yield* Records;
      return yield* records.change(yield* records.connect(founder.key), { type: "venture", id: business.id, base: 0, value: itself(b), reads: [] });
    }).pipe(Effect.provide(RecordsLive, { local: true }));
    yield* sql`reset role`;
    return "saved" in made ? made.saved : yield* new CannotRun({ message: `the record of ${business.id} itself was not saved, so the business was not begun` });
  })).pipe(Effect.mapError(asRefused));
});

/** Makes what only `naive_begin` may do. Runs as the database's owner, once, after makeTables. */
export const makeBegin = Effect.gen(function* () {
  const sql = yield* SqlClient.SqlClient, fs = yield* VentureFs;
  yield* sql.unsafe(`do $tables$ begin\n${yield* fs.readText(new URL("./begin.sql", import.meta.url).pathname)}\nend $tables$`);
});
