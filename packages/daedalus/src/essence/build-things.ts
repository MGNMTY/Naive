// A build as the four things OMG Essence 1.2 gives for one (EE-731): a Requirement Item (Annex A.3.2.1), a Software System
// Element (A.3.2.3), a Task (A.4.2.2) and its Bugs (A.3.2.2). The state names are the standard's. Each checkpoint is one
// item of the standard's checklists (Tables A.5, A.9, A.13, A.7) in our own words, answered by one fact Daedalus has.
//
// Nothing here works a fact out. The six gates stay where they are decided, in the build kind
// (packages/naive/src/engine/kinds/build.ts): a build's `readiness` is that kind's state, and a gate has passed when the
// state is past the one that gate fails as. What Daedalus checks after "ready" (a builder took it, the tests pass on the
// head, the independent verifier passed the head, it landed) is brought by the caller.
//
// Three items had no fact and now ask one of every new build (EE-736): where it ranks against its peers, that buy or
// build was explored and decided, and that it works with each outside system it talks to. A build planned before that
// rule is not asked them. The items left out are in LEFT_OUT, each with its reason. The standard lets a practice
// extend these things or leave parts out (A.1.4, A.1.5).
//
// Pure. Nothing reads these facts from a real build yet.

import { reached, stateOf, type Alpha, type Checkpoint } from "../../../statechart/src/alpha.ts";

/**
 * The build kind's seven states in the order of its gates, as the Build readiness view names them. Daedalus imports
 * nothing of Naive (EE-539), so the list is Daedalus's own here. The state command hands the preflight's state to
 * `factsOf`, so the type gate fails if the build kind gains a state this list lacks.
 */
export const STATUSES = ["unplanned", "designed", "passed", "decided", "modeled", "encoded", "ready"] as const;
export type BuildState = typeof STATUSES[number];

/** One outside system a build talks to, and the run against that system itself that shows it works. A stand-in is no such run. */
export interface OutsideSystem { readonly system: string; readonly provedBy: string | null }

/** What is known of one build. `null` is "not answered", which is different from an empty answer. */
export interface BuildFacts {
  /** It has a build record. */
  readonly record: boolean;
  /** The decisions its record cites. */
  readonly decisions: readonly string[];
  /** The plan line its record names is on main. */
  readonly planLine: boolean;
  /** The views its record realizes. */
  readonly realizes: readonly string[];
  /** How many acceptance tests its specification names. */
  readonly acceptance: number;
  /** It is only a plan, so it has nothing to test (EE-742). Absent means it is not. */
  readonly plan?: boolean;
  /** The build kind's state: the first of the six gates it fails, or ready. */
  readonly readiness: BuildState;
  /** Its plan line is older than the rule that asks the three new facts (EE-736, EE-742), so it is not asked them. */
  readonly recordedBeforeTheRule: boolean;
  /** What was looked at before building, and the decision to build or buy. */
  readonly buildOrBuy: { readonly explored: string; readonly decided: string | null } | null;
  /** Its place among the builds waiting, worked out and never written by hand. */
  readonly rank: number | null;
  /** Every outside system it talks to. Empty says it talks to none. */
  readonly outside: readonly OutsideSystem[] | null;
  /** A builder holds its claim. */
  readonly claimed: boolean;
  /** The tests pass on its pushed head. */
  readonly testsPass: boolean;
  /** The independent verifier's verdict on its head. */
  readonly verifier: "pass" | "fail" | null;
  /** It is on main. */
  readonly merged: boolean;
}

const point = (name: string, holds: (f: BuildFacts) => boolean, no: string | ((f: BuildFacts) => string)): Checkpoint<BuildFacts> =>
  ({ name, fails: (f) => (holds(f) ? null : typeof no === "string" ? no : no(f)) });
/** The gate with this number has passed: the build's state is past the one that gate fails as. */
const gate = (n: 1 | 2 | 3 | 4 | 5 | 6) => (f: BuildFacts): boolean => STATUSES.indexOf(f.readiness) >= n;
/**
 * A checkpoint one gate answers. The gates are judged in order and the build kind names only the first that fails, so
 * a gate after that one is not known to fail: it is not judged yet.
 */
const gated = (name: string, n: 1 | 2 | 3 | 4 | 5 | 6, no: string): Checkpoint<BuildFacts> =>
  point(name, gate(n), (f) => (STATUSES.indexOf(f.readiness) === n - 1 ? no : "not judged yet, because an earlier gate fails"));
/** One of the three new facts, which a build recorded before the rule is not asked. */
const asked = (holds: (f: BuildFacts) => boolean) => (f: BuildFacts): boolean => f.recordedBeforeTheRule || holds(f);
const unproved = (f: BuildFacts): string => f.outside === null ? "it does not say which outside systems it talks to" : `no run against ${f.outside.filter((o) => o.provedBy === null).map((o) => o.system).join(", ")} itself is named`;

export const REQUIREMENT_ITEM: Alpha<BuildFacts> = { name: "Requirement Item", states: [
  { name: "Identified", description: "What the system must do has been identified.", checkListItem: [
    point("it is logged", (f) => f.record, "it has no build record"),
    point("its origin is clear", (f) => f.decisions.length > 0, "its record cites no decision"),
    point("its value is clear", (f) => f.planLine, "the plan line its record names is not on main"),
  ] },
  { name: "Described", description: "It is ready to be implemented.", checkListItem: [
    gated("it is described clearly and consistently", 1, "a view it realizes is missing or not verified"),
    gated("it is justified as necessary", 2, "a file it changes is covered by no plan line"),
    gated("its impact is understood", 3, "a decision it cites is not in force"),
    gated("it can be tested", 4, "its specification's model does not pass the model checker"),
    point("it is ranked against its peers", asked((f) => f.rank !== null), "nothing ranks it"),
  ] },
  { name: "Implemented", description: "It is implemented in the system and shown to work.", checkListItem: [
    gated("it is developed and tested as agreed", 6, "an acceptance test does not pass, or a locked test was edited"),
    point("a version with it is available", (f) => f.testsPass, "the tests have not passed on its pushed head"),
  ] },
  { name: "Verified", description: "That the system implements it has been confirmed.", checkListItem: [
    point("tests of acceptable quality were run", (f) => f.verifier === "pass", "the independent verifier has not passed its head"),
    point("the report is kept", (f) => f.merged, "it is not on main"),
  ] },
] };

export const SOFTWARE_SYSTEM_ELEMENT: Alpha<BuildFacts> = { name: "Software System Element", states: [
  { name: "Identified", description: "It is identified as a part of the system, and its place is clear.", checkListItem: [
    point("its place in the system is clear", (f) => f.planLine, "no plan line on main names its files"),
    point("buy or build was explored", asked((f) => f.buildOrBuy !== null), "it does not say what was looked at before building"),
  ] },
  { name: "Interfaces Agreed", description: "Its interfaces have been agreed.", checkListItem: [
    gated("its interfaces are defined and agreed", 5, "no person agreed its specification with a skeleton"),
    point("the buy or build decision is made", asked((f) => f.buildOrBuy?.decided != null), "no decision to build or buy is named"),
  ] },
  { name: "Developed", description: "It is implemented and tested, and believed ready to join the system.", checkListItem: [
    gated("it conforms to its interfaces", 6, "an acceptance test does not pass, or a locked test was edited"),
    point("it passes its tests", (f) => f.testsPass, "the tests have not passed on its pushed head"),
  ] },
  { name: "Ready", description: "It is verified and ready for use as part of the system.", checkListItem: [
    point("all the required testing is complete", (f) => f.verifier === "pass", "the independent verifier has not passed its head"),
    point("it works with the outside systems it talks to", asked((f) => f.outside !== null && f.outside.every((o) => o.provedBy !== null)), unproved),
    point("it is available for use", (f) => f.merged, "it is not on main"),
  ] },
] };

export const TASK: Alpha<BuildFacts> = { name: "Task", states: [
  { name: "Identified", description: "The task is identified and ready to be done.", checkListItem: [
    point("its objective is clear", (f) => f.realizes.length > 0, "its record realizes no view"),
    point("its finish condition is defined", (f) => f.plan === true || f.acceptance > 0, "no acceptance test says when it is finished"),
  ] },
  { name: "In Progress", description: "A builder has accepted it and work has started.", checkListItem: [
    // A claim is let go when the build lands, so a landed build was taken.
    point("a builder has accepted it", (f) => f.claimed || f.merged, "nobody holds its claim"),
  ] },
  { name: "Done", description: "The work the task asks is complete.", checkListItem: [
    point("its finish condition is met as agreed", (f) => f.merged && (f.plan === true || gate(6)(f)), (f) => (f.plan === true ? "it is not on main" : "it is not on main with its acceptance tests passing")),
  ] },
] };

/** What is known of one failing check or finding. */
export interface BugFacts {
  /** It is reported under an id of its own. */
  readonly reported: boolean;
  /** How serious it is, as the finding says. */
  readonly level: "error" | "warning" | "note" | null;
  /** The files that cause it. */
  readonly locatedIn: readonly string[];
  /** The head on which the check passes again. */
  readonly fixedAt: string | null;
  /** Who confirmed that head. */
  readonly closedBy: string | null;
}

export const BUG: Alpha<BugFacts> = { name: "Bug", states: [
  { name: "Detected", description: "A fault in the system is observed and logged.", checkListItem: [
    { name: "it is reported under its own id", fails: (b) => (b.reported ? null : "nothing reports it") },
    { name: "its severity is assessed", fails: (b) => (b.level !== null ? null : "the finding gives no level") },
  ] },
  { name: "Located", description: "Its cause in the system has been found.", checkListItem: [
    { name: "the parts that cause it are identified", fails: (b) => (b.locatedIn.length > 0 ? null : "the finding names no file") },
  ] },
  { name: "Fixed", description: "It has been removed from the system.", checkListItem: [
    { name: "a version without it is available", fails: (b) => (b.fixedAt !== null ? null : "the check passes on no later head") },
  ] },
  { name: "Closed", description: "Its removal has been confirmed.", checkListItem: [
    { name: "its absence is confirmed", fails: (b) => (b.closedBy !== null ? null : "nobody confirmed the head it is fixed on") },
  ] },
] };

/** The items of the standard's checklists that a build is not asked, each with its reason (EE-736). */
export const LEFT_OUT: readonly { readonly thing: string; readonly state: string; readonly item: string; readonly because: string }[] = [
  { thing: "Requirement Item", state: "Described", item: "it does not prescribe a solution", because: "A build is the solution to a requirement a view states. The item is asked of the view, where the design check asks it, and not of the build." },
  { thing: "Task", state: "Identified", item: "the effort is estimated and agreed", because: "Agents do the work. What bounds it is the budget of a worker and the size limits of a change, and a guess at hours would be made up." },
  { thing: "Task", state: "In Progress", item: "a target date is agreed", because: "A claim ends by itself after a day without a push, which keeps work moving without a promised date." },
  { thing: "Task", state: "In Progress", item: "the effort spent is tracked", because: "What a worker spent is on its own budget record, and is not tied to one build." },
  { thing: "Bug", state: "Located", item: "the cost of fixing it is estimated", because: "A failing required check is fixed before the change can land whatever it costs, so an estimate would decide nothing." },
];

const whole = (a: Alpha<BuildFacts>, f: BuildFacts): readonly string[] => {
  const why = reached(a, a.states[a.states.length - 1]!.name, f);
  return why === null ? [] : why.slice(why.indexOf(". ") + 2).split("; ");
};

/** The state of each of the three things a build is, and every checkpoint still in the way of the last state of each. */
export const thingsOf = (f: BuildFacts): { readonly requirement: string | null; readonly element: string | null; readonly task: string | null; readonly inTheWay: readonly string[] } => ({
  requirement: stateOf(REQUIREMENT_ITEM, f), element: stateOf(SOFTWARE_SYSTEM_ELEMENT, f), task: stateOf(TASK, f),
  inTheWay: [REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK].flatMap((a) => whole(a, f)),
});
