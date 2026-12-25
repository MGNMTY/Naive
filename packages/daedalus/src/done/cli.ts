// Says whether each of the eleven items is really done. The shape only: the bodies come next.
import { Schema } from "effect";
import type { Standing } from "./prove.ts";
import type { Unrun } from "./unrun.ts";

export const LIST = "packages/daedalus/src/done/open.json";
export const Listed = Schema.Struct({ says: Schema.String, items: Schema.Array(Schema.Number), unrun: Schema.Array(Schema.String) });
export type Listed = typeof Listed.Type;

/** What differs from the list, in words. Pure. */
export function compare(_standings: readonly Standing[], _idle: readonly Unrun[], _listed: Listed): string[] {
  throw new Error("not written yet");
}

/** The whole answer in a few lines, to give a person word for word. Pure. */
export function summaryOf(_standings: readonly Standing[], _failing: readonly string[], _idle: readonly Unrun[]): string[] {
  throw new Error("not written yet");
}

/** The list less what is finished. It never gains a line. Pure. */
export function lowerList(_standings: readonly Standing[], _idle: readonly Unrun[], _listed: Listed): Listed {
  throw new Error("not written yet");
}
