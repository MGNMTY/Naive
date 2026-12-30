// A build as the four things OMG Essence 1.2 gives for one (EE-731): a Requirement Item (Annex A.3.2.1), a Software System
// Element (A.3.2.3), a Task (A.4.2.2) and its Bugs (A.3.2.2). The state names, their descriptions and every checklist item
// are the standard's own words, from ./the-standard.ts (EE-788). What is ours is the answer to each item: the fact that
// decides it, a reason it is not asked, or that nothing answers it yet. The types refuse an item without an answer.
//
// Nothing here works a fact out. The six gates stay where they are decided, in the build kind
// (packages/naive/src/engine/kinds/build.ts): a build's `readiness` is that kind's state, and a gate has passed when the
// state is past the one that gate fails as. What Daedalus checks after "ready" (a builder took it, the tests pass on the
// head, the independent verifier passed the head, it landed) is brought by the caller.
//
// A state is worked out from the items that have a fact, so it says less than the standard's state while UNANSWERED holds
// items. Three items ask a fact of every new build that older ones are not asked (EE-736). LEFT_OUT holds the items not
// asked, each with its reason. The standard lets a practice extend these things or leave parts out (A.1.4, A.1.5).
//
// Pure.

import { criterion, stateOf, type Alpha } from "../../../statechart/src/alpha.ts";
import { ESSENCE, type Item, type Thing } from "./the-standard.ts";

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

/**
 * What answers one item of the standard: a fact that decides it (`fails` says what is wrong, or null when it holds), a
 * reason it is not asked, or that nothing answers it yet. `saysLess` is where the fact decides less than the item asks.
 */
type Answer<F> =
  | { readonly fails: (f: F) => string | null; readonly saysLess?: string }
  | { readonly notAsked: string }
  | { readonly unanswered: true };
type Answers<T extends Thing, F> = { readonly [K in Item<T>]: Answer<F> };

const by = <F>(holds: (f: F) => boolean, no: string | ((f: F) => string), saysLess?: string): Answer<F> =>
  ({ fails: (f) => (holds(f) ? null : typeof no === "string" ? no : no(f)), ...(saysLess === undefined ? {} : { saysLess }) });
const NOTHING_YET = { unanswered: true } as const;
const notAsked = (why: string) => ({ notAsked: why });

/** A thing in the standard's words, its checklists holding the items a fact answers. */
const alphaOf = <T extends Thing, F>(thing: T, answers: Answers<T, F>): Alpha<F> => ({
  name: thing,
  states: ESSENCE[thing].states.map((s) => ({
    name: s.name, description: s.description,
    checkListItem: s.checkListItem.flatMap((item) => { const a: Answer<F> = answers[item as Item<T>]; return "fails" in a ? [{ name: item, fails: a.fails }] : []; }),
  })),
});

/** The gate with this number has passed: the build's state is past the one that gate fails as. */
const gate = (n: 1 | 2 | 3 | 4 | 5 | 6) => (f: BuildFacts): boolean => STATUSES.indexOf(f.readiness) >= n;
/**
 * An item one gate answers. The gates are judged in order and the build kind names only the first that fails, so a gate
 * after that one is not known to fail: it is not judged yet.
 */
const gated = (n: 1 | 2 | 3 | 4 | 5 | 6, no: string, saysLess?: string): Answer<BuildFacts> =>
  by(gate(n), (f) => (STATUSES.indexOf(f.readiness) === n - 1 ? no : "not judged yet, because an earlier gate fails"), saysLess);
/** One of the three new facts, which a build recorded before the rule is not asked. */
const asked = (holds: (f: BuildFacts) => boolean) => (f: BuildFacts): boolean => f.recordedBeforeTheRule || holds(f);
const unproved = (f: BuildFacts): string => f.outside === null ? "it does not say which outside systems it talks to" : `no run against ${f.outside.filter((o) => o.provedBy === null).map((o) => o.system).join(", ")} itself is named`;

const REQUIREMENT_ANSWERS: Answers<"Requirement Item", BuildFacts> = {
  "Requirement Item is briefly described.": NOTHING_YET,
  "The Requirement Item is logged.": by((f) => f.record, "it has no build record"),
  "The origin of the Requirement Item is clear.": by((f) => f.decisions.length > 0, "its record cites no decision"),
  "The value of implementing the Requirement Item is clear.": by((f) => f.planLine, "the plan line its record names is not on main"),
  "The Requirement Item is justified as necessary and achievable.": gated(2, "a file it changes is covered by no plan line", "It shows that the change is planned, and not that it can be done."),
  "The Requirement Item specification technique is selected.": NOTHING_YET,
  "The Requirement Item is described clearly, concisely, and consistently.": gated(1, "a view it realizes is missing or not verified", "It is asked of the view, and not of the build's own specification."),
  "The Requirement Item is described in a verifiable way, and is possible to test.": gated(4, "its specification's model does not pass the model checker", "It shows that the model holds, and not that every rule names a test."),
  "The Requirement Item is prioritized relative to its peers.": by(asked((f) => f.rank !== null), "nothing ranks it"),
  "The Requirement Item does not specify a design or solution.": notAsked("A build is the solution to a requirement a view states. The item is asked of the view, where the design check asks it, and not of the build."),
  "The Requirement Item is ready for development.": NOTHING_YET,
  "The impact of implementing the Requirement Item is understood.": gated(3, "a decision it cites is not in force", "It shows that its decisions stand, and not which parts the change reaches."),
  "The Software System Elements involved in the implementation of the Requirement Item are known.": NOTHING_YET,
  "The development and developer testing of the code that implements the Requirement Item is complete.": gated(6, "an acceptance test does not pass, or a locked test was edited"),
  "A version of the Software System implementing the Requirement Item is available for further demonstration and testing.": by((f) => f.testsPass, "the tests have not passed on its pushed head"),
  "Tests showing that the Requirement Item has been implemented to an acceptable level of quality have been successfully executed.": by((f) => f.verifier === "pass", "the independent verifier has not passed its head"),
  "Verification report is stored and available for future reference.": by((f) => f.merged, "it is not on main", "It shows that the build landed, and not that the report can still be opened."),
};
export const REQUIREMENT_ITEM = alphaOf("Requirement Item", REQUIREMENT_ANSWERS);

const ELEMENT_ANSWERS: Answers<"Software System Element", BuildFacts> = {
  "The need for the Software System Element is recognized.": NOTHING_YET,
  "The Software System Element’s expected behavior and responsibilities in the Software System are clear.": by((f) => f.planLine, "no plan line on main names its files", "It shows where the part is, and not what it does."),
  "Any additional Software Systems that need this Software System Element are identified.": NOTHING_YET,
  "The options about whether to buy or build the Software System Element have been explored.": by(asked((f) => f.buildOrBuy !== null), "it does not say what was looked at before building"),
  "Any requirements and constraints on the Software System Element are known, such as performance requirements or memory utilization constraints.": NOTHING_YET,
  "Interfaces of the Software System Element with the other system elements are defined.": gated(5, "no person agreed its specification with a skeleton"),
  "Required interfaces of the Software System Element with other systems are defined.": NOTHING_YET,
  "Buy or build decisions have been made.": by(asked((f) => f.buildOrBuy?.decided != null), "no decision to build or buy is named"),
  "It has been specified how other Software System Elements should interact with the Software System Element.": NOTHING_YET,
  "All externally detectable outcomes are specified including data that is returned and events that may be raised.": NOTHING_YET,
  "The Software System Element has been implemented in a way that is conformant with its interfaces.": gated(6, "an acceptance test does not pass, or a locked test was edited"),
  "The Software System Element implements the operations on its provided interfaces.": NOTHING_YET,
  "The Software System Element has been verified as conformant with its interfaces by passing all its unit tests.": by((f) => f.testsPass, "the tests have not passed on its pushed head"),
  "The Software System Element is available for integration into the Software System.": NOTHING_YET,
  "All the required testing on the Software System Element is complete.": by((f) => f.verifier === "pass", "the independent verifier has not passed its head", "It shows the verifier's verdict, and not that every required check is green."),
  "The Software System Element can interoperate with the other Software System Elements in the System.": NOTHING_YET,
  "The Software System Element can interoperate with any external systems it communicates with.": by(asked((f) => f.outside !== null && f.outside.every((o) => o.provedBy !== null)), unproved),
  "Software System Element is available for use in the live environment.": by((f) => f.merged, "it is not on main"),
};
export const SOFTWARE_SYSTEM_ELEMENT = alphaOf("Software System Element", ELEMENT_ANSWERS);

const TASK_ANSWERS: Answers<"Task", BuildFacts> = {
  "A portion of work has been clearly identified, isolated and named as a task.": NOTHING_YET,
  "The objective of the task is clear.": by((f) => f.realizes.length > 0, "its record realizes no view"),
  "The activities that need to be done have been clearly described.": NOTHING_YET,
  "It is clear whether the task is a full team task, group task or individual task.": notAsked("One agent always holds a build, so the answer is the same for every build (EE-736)."),
  "The completion criteria for the task are clearly defined.": by((f) => f.acceptance > 0, "no acceptance test says when it is finished"),
  "The effort required to complete the task has been estimated and agreed.": notAsked("Agents do the work. What bounds it is the budget of a worker and the size limits of a change, and a guess at hours would be made up."),
  // A claim is let go when the build lands, so a landed build was taken.
  "A team member has accepted and is progressing the task.": by((f) => f.claimed || f.merged, "nobody holds its claim"),
  "The progress of the task is monitored.": NOTHING_YET,
  "A target completion date for the task has been agreed.": notAsked("A claim ends by itself after a day without a push, which keeps work moving without a promised date."),
  "The amount of effort required to complete the task is being tracked.": notAsked("What a worker spent is on its own budget record, and is not tied to one build."),
  "The task is determined to be complete according to its agreed to completion criteria.": by((f) => gate(6)(f) && f.merged, "it is not on main with its acceptance tests passing"),
};
export const TASK = alphaOf("Task", TASK_ANSWERS);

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

const BUG_ANSWERS: Answers<"Bug", BugFacts> = {
  "Bug has been reported and given a unique identifier.": by((b) => b.reported, "nothing reports it"),
  "Details about the Bug, and the situation within which it occurred, have been reported.": NOTHING_YET,
  "The severity of the Bug has been assessed.": by((b) => b.level !== null, "the finding gives no level"),
  "The Bug has been investigated and its impact assessed.": NOTHING_YET,
  "The Software System Elements causing the Bug have been identified.": by((b) => b.locatedIn.length > 0, "the finding names no file"),
  "The cost of fixing and testing the Bug has been estimated.": notAsked("A failing required check is fixed before the change can land whatever it costs, so an estimate would decide nothing."),
  "The Bug is ready to be fixed.": NOTHING_YET,
  "The work required to correct the offending Software System Elements has been completed.": NOTHING_YET,
  "A new Bug-free version of the Software System is available.": by((b) => b.fixedAt !== null, "the check passes on no later head"),
  "The absence of the Bug has been verified.": NOTHING_YET,
  "Tests, reviews or other appropriate activities have been undertaken to ensure that the Bug has been corrected or shown not to actually be an error, fault or flaw.": by((b) => b.closedBy !== null, "nobody confirmed the head it is fixed on"),
  "The Bug management has been finalized.": NOTHING_YET,
};
export const BUG = alphaOf("Bug", BUG_ANSWERS);

/** One item of the standard, by the thing and state it belongs to. */
interface Placed { readonly thing: string; readonly state: string; readonly item: string }
const placed = <T extends Thing, F, R>(thing: T, answers: Answers<T, F>, pick: (a: Answer<F>) => R | null): readonly (Placed & R)[] =>
  ESSENCE[thing].states.flatMap((s) => s.checkListItem.flatMap((item) => { const r = pick(answers[item as Item<T>]); return r === null ? [] : [{ thing, state: s.name, item, ...r }]; }));
const everywhere = <R>(pick: (a: Answer<never>) => R | null): readonly (Placed & R)[] =>
  [...placed("Requirement Item", REQUIREMENT_ANSWERS, pick), ...placed("Software System Element", ELEMENT_ANSWERS, pick), ...placed("Task", TASK_ANSWERS, pick), ...placed("Bug", BUG_ANSWERS, pick)];

/** The items of the standard's checklists that a build is not asked, each with its reason (EE-736). */
export const LEFT_OUT = everywhere((a) => ("notAsked" in a ? { because: a.notAsked } : null));
/** The items nothing answers yet. */
export const UNANSWERED = everywhere((a) => ("unanswered" in a ? {} : null));
/** The items whose fact decides less than the item asks, each with what is missing. */
export const SAYS_LESS = everywhere((a) => ("fails" in a && a.saysLess !== undefined ? { missing: a.saysLess } : null));

/** Every checkpoint in the way of a thing's last state, from the first state it has not reached. */
const whole = (a: Alpha<BuildFacts>, f: BuildFacts): readonly string[] => {
  const at = a.states.findIndex((s) => s.name === stateOf(a, f)) + 1;
  return a.states.slice(at).flatMap((s) => s.checkListItem.flatMap((c) => { const why = c.fails(f); return why === null ? [] : [`${criterion(a, s.name)}: "${c.name}" ${why}`]; }));
};

/** The state of each of the three things a build is, and every checkpoint still in the way of the last state of each. */
export const thingsOf = (f: BuildFacts): { readonly requirement: string | null; readonly element: string | null; readonly task: string | null; readonly inTheWay: readonly string[] } => ({
  requirement: stateOf(REQUIREMENT_ITEM, f), element: stateOf(SOFTWARE_SYSTEM_ELEMENT, f), task: stateOf(TASK, f),
  inTheWay: [REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK].flatMap((a) => whole(a, f)),
});
