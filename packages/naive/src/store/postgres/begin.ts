// Begins a business: its row, its founder and their key, and the business's own record, in one write or not at all.
// The record says what the business is and how far it has come, and rules read it, so no business is ever without one.
import { Effect } from "effect";
import * as SqlClient from "effect/sql/SqlClient";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import { Records, type Value } from "./records.ts";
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
 * Runs as the database's owner, on an address that has just proved whose it is. The record goes through the same door as
 * every later change, signed in with the founder's own key, so it is theirs and is checked.
 * What a business says of itself is gated: nobody but a person with the right changes it. Gives its first version.
 */
export const beginBusiness = Effect.fn("beginBusiness")(function* (b: Beginning) {
  const sql = yield* SqlClient.SqlClient, records = yield* Records, { id } = b.business;
  return yield* sql.withTransaction(Effect.gen(function* () {
    yield* sql`select pg_advisory_xact_lock(hashtextextended(${`begin ${id}`}, 0))`;
    if ((yield* sql`select 1 from business where id = ${id}`).length) return yield* new Refused({ rule: "already-begun", message: `there is a business ${id} already` });
    yield* found({ business: b.business, people: [{ ...b.founder, role: "founder" }], rights: { founder: { "*": ["read", "write", "approve"] } }, gated: ["venture"] });
    const made = yield* records.change(yield* records.connect(b.founder.key), { type: "venture", id, base: 0, value: itself(b), reads: [] });
    return "saved" in made ? made.saved : yield* new CannotRun({ message: `the record of ${id} itself was not saved, so the business was not begun` });
  }));
});

/** Makes what only `naive_begin` may do. */
export const makeBegin = Effect.void;
