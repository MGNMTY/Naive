// The activities of a build in the shape OMG Essence 1.2 gives one (EE-791): Activity (9.3.4.5), its entry and completion
// criteria (9.3.4.9 to 9.3.4.11) and its approaches (9.3.4.8). A criterion is a state of one of a build's things or a level
// of detail of a work product, and nothing else (9.3.4.10). So no order is written down: what may start follows from what
// was reached (./to-do.ts).
//
// The shape is the standard's. Which activities there are is ours, because the standard leaves them to the practice. So is
// `who`: the standard writes a role as a Pattern (9.3.2), and that comes with pstack's playbooks as practices.
//
// Pure: names and words only.

import { ESSENCE, type Thing } from "./the-standard.ts";

/**
 * The artifacts of a build whose level of detail an activity waits for (Essence: WorkProduct 9.3.3.7, LevelOfDetail
 * 9.3.3.5). Each is there because no state of the four things says it: a requirement is Described only once a person
 * agreed its specification, and Verified only once it landed (EE-742). `describes` is the thing it stands for (9.3.3.8).
 */
export const WORK_PRODUCTS = {
  "Specification": { describes: "Requirement Item", description: "What a build must do, on its record: its rules, its tests and its models.", levelOfDetail: [
    { name: "Checked", description: "Everything about it that code can check holds, so a person can be asked to agree it.", isSufficientLevel: true },
  ] },
  "Verification Report": { describes: "Requirement Item", description: "What the independent verifier says of one head.", levelOfDetail: [
    { name: "Passed", description: "The verifier passed the head that is to land.", isSufficientLevel: true },
  ] },
} as const satisfies Record<string, { readonly describes: Thing; readonly description: string; readonly levelOfDetail: readonly { readonly name: string; readonly description: string; readonly isSufficientLevel: boolean }[] }>;
export type Product = keyof typeof WORK_PRODUCTS;

/** One state of a thing, or one level of detail of a work product, that has to be reached. */
export interface Criterion { readonly of: Thing | Product; readonly reached: string; readonly description: string }

type StateOf<T extends Thing> = (typeof ESSENCE)[T]["states"][number]["name"];
type LevelOf<P extends Product> = (typeof WORK_PRODUCTS)[P]["levelOfDetail"][number]["name"];
/** A state to be reached. A state the thing does not have is refused by the types. */
export const state = <T extends Thing>(of: T, reached: StateOf<T>): Criterion => ({ of, reached, description: ESSENCE[of].states.find((s) => s.name === reached)!.description });
/** A level of detail to be reached. */
export const level = <P extends Product>(of: P, reached: LevelOf<P>): Criterion => ({ of, reached, description: WORK_PRODUCTS[of].levelOfDetail.find((l) => l.name === reached)!.description });
/** A criterion as the standard writes one. */
export const said = (c: Criterion): string => `${c.of}::${c.reached}`;

export interface Approach { readonly name: string; readonly description: string }
export interface Activity {
  readonly name: string;
  readonly description: string;
  readonly who: "a builder" | "a person" | "the verifier" | "the merge queue";
  /** It may start when all of these are reached. An empty list says it may start at any time. */
  readonly entry: readonly Criterion[];
  /** It is complete when all of these are reached, whoever brought that about. */
  readonly completion: readonly [Criterion, ...Criterion[]];
  readonly approach: readonly [Approach, ...Approach[]];
}

const R = "Requirement Item", S = "Software System Element", T = "Task", B = "Bug";

/** Every activity of a build. */
export const ACTIVITIES: readonly Activity[] = [
  { name: "Record what is needed", who: "a builder", description: "Say what is needed, where that comes from, what was looked at before building, and what the work will take.",
    entry: [], completion: [state(R, "Identified"), state(S, "Identified"), state(T, "Identified")],
    approach: [{ name: "Build record", description: "Write the build record and its plan line. The plan line lands on main first, or with the change." }] },
  { name: "Write its specification", who: "a builder", description: "Say each rule it must hold and the test that shows it, and check its models.",
    entry: [state(R, "Identified")], completion: [level("Specification", "Checked")],
    approach: [{ name: "Daedalus's design steps", description: "The steps of the Daedalus skill, with the statechart model-checked." }] },
  { name: "Agree its specification", who: "a person", description: "A person agrees what it must do and its interfaces. A reviewer or a named person judges what code cannot.",
    entry: [level("Specification", "Checked"), state(S, "Identified")], completion: [state(R, "Described"), state(S, "Interfaces Agreed")],
    approach: [{ name: "Agreed skeleton", description: "Show the types with empty bodies and the locked tests, and name on the record the decision that agrees them. judge.ts writes each judgement." }] },
  { name: "Take the task", who: "a builder", description: "One builder says that it does this build.",
    entry: [state(T, "Identified"), state(R, "Described"), state(S, "Interfaces Agreed")], completion: [state(T, "In Progress")],
    approach: [{ name: "Claim", description: "claims.ts take, on the build's own branch." }] },
  { name: "Build it", who: "a builder", description: "Fill the empty bodies until the locked tests pass.",
    entry: [state(T, "In Progress"), state(R, "Described"), state(S, "Interfaces Agreed")], completion: [state(R, "Implemented"), state(S, "Developed")],
    approach: [{ name: "pstack's Feature playbook", description: "Small units, each checked before the next, then before-push.ts and the pull request marked ready." }] },
  { name: "Verify it", who: "the verifier", description: "Somebody who did not write it reads the change and says PASS or FAIL.",
    entry: [state(R, "Implemented"), state(S, "Developed")], completion: [level("Verification Report", "Passed")],
    approach: [{ name: "Independent verifier", description: "The verifier's workflow on GitHub, on every ready head." }] },
  { name: "Land it", who: "the merge queue", description: "Test it joined with main, then put it on main.",
    entry: [level("Verification Report", "Passed"), state(S, "Developed")], completion: [state(R, "Verified"), state(S, "Ready"), state(T, "Done")],
    approach: [{ name: "Merge queue", description: "Auto-merge on the pull request, so it lands once every required check passes." }] },
  { name: "Run the checks", who: "the merge queue", description: "Look for what is wrong.",
    entry: [], completion: [state(B, "Detected")],
    approach: [{ name: "Every rule", description: "Each rule runs and writes each finding under an id of its own." }] },
  { name: "Find the cause", who: "a builder", description: "Find the files that cause it and say what its repair takes.",
    entry: [state(B, "Detected")], completion: [state(B, "Located")],
    approach: [{ name: "pstack's Bug fix playbook", description: "Trace the symptom back to the first place it went wrong." }] },
  { name: "Fix it", who: "a builder", description: "Correct the files that cause it.",
    entry: [state(B, "Located")], completion: [state(B, "Fixed")],
    approach: [{ name: "Failing test first", description: "A test that fails before the repair, where one is cheap." }] },
  { name: "Confirm the fix", who: "the verifier", description: "Show that it is gone, or that it never was a fault.",
    entry: [state(B, "Fixed")], completion: [state(B, "Closed")],
    approach: [{ name: "Same rule again", description: "The rule that found it runs on the new head and does not find it." }] },
];

/** Where a build has to arrive: the last state of each of its three things. */
export const GOAL: readonly Criterion[] = [state(R, "Verified"), state(S, "Ready"), state(T, "Done")];
/** The activities of a build itself, without those of its bugs. */
export const OF_A_BUILD: readonly Activity[] = ACTIVITIES.filter((a) => a.completion.every((c) => c.of !== B));
