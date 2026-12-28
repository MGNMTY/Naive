// A founder works through Supply Chain and is asked for what it lacks, as that founder would do it. Each process starts by
// itself, waits for no other, and says what the business lacks when it has too little to go on.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
/** Every naive command after the first runs inside the business the first one made. */
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];

// The product imports nothing of the build kit (EE-420), so the runner checks this shape when it loads the file.
export const use = {
  id: "ask-for-what-is-missing",
  who: "a founder who makes a product and starts on how it is made, stored and delivered",
  wants: "A founder is asked for what Supply Chain lacks",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    {
      _tag: "Type", says: "I start my business", at: ["harness", "records"],
      command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] },
    },
    {
      _tag: "Type", says: "I start on how my products are made, and it looks for a product with a bill of materials", at: ["harness", "work-catalogue", "rules"],
      command: inside("process", "4.1.1"), sees: { exit: 4, words: ["Define standard operating procedures", "it raised nothing, because the business has no bill of materials yet"], not: ["is blocked"] },
    },
    {
      _tag: "Type", says: "I go on to how lots are numbered", at: ["harness", "work-catalogue", "order"],
      command: inside("process", "4.3.4"), sees: { words: ["Determine lot numbering system"], not: ["is blocked"] },
    },
  ],
};
