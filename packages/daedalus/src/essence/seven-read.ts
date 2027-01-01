// Reads a repository's answers to the checklists of Essence's seven main things, and the pages they rest on (EE-798).
import { Effect } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { INSTALLED } from "../where.ts";
import { answerProblems, Answers, factsOf, sevenLines } from "./seven.ts";
import { read } from "./state.ts";

/** Where a repository keeps its answers: with its design, so changing one is a change to the docs and needs no build. */
export const ANSWERS = INSTALLED ? "docs/master/seven.json" : "docs/master/daedalus/seven.json";

/** The answers of the repository at `root` and what each comes to today, or null when it has not answered. */
export const sevenAt = Effect.fn("essence.sevenAt")(function* (root: string) {
  const files = yield* Files, at = (path: string): string => `${root.replace(/\/*$/, "/")}${path}`;
  if (!(yield* files.exists(at(ANSWERS)))) return null;
  const answers = yield* read(Answers, ANSWERS, yield* files.readText(at(ANSWERS)));
  const wrong = answerProblems(answers);
  if (wrong.length > 0) return yield* new CannotRun({ message: `${ANSWERS}: ${wrong.join("; ")}` });
  const pages = new Map<string, string | null>();
  for (const path of new Set(answers.answers.flatMap((a) => (a.shown ?? []).map((s) => s.in)))) pages.set(path, yield* files.readText(at(path)).pipe(Effect.orElseSucceed(() => null)));
  return { answers, facts: factsOf(answers, pages) };
});

/** The lines that say where the system of the repository at `root` stands, none when it has not answered. */
export const sevenTold = Effect.fn("essence.sevenTold")(function* (root: string, items = false) {
  const seen = yield* sevenAt(root);
  return seen === null ? [] : [seen.answers.system, ...sevenLines(seen.answers, seen.facts, items)];
});
