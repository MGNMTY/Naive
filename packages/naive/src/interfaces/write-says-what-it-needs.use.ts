// A founder writes down their first stock item without knowing what the file must hold. The command tells them.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { Effect } from "effect";

const NAIVE = ["node", new URL("./cli/naive.ts", import.meta.url).pathname] as const;
/** Every naive command after the first runs inside the business the first one made. */
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
const ITEM = "supply-chain/items/test-part";
/** One record written from a file. Every value is a test value. */
const write = (record: Readonly<Record<string, unknown>>): readonly string[] =>
  ["env", "-C", "magnanimity", "sh", "-c", 'printf %s "$1" > item.json; shift; "$@"', "sh", JSON.stringify(record), ...NAIVE, ITEM, "write", "--input", "item.json", "--as", "person"];

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "write-says-what-it-needs",
  who: "a founder who wants to write down a stock item",
  wants: "The command that writes a record says which fields it needs, so nobody has to read a schema",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I start my business", at: ["harness", "records"],
      command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] },
    },
    {
      _tag: "Type", says: "I type the command with no file, and it tells me what the file must hold", at: ["harness", "records"],
      command: inside(ITEM, "write"),
      sees: { exit: 2, words: [`naive ${ITEM} write --input <file.json> --as person`, "id: test-part", "kind: one of part, material, packaging", "It may also have: "] },
    },
    {
      _tag: "Type", says: "I write the file it described, and the item is kept", at: ["harness", "records"],
      command: write({ id: "test-part", name: "TEST part", kind: "part", unit: "TEST" }), sees: { exit: 0, words: ['"draft": false'] },
    },
    {
      _tag: "Type", says: "I read it back", at: ["harness", "records"],
      command: inside(ITEM, "read"), sees: { exit: 0, words: ["TEST part"] },
    },
    {
      _tag: "Type", says: "I ask the same of a bill of materials, and it says what each line must have", at: ["harness", "records"],
      command: inside("supply-chain/bills-of-materials/test-bill", "write"),
      sees: { exit: 2, words: ["lines: a list of at least 1, each a group with item (text), quantity (a number)"] },
    },
  ],
};
