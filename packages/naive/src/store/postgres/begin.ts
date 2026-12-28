// Begins a business: its row, its founder and their key, and the business's own record, in one write or not at all.
// The record says what the business is and how far it has come, and rules read it, so no business is ever without one.
import { Effect } from "effect";
import type * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { Refused, type SchemaInvalid } from "../../core/effect/errors.ts";
import type { VentureFs } from "../../core/effect/fs.ts";
import type { Read } from "./records.ts";

export type Beginning = {
  readonly business: { readonly id: string; readonly name: string; /** Its IANA time zone, when it is known. */ readonly timeZone?: string };
  readonly founder: { readonly id: string; readonly name: string; readonly key: string; readonly aiKey?: string };
  /** The functions it starts with, by id. */
  readonly departments: readonly string[];
  /** How long the keys last, as Postgres writes it. 90 days when it is not said. */
  readonly stays?: string;
};
/** Runs as naive_begin, for somebody whose address was just proved to be theirs. Gives the record's first version. */
export const beginBusiness = (_b: Beginning): Effect.Effect<Read, Refused | SchemaInvalid | SqlError, SqlClient.SqlClient> => Effect.fail(new Refused({ rule: "not-built", message: "no business can be begun yet" }));

/** Makes what only `naive_begin` may do. Runs as the database's owner, once, after makeTables. */
export const makeBegin: Effect.Effect<void, SqlError, SqlClient.SqlClient | VentureFs> = Effect.void;
