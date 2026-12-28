// A founder has their vision and mission drafted before they have a test plan. Only making them live waits for the plan.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
/** Every naive command after the first runs inside the business the first one made. */
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** One record written from a file. Every value is a test value. */
const write = (route: string, record: Readonly<Record<string, unknown>>, ...who: readonly string[]): readonly string[] =>
  ["env", "-C", "magnanimity", "sh", "-c", 'printf %s "$1" > record.json; shift; "$@"', "sh", JSON.stringify(record), ...NAIVE, route, "write", "--input", "record.json", ...who];

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "draft-before-the-test-plan",
  who: "a founder with an idea and no test plan yet",
  wants: "Strategy documents are drafted at any time, and they go live once it is written down what would prove the idea wrong",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I start my business", at: ["harness", "records"],
      command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] },
    },
    {
      _tag: "Type", says: "I switch Strategy on", at: ["records"],
      command: ["env", "-C", "magnanimity", "sed", "-i", '1s/{/{ "departments": ["strategy"],/', "venture.json"], sees: { exit: 0, words: [] },
    },
    {
      _tag: "Type", says: "My agent drafts the vision, and the draft waits", at: ["harness", "records", "rules"],
      command: write("strategy/vision", { statement: "TEST vision" }), sees: { exit: 0, words: ['"draft": true'], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I say yes, and it tells me the test plan is missing", at: ["harness", "rules"],
      command: inside("accept", "strategy/vision", "--by", "founder", "--confirm", "strategy/vision"), sees: { exit: 1, words: ["the test plan is missing", "naive prereg draft"], not: ["accepted:"] },
    },
    {
      _tag: "Type", says: "I plan how to test the idea, and nothing holds me", at: ["harness", "records"],
      command: write("validation/plan", { venture: "magnanimity", assumptions: [] }, "--as", "person"), sees: { exit: 0, words: ['"draft": false'], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I make the vision live anyway, and say why", at: ["harness", "rules", "records"],
      command: inside("accept", "strategy/vision", "--by", "founder", "--confirm", "strategy/vision", "--override", "--why", "TEST reason"), sees: { exit: 0, words: ["accepted: "] },
    },
    {
      _tag: "Type", says: "My reason is kept", at: ["records"],
      command: ["sh", "-c", "grep -rh 'TEST reason' magnanimity --include=provenance.jsonl"], sees: { exit: 0, words: ["founder", "TEST reason", "strategy/vision"] },
    },
    {
      _tag: "Type", says: "My agent drafts the mission too", at: ["harness", "records", "rules"],
      command: write("strategy/mission", { statement: "TEST mission" }), sees: { exit: 0, words: ['"draft": true'] },
    },
    {
      _tag: "Type", says: "I write the test plan", at: ["harness", "records"],
      command: inside("prereg", "draft", "first", "--experiment", "customer-interview", "--by", "founder"), sees: { exit: 0, words: ["first"] },
    },
    {
      _tag: "Type", says: "Now my yes to the mission is enough", at: ["harness", "rules"],
      command: inside("accept", "strategy/mission", "--by", "founder", "--confirm", "strategy/mission"), sees: { exit: 0, words: ["accepted: "] },
    },
  ],
};
