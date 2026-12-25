/**
 * The kernel machine's macrostep: a Harel statechart run by XState (EE-549), pure.
 *
 * One admitted event runs one macrostep: a microstep for the event, then a microstep for each done event it raised,
 * until none is left. XState picks the transitions and works out what they leave, enter and remember. This file writes a
 * chart as XState writes one, hands it a node's configuration and one event, and reads back where the node came to rest
 * and what each microstep did. XState holds nothing between two calls: a node's configuration is the store's.
 *
 * A guard and an action reach the kernel through the names `holds`, `takes`, `enters` and `leaves`, so a chart's
 * configuration is plain data, which Stately Studio opens (`configOf`).
 *
 * XState follows W3C SCXML 1.0, Appendix D, but for three shapes, which no kind may have (`partings`).
 */

import { type AnyMachineSnapshot, type AnyStateMachine, assign, createMachine, type StateValue, transition } from "xstate";

export type StateNode<S extends string> =
  | { readonly type: "atomic"; readonly parent: S | null }
  | { readonly type: "final"; readonly parent: S | null }
  | { readonly type: "compound"; readonly parent: S | null; readonly initial: S; readonly history?: "shallow" | "deep" }
  | { readonly type: "parallel"; readonly parent: S | null };

export interface Chart<S extends string, E extends string> {
  readonly states: Readonly<Record<S, StateNode<S>>>;
  /** Document order matters: a state tries its transitions in this order. `history` goes to the target's history
   *  state, and a transition without it enters the target afresh, whatever the target remembers. `internal` keeps a
   *  compound source active when the target is inside it (SCXML type="internal"); without it the source is left. */
  readonly transitions: readonly Transition<S, E>[];
  readonly root: S;
}
/** `stay` is SCXML's transition with no target: it is taken, and no state is left or entered. */
export interface Transition<S extends string, E extends string> { readonly from: S; readonly on: E | `done.${S}`; readonly to: S; readonly history?: true; readonly internal?: true; readonly stay?: true; readonly when?: (cfg: ReadonlySet<S>) => boolean }

export interface Config<S extends string> { readonly active: ReadonlySet<S>; readonly history: ReadonlyMap<S, ReadonlySet<S>> }
export interface Trace<S extends string> { readonly exited: readonly S[]; readonly entered: readonly S[]; readonly done: readonly S[] }

const ancestors = <S extends string>(c: Chart<S, string>, s: S): S[] => {
  const out: S[] = [];
  for (let p = c.states[s].parent; p !== null; p = c.states[p].parent) out.push(p);
  return out;
};
/** A tree's children, in the order the chart lists them, worked out once: a replay asks for them on every line, and a tree never changes. */
const TREES = new WeakMap<object, ReadonlyMap<string, readonly string[]>>();
const treeOf = <S extends string>(c: Chart<S, string>): ReadonlyMap<S, readonly S[]> => {
  const have = TREES.get(c.states) as ReadonlyMap<S, readonly S[]> | undefined;
  if (have) return have;
  const kids = new Map<S, S[]>();
  for (const s of Object.keys(c.states) as S[]) {
    const p = c.states[s].parent;
    if (p !== null) kids.set(p, [...(kids.get(p) ?? []), s]);
  }
  TREES.set(c.states, kids);
  return kids;
};
const children = <S extends string>(c: Chart<S, string>, s: S): readonly S[] => treeOf(c).get(s) ?? [];
const isDescendant = <S extends string>(c: Chart<S, string>, s: S, of: S) => ancestors(c, s).includes(of);
/** A state entered afresh: with it, each compound's initial child and every region of a parallel, down to the leaves. */
const entered = <S extends string>(c: Chart<S, string>, s: S): readonly S[] => {
  const n: StateNode<S> | undefined = c.states[s];
  // A chart may name a state it lacks until `kindProblems` reports it: nothing is entered for it.
  if (n === undefined) return [];
  return [s, ...(n.type === "compound" ? entered(c, n.initial) : n.type === "parallel" ? children(c, s).flatMap((k) => entered(c, k)) : [])];
};

/** A compound is done when its active child is final; a parallel when every region is done. */
const isDone = <S extends string>(c: Chart<S, string>, s: S, active: ReadonlySet<S>): boolean => {
  const n = c.states[s];
  if (n.type === "compound") return children(c, s).some((k) => active.has(k) && c.states[k].type === "final");
  if (n.type === "parallel") return children(c, s).every((k) => isDone(c, k, active));
  return false;
};

/**
 * The states that finished as `entered` were entered, which joins them to `active` one by one: a final child finishes its
 * compound parent, and then each parallel above whose regions are all done. XState raises these events itself; the trace names them.
 */
const finished = <S extends string>(c: Chart<S, string>, active: Set<S>, entered: readonly S[]): readonly S[] => {
  const done: S[] = [];
  for (const s of entered) {
    active.add(s);
    if (c.states[s].type !== "final") continue;
    let p = c.states[s].parent;
    if (p === null || c.states[p].type !== "compound") continue;
    done.push(p);
    for (p = c.states[p].parent; p !== null && c.states[p].type === "parallel" && isDone(c, p, active); p = c.states[p].parent) if (!done.includes(p)) done.push(p);
  }
  return done;
};

/** What one microstep did: the states active after it, the states it left and entered, and the transitions it took. */
export interface Micro<S extends string, E extends string> { readonly active: ReadonlySet<S>; readonly trace: Trace<S>; readonly taken: readonly Transition<S, E>[] }
/** Whether a transition's guard holds now. By default its own `when` answers. */
export type Holds<S extends string, E extends string> = (t: Transition<S, E>, cfg: ReadonlySet<S>) => boolean;
const ownGuard = <S extends string, E extends string>(t: Transition<S, E>, cfg: ReadonlySet<S>): boolean => t.when?.(cfg) ?? true;

/** What one run of the chart hears from XState as it goes. It lives for one call, in the machine's context. */
interface Run {
  /** A guard asks before a transition is picked, so what the last microstep did has landed by then. */
  readonly asks: (on: object, row: number) => boolean;
  readonly leaves: (on: object, state: string) => void;
  readonly takes: (on: object, row: number) => void;
  readonly enters: (on: object, state: string) => void;
}
type Context = { readonly run: Run };

const DONE = "xstate.done.state.";
/** XState reads a dot in a target as a path, so a state's id in the machine holds none. */
const idOf = (s: string): string => s.replaceAll("%", "%25").replaceAll(".", "%2E");
const historyOf = (s: string): string => `${idOf(s)} history`;

/** Whether a row stays inside its source: an `internal` row of a compound state to a state in it. */
const staysInside = <S extends string>(c: Chart<S, string>, t: Transition<S, string>): boolean =>
  t.internal === true && c.states[t.from].type === "compound" && isDescendant(c, t.to, t.from);

/** Where a move to a state's history goes: what the state remembers, or, for a parallel, what each region does. A state with no history starts afresh. */
const resumed = <S extends string>(c: Chart<S, string>, s: S): readonly string[] => {
  const n: StateNode<S> = c.states[s];
  return n.type === "parallel" ? children(c, s).flatMap((k) => resumed(c, k)) : [`#${n.type === "compound" && n.history ? historyOf(s) : idOf(s)}`];
};

/** The chart as XState writes one, as plain data: what the machine runs and what Stately Studio opens. */
export const configOf = <S extends string, E extends string>(c: Chart<S, E>): Record<string, unknown> => {
  const node = (s: S): Record<string, unknown> => {
    const n: StateNode<S> = c.states[s], kids = children(c, s), on: Record<string, object[]> = {}, onDone: object[] = [];
    c.transitions.forEach((t, row) => {
      if (t.from !== s) return;
      // `reenter` is SCXML's external transition, which is what a transition is unless it says `internal`.
      const inside = staysInside(c, t);
      const move = { ...(t.stay ? {} : { target: t.history ? resumed(c, t.to) : `#${idOf(t.to)}`, ...(inside ? {} : { reenter: true }) }), guard: { type: "holds", params: { row } }, actions: [{ type: "takes", params: { row } }] };
      // A state may answer another state's done event too, and XState raises one under its own name for it.
      const done = t.on.startsWith("done.") ? t.on.slice("done.".length) : null;
      const event = done !== null && done in c.states ? `${DONE}${idOf(done)}` : t.on;
      (done === s ? onDone : (on[event] ??= [])).push(move);
    });
    const states = {
      ...Object.fromEntries(kids.map((k) => [idOf(k), node(k)])),
      ...(n.type === "compound" && n.history ? { [historyOf(s)]: { id: historyOf(s), type: "history", history: n.history } } : {}),
    };
    return {
      id: idOf(s), entry: [{ type: "enters", params: { state: s } }], exit: [{ type: "leaves", params: { state: s } }],
      ...(n.type === "final" || n.type === "parallel" ? { type: n.type } : {}), ...(n.type === "compound" ? { initial: idOf(n.initial) } : {}),
      ...(kids.length ? { states } : {}), ...(Object.keys(on).length ? { on } : {}), ...(onDone.length ? { onDone } : {}),
    };
  };
  return node(c.root);
};

/** A chart's machine, built once. */
const MACHINES = new WeakMap<object, { readonly machine: AnyStateMachine; readonly stateOf: ReadonlyMap<string, string> }>();
const machineOf = <S extends string, E extends string>(c: Chart<S, E>) => {
  const have = MACHINES.get(c);
  if (have) return have;
  const tells = (tell: (run: Run, on: object, params: never) => void) =>
    assign(({ context, event }: { context: Context; event: object }, params: never) => { tell(context.run, event, params); return {}; });
  const machine = createMachine({ ...configOf(c), context: {} } as never, {
    guards: { holds: ({ context, event }: { context: Context; event: object }, { row }: { row: number }) => context.run.asks(event, row) },
    actions: {
      leaves: tells((run, on, { state }: { state: string }) => { run.leaves(on, state); }),
      takes: tells((run, on, { row }: { row: number }) => { run.takes(on, row); }),
      enters: tells((run, on, { state }: { state: string }) => { run.enters(on, state); }),
    },
  } as never) as AnyStateMachine;
  // Done events that raise each other past any bound a chart of this size allows stop the run.
  machine.options = { ...machine.options, maxIterations: Object.keys(c.states).length * 2 + 2 };
  const made = { machine, stateOf: new Map((Object.keys(c.states) as S[]).map((s) => [idOf(s), s])) };
  MACHINES.set(c, made);
  return made;
};

/** Where a node is, as XState holds it. */
const snapshotOf = <S extends string>(c: Chart<S, string>, cfg: Config<S>, run: Run): AnyMachineSnapshot => {
  const { machine } = machineOf(c);
  const value = (s: S): StateValue => {
    const on = children(c, s).filter((k) => cfg.active.has(k));
    return Object.fromEntries(on.map((k) => [idOf(k), value(k)]));
  };
  const historyValue = Object.fromEntries([...cfg.history].map(([s, kept]) => [historyOf(s), [...kept].map((k) => machine.getStateNodeById(idOf(k)))]));
  return machine.resolveState({ value: value(c.root), context: { run }, historyValue });
};

/** One admitted event: its microstep, then one microstep per raised done event, run to completion. */
export type Macro<S extends string> =
  | { readonly _tag: "Moved"; readonly cfg: Config<S>; readonly trace: readonly Trace<S>[] }
  | { readonly _tag: "NoTransition" }
  /** Done events kept raising each other past any bound a chart of this size allows: the event is refused, the node is unchanged. `after` counts the done events run. */
  | { readonly _tag: "NoEnd"; readonly after: number };
/**
 * One event on a node, run to completion by XState. `each` hears every microstep in order, and each has landed before
 * the next one's guards are asked, so a guard on a done event reads what the microsteps before it did.
 */
export const macrostep = <S extends string, E extends string>(c: Chart<S, E>, cfg: Config<S>, ev: E, holds: Holds<S, E> = ownGuard, each: (on: string, did: Micro<S, E>) => void = () => {}): Macro<S> => {
  const { machine, stateOf } = machineOf(c);
  const traces: Trace<S>[] = [];
  let active: ReadonlySet<S> = cfg.active;
  let open: { readonly on: object; readonly exited: S[]; readonly entered: S[]; readonly taken: Transition<S, E>[] } | null = null;
  const land = (): void => {
    if (!open?.taken.length) return;
    const { on, exited, entered, taken } = open, after = new Set([...active].filter((s) => !exited.includes(s)));
    open = null;
    const trace = { exited, entered, done: finished(c, after, entered) };
    active = after;
    traces.push(trace);
    const type = (on as { readonly type: string }).type;
    each(type.startsWith(DONE) ? `done.${stateOf.get(type.slice(DONE.length))!}` : type, { active, trace, taken });
  };
  /** The microstep of an event. XState hands every action and guard of one microstep the same event object. */
  const of = (on: object) => {
    if (open?.on !== on) { land(); open = { on, exited: [], entered: [], taken: [] }; }
    return open!;
  };
  const run: Run = {
    asks: (on, row) => { of(on); return holds(c.transitions[row]!, active); },
    // Reaching a final state of the root ends an XState machine, which then leaves every state. A node stays where it is.
    leaves: (on, s) => { const step = of(on); if (!step.taken.length) step.exited.push(s as S); },
    takes: (on, row) => { of(on).taken.push(c.transitions[row]!); },
    enters: (on, s) => { of(on).entered.push(s as S); },
  };
  const from = snapshotOf(c, cfg, run);
  let to: AnyMachineSnapshot;
  try {
    [to] = transition(machine, from, { type: ev });
  } catch (x) {
    if (x instanceof Error && x.message.startsWith("Infinite loop detected")) return { _tag: "NoEnd", after: traces.length - 1 };
    throw x;
  }
  land();
  if (!traces.length) return { _tag: "NoTransition" };
  const history = new Map(cfg.history);
  for (const [id, kept] of Object.entries(to.historyValue)) history.set(stateOf.get(id.slice(0, -" history".length))! as S, new Set((kept as { readonly id: string }[]).map((n) => stateOf.get(n.id)! as S)));
  const resting = new Set(to._nodes.map((n) => stateOf.get(n.id)! as S));
  return { _tag: "Moved", cfg: { active: new Set([...active, ...resting].filter((s) => resting.has(s))), history: history as ReadonlyMap<S, ReadonlySet<S>> }, trace: traces };
};

/** Whether the event would take any transition, which asks the guards and changes nothing. */
export const enabled = <S extends string, E extends string>(c: Chart<S, E>, cfg: Config<S>, ev: E, holds: Holds<S, E> = ownGuard): boolean => {
  const nothing = (): void => {};
  return snapshotOf(c, cfg, { asks: (_on, row) => holds(c.transitions[row]!, cfg.active), leaves: nothing, takes: nothing, enters: nothing }).can({ type: ev });
};

/** The configuration a node starts in. */
export const initialConfig = <S extends string>(c: Chart<S, string>): Config<S> => ({ active: new Set(entered(c, c.root)), history: new Map() });
/** The configuration of a node known only by its top-level state: that state entered afresh. */
export const configAt = <S extends string>(c: Chart<S, string>, top: S): Config<S> => ({ active: new Set([c.root, ...entered(c, top)]), history: new Map() });

/** A legal configuration (SCXML 3.11): the root, every active compound has exactly one active child, every active parallel all of its children. */
export const legal = <S extends string>(c: Chart<S, string>, active: ReadonlySet<S>): boolean =>
  active.has(c.root) &&
  [...active].every((s) => {
    const n = c.states[s];
    if (n.parent !== null && !active.has(n.parent)) return false;
    const kids = children(c, s).filter((k) => active.has(k));
    return n.type === "compound" ? kids.length === 1 : n.type === "parallel" ? kids.length === children(c, s).length : true;
  });

/**
 * The three shapes on which XState and SCXML part ways, as one sentence for each row that has one. A chart with none of
 * them does the same on both, so no kind may have one (`kindProblems`).
 *
 * 1. A move between the regions of a parallel, or out of a whole region and into it again. SCXML leaves the parallel
 *    and XState stays in it.
 * 2. A move to the history of a state the node is in. XState enters states the node never left.
 * 3. One event with a row in a region and another on the parallel or above it. Once the region answers, SCXML lets the
 *    other regions take the outer row and XState does not.
 */
export const partings = <S extends string>(c: Chart<S, string>): readonly string[] => {
  const isParallel = (s: S): boolean => c.states[s].type === "parallel";
  return c.transitions.flatMap((t) => {
    const out = ancestors(c, t.from), inside = staysInside(c, t);
    if (t.history && [t.from, ...out].includes(t.to)) return [`the row ${t.from} on ${t.on} goes to the history of ${t.to}, which ${t.from} is in: a history is entered from outside its state`];
    const into = ancestors(c, t.to), around = out.find((a) => into.includes(a));
    if (!t.stay && !inside && around !== undefined && isParallel(around)) return [`the row ${t.from} on ${t.on} goes to ${t.to} across the regions of ${around}: a move stays inside one region or leaves ${around}`];
    const above = c.transitions.find((x) => x.on === t.on && out.some((a, i) => isParallel(a) && out.slice(i).includes(x.from)));
    return above ? [`${t.from} and ${above.from} both have a row on ${t.on}, with a parallel state between them: one of the two answers it`] : [];
  });
};

/** A state as a kind writes it. One with no `parent` is a top-level state, and one with no `type` is atomic. */
export type StateShape<S extends string> = { readonly parent?: S } & (
  | { readonly type?: "atomic"; readonly absorbing?: true }
  | { readonly type: "final"; readonly absorbing?: never }
  | { readonly type: "compound"; readonly absorbing?: never; readonly initial: S; readonly history?: "shallow" | "deep" }
  | { readonly type: "parallel"; readonly absorbing?: never }
);
/** The root over a kind's top-level states. No state id may hold a `#`, so no kind's own state is it. */
export const ROOT = "#";
export type Root = typeof ROOT;

/**
 * A kind as a chart: its top-level states are the children of one compound root, so a flat kind is the case where
 * every state is one. An absorbing state is final, and `to: "same"` is a transition with no target.
 */
export const chartOf = <S extends string, E extends string>(kind: {
  readonly states: Readonly<Record<S, StateShape<S>>>;
  readonly initial: S;
  readonly moves: readonly { readonly from: S | readonly S[]; readonly on: E | `done.${S}`; readonly to: S | "same"; readonly history?: true; readonly internal?: true }[];
}): Chart<S | Root, E> => {
  const states = { [ROOT]: { type: "compound", parent: null, initial: kind.initial } } as Record<S | Root, StateNode<S | Root>>;
  for (const s of Object.keys(kind.states) as S[]) {
    const n: StateShape<S> = kind.states[s], parent: S | Root = n.parent ?? ROOT;
    states[s] = n.type === "compound" ? { type: n.type, parent, initial: n.initial, ...(n.history ? { history: n.history } : {}) }
      : n.type === "parallel" || n.type === "final" ? { type: n.type, parent }
      : { type: n.absorbing ? "final" : "atomic", parent };
  }
  const transitions = kind.moves.flatMap((m) => (typeof m.from === "string" ? [m.from as S] : m.from as readonly S[]).map((from): Transition<S | Root, E> => ({
    from, on: m.on, to: m.to === "same" ? from : m.to,
    ...(m.to === "same" ? { stay: true as const } : {}), ...(m.history ? { history: m.history } : {}), ...(m.internal ? { internal: m.internal } : {}),
  })));
  return { root: ROOT, states, transitions };
};
