// A builder wants to know where a change stands, in the standard's words, without opening GitHub.
//   node packages/daedalus/src/groundwork/run-use.ts packages/daedalus/src/essence/build-things.use.ts --write
import { Effect } from "effect";

const at = (file: string): string => new URL(file, import.meta.url).pathname;
const state = (...words: readonly string[]): readonly string[] => ["node", at("../../scripts/essence-state.ts"), ...words];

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
      _tag: "Type", says: "I ask where this change stands without naming its pull request", at: ["state"],
      command: state("--base", "origin/main", "--head", "HEAD"),
      sees: { exit: 0, words: ["Requirement Item:", "Software System Element:", "Task:", "GitHub was not asked"] },
    },
    {
      _tag: "Type", says: "I mistype the pull request number", at: ["state"],
      command: state("--pr", "abc"), sees: { exit: 1, words: ["--pr is a pull request number"] },
    },
  ],
};
