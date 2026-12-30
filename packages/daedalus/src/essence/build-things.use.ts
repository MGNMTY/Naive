// A builder wants to know where a change stands, in the standard's words, without opening GitHub.
//   node packages/daedalus/src/groundwork/run-use.ts packages/daedalus/src/essence/build-things.use.ts --write
import { Effect } from "effect";

const at = (file: string): string => new URL(file, import.meta.url).pathname;
const state = (...words: readonly string[]): readonly string[] => ["node", at("../../scripts/essence-state.ts"), ...words];

/** A small change of main with one build, so that the trial can be repeated and is short. */
const LANDED = "2caedcb614a1f0dee13efef680b59c143e5569e4";

// The runner checks this shape when it loads the file.
export const use = {
  id: "essence-build-things",
  who: "a builder who wants to know where a change stands",
  wants: "A builder reads the state of each build of a change, and what is still in the way",
  world: (given: { readonly folder: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I ask where a change with no code stands, and it says it is not a build", at: ["state"],
      command: state("--base", "HEAD", "--head", "HEAD"), sees: { exit: 0, words: ["not a build", "none of the four things"] },
    },
    {
      _tag: "Type", says: "I ask where a change with one build stands without naming its pull request", at: ["state"],
      command: state("--base", `${LANDED}^`, "--head", LANDED),
      sees: { exit: 0, words: ["Requirement Item:", "Software System Element:", "Task:", "GitHub was not asked"] },
    },
    {
      _tag: "Type", says: "I ask what to do next on it", at: ["state"],
      command: state("--base", `${LANDED}^`, "--head", LANDED, "--to-do"),
      sees: { exit: 0, words: ["may start now:", "Complete at"] },
    },
    {
      _tag: "Type", says: "I mistype the pull request number", at: ["state"],
      command: state("--pr", "abc"), sees: { exit: 1, words: ["--pr is a pull request number"] },
    },
  ],
};
