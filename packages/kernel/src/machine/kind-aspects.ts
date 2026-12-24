/**
 * The kind contract, aspect by aspect (EE-497). A kind gives every one of the eight aspects a value. Most are worked
 * out from the kind itself. Three it must write, because nothing else shows them: what its events do outside the
 * kernel, who may read its nodes, and what each guard reads. Where it has nothing to say it writes `none(reason)`,
 * and the reasons are a closed list, so no aspect is left out by accident.
 *
 *   guards: { funded: guard({ edges: ["naive:feeds"] }, ({ depends }) => (depends("naive:feeds").length ? null : "no funds")) },
 *   effects: none("no-outside-world"),
 *   visibility: none("public-to-box"),
 */
import type { SideEffect } from "../runs/program.ts";
import type { Authority, DerivedKind, EdgeKind, GuardCtx, KindId, NodeKind, StateSpec, Visibility } from "./machine.ts";

// ---------------------------------------------------------------- the deliberate absence

/** `undecided` says nobody has settled it. The kernel then starts nothing and hides nothing, and a product counts its own. */
const NO_EFFECTS = ["no-outside-world", "undecided"] as const, NO_READERS = ["public-to-box", "undecided"] as const;
export type NoneReason = (typeof NO_EFFECTS)[number] | (typeof NO_READERS)[number];
export interface None<R extends NoneReason = NoneReason> { readonly _tag: "None"; readonly why: R }
export const none = <const R extends NoneReason>(why: R): None<R> => ({ _tag: "None", why });
export const isNone = (slot: unknown): slot is None => typeof slot === "object" && slot !== null && (slot as { readonly _tag?: unknown })._tag === "None";

/** What a kind's events do outside the kernel. An empty list says nothing, so it is no value. */
export type Effects<E extends string, S extends string, D> = readonly [SideEffect<E, S, D>, ...SideEffect<E, S, D>[]] | None<(typeof NO_EFFECTS)[number]>;
/** Who may read a kind's nodes. `public-to-box` is anyone the host lets into the model. */
export type Readers<D> = Visibility<D> | None<(typeof NO_READERS)[number]>;

// ---------------------------------------------------------------- what a guard reads

/**
 * The other nodes a guard may read: those an edge of these words leads to, and every node of these kinds. `any` is for
 * a guard whose event names the node to read, whatever its kind.
 */
export interface GuardReads { readonly edges?: readonly EdgeKind[]; readonly kinds?: readonly string[] | "any" }
/** Null when the guard holds, else the reason in one sentence. Pure. It reads no other node than `reads` names. */
export interface Guard<S extends string, D> { (ctx: GuardCtx<S, D>): string | null; readonly reads: GuardReads }
type Each<T> = T extends readonly (infer X)[] ? X : T extends "any" ? string : never;
/** Makes a guard. tsc refuses a read that `reads` does not name, and so does `step`. */
export const guard = <S extends string, D, const R extends GuardReads>(
  reads: R, test: (ctx: GuardCtx<S, D, Each<R["edges"]>, Each<R["kinds"]>>) => string | null,
): Guard<S, D> => Object.assign((ctx: GuardCtx<S, D>) => test(ctx as Parameters<typeof test>[0]), { reads });

// ---------------------------------------------------------------- the aspects of a kind, computed

/** IDEF0: what goes in, what governs it, what comes out and who does it. */
export interface Icom {
  readonly inputs: { readonly edges: readonly EdgeKind[]; readonly kinds: readonly string[] };
  readonly controls: readonly string[];
  readonly outputs: { readonly events: readonly string[]; readonly causes: boolean; readonly record: string | null };
  readonly mechanisms: readonly Authority[];
}
/** A signed goal on the graph. A person writes purpose on the goal and never on the kind. */
export interface GoalRef { readonly _tag: "Goal"; readonly id: string }
export interface GoalReach { readonly goalsReading: (kind: KindId) => readonly GoalRef[] }
export interface Aspects {
  readonly structure: { readonly states: readonly string[]; readonly record: string | null };
  readonly behavior: { readonly initial: string | null; readonly rows: number; readonly timers: boolean };
  readonly function: Icom;
  readonly effects: readonly SideEffect[] | None;
  /** Whether its data is folded from its events or worked out from its edges. */
  readonly derivation: { readonly folds: boolean };
  readonly authority: { readonly write: readonly Authority[]; readonly read: Visibility | None };
  /** The kernel gives every kind the timeline, so a kind writes nothing. */
  readonly observation: { readonly timeline: true };
  /** The goals whose measures read the kind. With none it is an orphan. */
  readonly purpose: readonly GoalRef[];
}
const all = <T>(lists: readonly (readonly T[] | undefined)[]): readonly T[] => [...new Set(lists.flatMap((l) => l ?? []))].sort();
export const aspectsOf = <S extends string, D, M extends Record<string, unknown>>(kind: NodeKind<S, D, M> | DerivedKind<S, D>, reach: GoalReach): Aspects => {
  const moved = kind.source === "events" ? kind : null, reads = Object.values<Guard<S, D>>(moved?.guards ?? {}).map((g) => g.reads);
  const events: Readonly<Record<string, { readonly by: Authority }>> = moved?.events ?? {}, write = Object.values(events).map((e) => e.by), record = moved?.stored?.record ?? null;
  return {
    structure: { states: Object.keys(kind.states), record },
    behavior: { initial: moved?.initial.s ?? null, rows: moved ? moved.moves.length + (moved.done?.length ?? 0) : 0, timers: Object.values<StateSpec<S, D>>(kind.states).some((s) => (s.timers?.length ?? 0) > 0) },
    function: {
      inputs: { edges: kind.source === "edges" ? all([kind.reads]) : all(reads.map((r) => r.edges)), kinds: all(reads.map((r) => (r.kinds === "any" ? [r.kinds] : r.kinds))) },
      controls: Object.keys(moved?.guards ?? {}).sort(), outputs: { events: Object.keys(events).sort(), causes: moved?.raises !== undefined, record }, mechanisms: write,
    },
    effects: moved?.effects ?? none("no-outside-world"),
    derivation: { folds: moved === null || moved.reduce !== undefined },
    authority: { write, read: kind.visibility as Visibility | None },
    observation: { timeline: true },
    purpose: reach.goalsReading(kind.id),
  };
};

// ---------------------------------------------------------------- the same contract, asked when a model starts

type Raw = Readonly<Record<string, unknown>>;
const isObj = (x: unknown): x is Raw => typeof x === "object" && x !== null && !Array.isArray(x);
const isFn = (x: unknown): boolean => typeof x === "function";
const said = (slot: unknown, reasons: readonly string[]): boolean => isObj(slot) && isNone(slot) && reasons.includes(slot.why);
const isList = (x: unknown): boolean => x === undefined || (Array.isArray(x) && x.every((w) => typeof w === "string"));
const isAudience = (x: unknown): boolean => isObj(x) && typeof x.who === "string";
const isEffect = (x: unknown, events: unknown): boolean => isObj(x) && isObj(events) && typeof x.on === "string" && x.on in events && Array.isArray((x.program as { readonly needs?: unknown } | undefined)?.needs)
  && isObj(x.bound) && typeof x.bound.seconds === "number"
  && (x.undo === "irreversible" ? x.approval === "person" : (x.undo === "reversible" || x.undo === "compensated") && (x.approval === "none" || x.approval === "person"));

/**
 * The aspects a kind gives no value, as sentences, empty when it gives all eight. tsc holds a kind written against
 * `NodeKind` to the same contract. This holds one from JavaScript or through a cast, before anything runs it.
 */
export const skippedAspects = (kind: unknown): readonly string[] => {
  if (!isObj(kind) || typeof kind.id !== "string" || kind.id === "") return ["a kind with no id gives no aspect a value"];
  const { id, events, guards = {}, effects, visibility: sees, earlier } = kind;
  const gives = (aspect: string, holds: boolean, what: string): readonly string[] => (holds ? [] : [`${id} skips ${aspect}: ${what}`]);
  const both = [
    ...gives("structure", isObj(kind.states) && Object.keys(kind.states).length > 0 && Object.values(kind.states).every(isObj), "it names no states"),
    ...gives("authority", said(sees, NO_READERS) || (isObj(sees) && isAudience(sees.node) && isAudience(sees.history)), `visibility says who may read a node and its history, or none(${NO_READERS.join(" or ")})`),
  ];
  if (kind.source === "edges") return [...both,
    ...gives("function", Array.isArray(kind.reads) && isList(kind.reads), "reads names the edges it is worked out from"),
    ...gives("behavior", Array.isArray(kind.after) && isList(kind.after), "after names the kinds that settle before it"),
    ...gives("derivation", isFn(kind.derive), "derive says how it is worked out"),
  ];
  return [...both,
    ...gives("behavior", kind.source === "events" && isObj(kind.initial) && typeof kind.initial.s === "string" && Array.isArray(kind.moves), "it says where a node starts and how it moves"),
    ...gives("function", isObj(events) && Object.values(events).every((e) => isObj(e) && isFn(e.parse)), "it names its events and what each carries"),
    ...gives("authority", !isObj(events) || Object.values(events).every((e) => isObj(e) && isAudience(e.by)), "each event says who may fire it"),
    ...(isObj(guards) ? Object.entries(guards).flatMap(([name, g]) => {
      const reads = isFn(g) ? (g as unknown as { readonly reads?: unknown }).reads : null;
      return gives("function", isObj(reads) && isList(reads.edges) && (reads.kinds === "any" || isList(reads.kinds)), `the guard ${name} does not say what it reads: make it with guard(reads, test)`);
    }) : gives("function", false, "guards names each of its guards")),
    ...gives("effects", said(effects, NO_EFFECTS) || (Array.isArray(effects) && effects.length > 0 && effects.every((e) => isEffect(e, events))), `effects lists what its events start outside the kernel, each a program made with program(tag, ...needs), an irreversible one after a person's approval, or none(${NO_EFFECTS.join(" or ")})`),
    ...gives("derivation", kind.reduce === undefined || isFn(kind.reduce), "reduce folds an event into its data"),
    ...(isObj(earlier) ? skippedAspects(earlier.kind).map((why) => `its earlier version: ${why}`) : []),
  ];
};
