/**
 * The kernel's goal: the one thing a person declares about a system of interest (EE-493). Everything else about
 * the system is computed from its history, and so is a goal's progress. Design for the kernel, not wired.
 *
 * One kind, "goal" (ISO 9000:2015 3.7.1 objective; OMG BMM goal and objective): measures and a due date are what let
 * it settle. Its life region is today's lifecycle (packages/naive/src/records/goal.schema.json) unchanged.
 *
 * Today's goal (packages/naive/src/records/goal.schema.json) holds its measures as text: a statement and a target.
 * Nothing on the graph says what a measure reads, so the purpose of a kind cannot be worked out. Here a measure is a
 * computation over declared edges, the edge `measures` runs from the goal to every node the computation reads, and a
 * kind's purpose is the goals that reach it over `measures` and then `feeds` or `derives` upstream.
 */
import type { Effective, Instant, KindId, NodeId } from "../../../../kernel/src/machine/machine.ts";
import type { GoalRef, GoalReach } from "../../../../kernel/src/machine/kind-aspects.ts";

/** A number with its unit, never a bare string. */
export interface Quantity<U extends string> { readonly value: number; readonly unit: U }

/**
 * A measure: what it reads (by kind, so the edge is known before any node exists) and the computation, which is
 * pure. Arithmetic, dates and counts are code: no model reads a measure.
 */
export interface Measure<U extends string> {
  readonly reads: readonly KindId[];
  readonly compute: (read: (kind: KindId) => readonly Effective[], at: Instant) => Quantity<U>;
  readonly target: Quantity<U>;
  readonly direction: "at-least" | "at-most";
}

/**
 * The goal's statechart. Two regions run at once: `life` (what a person has done with the goal) and `progress` (what
 * the measures say now, computed on every read). A person moves `life`; code moves `progress`; only a person turns
 * `progress: reached` into `life: met`. That split is the reason this is a statechart with parallel regions, not a
 * flat table of statuses.
 *
 *   life:      proposed -> active -> met | missed | dropped | superseded;  a settled goal reopens to active only
 *   progress:  unmeasured -> short | reached        (derived; absent while life is proposed)
 */
export type Life = "proposed" | "active" | "met" | "missed" | "dropped" | "superseded";
export type Progress = "unmeasured" | "short" | "reached";

export interface GoalState { readonly life: Life; readonly progress: Progress | null; readonly due: Instant | null }

/** The person's events. Each is `by: person`; an agent's attempt is held as a draft (EE-058). */
export type GoalEvent =
  | { readonly kind: "adopt" }
  | { readonly kind: "meet" }
  | { readonly kind: "miss" }
  | { readonly kind: "drop"; readonly why: string }
  | { readonly kind: "supersede"; readonly by: NodeId }
  | { readonly kind: "reopen" };

/** The `life` region's table. Null means refused. Pure. */
export const lifeStep = (s: GoalState, e: GoalEvent, at: Instant): Life | null => {
  switch (e.kind) {
    case "adopt": return s.life === "proposed" ? "active" : null;
    /** A person may only declare met what the measures say is reached: the guard reads the other region. */
    case "meet": return s.life === "active" && s.progress === "reached" ? "met" : null;
    /** Missed needs a due date that has passed: a goal with no due date (a BMM goal, not an objective) can stay active but never settles as met or missed. */
    case "miss": return s.life === "active" && s.due !== null && Date.parse(at) >= Date.parse(s.due) && s.progress !== "reached" ? "missed" : null;
    case "drop": return s.life === "proposed" || s.life === "active" ? "dropped" : null;
    case "supersede": return s.life === "proposed" || s.life === "active" ? "superseded" : null;
    case "reopen": return s.life === "met" || s.life === "missed" || s.life === "dropped" || s.life === "superseded" ? "active" : null;
  }
};

/** The `progress` region: computed, never stored. */
export const progressOf = <U extends string>(life: Life, measures: readonly Measure<U>[], read: (kind: KindId) => readonly Effective[], at: Instant): Progress | null => {
  if (life === "proposed") return null;
  if (measures.length === 0) return "unmeasured";
  const reached = measures.every((m) => {
    const v = m.compute(read, at);
    return m.direction === "at-least" ? v.value >= m.target.value : v.value <= m.target.value;
  });
  return reached ? "reached" : "short";
};

/** Which goals a kind serves: the goals whose measures read it, or read something it feeds or derives. */
export const goalReach = (
  goals: readonly { readonly ref: GoalRef; readonly measures: readonly Measure<string>[] }[],
  downstream: (kind: KindId) => readonly KindId[],
): GoalReach => ({
  goalsReading: (kind) =>
    goals.filter((g) => g.measures.some((m) => m.reads.some((r) => r === kind || downstream(kind).includes(r)))).map((g) => g.ref),
});
