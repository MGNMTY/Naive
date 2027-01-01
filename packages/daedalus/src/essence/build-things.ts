// A build as the four things OMG Essence 1.2 gives for one (EE-731): a Requirement Item (Annex A.3.2.1), a Software System
// Element (A.3.2.3), a Task (A.4.2.2) and its Bugs (A.3.2.2). The state names, their descriptions and every checklist item
// are the standard's own words, from ./the-standard.ts (EE-788). What is ours is the answer to each item: the fact that
// decides it. The types refuse an item without an answer, and no item is left out (EE-789).
//
// Nothing here works a fact out. The six gates stay where they are decided, in the build kind
// (packages/naive/src/engine/kinds/build.ts): a build's `readiness` is that kind's state, and a gate has passed when the
// state is past the one that gate fails as. What Daedalus checks after "ready" (a builder took it, the tests pass on the
// head, the independent verifier passed the head, it landed) is brought by the caller.
//
// Where code cannot decide an item, a reviewer or a named person judges it, and never the agent that built it (EE-789). A
// state is worked out from all of its items, and UNANSWERED would name one that nothing answers. A build planned before an
// item could be answered is not asked it, and that is said for each build (EE-736, EE-789).
//
// Pure.

import { criterion, stateOf, type Alpha } from "../../../statechart/src/alpha.ts";
import { OF_A_BUILD } from "./activities.ts";
import { ESSENCE, type Item, type Thing } from "./the-standard.ts";

/**
 * The build kind's seven states in the order of its gates, as the Build readiness view names them. Daedalus imports
 * nothing of Naive (EE-539), so the list is Daedalus's own here. The state command hands the preflight's state to
 * `factsOf`, so the type gate fails if the build kind gains a state this list lacks.
 */
export const STATUSES = ["unplanned", "designed", "passed", "decided", "modeled", "encoded", "ready"] as const;
export type BuildState = typeof STATUSES[number];

/** One outside system a build talks to, and the run against that system itself that shows it works. A stand-in is no such run. */
export interface OutsideSystem { readonly system: string; readonly provedBy: string | null; /** What the build needs that system to offer. */ readonly needs: string | null }

/** The items code cannot decide, in the standard's words, which a reviewer or a named person judges (EE-789). */
export const JUDGED = [
  "The Requirement Item is justified as necessary and achievable.",
  "The Requirement Item is described clearly, concisely, and consistently.",
  "The Requirement Item does not specify a design or solution.",
  "It has been specified how other Software System Elements should interact with the Software System Element.",
] as const;
export type JudgedItem = typeof JUDGED[number];
/** What somebody judged of one item, and why it does not count, when it does not: the builder said it, or what was judged has changed. */
export interface Judgement { readonly holds: boolean; readonly by: string; readonly because: string; readonly void: string | null }

/** What git shows of a build. Each `un...` list names what lacks something, so an empty one is good. */
export interface Shown {
  /** The code its commits change. */
  readonly changes: readonly string[];
  /** The code it adds that neither a view it realizes nor its design names, by file or by folder. The need of a part that was there already was recognized when it was added. */
  readonly unnamed: readonly string[];
  /** The changed code that neither a README of its package nor its design names. */
  readonly undescribed: readonly string[];
  /** The code outside the change that imports what it changes. */
  readonly neededBy: readonly string[];
  /** The views that use a view it realizes. */
  readonly reaches: readonly string[];
  /** The rules its specification lists whose test is not there. */
  readonly untested: readonly string[];
  /** The files where a part of it is still a stub. */
  readonly stubs: readonly string[];
  /** How many build records carry its id. */
  readonly records: number;
}

/** What a build's own record says beside its specification. `null` is "not answered", and an empty list says there is none. */
export interface Told {
  readonly constraints: readonly string[] | null;
  readonly outcomes: readonly string[] | null;
  readonly task: { readonly doneBy: string; readonly tokens: number; readonly finishBy: string; readonly agreedBy: string } | null;
  readonly judged: Readonly<Partial<Record<JudgedItem, Judgement>>>;
}

/** What is known of one build. `null` is "not answered", which is different from an empty answer. */
export interface BuildFacts {
  /** It has a build record. */
  readonly record: boolean;
  /** The decisions its record cites. */
  readonly decisions: readonly string[];
  /** What its plan line says it is about. */
  readonly about: string | null;
  /** Its record holds a specification. */
  readonly specified: boolean;
  /** The plan line its record names is on main, or the change brings it (EE-777). */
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
  /** Its plan line is older than the rule that asks what a record says beside its specification (EE-789), so it is not asked that. */
  readonly recordedBeforeTheItems: boolean;
  readonly shown: Shown;
  readonly told: Told;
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
  /** Where the verifier's report on its head can be opened. */
  readonly report: string | null;
  /** GitHub can join it with main and it is marked ready. */
  readonly joins: boolean;
  /** What its head still waits on before it may land. */
  readonly checksWaited: readonly string[];
  /** The tests passed on the commit that joined it with main. */
  readonly testedJoined: boolean;
  /** The tokens its pull request says were spent on it. */
  readonly tokensSpent: number | null;
}

/**
 * What answers one item of the standard: a fact that decides it, or that nothing answers it yet. `says` is what a person
 * reads of the fact, whether it holds or not. `notAsked` holds for a build planned before the item could be answered.
 */
type Fact<F> = { readonly holds: (f: F) => boolean; readonly says: (f: F) => string; readonly notAsked: (f: F) => boolean;
  /** The single fact that says no when the item does not hold. */ readonly saysNo: (f: F) => Fact<F> };
type Answer<F> = Fact<F> | { readonly unanswered: string };
type Answers<T extends Thing, F> = { readonly [K in Item<T>]: Answer<F> };

type Says<F> = string | ((f: F) => string);
const say = <F>(what: Says<F>, f: F): string => (typeof what === "string" ? what : what(f));
/** An item a fact decides: when it holds `yes` is said, and otherwise `no`. */
const by = <F>(holds: (f: F) => boolean, no: Says<F>, yes: Says<F>, notAsked: (f: F) => boolean = () => false): Fact<F> => {
  const fact: Fact<F> = { holds, says: (f) => say(holds(f) ? yes : no, f), notAsked, saysNo: () => fact };
  return fact;
};
/** An item two facts decide together: the first that does not hold is the one named. */
const both = <F>(a: Fact<F>, b: Fact<F>): Fact<F> => ({
  holds: (f) => a.holds(f) && b.holds(f), notAsked: (f) => (a.holds(f) ? b.notAsked(f) : a.notAsked(f)), saysNo: (f) => (a.holds(f) ? b : a).saysNo(f),
  says: (f) => (!a.holds(f) ? a.says(f) : !b.holds(f) ? b.says(f) : `${a.says(f)}; ${b.says(f)}`),
});
const failsOf = <F>(a: Fact<F>) => (f: F): string | null => (a.holds(f) || a.notAsked(f) ? null : a.says(f));

/** A thing in the standard's words, its checklists holding the items a fact answers. */
const alphaOf = <T extends Thing, F>(thing: T, answers: Answers<T, F>): Alpha<F> => ({
  name: thing,
  states: ESSENCE[thing].states.map((s) => ({
    name: s.name, description: s.description,
    checkListItem: s.checkListItem.flatMap((item) => { const a: Answer<F> = answers[item as Item<T>]; return "holds" in a ? [{ name: item, fails: failsOf(a) }] : []; }),
  })),
});

/** The gate with this number has passed: the build's state is past the one that gate fails as. */
const gate = (n: 1 | 2 | 3 | 4 | 5 | 6) => (f: BuildFacts): boolean => STATUSES.indexOf(f.readiness) >= n;
/** What is said of a gate that comes after the first that fails. */
export const NOT_JUDGED = "not judged yet, because an earlier gate fails";
/**
 * An item one gate answers. The gates are judged in order and the build kind names only the first that fails, so a gate
 * after that one is not known to fail: it is not judged yet.
 */
const gated = (n: 1 | 2 | 3 | 4 | 5 | 6, no: string, yes: string): Fact<BuildFacts> =>
  by(gate(n), (f) => (STATUSES.indexOf(f.readiness) === n - 1 ? no : NOT_JUDGED), yes);
const early = (f: BuildFacts): boolean => f.recordedBeforeTheRule;
const unproved = (f: BuildFacts): string => f.outside === null ? "it does not say which outside systems it talks to" : `no run against ${f.outside.filter((o) => o.provedBy === null).map((o) => o.system).join(", ")} itself is named`;

/** An item its record answers, which a build planned before the rule is not asked. */
const told = (holds: (f: BuildFacts) => boolean, no: Says<BuildFacts>, yes: Says<BuildFacts>): Fact<BuildFacts> => by(holds, no, yes, (f) => f.recordedBeforeTheItems);
/** An item a reviewer or a named person judges. */
const judged = (item: JudgedItem): Fact<BuildFacts> => told(
  (f) => { const j = f.told.judged[item]; return j !== undefined && j.void === null && j.holds; },
  (f) => { const j = f.told.judged[item]; return j === undefined ? "no reviewer and no person has judged it" : j.void ?? `${j.by} judged that it does not hold: ${j.because}`; },
  (f) => { const j = f.told.judged[item]!; return `${j.by} judged that it holds: ${j.because}`; });
const none = (xs: readonly string[], found: (xs: string) => string, empty: string): string => (xs.length === 0 ? empty : found(some(xs)));
/** The first few of a list, and how many more there are. */
const some = (xs: readonly string[]): string => (xs.length <= 3 ? xs.join(", ") : `${xs.slice(0, 3).join(", ")} and ${xs.length - 3} more`);
const changesCode = by<BuildFacts>((f) => f.shown.changes.length > 0, "none of its commits changes any code", (f) => `it changes ${some(f.shown.changes)}`);

const REQUIREMENT_ANSWERS: Answers<"Requirement Item", BuildFacts> = {
  "Requirement Item is briefly described.": by((f) => f.about !== null && f.about.trim() !== "", "its plan line does not say what it is about", (f) => f.about!),
  "The Requirement Item is logged.": by((f) => f.record, "it has no build record", "it has a build record"),
  "The origin of the Requirement Item is clear.": by((f) => f.decisions.length > 0, "its record cites no decision", (f) => `its record cites ${f.decisions.join(", ")}`),
  "The value of implementing the Requirement Item is clear.": by((f) => f.planLine, "the plan line its record names is neither on main nor in the change", "its plan line is on main, or comes with the change"),
  "The Requirement Item is justified as necessary and achievable.": both(gated(2, "a file it changes is covered by no plan line", "a plan line covers every file it changes"), judged("The Requirement Item is justified as necessary and achievable.")),
  "The Requirement Item specification technique is selected.": by((f) => f.specified, "its record holds no specification", "its record holds a specification, the one form a build uses"),
  "The Requirement Item is described clearly, concisely, and consistently.": both(gated(1, "a view it realizes is missing or not verified", "a person verified each view it realizes"), judged("The Requirement Item is described clearly, concisely, and consistently.")),
  "The Requirement Item is described in a verifiable way, and is possible to test.": both(gated(4, "its specification's model does not pass the model checker", "its specification's models pass the model checker"),
    by((f) => f.shown.untested.length === 0, (f) => `no test is there for ${some(f.shown.untested)}`, "each rule its specification lists names a test that is there")),
  "The Requirement Item is prioritized relative to its peers.": by((f) => f.rank !== null, "nothing ranks it", (f) => `its rank is ${f.rank}`, early),
  "The Requirement Item does not specify a design or solution.": judged("The Requirement Item does not specify a design or solution."),
  "The Requirement Item is ready for development.": gated(5, "no person agreed its specification with a skeleton, so no builder may take it", "its specification is agreed, so a builder may take it"),
  "The impact of implementing the Requirement Item is understood.": both(gated(3, "a decision it cites is not in force", "every decision it cites is in force"),
    by(() => true, "", (f) => `${none(f.shown.neededBy, (x) => `it reaches ${x}`, "no other code uses what it changes")}, and ${none(f.shown.reaches, (x) => `the views ${x}`, "no other view uses the ones it realizes")}`)),
  "The Software System Elements involved in the implementation of the Requirement Item are known.": changesCode,
  "The development and developer testing of the code that implements the Requirement Item is complete.": gated(6, "an acceptance test does not pass, or a locked test was edited", "its acceptance tests pass and no locked test was edited"),
  "A version of the Software System implementing the Requirement Item is available for further demonstration and testing.": by((f) => f.testsPass, "the tests have not passed on its pushed head", "the tests passed on its pushed head"),
  "Tests showing that the Requirement Item has been implemented to an acceptable level of quality have been successfully executed.": by((f) => f.verifier === "pass", "the independent verifier has not passed its head", "the independent verifier passed its head"),
  "Verification report is stored and available for future reference.": both(by((f) => f.report !== null, "the verifier's report on its head cannot be opened", (f) => `the report is at ${f.report}`), by((f) => f.merged, "it is not on main", "it is on main")),
};
export const REQUIREMENT_ITEM = alphaOf("Requirement Item", REQUIREMENT_ANSWERS);

const ELEMENT_ANSWERS: Answers<"Software System Element", BuildFacts> = {
  "The need for the Software System Element is recognized.": by((f) => f.shown.unnamed.length === 0, (f) => `neither a view it realizes nor its design names ${some(f.shown.unnamed)}, which it adds`, "a view it realizes or its design names each part it adds"),
  "The Software System Element’s expected behavior and responsibilities in the Software System are clear.": both(by((f) => f.planLine, "the plan line its record names is neither on main nor in the change", "its plan line is on main, or comes with the change"),
    by((f) => f.shown.undescribed.length === 0, (f) => `no README of its package and no design describes ${some(f.shown.undescribed)}`, "a README of its package or its design describes each part it changes")),
  "Any additional Software Systems that need this Software System Element are identified.": by(() => true, "", (f) => none(f.shown.neededBy, (x) => `it is used by ${x}`, "no other code uses what it changes")),
  "The options about whether to buy or build the Software System Element have been explored.": by((f) => f.buildOrBuy !== null, "it does not say what was looked at before building", (f) => `looked at: ${f.buildOrBuy!.explored}`, early),
  "Any requirements and constraints on the Software System Element are known, such as performance requirements or memory utilization constraints.": told((f) => f.told.constraints !== null, "its record does not say which constraints it has", (f) => none(f.told.constraints!, (x) => x, "its record says it has no constraint")),
  "Interfaces of the Software System Element with the other system elements are defined.": gated(5, "no person agreed its specification with a skeleton", "its specification and skeleton are agreed"),
  "Required interfaces of the Software System Element with other systems are defined.": told((f) => f.outside !== null && f.outside.every((o) => o.needs !== null), (f) => (f.outside === null ? unproved(f) : `it does not say what it needs of ${f.outside.filter((o) => o.needs === null).map((o) => o.system).join(", ")}`),
    (f) => none(f.outside!.map((o) => `${o.system}: ${o.needs}`), (x) => x, "it talks to no outside system")),
  "Buy or build decisions have been made.": by((f) => f.buildOrBuy?.decided != null, "no decision to build or buy is named", (f) => `decided: ${f.buildOrBuy!.decided}`, early),
  "It has been specified how other Software System Elements should interact with the Software System Element.": judged("It has been specified how other Software System Elements should interact with the Software System Element."),
  "All externally detectable outcomes are specified including data that is returned and events that may be raised.": told((f) => f.told.outcomes !== null, "its record does not say what can be seen of it from outside", (f) => none(f.told.outcomes!, (x) => x, "its record says nothing can be seen of it from outside")),
  "The Software System Element has been implemented in a way that is conformant with its interfaces.": gated(6, "an acceptance test does not pass, or a locked test was edited", "its acceptance tests pass and no locked test was edited"),
  "The Software System Element implements the operations on its provided interfaces.": both(changesCode, by((f) => f.shown.stubs.length === 0, (f) => `a part is still a stub in ${some(f.shown.stubs)}`, "no part of it is a stub")),
  "The Software System Element has been verified as conformant with its interfaces by passing all its unit tests.": by((f) => f.testsPass, "the tests have not passed on its pushed head", "the tests passed on its pushed head"),
  "The Software System Element is available for integration into the Software System.": by((f) => f.merged || f.joins, "it does not join main cleanly, or it is a draft", (f) => (f.merged ? "it was joined with main" : "it joins main cleanly and is marked ready")),
  "All the required testing on the Software System Element is complete.": both(by((f) => f.verifier === "pass", "the independent verifier has not passed its head", "the independent verifier passed its head"),
    by((f) => f.checksWaited.length === 0, (f) => `it waits on ${f.checksWaited.join(", ")}`, "every required check passed")),
  "The Software System Element can interoperate with the other Software System Elements in the System.": by((f) => f.testedJoined, "the tests have not passed on it joined with main", "the tests passed on it joined with main"),
  "The Software System Element can interoperate with any external systems it communicates with.": by((f) => f.outside !== null && f.outside.every((o) => o.provedBy !== null), unproved, (f) => none(f.outside!.map((o) => `${o.system}: ${o.provedBy}`), (x) => x, "it talks to no outside system"), early),
  "Software System Element is available for use in the live environment.": by((f) => f.merged, "it is not on main", "it is on main"),
};
export const SOFTWARE_SYSTEM_ELEMENT = alphaOf("Software System Element", ELEMENT_ANSWERS);

const TASK_ANSWERS: Answers<"Task", BuildFacts> = {
  "A portion of work has been clearly identified, isolated and named as a task.": by((f) => f.shown.records === 1, (f) => `${f.shown.records} build records carry its id`, "one build record carries its id"),
  "The objective of the task is clear.": by((f) => f.realizes.length > 0, "its record realizes no view", (f) => `it realizes ${f.realizes.join(", ")}`),
  "The activities that need to be done have been clearly described.": by(() => true, "", `${OF_A_BUILD.length} activities take a build from ${OF_A_BUILD[0]!.name} to ${OF_A_BUILD.at(-1)!.name}, each with when it may start and when it is complete`),
  "It is clear whether the task is a full team task, group task or individual task.": told((f) => f.told.task !== null, "its record does not say who does the task", (f) => `it is a task of ${f.told.task!.doneBy}`),
  "The completion criteria for the task are clearly defined.": by((f) => f.plan === true || f.acceptance > 0, "no acceptance test says when it is finished", (f) => (f.plan === true ? "it is only a plan, so it is finished when it is merged" : `it is finished when its acceptance tests pass, ${f.acceptance} in all`)),
  "The effort required to complete the task has been estimated and agreed.": told((f) => f.told.task !== null, "its record gives no estimate of its tokens", (f) => `an estimate of ${f.told.task!.tokens} tokens, agreed by ${f.told.task!.agreedBy}`),
  // A claim is let go when the build lands, so a landed build was taken.
  "A team member has accepted and is progressing the task.": by((f) => f.claimed || f.merged, "nobody holds its claim", (f) => (f.merged ? "it was taken and has landed" : "an agent holds its claim")),
  "The progress of the task is monitored.": by((f) => f.claimed || f.merged, "nobody holds its claim, so nothing watches it", (f) => (f.merged ? "it has landed" : "its claim is held, and a claim ends after a day without a push")),
  "A target completion date for the task has been agreed.": told((f) => f.told.task !== null, "its record names no day to finish by", (f) => `it is to be finished by ${f.told.task!.finishBy}, agreed by ${f.told.task!.agreedBy}`),
  "The amount of effort required to complete the task is being tracked.": by((f) => f.tokensSpent !== null, "its pull request does not say how many tokens were spent", (f) => `${f.tokensSpent} tokens are reported on its pull request`),
  "The task is determined to be complete according to its agreed to completion criteria.": by((f) => f.merged && (f.plan === true || gate(6)(f)), (f) => (f.plan === true ? "it is not on main" : "it is not on main with its acceptance tests passing"), (f) => (f.plan === true ? "it is a plan, and it is on main" : "it is on main with its acceptance tests passing")),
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
  /** What the finding says is wrong, and the commit it was found on. */
  readonly details: { readonly message: string; readonly foundAt: string } | null;
  /** Who judged what it harms, and what they said. */
  readonly impact: { readonly by: string; readonly because: string } | null;
  /** How many tokens its repair and its tests are thought to take. */
  readonly costTokens: number | null;
  /** Another agent already repairs it. */
  readonly heldBy: string | null;
  /** The commit after the finding that changes a file that causes it. */
  readonly correctedBy: string | null;
  /** The head on which the check passes again. */
  readonly fixedAt: string | null;
  /** The head on which the same rule ran again and did not find it. */
  readonly absentAt: string | null;
  /** Who confirmed the change that repairs it. */
  readonly closedBy: string | null;
  /** Who showed that it was no fault, and how. Then there is nothing to repair. */
  readonly noFault: { readonly by: string; readonly because: string } | null;
  /** The log of findings says it is gone, or that it is dismissed. */
  readonly closedInLog: boolean;
}

/** An item about a repair, which a finding shown to be no fault does not need. */
const repaired = (holds: (b: BugFacts) => boolean, no: Says<BugFacts>, yes: Says<BugFacts>): Fact<BugFacts> =>
  by((b) => b.noFault !== null || holds(b), no, (b) => (b.noFault === null ? say(yes, b) : `${b.noFault.by} showed that it is no fault: ${b.noFault.because}`));

const BUG_ANSWERS: Answers<"Bug", BugFacts> = {
  "Bug has been reported and given a unique identifier.": by((b) => b.reported, "nothing reports it", "a finding reports it under its own id"),
  "Details about the Bug, and the situation within which it occurred, have been reported.": by((b) => b.details !== null, "the finding says neither what is wrong nor on which commit", (b) => `${b.details!.message} (found on ${b.details!.foundAt})`),
  "The severity of the Bug has been assessed.": by((b) => b.level !== null, "the finding gives no level", (b) => `its level is ${b.level}`),
  "The Bug has been investigated and its impact assessed.": by((b) => b.impact !== null || b.noFault !== null, "nobody has judged what it harms", (b) => (b.impact === null ? `${b.noFault!.by}: ${b.noFault!.because}` : `${b.impact.by}: ${b.impact.because}`)),
  "The Software System Elements causing the Bug have been identified.": by((b) => b.locatedIn.length > 0, "the finding names no file", (b) => some(b.locatedIn)),
  "The cost of fixing and testing the Bug has been estimated.": repaired((b) => b.costTokens !== null, "nobody has said how many tokens its repair takes", (b) => `an estimate of ${b.costTokens} tokens`),
  "The Bug is ready to be fixed.": repaired((b) => b.locatedIn.length > 0 && b.heldBy === null, (b) => (b.heldBy === null ? "its cause is not known" : `${b.heldBy} already repairs it`), "its cause is known and nobody else repairs it"),
  "The work required to correct the offending Software System Elements has been completed.": repaired((b) => b.correctedBy !== null, "no later commit to a file that causes it is shown to remove it", (b) => `${b.correctedBy} changes a file that causes it`),
  "A new Bug-free version of the Software System is available.": repaired((b) => b.fixedAt !== null, "no later commit is shown to hold a repair and be free of it", (b) => `${b.fixedAt} holds that commit, and the same rule does not find it there`),
  "The absence of the Bug has been verified.": repaired((b) => b.absentAt !== null, "the same rule has not run again without finding it", (b) => `the same rule ran on ${b.absentAt} and did not find it`),
  "Tests, reviews or other appropriate activities have been undertaken to ensure that the Bug has been corrected or shown not to actually be an error, fault or flaw.": repaired((b) => b.closedBy !== null, "nobody confirmed the change that repairs it", (b) => `${b.closedBy} confirmed the change that repairs it`),
  "The Bug management has been finalized.": by((b) => b.closedInLog, "it is still open in the log of findings", "it is closed in the log of findings"),
};
export const BUG = alphaOf("Bug", BUG_ANSWERS);

/** One item of the standard, by the thing and state it belongs to. */
interface Placed { readonly thing: string; readonly state: string; readonly item: string }
const placed = <T extends Thing, F, R>(thing: T, answers: Answers<T, F>, pick: (a: Answer<F>) => R | null): readonly (Placed & R)[] =>
  ESSENCE[thing].states.flatMap((s) => s.checkListItem.flatMap((item) => { const r = pick(answers[item as Item<T>]); return r === null ? [] : [{ thing, state: s.name, item, ...r }]; }));

const open = (a: Answer<never>) => ("unanswered" in a ? { because: a.unanswered } : null);
/** The items nothing answers yet, each with what it waits for. */
export const UNANSWERED = [...placed("Requirement Item", REQUIREMENT_ANSWERS, open), ...placed("Software System Element", ELEMENT_ANSWERS, open), ...placed("Task", TASK_ANSWERS, open), ...placed("Bug", BUG_ANSWERS, open)];

/** How one item stands: it holds, it does not, the build is not asked it, or nothing answers it yet. */
export type Stands = "yes" | "no" | "not asked" | "no answer yet";
export interface Answered extends Placed { readonly stands: Stands; readonly says: string }
const answered = <F>(f: F) => (a: Answer<F>): { readonly stands: Stands; readonly says: string } =>
  "unanswered" in a ? { stands: "no answer yet", says: a.unanswered }
    : { stands: a.holds(f) ? "yes" : a.notAsked(f) ? "not asked" : "no", says: a.says(f) };
/** Every item of a build's three things, in the standard's order, with its answer. */
export const itemsOf = (f: BuildFacts): readonly Answered[] =>
  [...placed("Requirement Item", REQUIREMENT_ANSWERS, answered(f)), ...placed("Software System Element", ELEMENT_ANSWERS, answered(f)), ...placed("Task", TASK_ANSWERS, answered(f))];
/**
 * `itemsOf`, each with the facts its answer was read from, so the evidence for an item is what decided it and not a list
 * somebody keeps. `against` holds the facts of the one part that says no, and nothing when the item holds.
 */
export const itemsWithFacts = (f: BuildFacts): readonly (Answered & { readonly from: readonly (keyof BuildFacts)[]; readonly against: readonly (keyof BuildFacts)[] })[] => {
  const watch = (read: (facts: BuildFacts) => void): readonly (keyof BuildFacts)[] => {
    const seen = new Set<keyof BuildFacts>();
    read(new Proxy(f, { get: (facts, key) => { seen.add(key as keyof BuildFacts); return Reflect.get(facts, key) as unknown; } }));
    return [...seen];
  };
  const read = <T extends Thing>(thing: T, answers: Answers<T, BuildFacts>) => placed(thing, answers, (a) => ({
    ...answered(f)(a), from: watch((facts) => { answered(facts)(a); }),
    against: "unanswered" in a || a.holds(f) ? [] : watch((facts) => { a.saysNo(f).holds(facts); }),
  }));
  return [...read("Requirement Item", REQUIREMENT_ANSWERS), ...read("Software System Element", ELEMENT_ANSWERS), ...read("Task", TASK_ANSWERS)];
};
/** Every item of a bug, in the standard's order, with its answer. */
export const bugItemsOf = (b: BugFacts): readonly Answered[] => placed("Bug", BUG_ANSWERS, answered(b));

/** Every checkpoint in the way of a thing's last state, from the first state it has not reached. */
const whole = (a: Alpha<BuildFacts>, f: BuildFacts): readonly string[] => {
  const at = a.states.findIndex((s) => s.name === stateOf(a, f)) + 1;
  return a.states.slice(at).flatMap((s) => s.checkListItem.flatMap((c) => { const why = c.fails(f); return why === null ? [] : [`${criterion(a, s.name)}: "${c.name}" ${why}`]; }));
};

/** The state of each of the three things a build is, every checkpoint still in the way of the last state of each, and how many items it is not asked. */
export const thingsOf = (f: BuildFacts): { readonly requirement: string | null; readonly element: string | null; readonly task: string | null; readonly inTheWay: readonly string[]; readonly notAsked: number } => ({
  requirement: stateOf(REQUIREMENT_ITEM, f), element: stateOf(SOFTWARE_SYSTEM_ELEMENT, f), task: stateOf(TASK, f),
  inTheWay: [REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK].flatMap((a) => whole(a, f)), notAsked: itemsOf(f).filter((i) => i.stands === "not asked").length,
});
