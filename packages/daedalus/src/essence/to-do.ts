// What to do next on a build (EE-791): Essence's guidance function (9.5.3.4, 9.5.3.5), worked out from where its things
// stand and never stored. The standard lists the activities that end at the target state or at a state on the way to it.
// Ours goes one step further: it also lists what those activities wait for, so a level of detail nobody reached yet is
// planned for as well. It gives no order, as the standard gives none. It says which activity may start now, and what each
// of the others waits for.
//
// Pure.

import { stateOf, type AlphaState } from "../../../statechart/src/alpha.ts";
import { ACTIVITIES, GOAL, said, WORK_PRODUCTS, type Activity, type Criterion, type Product } from "./activities.ts";
import { STATUSES, thingsOf, type BuildFacts } from "./build-things.ts";
import { ESSENCE, type Thing } from "./the-standard.ts";

/** The state or level each thing and work product stands at. What is not named has reached nothing. */
export type Standing = Readonly<Partial<Record<Thing | Product, string>>>;

type Levels = { readonly [P in Product]: { readonly [L in (typeof WORK_PRODUCTS)[P]["levelOfDetail"][number]["name"]]: (f: BuildFacts) => string | null } };
/** What decides each level of detail: null when it is reached, or what is lacking. */
const LEVELS: Levels = {
  "Specification": { Checked: (f) => (STATUSES.indexOf(f.readiness) >= STATUSES.indexOf("modeled") ? null : "one of the first four gates fails") },
  "Verification Report": { Passed: (f) => (f.verifier === "pass" ? null : "the independent verifier has not passed its head") },
};

const levelsOf = (p: Product): readonly AlphaState<BuildFacts>[] => {
  const decides: Readonly<Record<string, (f: BuildFacts) => string | null>> = LEVELS[p];
  return WORK_PRODUCTS[p].levelOfDetail.map((l) => ({ name: l.name, description: l.description, checkListItem: [{ name: l.description, fails: decides[l.name]! }] }));
};

/** Where a build stands: its three things, and the level of detail of its work products. */
export const standingOf = (f: BuildFacts): Standing => {
  const things = thingsOf(f), at: Partial<Record<Thing | Product, string>> = {};
  const put = (of: Thing | Product, reached: string | null): void => { if (reached !== null) at[of] = reached; };
  put("Requirement Item", things.requirement); put("Software System Element", things.element); put("Task", things.task);
  for (const p of Object.keys(WORK_PRODUCTS) as Product[]) put(p, stateOf({ name: p, states: levelsOf(p) }, f));
  return at;
};

const isThing = (of: Thing | Product): of is Thing => Object.hasOwn(ESSENCE, of);
/** The names a thing or a work product goes through, from the first to the last. */
const orderOf = (of: Thing | Product): readonly string[] => (isThing(of) ? ESSENCE[of].states.map((s) => s.name) : WORK_PRODUCTS[of].levelOfDetail.map((l) => l.name));
const place = (c: Criterion): number => orderOf(c.of).indexOf(c.reached);
const at = (now: Standing, of: Thing | Product): number => orderOf(of).indexOf(now[of] ?? "");

export const holds = (now: Standing, c: Criterion): boolean => at(now, c.of) >= place(c);
/** Complete when every completion criterion is reached, whoever brought that about (9.3.4.5). */
export const isComplete = (now: Standing, a: Activity): boolean => a.completion.every((c) => holds(now, c));
/** What an activity waits for. It may start when this is empty (9.3.4.11). */
export const waitsFor = (now: Standing, a: Activity): readonly Criterion[] => a.entry.filter((c) => !holds(now, c));

/** The standard's `to_do` (9.5.3.5): the activities that end at the target, or at a state between where the thing stands and the target. */
export const toDo = (now: Standing, target: Criterion, all: readonly Activity[] = ACTIVITIES): readonly Activity[] =>
  all.filter((a) => a.completion.some((c) => c.of === target.of && place(c) > at(now, c.of) && place(c) <= place(target)));

export interface ToDo { readonly activity: Activity; readonly waits: readonly Criterion[] }
/** Every activity still to do for a set of targets, with those the listed ones wait for, each with what it waits for. */
export const guidance = (now: Standing, targets: readonly Criterion[] = GOAL, all: readonly Activity[] = ACTIVITIES): readonly ToDo[] => {
  const listed = new Set<Activity>();
  const add = (target: Criterion): void => {
    for (const a of toDo(now, target, all)) if (!listed.has(a)) { listed.add(a); waitsFor(now, a).forEach(add); }
  };
  targets.forEach(add);
  return all.filter((a) => listed.has(a)).map((activity) => ({ activity, waits: waitsFor(now, activity) }));
};

/** What a person reads: what may start now and how each is known to be complete, then what waits, and for what. */
export const toDoLines = (now: Standing): string[] => {
  const list = guidance(now);
  if (list.length === 0) return ["  nothing is left to do"];
  const some = (cs: readonly Criterion[]): string => cs.map(said).join(", ");
  return [
    ...list.filter((t) => t.waits.length === 0).map(({ activity: a }) => `  may start now: ${a.name} (${a.who}). Complete at ${some(a.completion.filter((c) => !holds(now, c)))}`),
    ...list.filter((t) => t.waits.length > 0).map(({ activity: a, waits }) => `  waits: ${a.name} (${a.who}), for ${some(waits)}`),
  ];
};
