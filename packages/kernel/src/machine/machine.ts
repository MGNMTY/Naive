// The one machine every stateful node of a venture runs (EE-300, the venture graph). A venture is one graph of
// stateful objects driven by one event stream, and this file is the interpreter: one table of rows per kind, one
// `step` over any of them, and one `replay` that folds a node's logged events into its own state. Pure: no I/O, no
// clock, no model, so the Lean model in packages/naive/lean/Naive/Graph/Machine.lean can be the same machine and
// `packages/daedalus/scripts/graph-lean.ts` can check the two against each other case by case.
//
//   const c = describe(conformance);                                   // the table, its sha and its raw step
//   c.stepRaw({ s: "proposed", data, causes: [] }, "start", {}, ctx)    // { to, moved, held, refused }
//   replay(conformance, occurrences, "2026-12-03T00:00:00Z")           // { state, next_timer, anomalies }
//   kindProblems(new Map([[c.id, c]]), words)                               // every rule the tables are held to
//
// Three classes of event settle most of the hard questions. An act is what an actor does and may be refused or held.
// An observation is what happened and is never refused when the system named in its `by` fires it, because it
// already happened. A timer is the clock reaching a time the state itself names, and is never logged. A reaction is
// an event one node's logged line implies for another, fired during replay and never logged either.
//
// What this file is not. It holds no product's kinds and names no product: a product declares its words (words.ts) and
// writes its kinds in its own package. It reads and writes nothing. Propagation over edges is propagate.ts beside this
// one. The door that admits a write, the timeline and the checkpoint cache read this file and are never read by it.
//
// Correspondence with the Lean model, which the generated cases check: `Table` is `MachineTable`, `Act` is the part
// of an actor authority reads (its principal, the system it is, whether it is the party a field names and whether it
// carries a person's override), and `g : String -> Bool` is the guards of the node's state read by name. Lean models
// the control: the status it reaches and whether the event moved, was held or was refused. It does not model `data`,
// `reduce`, `raises` or the refusal text.

import { Data, Schema } from "effect";
import { createHash } from "node:crypto";
import { chartOf, configAt, legal, macrostep, microstep, ROOT, type Chart, type Config, type Root, type StateShape, type Trace, type Transition } from "./macrostep.ts";
import { unknownWords, type Use } from "../vocabulary/vocabulary.ts";
import type { Word } from "../vocabulary/word.ts";
import type { SideEffect } from "../runs/program.ts";
import type { CauseKind, EdgeKind, SystemId } from "./words.ts";
import { guard as guardOf, isNone, type Effects, type Guard, type Readers } from "./kind-aspects.ts";
import { timersAfter, type Waiting } from "./timers.ts";

export type { CauseKind, EdgeKind, SystemId } from "./words.ts";

/** A text that cannot name a node: an id or a part that is empty or holds a separator. */
export class NotANodeId extends Data.TaggedError("NotANodeId")<{ readonly message: string }> {}
/** A stored state that its kind's table does not have. */
export class NoSuchState extends Data.TaggedError("NoSuchState")<{ readonly kind: string; readonly state: string; readonly message: string }> {}

declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

/** A node kind's id: `worker`, `goal`, `element`. One kind, one table. */
export type KindId = Brand<string, "KindId">;
/** `<kind>/<key>`, or `<kind>/<key>#<part>` for a node inside a record. Never a path, never a content hash. */
export type NodeId = Brand<string, "NodeId">;
/** The sha256 of some bytes: a version or a table, never an identity. */
export type Sha = Brand<string, "Sha">;
/** An instant as ISO 8601, compared as a string, which orders ISO 8601 the way time runs. */
export type Instant = Brand<string, "Instant">;
/**
 * One grammar for a field of a record: `a.b`, `a[].b` for every item, `a[key].b` for one item. The parser is the one
 * `packages/naive/src/engine/documents.ts` and the element homes read (the first unit of the venture graph's build);
 * the machine needs the type alone, so it holds no second parser.
 */
export type FieldPath = Brand<string, "FieldPath">;

/** A node's id. `kind` and `key` may not hold the separators; a part may not hold `#`. */
export function nodeId(kind: KindId, key: string, part?: string): NodeId {
  if (kind === "" || kind.includes("/") || kind.includes("#")) throw new NotANodeId({ message: `a kind id is not empty and holds no / or #: ${JSON.stringify(kind)}` });
  if (key === "" || key.includes("#")) throw new NotANodeId({ message: `a node key is not empty and holds no #: ${JSON.stringify(key)}` });
  if (part !== undefined && (part === "" || part.includes("#"))) throw new NotANodeId({ message: `a part is not empty and holds no #: ${JSON.stringify(part)}` });
  return `${kind}/${key}${part === undefined ? "" : `#${part}`}` as NodeId;
}

/** A node id read back, or null when the text is not one. */
export function parseNodeId(raw: string): { readonly kind: KindId; readonly key: string; readonly part: string | null } | null {
  const hash = raw.indexOf("#");
  if (hash !== raw.lastIndexOf("#")) return null;
  const head = hash === -1 ? raw : raw.slice(0, hash);
  const part = hash === -1 ? null : raw.slice(hash + 1);
  const slash = head.indexOf("/");
  if (slash <= 0 || slash === head.length - 1) return null;
  if (part !== null && part === "") return null;
  return { kind: head.slice(0, slash) as KindId, key: head.slice(slash + 1), part };
}

/** Who fired an event. One shape replaces every scattered test of whether a person or an agent is acting. */
export type Actor =
  | { readonly kind: "person"; readonly id: string; readonly verified: boolean }
  | { readonly kind: "agent"; readonly id: string; readonly session: string | null }
  | { readonly kind: "worker"; readonly id: string; readonly role: string; readonly token: string | null }
  | { readonly kind: "system"; readonly id: SystemId };
/** The three principals authority is written in. A worker is an agent. */
export type Principal = "person" | "agent" | "system";
export const principalOf = (a: Actor): Principal => (a.kind === "worker" ? "agent" : a.kind);

/** Where a node is in its own life. Its own events give it, and every surface reads these five words. */
export type Stage = "absent" | "proposed" | "open" | "done" | "gone";
/** How bad a cause is. */
export type Weight = "note" | "impaired" | "down";
/** What a node's edges bring. Propagation gives it; `sound` is no cause at all. */
export type Standing = "sound" | Weight;
/** A cause's key: its kind and what it is about, so one reason is held once. */
export type CauseKey = Brand<string, "CauseKey">;
/** One reason a node is not sound. `roots` are the nodes whose own state started it. */
export interface Cause {
  readonly key: CauseKey;
  readonly kind: CauseKind;
  readonly about: string;
  readonly weight: Weight;
  readonly roots: readonly NodeId[];
}
/** A cause as an event raises it, before the key is computed. */
export interface CauseSeed {
  readonly kind: CauseKind;
  readonly about: string;
  readonly weight: Weight;
  readonly roots?: readonly NodeId[];
}
export const causeKey = (kind: CauseKind, about: string): CauseKey => `${kind}:${about}` as CauseKey;
const seedCause = (seed: CauseSeed): Cause => ({ key: causeKey(seed.kind, seed.about), kind: seed.kind, about: seed.about, weight: seed.weight, roots: seed.roots ?? [] });

/**
 * A cause list with one entry per key, sorted by key. The sort is what makes the key unique and the list a value:
 * two replays that raise the same reasons in a different order give the same list, so a checkpoint compares equal.
 * `packages/naive/lean/Naive/Graph/Causes.lean` models these two and proves the order and the uniqueness.
 */
export function raiseCauses(causes: readonly Cause[], seeds: readonly CauseSeed[]): readonly Cause[] {
  let out = causes;
  for (const seed of seeds) out = insertCause(seedCause(seed), out);
  return out;
}
/** One cause into a sorted list: before the first greater key, replacing an equal one. */
function insertCause(c: Cause, causes: readonly Cause[]): readonly Cause[] {
  const at = causes.findIndex((x) => x.key >= c.key);
  if (at === -1) return [...causes, c];
  return causes[at]!.key === c.key ? [...causes.slice(0, at), c, ...causes.slice(at + 1)] : [...causes.slice(0, at), c, ...causes.slice(at)];
}
/** The causes whose keys are not named, in the order they were in. */
export const clearCauses = (causes: readonly Cause[], keys: readonly CauseKey[]): readonly Cause[] => causes.filter((c) => !keys.includes(c.key));
/** The heaviest weight a cause list carries, `sound` for none. */
export const standingOf = (causes: readonly Cause[]): Standing =>
  causes.some((c) => c.weight === "down") ? "down" : causes.some((c) => c.weight === "impaired") ? "impaired" : causes.length ? "note" : "sound";

/**
 * A node's own state: its status, its data and the causes its own events raised. Replay gives it. `s` is the active
 * top-level state, which is the whole of a flat kind's status. A kind with nested states adds `cfg`.
 */
export interface NodeState<S extends string, D> { readonly s: S; readonly data: D; readonly causes: readonly Cause[]; readonly cfg?: Configuration<S>; /** The timers running, each with its date. Absent while none is. */ readonly waiting?: readonly Waiting<S, Instant>[] }
/** Every active state of a node, and what each state with a history remembers, in document order. Plain data, so a checkpoint holds it. */
export interface Configuration<S extends string> { readonly active: readonly S[]; readonly history: Readonly<Partial<Record<S, readonly S[]>>> }
/** A node's effective state: its own state and what its edges bring. `propagate.ts` gives it. */
export interface Effective<S extends string = string, D = unknown> {
  readonly id: NodeId;
  readonly own: NodeState<S, D>;
  readonly stage: Stage;
  readonly causes: readonly Cause[];
  readonly standing: Standing;
  readonly level: number | null;
  readonly capped_by: readonly NodeId[];
}

export type EventClass = "act" | "observation" | "timer" | "reaction";
/** Who may fire an event. */
export type Authority =
  | { readonly who: "anyone" }
  | { readonly who: "person" }
  /** The actor a field of the node's data names: a handoff's requester or claimant, a signal's producer. */
  | { readonly who: "party"; readonly field: FieldPath }
  | { readonly who: "system"; readonly id: SystemId };
/** Who may read: the read side of `Authority`. A reader the host proved is asked against what the node says. */
export type Audience<R extends string = string> =
  /** Anyone the host lets into the model. */
  | { readonly who: "anyone" }
  | { readonly who: "person" }
  /** A word of the product's own, which the host says the reader holds. */
  | { readonly who: "role"; readonly role: R }
  /** Whoever a field of the node names. */
  | { readonly who: "party"; readonly field: FieldPath }
  /** Whoever may read every node these fields name: a duty is read by the readers of its contract. */
  | { readonly who: "readers"; readonly of: readonly FieldPath[] }
  /**
   * Whoever a live node of the kind `by` names at `to`, while it names this node at `over`: a grant a person gives and
   * takes back. That kind's own guards say who may give one over what.
   */
  | { readonly who: "granted"; readonly by: KindId; readonly over: FieldPath; readonly to: FieldPath }
  /** Whoever any of these lets read. */
  | { readonly who: "any"; readonly of: readonly Audience<R>[] };
/** Who may read a node, what happened to it, and each field narrower than the node. Nobody reads a field of a node they may not read. */
export interface Visibility<D = Readonly<Record<string, unknown>>, R extends string = string> {
  readonly node: Audience<R>;
  readonly history: Audience<R>;
  readonly fields?: Partial<Readonly<Record<keyof D & string, Audience<R>>>>;
}
/**
 * Whom a node is about: the person a field names, or whoever the node a field names is about, as a run is about the
 * person of the node it works for.
 */
export type About = { readonly person: FieldPath } | { readonly node: FieldPath };
/** Why an agent's attempt is refused rather than held. The four reasons of the design's section 3.6. */
export type RefuseRule = "door-elsewhere" | "person-originates" | "grants-reach" | "wrong-party";
export type Parsed<P> = { readonly ok: true; readonly value: P } | { readonly ok: false; readonly why: string };

export interface EventSpec<P> {
  readonly class: EventClass;
  readonly by: Authority;
  /** What an actor who may not fire it gets. Read only when `by` is not `anyone`. */
  readonly agent: "hold" | "refuse";
  readonly refuse_rule: RefuseRule | null;
  /** The class of decision this is. The door lets an agent a person gave that class make the move itself (`Registry.holds`). */
  readonly right?: string;
  /**
   * The fields of the node that this event writes and nothing else does: the claim a claim makes, the head a push
   * leaves. They are part of the move and no content a person approved, so whoever may fire the event may set them.
   */
  readonly sets?: readonly string[];
  /** The rule in one sentence, rendered in refusals and in the authority table. */
  readonly why: string;
  /** A person may pass a failed guard with a reason, which the stamp keeps. Never on an absorbing move. */
  readonly overridable?: true;
  /** An admitted event of this kind starts the relate loop for the node. Not built. */
  readonly relate?: true;
  /**
   * Whether what a sender set is this event's payload. The door asks before any guard or `reduce` reads it, and replay
   * never does. Only the answer is used: the line keeps what was signed, so `reduce` reads that and not `value`.
   */
  readonly parse: (raw: unknown) => Parsed<P>;
}
/** One of a kind's events, with the payload its spec parses. */
export type EventOf<M> = { readonly [K in keyof M & string]: { readonly kind: K; readonly payload: M[K] } }[keyof M & string];

/** What entering or leaving a state does to the node. Pure, and it never changes the status. */
export interface Action<D> {
  reduce?(data: D, event: { readonly kind: string; readonly payload: unknown }): D;
  raises?(event: { readonly kind: string; readonly payload: unknown }): readonly CauseSeed[];
  clears?(event: { readonly kind: string; readonly payload: unknown }): readonly CauseKey[];
}
/** A state: atomic when it names no type, and top-level when it names no parent. A node's stage is its top-level state's. */
export type StateSpec<S extends string = string, D = unknown> = StateShape<S> & { readonly stage: Stage; readonly entry?: Action<D>; readonly exit?: Action<D>; readonly timers?: readonly StateTimerSpec<D>[] };
/**
 * A timer of one state (`timers.ts`). Entering the state starts it, leaving the state drops it, and entering again
 * starts it afresh. `due` is worked out once, on entry, from that instant and the data the entry left; null starts none.
 */
export interface StateTimerSpec<D> {
  /** Its name, one of a kind: the line that starts it records its date by this. */
  readonly timer: string;
  /** The timer event it fires, with `payload` or an empty one. */
  readonly fires: string;
  readonly payload?: unknown;
  due(entered: Instant, data: D): Instant | null;
}
/**
 * One row of the table. The first row from this state on this event whose guards all hold wins. `to: "same"` keeps
 * the status and still runs `reduce`, `raises` and `clears`, which is how a goal's amend and an element's observed
 * run are the same shape as a move. In a kind with nested states a child's row beats its ancestor's, and every
 * parallel region takes its own.
 */
export interface Move<S extends string, M> {
  readonly from: S | readonly S[];
  readonly on: keyof M & string;
  readonly to: S | "same";
  /** Goes to what the target remembers instead of its start. The target declares the history. */
  readonly history?: true;
  /** Stays inside a compound source when the target is inside it. */
  readonly internal?: true;
  readonly when?: readonly string[];
}
/**
 * A row for `done.<state>`, the event the machine raises itself when a compound state's final child is entered or every
 * region of a parallel state is final. Nobody fires it, so it has no `EventSpec`.
 */
export interface DoneMove<S extends string> extends Omit<Move<S, Record<string, unknown>>, "on"> { readonly on: `done.${S}` }
export interface GuardCtx<S extends string, D, E extends string = EdgeKind, K extends string = string> {
  /** The node itself, for a rule that ties what it says to its own key. A guard on a timer or a done event is given none, as with `nodes`. */
  readonly node: NodeId;
  readonly state: NodeState<S, D>;
  readonly payload: unknown;
  readonly actor: Actor;
  readonly at: Instant;
  /** The effective state of what this node depends on over one edge kind the guard says it reads, as of the event. */
  readonly depends: (edge: E) => readonly Effective[];
  /**
   * Every node of one kind the guard says it reads, as of the event, this node included. For a rule about the whole model and not about one
   * edge, such as the last key that may sign. What a guard needs to know is read here and never taken from the
   * payload, because whoever sends the event writes the payload.
   */
  readonly nodes: (kind: K) => readonly Effective[];
}
export interface FieldRules {
  readonly frozen?: readonly FieldPath[];
  readonly append_only?: readonly FieldPath[];
  readonly person_only?: { readonly fields: readonly FieldPath[]; readonly agent: "hold" | "refuse"; readonly refuse_rule: RefuseRule | null };
  readonly never_widens?: readonly FieldPath[];
  /** Whether what a `never_widens` field had takes in what it is now given, such as a glob over a path. Left out, they are equal. */
  readonly covers?: (had: unknown, given: unknown) => boolean;
  /**
   * What a write adds to a `never_widens` field, in words, for a kind that reads the field whole and not item by item:
   * a field left out may mean everything, and an item may be worth nothing. Given, it is asked in place of `covers`.
   */
  readonly wider?: (field: FieldPath, had: unknown, given: unknown) => readonly string[];
}
/** How a node shows in a record. The record is a projection of the node and never its authority. */
export interface Stored<S extends string, D, M> {
  readonly record: string;
  /** For nodes that are parts of a record: the field path of the list they sit in, keyed by id. */
  readonly parts?: FieldPath;
  /** The state a record's bytes claim, or null when they claim none. It parses: the bytes are untrusted. */
  readonly read: (record: unknown) => { readonly s: S; readonly data: D } | null;
  /**
   * The events a write is. `named` is what the command said, which the diff then verifies. Default: the one act
   * between the two statuses, then `amend` for every other changed field. Two candidate acts and no name is a
   * refusal that asks for the event by name.
   */
  readonly intents?: (before: unknown | null, after: unknown, named: readonly string[]) => readonly EventOf<M>[] | { readonly refuse: string };
  /** The fields the projection owns, written after an admitted event: status, who, when. */
  readonly write: (state: NodeState<S, D>, by: { readonly at: Instant; readonly actor: Actor }) => Readonly<Record<string, unknown>>;
}

/** When an edge holds in the world. Null is always. */
export type Window = { readonly from: Instant; readonly to: Instant | null } | null;
/**
 * An edge a node's own state implies. The producer names the other end, and the node itself is the end left out: a
 * payment names what it depends `on`, and a slot names the `dependent` that contains it.
 */
export type Produced<E extends string = EdgeKind> = {
  readonly kind: E;
  /** The version of `on` the node was written against. Left out for an edge with no pin. */
  readonly pin?: Sha;
  readonly valid?: Window;
  /** The field of the data that names the other node, which a reader is shown as where the edge comes from. */
  readonly at: FieldPath;
} & ({ readonly on: NodeId; readonly dependent?: never } | { readonly dependent: NodeId; readonly on?: never });
/**
 * What a kind's nodes depend on, read off each node's own state (EE-501). `of` is given the node's id, state and
 * data and nothing that arrives along an edge, so an edge never comes and goes with harm and propagation settles
 * (docs/master/kernel/models/edges, `unstratified.cfg`).
 */
export interface Producer<S extends string, D, E extends string = EdgeKind> {
  /** Every edge word `of` may use. `producer` holds `of` to it, and a registry holds it to the vocabulary. */
  readonly edges: readonly E[];
  readonly of: (own: { readonly id: NodeId; readonly s: S; readonly data: D; readonly cfg?: Configuration<S> }) => readonly Produced<E>[];
}
/** A producer, with its edge words inferred from `edges`, so tsc refuses one that `of` uses and `edges` does not name. */
export const producer = <S extends string, D, const E extends EdgeKind>(edges: readonly E[], of: Producer<S, D, E>["of"]): Producer<S, D, E> => ({ edges, of });

/** Who fired an event, and when the door recorded it. The door proved both, so a node that names them never takes the sender's word. */
export interface Signed { readonly by: Actor; readonly at: Instant }
/** A node kind whose state is replayed from its own events. */
export interface NodeKind<S extends string, D, M extends Record<string, unknown>> {
  readonly id: KindId;
  readonly source: "events";
  readonly states: Readonly<Record<S, StateSpec<S, D>>>;
  readonly initial: { readonly s: S; readonly data: D };
  readonly events: { readonly [K in keyof M & string]: EventSpec<M[K]> };
  readonly moves: readonly Move<S, M>[];
  /** The rows for the done events of nested states. */
  readonly done?: readonly DoneMove<S>[];
  readonly guards?: Readonly<Record<string, Guard<S, D>>>;
  /** The data after an admitted event. Pure. Never changes the status. */
  readonly reduce?: (data: D, event: EventOf<M>, to: S, signed: Signed) => D;
  readonly raises?: (event: EventOf<M>, to: S) => readonly CauseSeed[];
  readonly clears?: (event: EventOf<M>, to: S) => readonly CauseKey[];
  readonly fields?: Partial<Readonly<Record<S, FieldRules>>>;
  /**
   * The field that names who keeps the node: the people who may change what it says, say what it depends on, and turn
   * down an agent's draft of either. Left out, any person may, as in a business where one founder decides.
   */
  readonly keepers?: FieldPath;
  /**
   * Whom its nodes are about, named from their first event on. What their events say is kept under that person's key.
   * Once they are erased the kind meets the data a node starts with, in whatever state the node is. Left out, nobody.
   */
  readonly about?: About;
  /** Who may read its nodes. */
  readonly visibility: Readers<D>;
  readonly stored?: Stored<S, D, M>;
  /** Whether a person may say that two of its nodes are one thing. Left out, no. A kind whose nodes let somebody read or do something never may. */
  readonly joinable?: true;
  /** The edges a node's own state implies. A kind whose data names no other node leaves it out. */
  readonly produces?: Producer<S, D>;
  readonly level?: (state: NodeState<S, D>) => number;
  /** What another node builds on when it pins this one, such as a text and not who approved it. Left out, all it says and its state. */
  readonly says?: (state: NodeState<S, D>) => unknown;
  /** What its events do to the world outside the kernel. The door writes on each line which programs it starts. */
  readonly effects: Effects<keyof M & string, S, D>;
  /** Moved up when a fold, a cause or a deadline's rule changes and no row does, so the kind still gets another table. */
  readonly version?: number;
  /** The version before this one, for as long as a timeline may hold a line judged under it. */
  readonly earlier?: Earlier<S, D>;
}
/** A kind as it was before its table changed, and how a node goes from it to the version after. */
export interface Earlier<S extends string, D> {
  // Its states and events are another version's, so nothing here can name their types.
  readonly kind: NodeKind<string, never, never>;
  /** The state a node is in under the next table. Pure, and it reads the state alone. A nested kind gives its configuration. */
  readonly carry: (from: { readonly s: string; readonly data: unknown; readonly cfg?: Configuration<string> }) => { readonly s: S; readonly data: D; readonly cfg?: Configuration<S> };
}
/**
 * A node kind with no events of its own: its state is a pure function of what it depends on. `after` orders the
 * derived pass, and `kindProblems` fails on a cycle among derived kinds, so that pass is one walk and never a loop.
 */
export interface DerivedKind<S extends string, D, E extends string = EdgeKind> {
  readonly id: KindId;
  readonly source: "edges";
  readonly states: Readonly<Record<S, StateSpec<S, D>>>;
  /** Who may read its nodes. It has no events, so it does nothing outside the kernel. */
  readonly visibility: Readers<D>;
  readonly reads: readonly E[];
  readonly after: readonly KindId[];
  readonly derive: (depends: (edge: E) => readonly Effective[], on: Instant) => { readonly s: S; readonly data: D };
}

/** Why an event did not move a node. `rule` is the machine's own reason, not a gate rule. */
export interface Refusal {
  readonly rule: "no-event" | "no-row" | "guard" | "authority" | "no-end";
  readonly why: string;
  readonly refuse_rule: RefuseRule | null;
}
/**
 * What one event did. Exactly one of the three holds: `moved` (the row fired, so the status is `to.s`, the data is
 * reduced and the causes are raised), `held` (the actor may not fire it and the event waits for a person's accept)
 * and `refused`. A held or refused event leaves the state as it was.
 */
export interface Outcome<S extends string, D> {
  readonly to: NodeState<S, D>;
  readonly moved: boolean;
  readonly held: boolean;
  readonly refused: Refusal | null;
  /** The answer of every guard the event's rows name, from the states the node was in, each name once and sorted. */
  readonly guards: GuardAnswers;
}
/** Which guards held and which failed. The line of a moved event records them, and replay reads them back (`StepCtx.guards`). */
export interface GuardAnswers { readonly held: readonly string[]; readonly failed: readonly string[] }
const NO_GUARDS: GuardAnswers = { held: [], failed: [] };
export interface StepCtx {
  readonly actor: Actor;
  readonly at: Instant;
  /** The effective state of what the node depends on, read by the guards. */
  readonly depends: (edge: EdgeKind) => readonly Effective[];
  /** The node stepped, for its guards. A guard that asks where nobody says fails. */
  readonly node?: NodeId;
  /** Every node of a kind, or null for a kind the model does not have. A guard that asks where nobody answers fails. */
  readonly nodes?: (kind: string) => readonly Effective[] | null;
  /** A person's reason for passing a failed guard on an overridable event. */
  readonly override: string | null;
  /** The guards that reason is for, by name. Any other failed guard still refuses. Absent, it is for every one. */
  readonly passes?: readonly string[];
  /**
   * The guards' answers as the event's line recorded them. Given, no guard of the event's rows runs: a guard may read
   * what the node depended on then, which replay does not have. The reduce, raises and clears run as they did.
   */
  readonly guards?: (name: string) => boolean;
  /** Whether the actor is the party the field names. The door answers this; the machine only asks. */
  readonly party: (field: FieldPath) => boolean;
  /**
   * True when the event is already on the timeline. Replay does not judge authority again, because a logged event
   * was admitted when it was written, so only the door passes false.
   */
  readonly admitted: boolean;
  /** The dates the event's line recorded for the timers it started. A recorded date is read and its rule never runs again. */
  readonly started?: readonly StartedAt[];
  /** What the event said was erased. It still moves the node, and nothing of the kind's reads its payload. */
  readonly erased?: boolean;
}
/** A timer a line started, with its date as the rule gave it then. */
export interface StartedAt { readonly timer: string; readonly due: Instant }

const stay = <S extends string, D>(state: NodeState<S, D>, refusal: Refusal, guards: GuardAnswers = NO_GUARDS): Outcome<S, D> => ({ to: state, moved: false, held: false, refused: refusal, guards });
const froms = <S extends string>(m: { readonly from: S | readonly S[] }): readonly S[] => (Array.isArray(m.from) ? m.from : [m.from as S]);

/** A kind's chart, with the guard names of each transition and whether any state is nested. Built once per kind. */
interface KindChart { readonly chart: Chart<string, string>; readonly when: ReadonlyMap<Transition<string, string>, readonly string[]>; readonly nested: boolean }
const CHARTS = new WeakMap<object, KindChart>();
function chartFor(kind: { readonly states: Readonly<Record<string, StateShape<string>>>; readonly initial: { readonly s: string }; readonly moves: readonly Move<string, Record<string, unknown>>[]; readonly done?: readonly DoneMove<string>[] }): KindChart {
  const have = CHARTS.get(kind);
  if (have) return have;
  const rows = [...kind.moves, ...(kind.done ?? [])];
  const chart = chartOf<string, string>({ states: kind.states, initial: kind.initial.s, moves: rows });
  const names = rows.flatMap((m) => froms(m).map(() => m.when ?? []));
  const made = {
    chart, when: new Map(chart.transitions.map((t, i) => [t, names[i]!])),
    nested: Object.values(kind.states).some((n) => n.parent !== undefined || n.type === "compound" || n.type === "parallel"),
  };
  CHARTS.set(kind, made);
  return made;
}
/** The machine's own form of where a node is: every active state under the root. */
const configOf = (k: KindChart, state: NodeState<string, unknown>): Config<string> =>
  state.cfg === undefined
    ? configAt(k.chart, state.s)
    : { active: new Set([ROOT, ...state.cfg.active]), history: new Map(Object.entries(state.cfg.history).map(([s, kept]) => [s, new Set(kept)])) };
/** And back: the active top-level state, with the rest of the configuration when the kind has nested states. */
function placed(k: KindChart, cfg: Config<string>): { readonly s: string; readonly cfg?: Configuration<string> } {
  const active = Object.keys(k.chart.states).filter((s) => s !== ROOT && cfg.active.has(s));
  const s = active.find((x) => k.chart.states[x]!.parent === ROOT)!;
  if (!k.nested) return { s };
  const order = (of: ReadonlySet<string>) => Object.keys(k.chart.states).filter((x) => of.has(x));
  return { s, cfg: { active, history: Object.fromEntries(order(new Set(cfg.history.keys())).map((x) => [x, order(cfg.history.get(x)!)])) } };
}
/** A node placed in a top-level state with nothing else known: that state entered afresh. */
const arriveAt = <S extends string, D, M extends Record<string, unknown>>(kind: NodeKind<S, D, M>, s: S, data: D, ctx?: Pick<StepCtx, "at" | "started">): NodeState<S, D> => {
  const node = arrive(kind, s, data);
  // The node's first state has no instant it was entered at, so only an arrival with a time starts timers.
  return ctx ? { ...node, ...waitingAfter(kind, node, { exited: [], done: [], entered: (node.cfg?.active ?? [s]) as readonly S[] }, ctx) } : node;
};
/** What a node waits on after one microstep, as the field its state carries, which is absent while it waits on nothing. */
const waitingAfter = <S extends string, D, M extends Record<string, unknown>>(
  kind: NodeKind<S, D, M>, node: NodeState<S, D>, trace: Trace<S>, ctx: Pick<StepCtx, "at" | "started" | "erased">,
): { readonly waiting?: readonly Waiting<S, Instant>[] } => {
  const rules = trace.entered.flatMap((state) => (kind.states[state]?.timers ?? []).map((t) => ({
    state, timer: t.timer, fires: t.fires, due: (at: Instant) => ctx.started?.find((x) => x.timer === t.timer)?.due ?? (ctx.erased ? null : t.due(at, node.data)),
  })));
  const waiting = timersAfter(rules, node.waiting ?? [], [trace], ctx.at);
  return waiting.length ? { waiting } : {};
};
const arrive = <S extends string, D, M extends Record<string, unknown>>(kind: NodeKind<S, D, M>, s: S, data: D): NodeState<S, D> => {
  const k = chartFor(kind as never);
  if (!k.nested) return { s, data, causes: [] };
  return { ...(placed(k, configAt(k.chart, s)) as { readonly s: S; readonly cfg?: Configuration<S> }), data, causes: [] };
};

/** Whether an actor may fire an event of this authority. */
export function mayFire(by: Authority, ctx: Pick<StepCtx, "actor" | "party">): boolean {
  switch (by.who) {
    case "anyone": return true;
    case "person": return ctx.actor.kind === "person";
    case "party": return ctx.party(by.field);
    case "system": return ctx.actor.kind === "system" && ctx.actor.id === by.id;
  }
}

/**
 * One step of any kind's machine: one external event, run to completion as SCXML does (`macrostep.ts`). Total: every
 * state, event and actor gives a state. In order, which is the design's three rules: the kind has the event; a state
 * the node is in has a row for it; the row's guards hold, or the event is overridable and a person gave a reason; the
 * actor may fire it, else the event's `agent` column holds or refuses it. A row with no match is refused for a person
 * too, because nobody breaks a machine. The done events the machine raises itself need no actor.
 *
 * The data changes in this order: the exit actions of the states left, the event's own `reduce`, `clears` and
 * `raises`, then the entry actions of the states entered. A done event runs exit and entry actions alone.
 */
export function step<S extends string, D, M extends Record<string, unknown>>(
  kind: NodeKind<S, D, M>, state: NodeState<S, D>, event: EventOf<M>, ctx: StepCtx,
): Outcome<S, D> {
  // Every kind takes baseline, the observation for a record written before its events were logged. It is not a row
  // of the table: the record's own bytes are the state, and a kind that defines its own baseline event uses that row.
  if (event.kind === "baseline" && kind.stored && kind.events[event.kind as keyof M & string] === undefined) {
    const read = kind.stored.read(event.payload);
    if (!read) return stay(state, { rule: "no-event", why: `${kind.id} cannot read what the record claims`, refuse_rule: null });
    return { to: arriveAt(kind, read.s, read.data, ctx), moved: true, held: false, refused: null, guards: NO_GUARDS };
  }
  const spec: EventSpec<unknown> | undefined = kind.events[event.kind];
  if (!spec && isContentEvent(event.kind) && !ownsItsContent(kind)) return ctx.erased ? { to: state, moved: true, held: false, refused: null, guards: NO_GUARDS } : changeContent(kind, state, event.payload, event.kind);
  if (!spec) return stay(state, { rule: "no-event", why: `${kind.id} has no event ${event.kind}`, refuse_rule: null });
  const k = chartFor(kind as never);
  const from = configOf(k, state as NodeState<string, unknown>);
  const rows = k.chart.transitions.filter((t) => t.on === event.kind && from.active.has(t.from));
  if (!rows.length) return stay(state, { rule: "no-row", why: `a ${state.s} ${kind.id} has no ${event.kind}`, refuse_rule: null });

  /** The node as the microsteps so far left it, which is what the next one's guards read. */
  let now = state;
  // Only the event's own rows may read another node. A done event has no line to record an answer on, so its guards
  // see no dependency and may ask for no node, live or in replay.
  const why = (name: string, { node, nodes, depends }: Pick<StepCtx, "node" | "nodes" | "depends">): string | null => {
    const guard = kind.guards?.[name];
    if (!guard) return `${kind.id} has no guard ${name}`;
    let unread: string | null = null;
    const undeclared = (what: string): readonly Effective[] => (unread = `${what}, and does not say it does`, []);
    const said = guard({ state: now, payload: event.payload, actor: ctx.actor, at: ctx.at,
      get node() { return node ?? (unread = "its own node's id, and nothing here can say it", "" as NodeId); },
      depends: (edge) => (guard.reads.edges?.includes(edge) ? depends(edge) : undeclared(`what ${edge} leads to`)),
      nodes: (of) => (guard.reads.kinds === "any" || guard.reads.kinds?.includes(of) ? nodes?.(of) ?? (unread = `every ${of}, and nothing here can say which there are`, []) : undeclared(`every ${of}`)) });
    // An empty answer would read as "there is none", so a rule that could not look is a rule that did not hold.
    return unread === null ? said : `${name} reads ${String(unread)}`;
  };
  const named = [...new Set(rows.flatMap((t) => k.when.get(t) ?? []))].sort();
  const failures = new Map(named.flatMap((name) => {
    const no = ctx.guards ? (ctx.guards(name) ? null : `${name} did not hold when the event was judged`) : why(name, ctx);
    return no === null ? [] : [[name, no] as const];
  }));
  const guards: GuardAnswers = { held: named.filter((g) => !failures.has(g)), failed: named.filter((g) => failures.has(g)) };
  const mayPass = spec.overridable === true && ctx.override !== null && ctx.actor.kind === "person";
  const passed = (name: string): boolean => mayPass && ctx.passes?.includes(name) === true;
  /** Why the first guard that stops a transition does, or null when none does. */
  const failed = (t: Transition<string, string>): string | null => {
    for (const name of k.when.get(t) ?? []) {
      const no = t.on === event.kind ? (passed(name) ? null : failures.get(name) ?? null) : why(name, { depends: () => [] });
      if (no !== null) return no;
    }
    return null;
  };
  const blocked = microstep(k.chart, from, event.kind, (t) => failed(t) === null) === null;
  const overridden = blocked && mayPass && ctx.passes === undefined;
  if (blocked && !overridden) return stay(state, { rule: "guard", why: failed(rows[0]!) ?? "a guard failed", refuse_rule: null }, guards);
  if (!ctx.admitted && !mayFire(spec.by, ctx)) {
    if (spec.agent === "hold") return { to: state, moved: false, held: true, refused: null, guards };
    return stay(state, { rule: "authority", why: spec.why, refuse_rule: spec.refuse_rule }, guards);
  }

  const act = (action: Action<D> | undefined, on: { readonly kind: string; readonly payload: unknown }): void => {
    if (!action || ctx.erased) return;
    now = { ...now, data: action.reduce?.(now.data, on) ?? now.data, causes: raiseCauses(clearCauses(now.causes, action.clears?.(on) ?? []), action.raises?.(on) ?? []) };
  };
  // An override passes the guards of the event a person named, never those of a done event it leads to.
  const out = macrostep(k.chart, from, event.kind, (t) => (overridden && t.on === event.kind) || failed(t) === null, (on, did) => {
    const cause = on === event.kind ? event : { kind: on, payload: null };
    for (const s of did.trace.exited) act(kind.states[s as S]?.exit, cause);
    const at = placed(k, did.cfg) as { readonly s: S; readonly cfg?: Configuration<S> };
    const waiting = now.waiting;
    now = { ...at, data: now.data, causes: now.causes };
    if (on === event.kind) act({ reduce: (data) => (kind.reduce ? kind.reduce(data, event, at.s, { by: ctx.actor, at: ctx.at }) : data), clears: () => kind.clears?.(event, at.s) ?? [], raises: () => kind.raises?.(event, at.s) ?? [] }, cause);
    for (const s of did.trace.entered) act(kind.states[s as S]?.entry, cause);
    now = { ...now, ...waitingAfter(kind, waiting ? { ...now, waiting } : now, did.trace as Trace<S>, ctx) };
  });
  if (out._tag !== "Moved") return stay(state, { rule: "no-end", why: `${event.kind} sets off done events of ${kind.id} that never settle`, refuse_rule: null }, guards);
  return { to: now, moved: true, held: false, refused: null, guards };
}

/** The two events that change a node's content and keep its state: `revise` once a person has approved it, `amend` before. */
const isContentEvent = (kind: string): kind is "amend" | "revise" => kind === "amend" || kind === "revise";
/** Whether a kind defines a content event of its own. It then says itself what may change, so the machine's two are not its events. */
const ownsItsContent = (kind: { readonly events: object }): boolean => "amend" in kind.events || "revise" in kind.events;
/** What a content event carries: the fields it sets and the ones it takes away. */
const ContentChange = Schema.Struct({ set: Schema.Record(Schema.String, Schema.Unknown), removed: Schema.Array(Schema.String) });
export type ContentChange = typeof ContentChange.Type;
const isContentChange = Schema.is(ContentChange);
/**
 * Every kind takes a content event, as every kind takes baseline, unless it defines its own. The data changes, so a
 * later guard reads what the node says now. The state, its causes and its timers stay. Who may change what is the
 * door's question (`content-change.ts`), because it turns on whether a person approved the state.
 */
function changeContent<S extends string, D, M extends Record<string, unknown>>(kind: NodeKind<S, D, M>, state: NodeState<S, D>, payload: unknown, event: string): Outcome<S, D> {
  const at = kind.states[state.s];
  if (at.stage === "absent" || at.absorbing === true) return stay(state, { rule: "no-row", why: `a ${state.s} ${kind.id} has no ${event}`, refuse_rule: null });
  if (!isContentChange(payload) || typeof state.data !== "object" || state.data === null || Array.isArray(state.data)) {
    return stay(state, { rule: "no-event", why: `${kind.id} cannot read what the ${event} changes`, refuse_rule: null });
  }
  const kept = Object.entries(state.data).filter(([field]) => !payload.removed.includes(field));
  return { to: { ...state, data: { ...Object.fromEntries(kept), ...payload.set } as D }, moved: true, held: false, refused: null, guards: NO_GUARDS };
}

/** One logged event of one node, as the machine needs it. The timeline's stamp is timeline.ts; occurrenceOf adapts one. */
export interface Occurrence {
  readonly node: NodeId;
  readonly kind: string;
  readonly payload: unknown;
  readonly actor: Actor;
  /** Transaction time: when Naive recorded it. Replay runs in this order, always. */
  readonly at: Instant;
  readonly override: string | null;
  /** The dates of the timers its line started, when the line recorded them. */
  readonly timers?: readonly StartedAt[];
  /** The answers of its guards, when the line recorded them (`answersFrom`). */
  readonly guards?: (name: string) => boolean;
  /** The table its line was judged under. Absent, it is the kind's own. */
  readonly table?: string;
  /** Its payload was erased with the person it was about. */
  readonly erased?: boolean;
}
/** A timer that fired and moved the node: its event, its date, the state it belonged to, and how many logged events came before it. */
export interface FiredTimer { readonly timer: string; readonly fires: string; readonly due: Instant; readonly state: string; readonly before: number }
export interface Replayed<S extends string, D> {
  readonly state: NodeState<S, D>;
  /** Every timer that fired, in order. The work one starts is keyed by it. */
  readonly fired: readonly FiredTimer[];
  /** The earliest timer the state still waits for. The state is good for every clock before it. */
  readonly next_timer: Instant | null;
  /**
   * The earliest timer any state along the fold still owed when the clock stopped it, the final state's
   * included. A later clock at or past it fires a timer this fold did not, so it is the top of the interval a
   * checkpoint of this fold may be read in: `owed` is at or before `next_timer`, and `checkpoints.ts` keys by it.
   */
  readonly owed: Instant | null;
  /** Logged events the table has no row for. Replay keeps going and reports them. */
  readonly anomalies: readonly { readonly at: Instant; readonly kind: string; readonly refusal: Refusal }[];
}
/** How many timers one point of a replay may fire before the machine calls it an anomaly. */
const TIMER_BOUND = 1000;

/**
 * The state after a node's logged events in timeline order, with the clock at `on`. Before each event the timers due
 * by the earlier of the event's time and `on` fire, earliest first, and after the last event the timers due by `on`.
 * Replay does not judge authority again: a logged event was admitted when it was written.
 */
export function replay<S extends string, D, M extends Record<string, unknown>>(
  kind: NodeKind<S, D, M>, events: readonly Occurrence[], on: Instant, from?: NodeState<S, D>,
): Replayed<S, D> {
  let state: NodeState<S, D> = from ?? arriveAt(kind, kind.initial.s, kind.initial.data);
  const anomalies: { at: Instant; kind: string; refusal: Refusal }[] = [];
  const fired: FiredTimer[] = [];
  let before = 0;
  const ctx = (actor: Actor, at: Instant, override: string | null): StepCtx =>
    ({ actor, at, depends: () => [], override, party: () => false, admitted: true });
  const clock: Actor = { kind: "system", id: "clock" };
  let owed: Instant | null = null;
  /** Every timer this state waits on that no clock at `on` fires: what bounds a checkpoint of this fold. */
  const note = (waiting: readonly Waiting<S, Instant>[]): void => {
    for (const t of waiting) if (t.due > on && (owed === null || t.due < owed)) owed = t.due;
  };
  /** Fires every timer the state waits on that is due by `bound`, earliest first. A timer fires once: a fired one waits no more. */
  const fireTimers = (bound: Instant): void => {
    for (let i = 0; i < TIMER_BOUND; i++) {
      const waiting = state.waiting ?? [];
      note(waiting);
      const next = waiting.filter((t) => t.due <= bound).sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.timer < b.timer ? -1 : 1))[0];
      if (!next) return;
      const { waiting: _all, ...rest } = state, left = waiting.filter((t) => t !== next);
      state = left.length ? { ...rest, waiting: left } : rest;
      const rule = kind.states[next.state]?.timers?.find((t) => t.timer === next.timer);
      if (!rule) { anomalies.push({ at: next.due, kind: next.timer, refusal: { rule: "no-event", why: `${kind.id} has no timer ${next.timer} on ${next.state}`, refuse_rule: null } }); continue; }
      const out = step(kind, state, { kind: rule.fires, payload: rule.payload ?? {} } as EventOf<M>, ctx(clock, next.due, null));
      if (out.moved) {
        state = out.to;
        fired.push({ timer: next.timer, fires: rule.fires, due: next.due, state: next.state, before });
      } else anomalies.push({ at: next.due, kind: rule.fires, refusal: out.refused ?? { rule: "no-row", why: "a timer was held", refuse_rule: null } });
    }
    anomalies.push({ at: bound, kind: "timer", refusal: { rule: "no-row", why: `${kind.id} fired ${TIMER_BOUND} timers at one point: a timer that keeps starting itself`, refuse_rule: null } });
  };
  for (const e of events) {
    fireTimers(e.at < on ? e.at : on);
    before++;
    const out = step(kind, state, { kind: e.kind, payload: e.payload } as EventOf<M>, { ...ctx(e.actor, e.at, e.override), ...(e.timers ? { started: e.timers } : {}), ...(e.guards ? { guards: e.guards } : {}), ...(e.erased ? { erased: true } : {}) });
    if (out.moved) state = out.to;
    else if (out.refused) anomalies.push({ at: e.at, kind: e.kind, refusal: out.refused });
  }
  fireTimers(on);
  const waiting = (state.waiting ?? []).map((t) => t.due).sort();
  return { state, fired, next_timer: waiting[0] ?? null, owed, anomalies };
}

/** The table as data: what the authority table prints and what the Lean generator reads. One row per `from`. */
export interface MachineTable {
  /** `nested` is there only for a state that has a parent or children, and `timers` only for a state that has some, so any other kind's table and its sha never change. */
  readonly states: readonly { readonly s: string; readonly stage: Stage; readonly absorbing: boolean; readonly nested?: StateShape<string>; readonly timers?: readonly { readonly timer: string; readonly fires: string }[] }[];
  readonly events: readonly {
    readonly kind: string; readonly class: EventClass; readonly by: Authority;
    readonly agent: "hold" | "refuse"; readonly refuse_rule: RefuseRule | null; readonly overridable: boolean;
    /** There only for an event that names a class of decision, so any other kind's table and its sha never change. */
    readonly right?: string;
    readonly sets?: readonly string[];
    /** The rule in one sentence. The door fills `{name}` from the event's payload when it refuses. */
    readonly why: string;
  }[];
  readonly moves: readonly { readonly from: string; readonly on: string; readonly to: string; readonly when: readonly string[]; readonly history?: true; readonly internal?: true }[];
  /** The guards the kind defines, sorted. A row naming one it does not define is a `kindProblems` sentence. */
  readonly guards: readonly string[];
  /** There only for a kind that names its version. */
  readonly version?: number;
}
export interface RegisteredKind {
  readonly id: KindId;
  readonly source: "events" | "edges";
  /** The sha256 of the kind's table as canonical JSON. A checkpoint under another table is not read. */
  readonly machine: Sha;
  /** This version and every earlier one it lists, by table. A line under any other table cannot be read. */
  readonly versions: ReadonlyMap<string, RegisteredKind>;
  /** The version before this one. */
  readonly earlier: RegisteredKind | null;
  readonly stageOf: (s: string) => Stage;
  /** `step` with the types erased, so one registry holds every kind. A derived kind refuses every event. */
  readonly stepRaw: (state: NodeState<string, unknown>, kind: string, payload: unknown, ctx: StepCtx) => Outcome<string, unknown>;
  /** Why the event's spec cannot read this payload, or null. The door asks it of what a sender wrote, and replay never does. */
  readonly unread: (event: string, payload: unknown) => string | null;
  /**
   * `stepRaw` with the kind's own guards replaced by the names in `holds`, which is the `g : String -> Bool` the Lean
   * model reads, and with `reduce`, `raises`, `clears` and `timers` left out, which it does not model. The generated
   * cases drive each guard either way through this, so one generator covers every kind whatever its real guards
   * read: the state, the payload or what the node depends on. Only the control is the same machine in both.
   */
  readonly stepByGuards: (holds: readonly string[]) => (state: NodeState<string, unknown>, kind: string, payload: unknown, ctx: StepCtx) => Outcome<string, unknown>;
  readonly table: MachineTable;
  /** The rules of its fields, by state. The door asks them of a write and replay never does, so they are not in the table. */
  readonly fields: Readonly<Record<string, FieldRules>>;
  /** The field that names its keepers, or null when any person is one. Asked by the door as `fields` is, never by replay. */
  readonly keepers: FieldPath | null;
  /** Whom its nodes are about, or null when nobody. Asked by the door when it seals a line. */
  readonly about: About | null;
  /** Whether two of its nodes may be joined. Asked by the door, never by replay. */
  readonly joinable: boolean;
  /** Who may read its nodes, or null when anyone in the model may. Asked by a read, never by replay or the door. */
  readonly visibility: Visibility | null;
  /** The state a node of this kind is in before its first event. A derived kind has none. */
  readonly initial: NodeState<string, unknown> | null;
  /** The state the kind says a node starts in, as written. Null for a derived kind. */
  readonly started: string | null;
  /**
   * `replay` with the types erased, so one pass folds every node of every kind. Null for a derived kind, whose
   * state comes from `derive` once the kinds before it have settled.
   */
  readonly replayRaw:
    | ((events: readonly Occurrence[], on: Instant, from?: NodeState<string, unknown>) => Replayed<string, unknown>)
    | null;
  /** The kinds whose derived pass runs before this one. Empty for a kind with events. */
  readonly after: readonly KindId[];
  /** The edge kinds a derived kind reads, or the guards of a kind with events. */
  readonly reads: readonly EdgeKind[];
  /**
   * A derived kind's own state from what it depends on, with the types erased, so the derived pass runs any of
   * them. Null for a kind with events, whose state comes from `replay`.
   */
  readonly derive: ((depends: (edge: EdgeKind) => readonly Effective[], on: Instant) => NodeState<string, unknown>) | null;
  /** The kind's producer with its types erased, or null for a kind that names no other node. */
  readonly produces: Producer<string, unknown> | null;
  /** What another node builds on when it pins one of these. Null is all it says and its state. */
  readonly says: ((state: NodeState<string, unknown>) => unknown) | null;
  readonly stored: { readonly record: string; readonly parts: FieldPath | null; readonly names_events: boolean } | null;
  /** What its events do outside the kernel. Empty for a derived kind. */
  readonly effects: readonly SideEffect[];
}

/** The value with every object's keys sorted, at every level: the rule the provenance log hashes a line by. */
const sortedKeys = (x: unknown): unknown => Array.isArray(x)
  ? x.map(sortedKeys)
  : x !== null && typeof x === "object"
    ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortedKeys((x as Record<string, unknown>)[k])]))
    : x;
const shaOf = (x: unknown): Sha => createHash("sha256").update(JSON.stringify(sortedKeys(x))).digest("hex") as Sha;

/** A kind as data, with its table, its sha and its raw step. Pure: it records nothing. */
export function describe<S extends string, D, M extends Record<string, unknown>>(kind: NodeKind<S, D, M> | DerivedKind<S, D>): RegisteredKind {
  const states = (Object.keys(kind.states) as S[]).map((s) => {
    const { entry: _entry, exit: _exit, timers, stage, ...shape } = kind.states[s] as StateSpec<string>;
    const absorbing = shape.absorbing === true;
    return { s: s as string, stage, absorbing, ...(shape.parent !== undefined || (shape.type !== undefined && shape.type !== "atomic") ? { nested: shape } : {}), ...(timers?.length ? { timers: timers.map(({ timer, fires }) => ({ timer, fires })) } : {}) };
  });
  const events = kind.source === "events"
    ? (Object.keys(kind.events) as (keyof M & string)[]).map((k) => {
      const spec = kind.events[k];
      return { kind: k as string, class: spec.class, by: spec.by, agent: spec.agent, refuse_rule: spec.refuse_rule, overridable: spec.overridable === true, ...(spec.right === undefined ? {} : { right: spec.right }), ...(spec.sets === undefined ? {} : { sets: spec.sets }), why: spec.why };
    })
    : [];
  const moves = kind.source === "events"
    ? [...kind.moves, ...(kind.done ?? [])].flatMap((m) => froms(m).map((f) => ({ from: f as string, on: m.on as string, to: m.to as string, when: [...(m.when ?? [])], ...(m.history ? { history: m.history } : {}), ...(m.internal ? { internal: m.internal } : {}) })))
    : [];
  const guards = kind.source === "events" ? Object.keys(kind.guards ?? {}).sort() : [];
  const table: MachineTable = { states, events, moves, guards, ...(kind.source === "events" && kind.version !== undefined ? { version: kind.version } : {}) };
  /** Every guard name the driven step answers: the ones the kind defines and the ones its rows name. */
  const named = [...new Set([...guards, ...moves.flatMap((m) => m.when)])];
  const stageOf = (s: string): Stage => {
    const hit = states.find((x) => x.s === s);
    if (!hit) throw new NoSuchState({ kind: kind.id, state: s, message: `${kind.id} has no state ${JSON.stringify(s)}` });
    return hit.stage;
  };
  const derivedStep = (state: NodeState<string, unknown>, k: string): Outcome<string, unknown> =>
    stay(state, { rule: "no-event", why: `${kind.id} is derived from its edges and has no event ${k}`, refuse_rule: null });
  const stepRaw = kind.source === "events"
    ? (state: NodeState<string, unknown>, k: string, payload: unknown, ctx: StepCtx): Outcome<string, unknown> =>
      step(kind as NodeKind<string, unknown, Record<string, unknown>>, state, { kind: k, payload }, ctx) as Outcome<string, unknown>
    : derivedStep;
  const stepByGuards = kind.source === "events"
    ? (holds: readonly string[]) => {
      // The control alone: the same states, events and rows, the guards read by name, and no `reduce`, `raises`,
      // `clears`, `entry`, `exit` or `timers`, which the Lean model does not model and which would read a payload no case gives.
      const bare = Object.fromEntries((Object.keys(kind.states) as S[]).map((s) => {
        const { entry: _entry, exit: _exit, timers: _timers, ...rest } = kind.states[s];
        return [s, rest];
      })) as unknown as Readonly<Record<S, StateSpec<S, D>>>;
      const driven: NodeKind<S, D, M> = {
        id: kind.id, source: "events", states: bare, initial: kind.initial, events: kind.events, moves: kind.moves, ...(kind.done ? { done: kind.done } : {}),
        guards: Object.fromEntries(named.map((g) => [g, guardOf({}, () => (holds.includes(g) ? null : `${g} does not hold`))])),
        effects: kind.effects, visibility: kind.visibility,
      };
      return (state: NodeState<string, unknown>, k: string, payload: unknown, ctx: StepCtx): Outcome<string, unknown> =>
        step(driven as NodeKind<string, unknown, Record<string, unknown>>, state, { kind: k, payload }, ctx) as Outcome<string, unknown>;
    }
    : () => derivedStep;
  const stored = kind.source === "events" && kind.stored
    ? { record: kind.stored.record, parts: kind.stored.parts ?? null, names_events: kind.stored.intents !== undefined }
    : null;
  const derive = kind.source === "edges"
    ? (depends: (edge: EdgeKind) => readonly Effective[], on: Instant): NodeState<string, unknown> => {
      const out = kind.derive(depends, on);
      return { s: out.s as string, data: out.data as unknown, causes: [] };
    }
    : null;
  const initial: NodeState<string, unknown> | null = kind.source === "events"
    ? arriveAt(kind, kind.initial.s, kind.initial.data) as NodeState<string, unknown>
    : null;
  const unread = (event: string, payload: unknown): string | null => {
    const read = kind.source === "events" ? kind.events[event as keyof M & string]?.parse(payload) : undefined;
    return read?.ok === false ? read.why : null;
  };
  const machine = shaOf(table), earlier = kind.source === "events" && kind.earlier ? { ...kind.earlier, kind: describe(kind.earlier.kind) } : null;
  const alone = (events: readonly Occurrence[], on: Instant, from?: NodeState<string, unknown>): Replayed<string, unknown> =>
    replay(kind as NodeKind<string, unknown, Record<string, unknown>>, events, on, from as NodeState<string, unknown> | undefined);
  /** A node's state under this table. A timer still running keeps its date where a state it is in has that timer. */
  const carried = (was: NodeState<string, unknown>): NodeState<string, unknown> => {
    const to = earlier!.carry(was), node = arriveAt(kind as NodeKind<S, D, M>, to.s, to.data) as NodeState<string, unknown>;
    const cfg = to.cfg ?? node.cfg, active = cfg?.active ?? [to.s];
    const waiting = (was.waiting ?? []).flatMap((w) => {
      const state = active.find((x) => kind.states[x as S].timers?.some((t) => t.timer === w.timer));
      return state === undefined ? [] : [{ ...w, state }];
    });
    return { s: to.s, data: to.data, causes: was.causes, ...(cfg ? { cfg } : {}), ...(waiting.length ? { waiting } : {}) };
  };
  /** Each line is stepped under the table it was judged under. The state is carried once, when the first line under this
   * table lands, after what fell due before it (models/earlier-table). A read before then carries only what it returns. */
  const across = (events: readonly Occurrence[], on: Instant, from?: NodeState<string, unknown>): Replayed<string, unknown> => {
    const mine = events.findIndex((e) => e.table === undefined || e.table === machine), old = mine === -1 ? events : events.slice(0, mine);
    if (!earlier || from || !old.length) return alone(events, on, from);
    const rest = events.slice(old.length), at = rest[0] && rest[0].at < on ? rest[0].at : on;
    const was = earlier.kind.replayRaw!(old, at), state = carried(was.state);
    if (!rest.length) return { ...was, state };
    const now = alone(rest, on, state), owed = [was.owed, now.owed].filter((d): d is Instant => d !== null && d > on).sort()[0] ?? null;
    const back = rest.filter((e) => e.table !== undefined && e.table !== machine).map((e) => ({ at: e.at, kind: e.kind, refusal: { rule: "no-row", why: `a line under an earlier table of ${kind.id} follows one under this table`, refuse_rule: null } as const }));
    return { state: now.state, fired: [...was.fired, ...now.fired.map((f) => ({ ...f, before: f.before + old.length }))], next_timer: now.next_timer, owed, anomalies: [...was.anomalies, ...now.anomalies, ...back] };
  };
  const replayRaw = kind.source === "events" ? across : null;
  const versions = new Map<string, RegisteredKind>(earlier?.kind.versions);
  const registered: RegisteredKind = {
    id: kind.id, source: kind.source, machine, versions, earlier: earlier?.kind ?? null, stageOf, stepRaw, unread, stepByGuards, table, fields: kind.source === "events" ? (kind.fields ?? {}) as Readonly<Record<string, FieldRules>> : {}, keepers: kind.source === "events" ? kind.keepers ?? null : null, about: kind.source === "events" ? kind.about ?? null : null, visibility: isNone(kind.visibility) ? null : kind.visibility as Visibility, initial, started: kind.source === "events" ? kind.initial.s : null, replayRaw,
    after: kind.source === "edges" ? kind.after : [], reads: kind.source === "edges" ? kind.reads : [...new Set(Object.values<Guard<S, D>>(kind.guards ?? {}).flatMap((g) => g.reads.edges ?? []))], derive,
    effects: kind.source === "events" && !isNone(kind.effects) ? kind.effects as readonly SideEffect[] : [], joinable: kind.source === "events" && kind.joinable === true,
    produces: kind.source === "events" ? (kind.produces as Producer<string, unknown> | undefined) ?? null : null, stored,
    says: kind.source === "events" ? (kind.says as RegisteredKind["says"] | undefined) ?? null : null,
  };
  versions.set(machine, registered);
  return registered;
}

const STAGES: readonly Stage[] = ["absent", "proposed", "open", "done", "gone"];

/** Every word a kind's table uses, and where: its events' systems and refusal reasons, the edges it reads. */
const wordsUsed = (k: RegisteredKind): readonly Use[] => [
  ...k.table.events.flatMap((e): readonly Use[] => [
    ...(e.by.who === "system" ? [{ group: "system", word: e.by.id, at: `${k.id}: the event ${e.kind}` } as const] : []),
    ...(e.refuse_rule !== null ? [{ group: "refusal-reason", word: e.refuse_rule, at: `${k.id}: the event ${e.kind}` } as const] : []),
  ]),
  ...k.reads.map((edge): Use => ({ group: "edge", word: edge, at: `${k.id}: what it reads` })),
  ...(k.produces?.edges ?? []).map((edge): Use => ({ group: "edge", word: edge, at: `${k.id}: what it produces` })),
];

/**
 * Every rule the tables are held to, as one list of sentences, empty when they all hold. A table that breaks one of
 * these is a bug in the kind, not in a venture, so a check on it belongs in the test suite and in the generator.
 * `words` is the vocabulary of the executable model the kinds belong to (EE-498).
 */
export function kindProblems(all: ReadonlyMap<KindId, RegisteredKind>, words: readonly Word[]): readonly string[] {
  const out: string[] = unknownWords({ words }, [...all.values()].flatMap(wordsUsed)).map((u) => `${u.at} uses the ${u.group} ${u.word}, which is not a word of its vocabulary`);
  for (const [id, k] of all) {
    if (k.id !== id) out.push(`${id}: the registry holds it under another id, ${k.id}`);
    for (const [at, v] of k.versions) if (v.id !== id) out.push(`${id}: its earlier version ${at.slice(0, 8)} is of another kind, ${v.id}`);
    for (let v = k; v.earlier; v = v.earlier) if (v.earlier.versions.has(v.machine)) out.push(`${id}: two of its versions have one table, so no line says which it was judged under; give the later one a \`version\``);
    const { states, events, moves } = k.table;
    if (!states.length) out.push(`${id}: a kind has at least one state`);
    const names = new Set(states.map((s) => s.s));
    const absorbing = new Set(states.filter((s) => s.absorbing).map((s) => s.s));
    const kinds_ = new Map(events.map((e) => [e.kind, e]));
    for (const s of states) if (!STAGES.includes(s.stage)) out.push(`${id}: the state ${s.s} has no stage, it has ${JSON.stringify(s.stage)}`);
    // A part is sealed under one key, so a list would leave out all but one of the people it names.
    if (k.about && "person" in k.about && k.about.person.includes("[]")) out.push(`${id}: its nodes are about whoever ${k.about.person} names, and a node is about one person`);
    out.push(...treeProblems(id, k.table, k.started), ...timerProblems(id, k));
    for (const m of moves) {
      if (!names.has(m.from)) out.push(`${id}: the row ${m.from} on ${m.on} comes from a state the kind lacks`);
      if (m.to !== "same" && !names.has(m.to)) out.push(`${id}: the row ${m.from} on ${m.on} goes to a state the kind lacks, ${m.to}`);
      if (!m.on.startsWith("done.") && !kinds_.has(m.on)) out.push(`${id}: the row ${m.from} on ${m.on} names an event the kind lacks`);
      if (absorbing.has(m.from)) out.push(`${id}: the row ${m.from} on ${m.on} leaves ${m.from}, which is absorbing: nothing leaves an absorbing state`);
      if (m.to !== "same" && absorbing.has(m.to) && kinds_.get(m.on)?.overridable) out.push(`${id}: ${m.on} is overridable and reaches the absorbing state ${m.to}: a person never overrides a guard on a one-way move`);
      for (const g of m.when) if (!k.table.guards.includes(g)) out.push(`${id}: the row ${m.from} on ${m.on} names a guard the kind does not define, ${g}`);
    }
    for (const e of events) {
      if (!moves.some((m) => m.on === e.kind)) out.push(`${id}: the event ${e.kind} has no row: a dead event`);
      if (e.by.who !== "anyone" && e.agent === "refuse" && e.refuse_rule === null) out.push(`${id}: ${e.kind} refuses and names no refuse rule: every refusal says which of the four reasons applies`);
      if (e.right !== undefined && (e.by.who !== "person" || e.agent !== "hold" || e.class !== "act")) out.push(`${id}: ${e.kind} names the right ${e.right}, and only an act of a person's that waits for one can be given away`);
      if (e.agent === "hold" && e.refuse_rule !== null) out.push(`${id}: ${e.kind} holds and names a refuse rule, ${e.refuse_rule}`);
      if (e.by.who === "anyone" && e.refuse_rule !== null) out.push(`${id}: ${e.kind} is anyone's and names a refuse rule, ${e.refuse_rule}`);
    }
    for (const g of k.table.guards) if (!moves.some((m) => m.when.includes(g))) out.push(`${id}: the guard ${g} is named by no row: a dead guard`);
    // Injectivity, over the acts a record write can carry alone. A timer and a reaction never arrive in a write, so
    // they cannot make a diff ambiguous, which is why a worker's `end` against its `expire` is sound.
    if (k.stored && !k.stored.names_events) {
      const pairs = new Map<string, string[]>();
      for (const m of moves) {
        if (kinds_.get(m.on)?.class !== "act") continue;
        const key = `${m.from} -> ${m.to}`;
        const at = pairs.get(key) ?? [];
        if (!at.includes(m.on)) at.push(m.on);
        pairs.set(key, at);
      }
      for (const [pair, acts] of pairs) if (acts.length > 1) out.push(`${id}: ${acts.join(" and ")} both carry ${pair} and the kind names no events for a write: give its stored.intents the command's name`);
    }
    for (const by of granting(k.visibility)) if (all.get(by)?.joinable) out.push(`${id}: a ${by} lets somebody read it, so two of them are never joined`);
    for (const a of k.after) if (!all.has(a)) out.push(`${id}: it runs after ${a}, which is not registered`);
  }
  for (const id of derivedCycles(all)) out.push(`${id}: the derived kinds run in a cycle, so the derived pass would loop`);
  return out;
}

/** The kinds whose nodes let somebody read a node with these rules. */
function granting(v: Visibility | null): readonly KindId[] {
  const by = (who: Audience): readonly KindId[] => (who.who === "granted" ? [who.by] : who.who === "any" ? who.of.flatMap(by) : []);
  return v ? [v.node, v.history, ...Object.values(v.fields ?? {})].flatMap((who) => (who ? by(who) : [])) : [];
}

/** The rules of a tree of states, which a flat kind meets by having no parent and no child. */
function treeProblems(id: KindId, { states, moves }: MachineTable, initial: string | null): readonly string[] {
  const out: string[] = [];
  const shape = new Map(states.map((s) => [s.s, s.nested ?? {}] as readonly [string, StateShape<string>]));
  if (initial !== null && shape.get(initial)?.parent !== undefined) out.push(`${id}: a node starts in ${initial}, which is nested: it starts in a top-level state, and that state's own start leads down`);
  const typeOf = (s: string) => shape.get(s)?.type ?? "atomic";
  for (const { s, absorbing } of states) {
    const n = shape.get(s)!;
    if (s.includes(ROOT)) out.push(`${id}: the state ${s} holds a ${ROOT}, which names the root over a kind's states`);
    if (n.parent !== undefined) {
      if (!shape.has(n.parent)) out.push(`${id}: the state ${s} sits in ${n.parent}, which the kind lacks`);
      else if (typeOf(n.parent) !== "compound" && typeOf(n.parent) !== "parallel") out.push(`${id}: the state ${s} sits in ${n.parent}, which is ${typeOf(n.parent)} and holds no states`);
      if (absorbing) out.push(`${id}: the state ${s} is nested and absorbing: only a top-level state absorbs, and a nested end is final`);
      const above = new Set<string>();
      for (let p: string | undefined = n.parent; p !== undefined && !above.has(p); p = shape.get(p)?.parent) above.add(p);
      if (above.has(s)) out.push(`${id}: the state ${s} sits inside itself`);
    }
    if (n.type === "compound" && shape.get(n.initial)?.parent !== s) out.push(`${id}: the state ${s} starts in ${n.initial}, which is not one of its own`);
    if (n.type === "parallel" && !states.some((x) => shape.get(x.s)!.parent === s)) out.push(`${id}: the state ${s} is parallel and has no region`);
  }
  for (const m of moves) {
    const to = shape.get(m.to), done = m.on.startsWith("done.") ? m.on.slice("done.".length) : null;
    if (typeOf(m.from) === "final") out.push(`${id}: the row ${m.from} on ${m.on} leaves ${m.from}, which is final: its parent's rows leave it`);
    if (done !== null && typeOf(done) !== "compound" && typeOf(done) !== "parallel") out.push(`${id}: the row ${m.from} on ${m.on} waits for ${m.on}, which is never raised: ${done} holds no states`);
    if (m.history && !(to?.type === "compound" && to.history) && !(to?.type === "parallel")) out.push(`${id}: the row ${m.from} on ${m.on} goes to the history of ${m.to}, which keeps none`);
  }
  return out;
}

/** The rules of the states' timers. A timer fires while its state is active, so a row must take its event there. */
function timerProblems(id: KindId, { table: { states, events, moves }, initial }: RegisteredKind): readonly string[] {
  const out: string[] = [];
  const parent = new Map(states.map((s) => [s.s, s.nested?.parent] as const));
  const above = (s: string): readonly string[] => { const up: string[] = []; for (let p = parent.get(s); p !== undefined && !up.includes(p); p = parent.get(p)) up.push(p); return up; };
  const started = new Set<string>(initial?.cfg?.active ?? (initial ? [initial.s] : []));
  const seen = new Set<string>();
  for (const { s, absorbing, nested, timers } of states) for (const t of timers ?? []) {
    if (seen.has(t.timer)) out.push(`${id}: two timers are named ${t.timer}, and a line records a timer's date by its name`);
    seen.add(t.timer);
    if (started.has(s)) out.push(`${id}: the timer ${t.timer} sits on ${s}, where a node starts: no event enters it, so nothing says when the timer began`);
    if (absorbing || nested?.type === "final") out.push(`${id}: the timer ${t.timer} sits on ${s}, which nothing leaves`);
    const event = events.find((e) => e.kind === t.fires);
    if (!event) out.push(`${id}: the timer ${t.timer} fires ${t.fires}, an event the kind lacks`);
    else if (event.class !== "timer") out.push(`${id}: the timer ${t.timer} fires ${t.fires}, which is of class ${event.class} and not timer`);
    if (!moves.some((m) => m.on === t.fires && (m.from === s || above(s).includes(m.from) || above(m.from).includes(s)))) out.push(`${id}: the timer ${t.timer} fires ${t.fires}, and no row takes it while a node is in ${s}`);
  }
  return out;
}

/** The derived kinds that sit on a cycle of `after`. Empty when the derived pass is one walk. */
function derivedCycles(all: ReadonlyMap<KindId, RegisteredKind>): readonly KindId[] {
  const out: KindId[] = [];
  const done = new Set<KindId>();
  const open = new Set<KindId>();
  const walk = (id: KindId): void => {
    if (done.has(id)) return;
    if (open.has(id)) { if (!out.includes(id)) out.push(id); return; }
    open.add(id);
    for (const a of all.get(id)?.after ?? []) if (all.has(a)) walk(a);
    open.delete(id);
    done.add(id);
  };
  for (const [id, k] of all) if (k.source === "edges") walk(id);
  return out;
}

/** What an act only a person may do gives this actor: a person's passes, and anyone else's waits for a person's accept. */
export const personOrHeld = (actor: Pick<Actor, "kind">): "pass" | "hold" => (actor.kind === "person" ? "pass" : "hold");
