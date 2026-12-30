// A founder says what the business is after and what a place must do, and Naive starts on the property strategy.
//   node packages/daedalus/src/groundwork/run-use.ts <this file>
// No model is played, because none is asked: code writes both requests from what the records say.
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
const GOAL = "The goal is not written down yet", REQUIREMENT = "The requirement is not written down yet";

export const use = {
  id: "say-what-a-place-must-do",
  who: "a founder who needs a place for the business",
  wants: "A founder says what a place must do, and Naive asks for what follows from it",
  world: (given: object) => Effect.succeed({ ...given, env: {} }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    {
      _tag: "Type", says: "I start the property strategy, and Naive asks for the goal and the requirement it lacks", at: ["harness", "work-catalogue", "rules"], command: inside("process", "10.1.1"),
      sees: { exit: 5, words: [GOAL, REQUIREMENT] }, keep: { name: "goal", from: `Question (\\w+)\\.[^\\n]*\\n\\s*${GOAL}` },
    },
    {
      _tag: "Type", says: "I say what the business is after, and that the goal is in force", at: ["harness", "decisions"], command: inside("process", "yes", "{goal}", "--by", "Founder", "--set", "statement=TEST goal: open a test room for ten people", "--set", "kind=product", "--set", "status=active"),
      sees: { exit: 5, words: ["Your yes is recorded, Founder."] },
    },
    {
      _tag: "Type", says: "I look at what is still asked", at: ["harness", "records"], command: inside("process"),
      sees: { exit: 0, words: [REQUIREMENT], not: [GOAL] }, keep: { name: "requirement", from: `Question (\\w+)\\.[^\\n]*\\n\\s*${REQUIREMENT}` },
    },
    {
      _tag: "Type", says: "I say what the place must do", at: ["harness", "decisions"], command: inside("process", "yes", "{requirement}", "--by", "Founder", "--set", "statement=TEST requirement: a test room that seats ten test people", "--set", "derives_from=goal-1", "--set", "constrains=assets"),
      sees: { words: ["Your yes is recorded, Founder."], not: ["a requirement that binds the assets function is on record", "is not written down yet"] },
    },
    {
      _tag: "Type", says: "Naive has asked for what a place must do and for a study of the market", at: ["harness", "work-catalogue"], command: inside("process", "10.1.1"),
      sees: { exit: 4, words: ["what a place must do is asked for", "the study is asked for"], not: ["AI model"] },
    },
    {
      _tag: "Type", says: "I read the two requests, which code wrote from what I said", at: ["records"], command: ["sh", "-c", "find magnanimity -name 'wants-*--*.json' -not -path '*/node_modules/*' | sort | xargs cat"],
      sees: { exit: 0, words: ["A place that serves", "TEST goal: open a test room for ten people", "What do rents, supply and planning rules look like for", "How many people it seats is not on record."] },
    },
  ],
};
