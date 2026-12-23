/**
 * The kernel's kind contract, aspect by aspect. A kind gives every one of the eight aspects a value: written where
 * the world is not on the graph (side effects, who may read, what a guard reads) and computed from the kind
 * everywhere else. An aspect is never empty. Where a kind has nothing to say, it writes `none(reason)`, and the reason
 * is a closed type, so no aspect can be left out by accident.
 *
 * Design for the kernel (EE-497), not wired: today's `NodeKind` lacks the three written slots.
 */
import type * as Workflow from "effect/workflow/Workflow";
import type { Authority, EdgeKind, FieldPath, Effective, EventOf, GuardCtx, KindId, NodeKind, NodeState } from "../../../../kernel/src/machine/machine.ts";

// ---------------------------------------------------------------- the deliberate absence

export type NoneReason =
  /** Nothing leaves the kernel when this kind moves (a pure record). */
  | "no-outside-world"
  /** Every reader of the box may see every node and its history. */
  | "public-to-box"
  /** The kind only bookkeeps the kernel itself (a checkpoint, a cause). */
  | "kernel-internal";
export interface None<R extends NoneReason = NoneReason> { readonly _tag: "None"; readonly why: R }
export const none = <R extends NoneReason>(why: R): None<R> => ({ _tag: "None", why });

// ---------------------------------------------------------------- written slots

/** A workflow by import: the `effect/workflow` value itself, never its name. */
export type WorkflowRef = Workflow.Any;
export interface Money { readonly amount: bigint; readonly currency: string }

/**
 * Something a move does to the world outside the kernel: a payment, an email, a deploy. An `effect/workflow`
 * program runs it after the event is admitted, never inside `step`. An irreversible one waits for a person, and the
 * type says so: `approval` must be "person" when `undo` is "irreversible".
 */
export type SideEffect<M> = {
  /** The admitted event that starts it. */
  readonly on: keyof M & string;
  readonly program: WorkflowRef;
  /** An outside call whose outcome is unknown is read back by this program, never retried blind. */
  readonly reconcile: WorkflowRef;
  readonly bound: { readonly seconds: number; readonly cost?: Money };
} & (
  | { readonly undo: "reversible"; readonly approval: "none" | "person" }
  | { readonly undo: { readonly compensate: WorkflowRef }; readonly approval: "none" | "person" }
  | { readonly undo: "irreversible"; readonly approval: "person" }
);

/**
 * Who may read. The write side is already each event's `by`. `R` is the product's own role type: the kernel names no
 * product's roles, and a product passes its role values in, so no role is a bare string.
 */
export type Audience<R> =
  | { readonly who: "box" }
  | { readonly who: "role"; readonly role: R }
  | { readonly who: "party"; readonly field: FieldPath }
  | { readonly who: "person-only" };
export interface Visibility<R, D> {
  readonly node: Audience<R>;
  readonly history: Audience<R>;
  /** A field narrower than its node, keyed by the node data's own fields. Never wider: the check refuses that. */
  readonly fields?: Partial<Readonly<Record<keyof D & string, Audience<R>>>>;
}

/**
 * A guard with the edges it reads. Today a guard calls `depends(edge)` on any edge, so what a kind reads cannot be
 * known without running it. Here `depends` only accepts the edges the guard names, and tsc refuses any other, so a
 * kind's inputs are read off its declaration.
 */
declare const Made: unique symbol;
export interface DeclaredGuard<S extends string, D, E extends EdgeKind = EdgeKind> {
  readonly [Made]: true;
  readonly reads: readonly E[];
  readonly test: (ctx: Omit<GuardCtx<S, D>, "depends"> & { readonly depends: (edge: E) => readonly Effective[] }) => string | null;
}

/** The only way to make a guard: `E` is inferred from `reads`, so the test cannot read an edge it did not name. */
export const guard = <S extends string, D, const E extends EdgeKind>(
  reads: readonly E[],
  test: DeclaredGuard<S, D, E>["test"],
): DeclaredGuard<S, D, E> => ({ reads, test }) as DeclaredGuard<S, D, E>;

/** The kernel's kind: today's fields, plus the three slots the world needs written. */
export interface KernelKind<S extends string, D, M extends Record<string, unknown>, R = never> extends Omit<NodeKind<S, D, M>, "guards"> {
  readonly guards?: Readonly<Record<string, DeclaredGuard<S, D>>>;
  readonly effects: readonly SideEffect<M>[] | None<"no-outside-world">;
  readonly visibility: Visibility<R, D> | None<"public-to-box" | "kernel-internal">;
}

// ---------------------------------------------------------------- computed aspects

/** IDEF0: inputs, controls, outputs, mechanisms, all read off the kind. */
export interface Icom {
  readonly inputs: readonly EdgeKind[];
  readonly controls: readonly string[];
  readonly outputs: { readonly events: readonly string[]; readonly causes: boolean; readonly record: string | null };
  readonly mechanisms: readonly Authority[];
}
export const functionOf = <S extends string, D, M extends Record<string, unknown>, R>(k: KernelKind<S, D, M, R>): Icom => {
  const guards = Object.entries(k.guards ?? {});
  return {
    inputs: [...new Set(guards.flatMap(([, g]) => g.reads))].sort(),
    controls: guards.map(([name]) => name).sort(),
    outputs: { events: Object.keys(k.events).sort(), causes: k.raises !== undefined, record: k.stored?.record ?? null },
    mechanisms: Object.values<{ readonly by: Authority }>(k.events).map((e) => e.by),
  };
};

/** A signed goal on the graph. Purpose is the one aspect a person writes, and they write it on the goal, not the kind. */
export interface GoalRef { readonly _tag: "Goal"; readonly id: string }
/** What the purpose of a kind is: the goals whose measures read it through the graph. */
export interface GoalReach { readonly goalsReading: (kind: KindId) => readonly GoalRef[] }
export type Purpose = { readonly _tag: "Serves"; readonly goals: readonly GoalRef[] } | { readonly _tag: "Orphan" };
export const purposeOf = (kind: KindId, reach: GoalReach): Purpose => {
  const goals = reach.goalsReading(kind);
  return goals.length ? { _tag: "Serves", goals } : { _tag: "Orphan" };
};

/** All eight, each either a value or a reasoned none. Printing a kind's description reads only this. */
export interface Aspects<M, R, D> {
  readonly structure: { readonly states: readonly string[]; readonly record: string | null };
  readonly behavior: { readonly initial: string; readonly rows: number; readonly timers: boolean };
  readonly function: Icom;
  readonly effects: readonly SideEffect<M>[] | None;
  readonly derivation: { readonly reduce: boolean };
  readonly authority: { readonly write: readonly Authority[]; readonly read: Visibility<R, D> | None };
  /** Every admitted event is a line of the timeline. The kernel gives it to every kind, so a kind writes nothing. */
  readonly observation: { readonly timeline: true };
  readonly purpose: Purpose;
}
export const aspectsOf = <S extends string, D, M extends Record<string, unknown>, R>(k: KernelKind<S, D, M, R>, reach: GoalReach): Aspects<M, R, D> => {
  const f = functionOf(k);
  return {
    structure: { states: Object.keys(k.states), record: k.stored?.record ?? null },
    behavior: { initial: k.initial.s, rows: k.moves.length, timers: Object.values<{ readonly timers?: readonly unknown[] }>(k.states).some((s) => (s.timers?.length ?? 0) > 0) },
    function: f,
    effects: k.effects,
    derivation: { reduce: k.reduce !== undefined },
    authority: { write: f.mechanisms, read: k.visibility },
    observation: { timeline: true },
    purpose: purposeOf(k.id, reach),
  };
};

export type { EventOf, NodeState };
