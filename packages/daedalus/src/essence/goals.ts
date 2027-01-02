// The goals of a system as sub-alphas of Essence, and what they answer in its main things (EE-805). The words Vision,
// Goal and Objective are OMG BMM 1.3's (8.2.2, 8.2.4, 8.2.5). BMM gives them no states: the four states here are ours,
// each checkpoint following a sentence of BMM. Only this file knows BMM, so ISO/IEC/IEEE 29148 may take its place.
// Clause numbers are cited and no passage is copied.
//
// The state is worked out on every read and never stored, as packages/statechart/src/alpha.ts gives it. Nothing here
// works a fact out, and nothing here is a person's yes: a test uses parties clearly marked TEST. Pure.
import { createHash } from "node:crypto";
import { Schema } from "effect";
import { reached, stateOf, type Alpha } from "../../../statechart/src/alpha.ts";

/** A person's yes to exact words: `to` is the digest of the words it was given to, so changing the words makes it an old yes. */
export const Yes = Schema.Struct({ by: Schema.String, said: Schema.String, to: Schema.String });
export type Yes = typeof Yes.Type;
/** A target a number is held against: at least, or at most. */
export const Target = Schema.Union([Schema.Struct({ atLeast: Schema.Number }), Schema.Struct({ atMost: Schema.Number })]);
export type Target = typeof Target.Type;
/** One observation. A reading belongs to the objective it was taken for, by the digest of its words, measure and target. */
export const Reading = Schema.Struct({ on: Schema.String, value: Schema.Number, from: Schema.String, for: Schema.String });
export type Reading = typeof Reading.Type;
/** One objective under a goal: what to measure, the target that says yes or no, the day it is judged by, and a person's yes to all of it. */
export const Objective = Schema.Struct({
  id: Schema.String, words: Schema.String, measure: Schema.String,
  target: Schema.optional(Target), by: Schema.optional(Schema.String), yes: Schema.optional(Yes),
  readings: Schema.Array(Reading),
});
export type Objective = typeof Objective.Type;
/** One goal of the vision: its words, a person's yes to them, and the objectives under it. */
export const Goal = Schema.Struct({ id: Schema.String, words: Schema.String, yes: Schema.optional(Yes), objectives: Schema.Array(Objective) });
export type Goal = typeof Goal.Type;
/** The goals of a system: one vision a person agreed to, and the goals under it. */
export const Goals = Schema.Struct({ vision: Schema.optional(Schema.Struct({ words: Schema.String, yes: Schema.optional(Yes) })), goals: Schema.Array(Goal) });
export type Goals = typeof Goals.Type;
/** A part of the system (a build) and the goal it says it serves, with the digest of the goal's words as they stood when it named it. */
export const Part = Schema.Struct({ name: Schema.String, serves: Schema.optional(Schema.Struct({ goal: Schema.String, to: Schema.String })) });
export type Part = typeof Part.Type;

/** The sha256 of a value's canonical JSON, first 12 hex characters. Pure. */
export const digest = (x: unknown): string => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 12);
/** The digest of an objective's words, measure and target: what a reading is taken for. Pure. */
export const ofObjective = (o: Objective): string => digest([o.words, o.measure, o.target ?? null]);
/** What a person says yes to in an objective: all of it, under the goal as it stands. A lower target, a later date or another goal needs a new yes. Pure. */
export const agreedAs = (g: Goal, o: Objective): string => digest([g.words, ofObjective(o), o.by ?? null]);
const meets = (t: Target, v: number): boolean => "atLeast" in t ? v >= t.atLeast : v <= t.atMost;

/** What is known of one goal: the goal, the parts of the system, and today. */
export interface GoalFacts { readonly goal: Goal; readonly parts: readonly Part[]; readonly today: string }
/** An objective still runs when it has no date or its date is today or later. Pure. */
const running = (g: Goal, today: string): readonly Objective[] => g.objectives.filter((o) => o.by === undefined || o.by >= today);
/** The latest reading taken for an objective (rule 4: a reading counts only for the objective it was taken for). Pure. */
const latest = (o: Objective): Reading | undefined => o.readings.filter((r) => r.for === ofObjective(o)).sort((a, b) => a.on.localeCompare(b.on)).at(-1);

/** What is still open in one running objective, or null when it has a date, a target and a person's yes to all of it. Pure. */
const openOf = (g: Goal, o: Objective): string | null =>
  o.by === undefined ? `"${o.words}" has no date` : o.target === undefined ? `"${o.words}" has no number that says yes or no`
    : o.yes === undefined ? `nobody has agreed to "${o.words}"` : o.yes.to !== agreedAs(g, o) ? `"${o.words}" or its goal changed after the yes` : null;

/** A goal as an alpha: Agreed, Measurable, Served, Achieved. Each checkpoint is one of the four rules. */
export const GOAL: Alpha<GoalFacts> = { name: "Goal", states: [
  { name: "Agreed", description: "A person has agreed to this goal, in these words.", checkListItem: [
    { name: "A person said yes to these words.", fails: ({ goal }) => goal.yes === undefined ? "nobody has agreed to it" : goal.yes.to !== digest(goal.words) ? "the words changed after the yes" : null },
  ] },
  { name: "Measurable", description: "At least one objective says by when, and which number counts as yes.", checkListItem: [
    { name: "An objective still runs.", fails: ({ goal, today }) => running(goal, today).length > 0 ? null : goal.objectives.length === 0 ? "it has no objective: by when, and how will you know?" : "its last objective is over: set the next one" },
    { name: "Each running objective has a date, a target and a person's yes.", fails: ({ goal, today }) => running(goal, today).map((o) => openOf(goal, o)).find((w) => w !== null) ?? null },
  ] },
  { name: "Served", description: "Something in the system is there for this goal.", checkListItem: [
    { name: "A part of the system names it.", fails: ({ goal, parts }) => {
      const naming = parts.filter((p) => p.serves?.goal === goal.id);
      return naming.length === 0 ? "no part of the system names it" : naming.some((p) => p.serves!.to === digest(goal.words)) ? null : `${naming.map((p) => p.name).join(", ")} served it before its words changed`; } },
  ] },
  { name: "Achieved", description: "Every running objective is met by its latest reading.", checkListItem: [
    { name: "Each running objective is met.", fails: ({ goal, today }) => running(goal, today).map((o) => { const r = latest(o); return r === undefined ? `"${o.words}" has not been measured` : meets(o.target!, r.value) ? null : `"${o.words}" read ${r.value} on ${r.on}`; }).find((w) => w !== null) ?? null },
  ] },
] };

/** The state of a goal, or null before Agreed. Pure. */
export const goalState = (f: GoalFacts): string | null => stateOf(GOAL, f);

/** The items of Essence's main things that goals answer. Each names the state every goal has to have reached. */
export const ANSWERS: readonly { thing: string; state: string; item: string; needs: string; vision?: true }[] = [
  { thing: "Requirements", state: "Bounded", item: "The stakeholders agree on the purpose of the new system.", needs: "Agreed", vision: true },
  { thing: "Requirements", state: "Bounded", item: "It is clear what success is for the new system.", needs: "Measurable" },
  { thing: "Opportunity", state: "Value Established", item: "The success criteria by which the deployment of the software system is to be judged are clear.", needs: "Measurable" },
  { thing: "Opportunity", state: "Value Established", item: "The desired outcomes required of the solution are clear and quantified.", needs: "Measurable" },
];

/** Whether each of the four items holds, and why not when it does not. Pure. */
export const answered = (g: Goals, parts: readonly Part[], today: string): { thing: string; state: string; item: string; why: string | null }[] => ANSWERS.map((a) => {
  const whys = g.goals.map((goal) => ({ goal, why: reached(GOAL, a.needs, { goal, parts, today }) }));
  const vision = a.vision && (g.vision?.yes === undefined || g.vision.yes.to !== digest(g.vision.words)) ? "nobody has agreed to the vision" : null;
  const why = g.goals.length === 0 ? "there is no goal yet" : vision ?? ((w) => w.length === 0 ? null : `not ${a.needs} yet: ${w.map((x) => x.goal.id).join(", ")}`)(whys.filter((w) => w.why !== null));
  return { thing: a.thing, state: a.state, item: a.item, why };
});

/** What to do next, one thing: the first goal furthest from done, and its first open checkpoint. Pure. */
export const next = (g: Goals, parts: readonly Part[], today: string): string => {
  if (g.vision === undefined) return "Say in one sentence what this system should become.";
  if (g.goals.length === 0) return "Name one goal: what should be true because this system exists?";
  const order = [null, ...GOAL.states.map((s) => s.name)];
  const at = g.goals.map((goal) => ({ goal, i: order.indexOf(goalState({ goal, parts, today })) })).sort((a, b) => a.i - b.i)[0]!;
  const to = GOAL.states[at.i];
  if (to === undefined) { const idle = parts.filter((p) => p.serves === undefined); return idle.length ? `Say what these are for, or drop them: ${idle.map((p) => p.name).join(", ")}` : "Nothing is open."; }
  const why = to.checkListItem.map((c) => c.fails({ goal: at.goal, parts, today })).find((w) => w !== null)!;
  return `Goal "${at.goal.words}": ${why}`;
};

/** The lines a person reads: the vision, each goal with its state and what serves it, the four items, and what to do next. Pure. */
export const lines = (g: Goals, parts: readonly Part[], today: string): string[] => [
  `Vision: ${g.vision?.words ?? "(none)"}`,
  ...(g.goals.length === 0 ? ["Goals: none"] : g.goals.map((goal) => `Goal: ${goal.words}\n    ${goalState({ goal, parts, today }) ?? "(not agreed)"}; served by ${parts.filter((p) => p.serves?.goal === goal.id).map((p) => p.name).join(", ") || "nothing"}`)),
  `Parts that name no goal: ${parts.filter((p) => p.serves === undefined).length} of ${parts.length}`,
  ...answered(g, parts, today).map((a) => `  ${a.why === null ? "yes" : "no "}  ${a.thing}::${a.state} "${a.item}"${a.why === null ? "" : ` ${a.why}`}`),
  `NEXT: ${next(g, parts, today)}`,
];

/** The four items, as keys the seven things read them (`Thing::State: item`). Pure. */
export const keyOf = (thing: string, state: string, item: string): string => `${thing}::${state}: ${item}`;
