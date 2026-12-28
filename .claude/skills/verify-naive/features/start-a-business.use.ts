// A founder starts a business and looks at where it stands.
//   node packages/daedalus/src/groundwork/run-use.ts .claude/skills/verify-naive/features/start-a-business.use.ts
import { Effect } from "effect";
import type { Use } from "../../../../packages/daedalus/src/groundwork/use.ts";

const NAIVE = ["node", new URL("../../../../packages/naive/src/interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];

export const use: Use = {
  id: "start-a-business",
  who: "a founder on the first day",
  wants: "A founder starts a business and sees where it stands",
  world: (given) => Effect.succeed({ ...given, env: {} }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I look at where it stands", at: ["harness", "state"], command: inside("position"), sees: { exit: 0, words: ["Discovery (phase 1 of 5)", "Running now"] } },
    { _tag: "Type", says: "I try to start it again, and nothing I have is written over", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 1, not: ["Success!"] } },
  ],
};
