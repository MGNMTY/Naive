// A founder files a bug, an agent says it is fixed, and it stays open until the founder says yes (EE-628).
//   node packages/daedalus/src/groundwork/run-use.ts packages/naive/test/founder/records/close-a-bug.use.ts
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../src/interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
const BUG = { id: "b1", title: "TEST bug: the page does not load", severity: "P1", found_in: "0.1.0" };
/** One write as it is typed: the record goes in by a pipe, and `who` says who types it. */
const write = (route: string, record: object, ...who: readonly string[]): readonly string[] =>
  ["sh", "-c", 'record=$1; shift; printf "%s" "$record" | "$@"', "sh", JSON.stringify(record), ...inside(route, "write", "--input", "-", ...who)];
const FOUNDER = ["--as", "person", "--by", "Founder"] as const, AGENT = ["--as", "products-agent"] as const;

/** Plain data: the build kit that plays it checks its shape, and nothing here imports the kit (EE-420). */
export const use = {
  id: "close-a-bug",
  who: "a founder with an agent at work beside them",
  wants: "Only the founder moves a bug, and an agent's move waits for them",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "An agent files a bug, and it waits for me as a draft", at: ["harness", "rules"], command: write("product/bugs/b1", { ...BUG, status: "open" }, ...AGENT), sees: { exit: 0, words: ['"draft": true', "only a person moves a bug that way"] } },
    { _tag: "Type", says: "I look, and there is no bug", at: ["records"], command: ["sh", "-c", "find magnanimity -path '*product/bugs/b1.json' | wc -l"], sees: { exit: 0, words: ["0"] } },
    { _tag: "Type", says: "I file it myself", at: ["harness", "records"], command: write("product/bugs/b1", { ...BUG, status: "open" }, ...FOUNDER), sees: { exit: 0, words: ['"draft": false'] } },
    { _tag: "Type", says: "The agent says it is fixed, and that waits for me too", at: ["harness", "rules"], command: write("product/bugs/b1", { ...BUG, status: "fixed" }, ...AGENT), sees: { exit: 0, words: ['"draft": true', "only a person moves a bug that way"] } },
    { _tag: "Type", says: "I look again, and the bug is still open", at: ["harness", "records"], command: inside("bugs"), sees: { exit: 0, words: ["1 open P0/P1", "TEST bug"] } },
    { _tag: "Type", says: "I say yes to the agent's draft", at: ["harness", "decisions"], command: inside("accept", "product/bugs/b1", "--by", "Founder"), sees: { exit: 0, words: ["accepted: product/bugs/b1.json"] } },
    { _tag: "Type", says: "Now it is fixed", at: ["harness", "records"], command: inside("product/bugs/b1", "read"), sees: { exit: 0, words: ['"status": "fixed"'] } },
  ],
};
