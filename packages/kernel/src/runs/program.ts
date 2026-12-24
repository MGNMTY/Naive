// The programs that touch the world for a kind. Each is an `effect/workflow` value, so none can be written as JSON,
// and each is given only the key of its run: what it works on is on the timeline.

import { Schema } from "effect";
import * as Workflow from "effect/workflow/Workflow";
import { idOf, RunKey } from "./run-key.ts";

/** The work did not happen, every step that can be undone was, and `stays` names the finished ones nothing can undo. */
export class Failed extends Schema.TaggedError<Failed>()("Failed", { why: Schema.String, stays: Schema.Array(Schema.String) }) {}
/** A person cancelled the run between two steps. The same is undone, and the same stays. */
export class Cancelled extends Schema.TaggedError<Cancelled>()("Cancelled", { stays: Schema.Array(Schema.String) }) {}
const Ended = Schema.Union([Failed, Cancelled]);

export type Program<Tag extends string = string> = Workflow.Workflow<Tag, typeof RunKey, Schema.Void, typeof Ended>;
/** Names a program. `perform` in durable.ts gives it its body. */
export const program = <const Tag extends string>(tag: Tag): Program<Tag> =>
  Workflow.make(tag, { payload: RunKey, success: Schema.Void, error: Ended, idempotencyKey: idOf });

export interface Money { readonly amount: bigint; readonly currency: string }
/**
 * Something a move does to the world outside the kernel: a payment, an email, a deploy. Its program runs after the
 * line is kept, never inside `step`. An irreversible one waits for a person, and the type says so.
 */
export type SideEffect<E extends string = string> = {
  /** The event that starts it, whether a line carries it or a timer fires it. */
  readonly on: E;
  readonly program: Program;
  /** The longest one call to the world may take. A call past it is read back like any other lost answer. */
  readonly bound: { readonly seconds: number; readonly cost?: Money };
} & (
  | { readonly undo: "reversible" | "compensated"; readonly approval: "none" | "person" }
  | { readonly undo: "irreversible"; readonly approval: "person" }
);
