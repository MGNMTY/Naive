// A thing with named states, each a checklist, in OMG Essence's words and shapes (EE-727; Essence 1.2: 9.3.2.3 Alpha, the
// State and Checkpoint sections of 9.3, and 9.5.3.6, which derives the current state). The checkpoints of a state are
// joined by AND, and a checkpoint is a condition that is true or false.
//
// The state is never stored. It is worked out on every read, as 9.5.3.6 gives it: begin before the first state, and step
// to the next state only while every checkpoint of that next state holds. So a state is reached only through the states
// before it, and a thing goes back when a checkpoint stops holding. Before its first state a thing is in no state.
//
// The chart is generated from the same definition and tells nothing the definition does not: one start, then the states
// in order, and one event, an assessment, that moves a thing one state forward or back. `alpha-test.ts` holds the two
// equal: run on the machine, the chart lands on the state worked out from the checklists.
//
// Everything here is pure, and nothing here says what the facts are: the caller brings them.

import { chartOf, configAt, macrostep, ROOT, type Chart, type Holds, type Root } from "./macrostep.ts";

/** A condition that is true or false (Essence: Checkpoint). `fails` says what is wrong, or null when it holds. */
export interface Checkpoint<F> { readonly name: string; readonly fails: (facts: F) => string | null }

/** One state of an alpha (Essence: State, with its `description` and `checkListItem`). The next entry of `states` is its successor. */
export interface AlphaState<F> { readonly name: string; readonly description: string; readonly checkListItem: readonly Checkpoint<F>[] }

/** An essential thing to work with (Essence: Alpha). `states` run from the least to the most advanced. */
export interface Alpha<F> { readonly name: string; readonly states: readonly AlphaState<F>[] }

/** Where a thing stands before its first state, as the chart names it. No state of a thing may take this name. */
export const BEFORE = "(no state)";
/** The one event of a generated chart: the checklists were read again. */
export const ASSESSED = "assessed";
export type Assessed = typeof ASSESSED;

/** A criterion in Essence's written form: `Thing::State`. */
export const criterion = <F>(alpha: Alpha<F>, state: string): string => `${alpha.name}::${state}`;

/** What is wrong with each checkpoint of one state that does not hold. */
const lacking = <F>(s: AlphaState<F>, facts: F): readonly string[] => s.checkListItem.flatMap((c) => { const why = c.fails(facts); return why === null ? [] : [`${c.name}: ${why}`]; });

/** How many states the thing has passed through, walking from before the first while the next state's checklist holds. */
const passed = <F>(alpha: Alpha<F>, facts: F): number => { const stop = alpha.states.findIndex((s) => lacking(s, facts).length > 0); return stop < 0 ? alpha.states.length : stop; };

/** The state the thing is in, or null before its first. */
export const stateOf = <F>(alpha: Alpha<F>, facts: F): string | null => alpha.states[passed(alpha, facts) - 1]?.name ?? null;

/**
 * Null when the thing is in `state` or a later one. Otherwise what stands in the way: the checkpoints that do not hold in
 * each state from the first unreached one up to `state`. A state the thing does not have is never reached, and the
 * answer names the states it has.
 */
export const reached = <F>(alpha: Alpha<F>, state: string, facts: F): string | null => {
  const upTo = alpha.states.findIndex((s) => s.name === state);
  if (upTo < 0) return `${alpha.name} has no state ${state}; it has ${alpha.states.map((s) => s.name).join(", ")}`;
  const at = passed(alpha, facts);
  if (at > upTo) return null;
  return `${criterion(alpha, state)} is not reached. ${alpha.states.slice(at, upTo + 1).flatMap((s) => lacking(s, facts).map((why) => `${criterion(alpha, s.name)}: ${why}`)).join("; ")}`;
};

/** Everything wrong with a definition, each as one sentence. Empty for a definition that can be used. */
export const alphaProblems = <F>(alpha: Alpha<F>): readonly string[] => {
  if (alpha.states.length === 0) return [`${alpha.name} has no states`];
  const names = alpha.states.map((s) => s.name);
  const first = new Map<string, string>();
  return [
    ...names.filter((n) => n === BEFORE).map(() => `${alpha.name} may not name a state ${BEFORE}: that is where a thing stands before its first state`),
    ...[...new Set(names.filter((n, i) => names.indexOf(n) < i))].map((n) => `${alpha.name} names the state ${n} twice`),
    ...alpha.states.flatMap((s) => {
      if (s.checkListItem.length === 0) return [`${criterion(alpha, s.name)} has no checklist, so it would hold of anything`];
      return s.checkListItem.flatMap((c) => {
        const earlier = first.get(c.name);
        if (earlier === undefined) { first.set(c.name, s.name); return []; }
        return earlier === s.name ? [] : [`${criterion(alpha, s.name)} repeats the checkpoint ${c.name} of ${criterion(alpha, earlier)}: a state is reached only through the states before it`];
      });
    }),
  ];
};

/**
 * The thing's chart: one start, then its states in order, and for each state a move back on an assessment and a move
 * forward on one. `configOf` writes it as XState and Stately Studio read one.
 */
export const alphaChart = <F>(alpha: Alpha<F>): Chart<string | Root, Assessed> => {
  const order = [BEFORE, ...alpha.states.map((s) => s.name)];
  return chartOf<string, Assessed>({
    states: Object.fromEntries(order.map((s) => [s, {}])),
    initial: BEFORE,
    moves: order.flatMap((s, i) => [
      ...(i > 0 ? [{ from: s, on: ASSESSED, to: order[i - 1]! } as const] : []),
      ...(i + 1 < order.length ? [{ from: s, on: ASSESSED, to: order[i + 1]! } as const] : []),
    ]),
  });
};

/**
 * The guard of a generated chart for one reading of the facts: a move forward holds when the checklists hold up to the
 * state it goes to, and a move back holds when they no longer hold up to the state it leaves.
 */
export const holdsFor = <F>(alpha: Alpha<F>, facts: F): Holds<string | Root, Assessed> => {
  const order = [BEFORE, ...alpha.states.map((s) => s.name)], at = passed(alpha, facts);
  return (t) => { const from = order.indexOf(t.from), to = order.indexOf(t.to); return to > from ? at >= to : at < from; };
};

/** Where the generated chart comes to rest, run on the machine from `from` and assessed until nothing moves. Null is before the first state. */
export const settle = <F>(alpha: Alpha<F>, from: string | null, facts: F): string | null => {
  const chart = alphaChart(alpha), holds = holdsFor(alpha, facts);
  let cfg = configAt(chart, from ?? BEFORE);
  // Each assessment moves one state toward where the checklists stand, so it is quiet within as many steps as there are states.
  for (let i = 0; i <= alpha.states.length; i++) {
    const did = macrostep(chart, cfg, ASSESSED, holds);
    if (did._tag !== "Moved") break;
    cfg = did.cfg;
  }
  const top = [...cfg.active].find((s) => s !== ROOT);
  return top === undefined || top === BEFORE ? null : top;
};
