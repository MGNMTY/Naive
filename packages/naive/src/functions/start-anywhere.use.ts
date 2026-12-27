// A founder starts wherever their own records let them, on the first day. Strategy is suggested first and locks nothing.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { Effect } from "effect";

const NAIVE = ["node", new URL("../interfaces/cli/naive.ts", import.meta.url).pathname] as const;

/** Every naive command after the first runs inside the business the first one made. */
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** One record as a founder keeps it: written from a file, in their own name. The customer is a test value. */
const keep = (route: string, record: Readonly<Record<string, unknown>>): readonly string[] =>
  ["env", "-C", "magnanimity", "sh", "-c", 'printf %s "$1" > record.json; shift; "$@" --input record.json --as person', "sh", JSON.stringify(record), ...NAIVE, route, "write"];
/** The functions the founder runs, typed into the business's own file: from then on Naive holds them to what they need first. */
const LIST = `const f = require("fs"), v = JSON.parse(f.readFileSync("venture.json", "utf8")); v.departments = ["strategy", "marketing-and-sales", "supply-chain", "customer-service"]; f.writeFileSync("venture.json", JSON.stringify(v, null, 2));`;

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "start-anywhere",
  who: "a founder on the first day, who already has a customer and a product to make",
  wants: "Any process starts as soon as its own records are there, and Strategy is only suggested first",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I start my business", at: ["harness", "records"],
      command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] },
    },
    {
      _tag: "Type", says: "I list the functions I run", at: ["records"],
      command: ["env", "-C", "magnanimity", "node", "-e", LIST], sees: { exit: 0, words: [] },
    },
    {
      _tag: "Type", says: "I ask what to do, and Strategy comes first", at: ["harness", "work-catalogue", "order"],
      command: inside("due", "--json"), sees: { exit: 0, words: ['"due": [ { "workflow": "strategy/1.1.1"'] },
    },
    {
      _tag: "Type", says: "I start with a customer's problem instead, and it asks me about it", at: ["harness", "work-catalogue", "order"],
      command: inside("process", "6.2.2"), sees: { exit: 5, words: ["Manage customer service problems, requests, and inquiries", "The support case is not written down yet"], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I start on demand for my product, and no other process stands before it", at: ["harness", "work-catalogue", "order"],
      command: inside("process", "4.1.2"), sees: { words: ["Manage demand for products"], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I write down the customer I already have", at: ["harness", "records", "rules"],
      command: keep("customers/test-customer", { id: "test-customer", name: "Test customer" }), sees: { exit: 0, words: ["test-customer", "\"draft\": false"], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I survey my market, and it is held until I have said what would change my mind", at: ["harness", "work-catalogue", "rules"],
      command: inside("process", "1.1.2"), sees: { exit: 2, words: ["no record is live at strategy/pre-registration"], not: ["has not been worked through"] },
    },
    {
      _tag: "Type", says: "I start on Strategy, and it asks me the first question", at: ["harness", "work-catalogue"],
      command: inside("process", "1.1.1"), sees: { exit: 5, words: ["Assess the external environment", "The problem is not written down yet"] },
    },
  ],
};
