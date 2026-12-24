// The programs that touch the world for a kind. Each is an `effect/workflow` value, so none can be written as JSON,
// and each is given only the key of its run: what it works on is on the timeline.

import { type Context, Schema } from "effect";
import * as Workflow from "effect/workflow/Workflow";
import type { NodeId } from "../machine/machine.ts";
import type { LineRef } from "../ports/timeline.ts";
import { idOf, RunKey } from "./run-key.ts";

/** A reason as the engine may keep it: sealed under the key of the person the work is for, so erasing them takes it out of the engine's store too. `of` is null when it is about nobody. */
export const Reason = Schema.Struct({ of: Schema.NullOr(Schema.String), text: Schema.String });
export type Reason = typeof Reason.Type;
/** The work did not happen, every step that can be undone was, and `stays` names the finished ones nothing can undo. `final` when no later try can end otherwise. */
export class Failed extends Schema.TaggedError<Failed>()("Failed", { why: Reason, stays: Schema.Array(Schema.String), final: Schema.optionalKey(Schema.Literal(true)) }) {}
/** A person cancelled the run between two steps. The same is undone, and the same stays. */
export class Cancelled extends Schema.TaggedError<Cancelled>()("Cancelled", { stays: Schema.Array(Schema.String) }) {}
const Ended = Schema.Union([Failed, Cancelled]);

/** `needs` is every service outside the kernel its body calls, by the key an Effect asks for it with. */
export type Program<Tag extends string = string, N = unknown> = Workflow.Workflow<Tag, typeof RunKey, Schema.Void, typeof Ended> & { readonly needs: readonly Context.Key<N, unknown>[] };
/** Names a program and the services it needs. `perform` in durable.ts gives it its body, and tsc refuses one that needs a service not named here. */
export const program = <const Tag extends string, K extends readonly Context.Key<unknown, unknown>[]>(tag: Tag, ...needs: K): Program<Tag, K[number]["Identifier"]> =>
  Object.assign(Workflow.make(tag, { payload: RunKey, success: Schema.Void, error: Ended, idempotencyKey: idOf }), { needs });

/** What one executable model says to another: events on the other's own nodes, which its door judges by its own kinds. */
export interface Message {
  /** The model it is for. */
  readonly to: string;
  readonly events: readonly { readonly node: string; readonly event: string; readonly set?: Readonly<Record<string, unknown>> }[];
  /** The lines of other models that caused this one, when they told the same model of them. It is decided there after them. */
  readonly after?: readonly LineRef[];
}

export interface Money { readonly amount: bigint; readonly currency: string }
/**
 * Something a move does to the world outside the kernel: a payment, an email, a deploy. Its program runs after the
 * line is kept, never inside `step`. An irreversible one waits for a person, and the type says so.
 */
export type SideEffect<E extends string = string, S extends string = string, D = unknown> = {
  /** The event that starts it, whether a line carries it or a timer fires it. */
  readonly on: E;
  readonly program: Program;
  /** The longest one call to the world may take. A call past it is read back like any other lost answer. */
  readonly bound: { readonly seconds: number; readonly cost?: Money };
  /**
   * Set when the work is a message to another executable model: what it says, from the node as this line of this model
   * left it. The kernel sends it until it is answered, so `program` only names the run and nobody gives it a body.
   */
  message?(node: { readonly id: NodeId; readonly s: S; readonly data: D }, line: LineRef): Message;
} & (
  | { readonly undo: "reversible" | "compensated"; readonly approval: "none" | "person" }
  | { readonly undo: "irreversible"; readonly approval: "person" }
);
