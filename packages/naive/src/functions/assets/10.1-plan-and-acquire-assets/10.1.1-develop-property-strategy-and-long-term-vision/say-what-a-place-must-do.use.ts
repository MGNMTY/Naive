// A founder says what the business is after and what a place must do, and Naive starts on the property strategy.
//   node packages/daedalus/src/groundwork/run-use.ts <this file>
// It plays no model, so it ends where the process needs one: a play never lets a stand-in write the words.
// The fifth step fails today: the question does not ask which function the requirement binds, so the answer does not count.
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
const GOAL = "The goal is not written down yet", REQUIREMENT = "The requirement is not written down yet";

export const use = {
  id: "say-what-a-place-must-do",
  who: "a founder who needs a place for the business",
  wants: "A founder says what a place must do, and Naive works out what to ask next",
  world: (given: object) => Effect.succeed({ ...given, env: {} }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    {
      _tag: "Type", says: "I start the property strategy, and Naive asks for the goal and the requirement it lacks", at: ["harness", "work-catalogue", "rules"], command: inside("process", "10.1.1"),
      sees: { exit: 5, words: [GOAL, REQUIREMENT] }, keep: { name: "goal", from: `Question (\\w+)\\.[^\\n]*\\n\\s*${GOAL}` },
    },
    {
      _tag: "Type", says: "I say what the business is after", at: ["harness", "decisions"], command: inside("process", "yes", "{goal}", "--by", "Founder", "--set", "statement=TEST goal: open a test room for ten people", "--set", "kind=product"),
      sees: { exit: 5, words: ["Your yes is recorded, Founder."] },
    },
    {
      _tag: "Type", says: "I look at what is still asked", at: ["harness", "records"], command: inside("process"),
      sees: { exit: 0, words: [REQUIREMENT], not: [GOAL] }, keep: { name: "requirement", from: `Question (\\w+)\\.[^\\n]*\\n\\s*${REQUIREMENT}` },
    },
    {
      _tag: "Type", says: "I say what the place must do", at: ["harness", "decisions"], command: inside("process", "yes", "{requirement}", "--by", "Founder", "--set", "statement=TEST requirement: a test room that seats ten test people", "--set", "derives_from=goal-1"),
      sees: { words: ["Your yes is recorded, Founder."], not: ["a requirement that binds the assets function is on record"] },
    },
    { _tag: "Type", says: "I put the goal in force", at: ["harness", "decisions"], command: inside("goals", "status", "goal-1", "active", "--by", "Founder"), sees: { exit: 0, words: ["proposed -> active by Founder"] } },
    {
      _tag: "Type", says: "Naive goes on with the goal, and says it needs a model to word the question", at: ["harness", "models"], command: inside("process", "10.1.1"),
      sees: { exit: 5, words: ["This work asks an AI model, and it cannot be used", "Confirm alignment of property requirements with business strategy"] },
    },
  ],
};
