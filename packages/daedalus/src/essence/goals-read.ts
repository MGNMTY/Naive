// Reads a repository's goals and the parts of the system that name them (EE-805). The goals are in `docs/master/goals.json`
// (or `docs/master/daedalus/goals.json` here), the way seven-read.ts places `seven.json`. A part of the system is a build
// record that says which goal it serves in its `serves` field, with the digest of the goal's words as they stood then.
// The state is worked out on every read and never stored, so it asks for the date the command runs as `today`.
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files, memoryFs } from "../../../effect-base/src/fs.ts";
import { buildRecords } from "../builds.ts";
import { INSTALLED } from "../where.ts";
import { read } from "./state.ts";
import { ANSWERS, answered, Goals, keyOf, lines, next, type Part } from "./goals.ts";
import { sevenLines, type Answers, type Facts } from "./seven.ts";
import { sevenAt } from "./seven-read.ts";

/** Where a repository keeps its goals: with its design, as seven-read.ts places seven.json. */
export const GOALS = INSTALLED ? "docs/master/goals.json" : "docs/master/daedalus/goals.json";

/** The part of a build record this reader reads: its id and the goal it serves. */
const Serves = Schema.Struct({ serves: Schema.optional(Schema.Struct({ goal: Schema.String, to: Schema.String })) });

/** The parts of the system at `root`: every build record, named by its id, with the goal it serves if it names one. */
export const partsOf = Effect.fn("goals.partsOf")(function* (root: string) {
  const fs = yield* Files;
  const out: Part[] = [];
  for (const r of yield* buildRecords(root)) {
    const text = yield* fs.readText(`${root.replace(/\/*$/, "/")}${r.path}`).pipe(Effect.catch(() => Effect.succeed("")));
    const record = yield* read(Serves, r.path, text).pipe(Effect.catch(() => Effect.succeed({ serves: undefined })));
    out.push({ name: r.id, ...(record.serves !== undefined ? { serves: record.serves } : {}) });
  }
  return out;
});

/** The goals and parts of the repository at `root`, or null when it has no goals file. */
export const goalsAt = Effect.fn("goals.goalsAt")(function* (root: string, today: string) {
  const fs = yield* Files;
  const at = (path: string): string => `${root.replace(/\/*$/, "/")}${path}`;
  if (!(yield* fs.exists(at(GOALS)))) return null;
  const goals = yield* read(Goals, GOALS, yield* fs.readText(at(GOALS)));
  const parts = yield* partsOf(root);
  return { goals, parts };
});

/** The lines that say where the goals of the repository at `root` stand, none when it has no goals file. */
export const goalsTold = Effect.fn("goals.goalsTold")(function* (root: string, today: string) {
  const seen = yield* goalsAt(root, today);
  return seen === null ? [] : lines(seen.goals, seen.parts, today);
});

/** The four items goals answer, as facts for the seven things: `null` when the item holds, or why it does not. Pure. */
export const goalsFacts = (g: Goals, parts: readonly Part[], today: string): Facts => {
  const out = new Map<string, string | null>();
  for (const a of answered(g, parts, today)) out.set(keyOf(a.thing, a.state, a.item), a.why);
  return out;
};

/** The four items, by the key the seven things read them. Pure. */
export const GOAL_ITEMS: readonly string[] = ANSWERS.map((a) => keyOf(a.thing, a.state, a.item));

/** The items of the seven things that goals answer, as a set of their keys. Pure. */
const GOAL_ITEM_KEYS = new Set(GOAL_ITEMS);

/** A reader for a test: the goals and parts from a held set of files. */
export const goalsFrom = (files: Readonly<Record<string, string>>, today: string) => {
  const held = memoryFs(Object.fromEntries(Object.entries(files).map(([p, text]) => [`/r/${p}`, text])));
  return goalsAt("/r", today).pipe(Effect.provideService(Files, held));
};

/**
 * Where the whole system stands: the seven things, with the four items decided by the goals when there are any, and the goals.
 * A repository with no goals file and no seven.json is asked for the vision. When there are goals, `seven.json` may not
 * answer the four items as well: that is refused. Pure in its verdict, an Effect for the files it reads.
 */
export const systemTold = Effect.fn("goals.systemTold")(function* (root: string, today: string, items = false) {
  const goals = yield* goalsAt(root, today).pipe(Effect.catch(() => Effect.succeed(null)));
  const seven = yield* sevenAt(root);
  if (seven === null && goals === null) return ["Say in one sentence what this system should become."];
  const out: string[] = [];
  if (seven !== null) {
    if (goals !== null) {
      const overlap = seven.answers.answers.filter((a) => GOAL_ITEM_KEYS.has(keyOf(a.thing, a.state, a.item)));
      if (overlap.length > 0) return yield* new CannotRun({ message: `${GOALS}: seven.json answers an item goals decide (${overlap.map((a) => keyOf(a.thing, a.state, a.item)).join(", ")}); take it out of seven.json` });
    }
    const facts: Map<string, string | null> = new Map(seven.facts);
    if (goals !== null) for (const [k, v] of goalsFacts(goals.goals, goals.parts, today)) facts.set(k, v);
    out.push(seven.answers.system, ...sevenLines(seven.answers, facts, items));
  }
  if (goals !== null) out.push(...lines(goals.goals, goals.parts, today));
  else out.push(`NEXT: ${next({ goals: [] }, [], today)}`);
  return out;
});
