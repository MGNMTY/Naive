// Begins a business: its row, its founder and their key, and the business's own record, in one write or not at all.
// The record says what the business is and how far it has come, and rules read it, so no business is ever without one.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import { Records, RecordsLive, type Value } from "./records.ts";
import { found } from "./tables.ts";

export type Beginning = {
  readonly business: { readonly id: string; readonly name: string };
  readonly founder: { readonly id: string; readonly name: string; readonly key: string; readonly aiKey?: string };
  /** The functions it starts with, by id. */
  readonly departments: readonly string[];
};
/** What a business says of itself on its first day. Only its founder moves the phase after that. */
const itself = ({ business, founder, departments }: Beginning): Value => ({
  id: business.id, name: business.name, parent: null, phase: "discovery", owner: "self", status: "active", departments,
  functions: Object.fromEntries(departments.map((d) => [d, { owner: founder.id }])),
  layers: { purpose: false, knowledge: false, operations: false, evidence: false },
});
/**
 * Runs as the database's owner, for an address that has just proved whose it is. Once the business is in, it gives up the
 * owner's rights and takes the app's, so its record goes through the same door and the same rules as every later change,
 * signed in with the founder's own key.
 * What a business says of itself is gated: nobody but a person with the right changes it. Gives its first version.
 */
export const beginBusiness = Effect.fn("beginBusiness")(function* (b: Beginning) {
  const sql = yield* SqlClient.SqlClient, { id } = b.business;
  return yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`select pg_advisory_xact_lock(hashtextextended(${`begin ${id}`}, 0))`;
    if ((yield* sql`select 1 from business where id = ${id}`).length) return yield* new Refused({ rule: "already-begun", message: `there is a business ${id} already` });
    yield* found({ business: b.business, people: [{ ...b.founder, role: "founder" }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: ["venture"] });
    yield* sql`set local role naive_app`;
    const made = yield* Effect.gen(function* () {
      const records = yield* Records;
      return yield* records.change(yield* records.connect(b.founder.key), { type: "venture", id, base: 0, value: itself(b), reads: [] });
    }).pipe(Effect.provide(RecordsLive, { local: true }));
    return "saved" in made ? made.saved : yield* new CannotRun({ message: `the record of ${id} itself was not saved, so the business was not begun` });
  }));
});
