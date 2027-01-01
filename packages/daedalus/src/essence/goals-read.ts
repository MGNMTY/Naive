// Reads a repository's goals and the parts of the system that name them (EE-805). STUB: the bodies are empty and filled in a later commit.
import { Effect, Schema } from "effect";
import { Files, memoryFs } from "../../../effect-base/src/fs.ts";
import { buildRecords } from "../builds.ts";
import { INSTALLED } from "../where.ts";
import { read } from "./state.ts";
import { Goals, type Part } from "./goals.ts";
import { type Facts } from "./seven.ts";
import { sevenAt } from "./seven-read.ts";

export const GOALS = INSTALLED ? "docs/master/goals.json" : "docs/master/daedalus/goals.json";

const Serves = Schema.Struct({ serves: Schema.optional(Schema.Struct({ goal: Schema.String, to: Schema.String })) });

export const partsOf = Effect.fn("goals.partsOf")(function* (root: string) {
  return [] as readonly Part[];
});

export const goalsAt = Effect.fn("goals.goalsAt")(function* (root: string, today: string) {
  return null;
});

export const goalsTold = Effect.fn("goals.goalsTold")(function* (root: string, today: string) {
  return [] as readonly string[];
});

export const goalsFacts = (g: Goals, parts: readonly Part[], today: string): Facts => new Map();

export const GOAL_ITEMS: readonly string[] = [];

export const goalsFrom = (files: Readonly<Record<string, string>>, today: string) => {
  const held = memoryFs(Object.fromEntries(Object.entries(files).map(([p, text]) => [`/r/${p}`, text])));
  return goalsAt("/r", today).pipe(Effect.provideService(Files, held));
};

export const systemTold = Effect.fn("goals.systemTold")(function* (root: string, today: string, items = false) {
  const goals = yield* goalsAt(root, today).pipe(Effect.catch(() => Effect.succeed(null)));
  const seven = yield* sevenAt(root);
  if (seven === null && goals === null) return ["Say in one sentence what this system should become."];
  return [] as readonly string[];
});
