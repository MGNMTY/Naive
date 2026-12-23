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
  readonly transitions: readonly { readonly from: S; readonly on: E | `done.${S}`; readonly to: S; readonly history?: true; readonly internal?: true; readonly when?: (cfg: ReadonlySet<S>) => boolean }[];
  readonly root: S;
}

export interface Config<S extends string> { readonly active: ReadonlySet<S>; readonly history: ReadonlyMap<S, ReadonlySet<S>> }
export interface Trace<S extends string> { readonly exited: readonly S[]; readonly entered: readonly S[]; readonly done: readonly S[] }

const ancestors = <S extends string>(c: Chart<S, string>, s: S): S[] => {
  const out: S[] = [];
  for (let p = c.states[s].parent; p !== null; p = c.states[p].parent) out.push(p);
  return out;
};
const children = <S extends string>(c: Chart<S, string>, s: S): S[] => (Object.keys(c.states) as S[]).filter((x) => c.states[x].parent === s);
const isDescendant = <S extends string>(c: Chart<S, string>, s: S, of: S) => ancestors(c, s).includes(of);
/** Every state in document order: a state before its children, siblings in the order the chart lists them. */
const documentOrder = <S extends string>(c: Chart<S, string>): S[] => {
  const walk = (s: S): S[] => [s, ...children(c, s).flatMap(walk)];
  return walk(c.root);
};
/** The least common compound ancestor of a set of states (SCXML findLCCA). */
const lcca = <S extends string>(c: Chart<S, string>, xs: readonly S[]): S => {
  for (const a of ancestors(c, xs[0]!)) if (c.states[a].type === "compound" || a === c.root) if (xs.slice(1).every((x) => isDescendant(c, x, a))) return a;
  return c.root;
};

/** The states to enter for target `t`, completed downward by initial states, history and every region of a parallel. */
const entrySet = <S extends string>(c: Chart<S, string>, t: S, useHistory: boolean, h: ReadonlyMap<S, ReadonlySet<S>>, into: Set<S>): void => {
  into.add(t);
  const n = c.states[t];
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

/** One microstep. Null when no transition is enabled. */
export const microstep = <S extends string, E extends string>(c: Chart<S, E>, cfg: Config<S>, ev: string): { readonly cfg: Config<S>; readonly trace: Trace<S> } | null => {
  const order = documentOrder(c);
  type T = Chart<S, E>["transitions"][number];
  const leaves = order.filter((s) => cfg.active.has(s) && !children(c, s).length);
  const picks = leaves.flatMap((leaf): T[] => {
    for (const s of [leaf, ...ancestors(c, leaf)]) {
      const t = c.transitions.find((x) => x.from === s && x.on === ev && (x.when?.(cfg.active) ?? true));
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
  const exitOf = (t: T) => [...cfg.active].filter((s) => isDescendant(c, s, domains.get(t)!));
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
    entrySet(c, t.to, t.history === true, history, enter);
    for (const a of ancestors(c, t.to)) if (isDescendant(c, a, domains.get(t)!)) enter.add(a);
    // A parallel ancestor entered on the way down enters every one of its regions.
    for (const a of ancestors(c, t.to)) if (c.states[a].type === "parallel" && !active.has(a)) for (const k of children(c, a)) if (!enter.has(k) && !isDescendant(c, t.to, k)) entrySet(c, k, false, history, enter);
  }
  // A state that never left is not entered again.
  const entered = order.filter((s) => enter.has(s) && !active.has(s));
  for (const s of entered) active.add(s);
  // Entering a final child finishes its compound parent, and then each parallel above whose regions are all done.
  const done: S[] = [];
  for (const s of entered) {
    if (c.states[s].type !== "final") continue;
    let p = c.states[s].parent;
    if (p === null || c.states[p].type !== "compound") continue;
    done.push(p);
    for (p = c.states[p].parent; p !== null && c.states[p].type === "parallel" && isDone(c, p, active); p = c.states[p].parent) if (!done.includes(p)) done.push(p);
  }
  return { cfg: { active, history }, trace: { exited: exit, entered, done } };
};

/** One admitted event: its microstep, then one microstep per raised done event, run to completion. */
export type Macro<S extends string> =
  | { readonly _tag: "Moved"; readonly cfg: Config<S>; readonly trace: readonly Trace<S>[] }
  | { readonly _tag: "NoTransition" }
  /** Done events kept raising each other past any bound a chart of this size allows: the event is refused, the node is unchanged. */
  | { readonly _tag: "NoEnd"; readonly after: number };
export const macrostep = <S extends string, E extends string>(c: Chart<S, E>, cfg: Config<S>, ev: E): Macro<S> => {
  const first = microstep(c, cfg, ev);
  if (!first) return { _tag: "NoTransition" };
  const traces = [first.trace];
  let now = first.cfg;
  const queue = [...first.trace.done];
  const bound = Object.keys(c.states).length * 2;
  for (let n = 0; queue.length; n++) {
    if (n > bound) return { _tag: "NoEnd", after: n };
    const s = queue.shift()!;
    const next = microstep(c, now, `done.${s}`);
    if (next) { now = next.cfg; traces.push(next.trace); queue.push(...next.trace.done); }
  }
  return { _tag: "Moved", cfg: now, trace: traces };
};

/** The configuration a node starts in. */
export const initialConfig = <S extends string>(c: Chart<S, string>): Config<S> => {
  const enter = new Set<S>();
  entrySet(c, c.root, false, new Map(), enter);
  return { active: enter, history: new Map() };
};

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
 * Today's flat kinds on the new machine: every flat status becomes an atomic child of one compound root, every row a
 * transition. Replay of any timeline gives, on both machines, the same status (the one active atomic state), which
 * the fixture replay checks for every kind on main before the flat machine is removed.
 */
export const fromFlat = <S extends string, E extends string>(flat: {
  readonly states: Readonly<Record<S, { readonly absorbing?: true }>>;
  readonly initial: S;
  readonly moves: readonly { readonly from: S | readonly S[]; readonly on: E; readonly to: S | "same" }[];
}): Chart<S | "kind", E> => {
  const states = { kind: { type: "compound", parent: null, initial: flat.initial } } as Record<S | "kind", StateNode<S | "kind">>;
  for (const s of Object.keys(flat.states) as S[]) states[s] = { type: flat.states[s].absorbing ? "final" : "atomic", parent: "kind" };
  const transitions = flat.moves.flatMap((m) => (typeof m.from === "string" ? [m.from] : m.from).map((from) => ({ from, on: m.on, to: m.to === "same" ? from : m.to })));
  return { root: "kind", states, transitions };
};
