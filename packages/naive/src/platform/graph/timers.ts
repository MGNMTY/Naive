/**
 * Timers of a statechart (design for the kernel, EE-499 and EE-502). A timer belongs to one state. Entering the state
 * starts it, leaving the state drops it, and entering it again starts it afresh, also when history brings the state
 * back. A kind whose date must survive a pause keeps the date in the node's data, and its rule reads it from there.
 *
 * A timer that fires is a virtual event of replay and never a line. So the date of a timer that another timer's move
 * started is on no line: replay works it out again, and the release check compares the dates a state waits on besides
 * the state itself (models/chained-timer).
 */
import { macrostep, type Chart, type Config, type Trace } from "./macrostep.ts";

/** A state's timer: the event it fires, and when, counted from the moment the state was entered. A rule that gives null starts none. */
export interface StateTimer<S extends string, E extends string, T = number> { readonly state: S; readonly timer: string; readonly fires: E; readonly due: (entered: T) => T | null }
/** A timer that is running. */
export interface Waiting<S extends string, T = number> { readonly state: S; readonly timer: string; readonly due: T }

/** The timers running after a macrostep at time `at`: those of the states it left are gone, those of the states it entered start. */
export const timersAfter = <S extends string, E extends string, T = number>(rules: readonly StateTimer<S, E, T>[], waiting: readonly Waiting<S, T>[], trace: readonly Trace<S>[], at: T): readonly Waiting<S, T>[] => {
  let now = waiting;
  for (const t of trace) {
    const started = t.entered.flatMap((s) => rules.filter((r) => r.state === s).flatMap((r) => {
      const due = r.due(at);
      return due === null ? [] : [{ state: s, timer: r.timer, due }];
    }));
    now = [...now.filter((w) => !t.exited.includes(w.state)), ...started];
  }
  return now;
};

/** A node between lines: its configuration and the dates it waits on. A release check compares both. */
export interface Resting<S extends string> { readonly cfg: Config<S>; readonly waiting: readonly Waiting<S>[] }
/** One firing: which timer, when, and what it did. */
export interface Fired<S extends string> { readonly timer: string; readonly due: number; readonly state: S }
/** Fires every timer due by `until`, earliest first, each at its own date. `bound` stops a timer that keeps starting itself. */
export const fireDue = <S extends string, E extends string>(c: Chart<S, E>, rules: readonly StateTimer<S, E>[], from: Resting<S>, until: number, bound = 1000):
  { readonly _tag: "Rested"; readonly node: Resting<S>; readonly fired: readonly Fired<S>[] } | { readonly _tag: "NoEnd"; readonly timer: string } => {
  let node = from;
  const fired: Fired<S>[] = [];
  for (;;) {
    const next = node.waiting.filter((w) => w.due <= until).sort((a, b) => a.due - b.due || (a.timer < b.timer ? -1 : 1))[0];
    if (!next) return { _tag: "Rested", node, fired };
    if (fired.length >= bound) return { _tag: "NoEnd", timer: next.timer };
    fired.push({ timer: next.timer, due: next.due, state: next.state });
    const rule = rules.find((r) => r.state === next.state && r.timer === next.timer)!;
    const rest = node.waiting.filter((w) => w !== next);
    const out = macrostep(c, node.cfg, rule.fires);
    node = out._tag === "Moved" ? { cfg: out.cfg, waiting: timersAfter(rules, rest, out.trace, next.due) } : { cfg: node.cfg, waiting: rest };
  }
};

/** Same state and same dates: what a release must leave unchanged (models/chained-timer, stateonly). */
export const sameRest = <S extends string>(a: Resting<S>, b: Resting<S>): boolean => {
  const dates = (n: Resting<S>) => n.waiting.map((w) => `${w.state} ${w.timer} ${w.due}`).sort().join("|");
  return a.cfg.active.size === b.cfg.active.size && [...a.cfg.active].every((s) => b.cfg.active.has(s)) && dates(a) === dates(b);
};

/** The key of the work a timer starts. The due date is in it because a timer that starts itself again comes due
 * several times after one line, and each due date is its own work (models/timer, nodue). */
export interface TimerCause { readonly _tag: "Timer"; readonly timer: string; readonly after: number; readonly due: number }
export const timerCause = (after: number, w: { readonly timer: string; readonly due: number }): TimerCause => ({ _tag: "Timer", timer: w.timer, after, due: w.due });
