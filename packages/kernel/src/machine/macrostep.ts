/**
 * The kernel machine's macrostep: Harel statecharts with SCXML's algorithm (W3C SCXML 1.0, Appendix D), pure.
 * Design for the kernel (EE-499) written as the code it is: the machine view's Function and Behavior bind here.
 *
 * One admitted event runs one macrostep: a microstep for the event, then a microstep for each done event it raised,
 * until none is left. Each active leaf, in document order, picks the first enabled transition of itself or its nearest
 * ancestor. When two picks would exit the same state, a source inside the other's source wins, and otherwise the pick
 * made first wins (SCXML selectTransitions and removeConflictingTransitions). Depth never decides between two regions.
 */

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
/** A tree's children and document order, worked out once: a replay asks for them on every line, and a tree never changes. */
const TREES = new WeakMap<object, { readonly children: ReadonlyMap<string, readonly string[]>; readonly order: readonly string[] }>();
const treeOf = <S extends string>(c: Chart<S, string>): { readonly children: ReadonlyMap<S, readonly S[]>; readonly order: readonly S[] } => {
  const have = TREES.get(c.states) as { readonly children: ReadonlyMap<S, readonly S[]>; readonly order: readonly S[] } | undefined;
  if (have) return have;
  const kids = new Map<S, S[]>();
  for (const s of Object.keys(c.states) as S[]) {
    const p = c.states[s].parent;
    if (p !== null) kids.set(p, [...(kids.get(p) ?? []), s]);
  }
  const walk = (s: S): S[] => [s, ...(kids.get(s) ?? []).flatMap(walk)];
  const made = { children: kids, order: walk(c.root) };
  TREES.set(c.states, made);
  return made;
};
const children = <S extends string>(c: Chart<S, string>, s: S): readonly S[] => treeOf(c).children.get(s) ?? [];
const isDescendant = <S extends string>(c: Chart<S, string>, s: S, of: S) => ancestors(c, s).includes(of);
/** Every state in document order: a state before its children, siblings in the order the chart lists them. */
const documentOrder = <S extends string>(c: Chart<S, string>): readonly S[] => treeOf(c).order;
/** The least common compound ancestor of a set of states (SCXML findLCCA). */
const lcca = <S extends string>(c: Chart<S, string>, xs: readonly S[]): S => {
  for (const a of ancestors(c, xs[0]!)) if (c.states[a].type === "compound" || a === c.root) if (xs.slice(1).every((x) => isDescendant(c, x, a))) return a;
  return c.root;
};

/** The states to enter for target `t`, completed downward by initial states, history and every region of a parallel. */
const entrySet = <S extends string>(c: Chart<S, string>, t: S, useHistory: boolean, h: ReadonlyMap<S, ReadonlySet<S>>, into: Set<S>): void => {
  const n: StateNode<S> | undefined = c.states[t];
  // A chart may name a state it lacks until `kindProblems` reports it: nothing is entered for it.
  if (n === undefined) return;
  into.add(t);
  if (n.type === "compound") {
    const remembered = useHistory ? h.get(t) : undefined;
    if (remembered && remembered.size && n.history === "deep") {
      // Deep history remembers active leaves at any depth: enter each leaf with every state between it and t.
      for (const r of remembered) for (const a of [r, ...ancestors(c, r)]) { if (a === t) break; into.add(a); }
    } else if (remembered && remembered.size) for (const r of remembered) { if (c.states[r].parent === t) entrySet(c, r, false, h, into); }
    else entrySet(c, n.initial, false, h, into);
  }
  if (n.type === "parallel") for (const k of children(c, t)) entrySet(c, k, useHistory, h, into);
};

/** The states a transition goes to: its target, or for a history target what the history holds, else the initial child
 *  (SCXML getEffectiveTargetStates). A move from a child to its own parent's history so stays inside the parent. */
const effectiveTargets = <S extends string>(c: Chart<S, string>, t: { readonly to: S; readonly history?: true }, h: ReadonlyMap<S, ReadonlySet<S>>): readonly S[] => {
  const n = c.states[t.to];
  if (t.history !== true || n.type !== "compound") return [t.to];
  const remembered = h.get(t.to);
  return remembered && remembered.size ? [...remembered] : [n.initial];
};

/** A compound is done when its active child is final; a parallel when every region is done. */
const isDone = <S extends string>(c: Chart<S, string>, s: S, active: ReadonlySet<S>): boolean => {
  const n = c.states[s];
  if (n.type === "compound") return children(c, s).some((k) => active.has(k) && c.states[k].type === "final");
  if (n.type === "parallel") return children(c, s).every((k) => isDone(c, k, active));
  return false;
};

/** What one microstep did: the configuration after it, the states it left and entered, and the transitions it took. */
export interface Micro<S extends string, E extends string> { readonly cfg: Config<S>; readonly trace: Trace<S>; readonly taken: readonly Transition<S, E>[] }
/** Whether a transition's guard holds now. By default its own `when` answers. */
export type Holds<S extends string, E extends string> = (t: Transition<S, E>, cfg: ReadonlySet<S>) => boolean;
const ownGuard = <S extends string, E extends string>(t: Transition<S, E>, cfg: ReadonlySet<S>): boolean => t.when?.(cfg) ?? true;

/** One microstep. Null when no transition is enabled. */
export const microstep = <S extends string, E extends string>(c: Chart<S, E>, cfg: Config<S>, ev: string, holds: Holds<S, E> = ownGuard): Micro<S, E> | null => {
  const order = documentOrder(c);
  type T = Transition<S, E>;
  const leaves = order.filter((s) => cfg.active.has(s) && !children(c, s).length);
  const picks = leaves.flatMap((leaf): T[] => {
    for (const s of [leaf, ...ancestors(c, leaf)]) {
      const t = c.transitions.find((x) => x.from === s && x.on === ev && holds(x, cfg.active));
      if (t) return [t];
    }
    return [];
  });
  const domainOf = (t: T): S => {
    const targets = effectiveTargets(c, t, cfg.history);
    const inside = t.internal === true && c.states[t.from].type === "compound" && targets.every((s) => isDescendant(c, s, t.from));
    return inside ? t.from : lcca(c, [t.from, ...targets]);
  };
  const domains = new Map([...new Set(picks)].map((t) => [t, domainOf(t)]));
  const exitOf = (t: T) => t.stay === true ? [] : [...cfg.active].filter((s) => isDescendant(c, s, domains.get(t)!));
  let chosen: T[] = [];
  for (const t of domains.keys()) {
    const exits = exitOf(t);
    const rivals = chosen.filter((x) => exitOf(x).some((s) => exits.includes(s)));
    if (rivals.every((x) => isDescendant(c, t.from, x.from))) chosen = [...chosen.filter((x) => !rivals.includes(x)), t];
  }
  if (!chosen.length) return null;

  const leaving = new Set(chosen.flatMap(exitOf));
  const exit = order.filter((s) => leaving.has(s)).reverse();
  const history = new Map(cfg.history);
  for (const s of exit) {
    const n = c.states[s];
    if (n.type === "compound" && n.history) {
      const kept = [...cfg.active].filter((x) => (n.history === "deep" ? isDescendant(c, x, s) && c.states[x].type !== "compound" && c.states[x].type !== "parallel" : c.states[x].parent === s));
      history.set(s, new Set(kept));
    }
  }
  const active = new Set([...cfg.active].filter((s) => !exit.includes(s)));
  const enter = new Set<S>();
  for (const t of chosen) {
    if (t.stay === true) continue;
    entrySet(c, t.to, t.history === true, history, enter);
    for (const a of ancestors(c, t.to)) if (isDescendant(c, a, domains.get(t)!)) enter.add(a);
    // A parallel ancestor entered on the way down enters every one of its regions.
    for (const a of ancestors(c, t.to)) if (c.states[a].type === "parallel" && !active.has(a)) for (const k of children(c, a)) if (!enter.has(k) && !isDescendant(c, t.to, k)) entrySet(c, k, false, history, enter);
  }
  // A state that never left is not entered again.
  const entered = order.filter((s) => enter.has(s) && !active.has(s));
  // Entering a final child finishes its compound parent, and then each parallel above whose regions are all done. It is
  // asked state by state as each is entered, so a parallel finishes with its last region and never before it.
  const done: S[] = [];
  for (const s of entered) {
    active.add(s);
    if (c.states[s].type !== "final") continue;
    let p = c.states[s].parent;
    if (p === null || c.states[p].type !== "compound") continue;
    done.push(p);
    for (p = c.states[p].parent; p !== null && c.states[p].type === "parallel" && isDone(c, p, active); p = c.states[p].parent) if (!done.includes(p)) done.push(p);
  }
  return { cfg: { active, history }, trace: { exited: exit, entered, done }, taken: chosen };
};

/** One admitted event: its microstep, then one microstep per raised done event, run to completion. */
export type Macro<S extends string> =
  | { readonly _tag: "Moved"; readonly cfg: Config<S>; readonly trace: readonly Trace<S>[] }
  | { readonly _tag: "NoTransition" }
  /** Done events kept raising each other past any bound a chart of this size allows: the event is refused, the node is unchanged. */
  | { readonly _tag: "NoEnd"; readonly after: number };
/** `each` hears every microstep as it lands, before the next one's guards are asked, so a guard on a done event reads
 *  what the microsteps before it did. */
export const macrostep = <S extends string, E extends string>(c: Chart<S, E>, cfg: Config<S>, ev: E, holds: Holds<S, E> = ownGuard, each: (on: string, did: Micro<S, E>) => void = () => {}): Macro<S> => {
  const first = microstep(c, cfg, ev, holds);
  if (!first) return { _tag: "NoTransition" };
  each(ev, first);
  const traces = [first.trace];
  let now = first.cfg;
  const queue = [...first.trace.done];
  const bound = Object.keys(c.states).length * 2;
  for (let n = 0; queue.length; n++) {
    if (n > bound) return { _tag: "NoEnd", after: n };
    const s = queue.shift()!;
    const next = microstep(c, now, `done.${s}`, holds);
    if (next) { each(`done.${s}`, next); now = next.cfg; traces.push(next.trace); queue.push(...next.trace.done); }
  }
  return { _tag: "Moved", cfg: now, trace: traces };
};

/** The configuration a node starts in. */
export const initialConfig = <S extends string>(c: Chart<S, string>): Config<S> => ({ active: inOrder(c, entering(c, c.root)), history: new Map() });
/** The configuration of a node known only by its top-level state: that state entered afresh. */
export const configAt = <S extends string>(c: Chart<S, string>, top: S): Config<S> => ({ active: inOrder(c, new Set([c.root, ...entering(c, top)])), history: new Map() });
const entering = <S extends string>(c: Chart<S, string>, s: S): ReadonlySet<S> => {
  const enter = new Set<S>();
  entrySet(c, s, false, new Map(), enter);
  return enter;
};
const inOrder = <S extends string>(c: Chart<S, string>, of: ReadonlySet<S>): ReadonlySet<S> => new Set(documentOrder(c).filter((s) => of.has(s)));

/** A legal configuration (SCXML 3.11): the root, every active compound has exactly one active child, every active parallel all of its children. */
export const legal = <S extends string>(c: Chart<S, string>, active: ReadonlySet<S>): boolean =>
  active.has(c.root) &&
  [...active].every((s) => {
    const n = c.states[s];
    if (n.parent !== null && !active.has(n.parent)) return false;
    const kids = children(c, s).filter((k) => active.has(k));
    return n.type === "compound" ? kids.length === 1 : n.type === "parallel" ? kids.length === children(c, s).length : true;
  });

/** The shapes on which XState and SCXML part ways, as one sentence for each row that has one (EE-549). Not filled in yet. */
export const partings = <S extends string>(_c: Chart<S, string>): readonly string[] => [];
/** The chart as XState writes one, as plain data (EE-549). Not filled in yet. */
export const configOf = <S extends string, E extends string>(_c: Chart<S, E>): Record<string, unknown> => ({});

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
