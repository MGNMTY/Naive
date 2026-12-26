// A founder starts a process, Naive asks for what only a person knows, and the founder answers.
//   node packages/daedalus/src/groundwork/run-use.ts .claude/skills/verify-naive/features/answer-a-question.use.ts
import { Effect } from "effect";
import type { Use } from "../../../../packages/daedalus/src/groundwork/use.ts";

const NAIVE = ["node", new URL("../../../../packages/naive/src/interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
const CUSTOMER = "The customer is not written down yet", PROBLEM = "The problem is not written down yet";

export const use: Use = {
  id: "answer-a-question",
  who: "a founder on the first day",
  wants: "A founder answers what a process asks",
  world: (given) => Effect.succeed({ ...given, env: {} }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    {
      _tag: "Type", says: "I start the first process, and Naive asks me for what it lacks", at: ["harness", "work-catalogue", "rules"], command: inside("process", "1.1.1"),
      sees: { exit: 5, words: [CUSTOMER, PROBLEM] }, keep: { name: "customer", from: `Question (\\w+)\\.[^\\n]*\\n\\s*${CUSTOMER}` },
    },
    {
      _tag: "Type", says: "Somebody the business does not know tries to answer", at: ["identity"], command: inside("process", "yes", "{customer}", "--by", "Test Stranger", "--set", "who=TEST customer"),
      sees: { exit: 2, words: ["nobody this business knows"] },
    },
    {
      _tag: "Type", says: "I answer who the customer is", at: ["harness", "decisions"], command: inside("process", "yes", "{customer}", "--by", "Founder", "--set", "who=TEST customer: ten test people"),
      sees: { exit: 5, words: ["Your yes is recorded, Founder."] },
    },
    { _tag: "Type", says: "I look again: the customer is no longer asked for, and the problem still is", at: ["harness", "records"], command: inside("process"), sees: { exit: 0, words: [PROBLEM], not: [CUSTOMER] } },
  ],
};
