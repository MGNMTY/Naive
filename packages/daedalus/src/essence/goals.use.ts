// A builder wants to know where a system's goals stand, in the standard's words, without opening GitHub.
//   node packages/daedalus/src/groundwork/run-use.ts packages/daedalus/src/essence/goals.use.ts --write
import { Effect } from "effect";

const at = (file: string): string => new URL(file, import.meta.url).pathname;
const system = (folder: string, ...words: readonly string[]): readonly string[] => ["node", at("../../scripts/essence-seven.ts"), "--root", folder, ...words];

// The runner checks this shape when it loads the file.
export const use = {
  id: "essence-goals",
  who: "a builder who wants to know where a system's goals stand",
  wants: "A builder reads the goals of a system, the four items they answer, and what to do next",
  world: (given: { readonly folder: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I ask where Daedalus stands, and with no goals file it asks for the vision", at: ["state"],
      command: system("${folder}"),
      sees: { exit: 0, words: ["NEXT: Say in one sentence what this system should become."] },
    },
  ],
};
