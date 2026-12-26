// Checks the records of one business against its rules, and says which records break which rule.
//
//   Rules + records -> check -> what is found: the record, the rule, what it says, and whether it must be mended
//
// It finds, and it stops nothing: two writes at once can each be right and break a rule together. What may never be broken, not for a
// moment, is a guard in the database. Nothing that is found is kept: it is worked out again each time.
import { Data, Effect } from "effect";
import type { Asks, Rules } from "./rules.ts";

export type Value = string | number | boolean | null;
export interface RecordRow { readonly type: string; readonly id: string; readonly fields: Readonly<Record<string, Value>> }
/** Which field names a record of which type: `{ "outreach.contact": "contact" }`. */
export type Links = Readonly<Record<string, string>>;
export interface Found { readonly record: string; readonly rule: string; readonly says: string; readonly must: boolean }
/** The records could not be checked. It is never the same as nothing found. */
export class NotChecked extends Data.TaggedError("NotChecked")<{ readonly message: string; readonly cause?: unknown }> {}

const notWritten = "the body is not written yet";
/** The records as a graph, with only the fields that a rule asks for. Pure. */
export const graphOf = (_rows: readonly RecordRow[], _links: Links, _asks: Asks): string => notWritten;
/** Checks records. One record that breaks one rule in two ways is found once. */
export const check = Effect.fn("rules.check")(function* (_rules: Rules, _rows: readonly RecordRow[], _links: Links): Effect.fn.Return<readonly Found[], NotChecked> {
  return yield* new NotChecked({ message: notWritten });
});
