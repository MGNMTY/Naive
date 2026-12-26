// Begins a business: its row, its founder and their key, and the business's own record, in one write or not at all.
// The record says what the business is and how far it has come, and rules read it, so no business is ever without one.
import { Effect } from "effect";
import type * as SqlClient from "effect/sql/SqlClient";
import type { SqlError } from "effect/sql/SqlError";
import { Refused, type SchemaInvalid } from "../../core/effect/errors.ts";
import type { Read } from "./records.ts";

export type Beginning = {
  readonly business: { readonly id: string; readonly name: string };
  readonly founder: { readonly id: string; readonly name: string; readonly key: string; readonly aiKey?: string };
  /** The functions it starts with, by id. */
  readonly departments: readonly string[];
};
/** Runs as the database's owner. Gives the version of the business's record that its founder begins with. */
export const beginBusiness = (_b: Beginning): Effect.Effect<Read, Refused | SchemaInvalid | SqlError, SqlClient.SqlClient | "naive/BusinessRecords"> => Effect.fail(new Refused({ rule: "not-built", message: "no business can be begun yet" }));
