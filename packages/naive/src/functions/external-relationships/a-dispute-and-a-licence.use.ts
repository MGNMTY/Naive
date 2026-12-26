// A founder writes down a dispute, a trademark and a licence. Naive asks how the dispute is resolved and whether the
// licence is renewed, and what the founder adds and answers stays as they left it. Every record is a test value.
//   node packages/daedalus/src/groundwork/run-use.ts packages/naive/src/functions/external-relationships/a-dispute-and-a-licence.use.ts
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** Types a record in, the way a founder pipes one to the command. */
const writes = (route: string, record: Readonly<Record<string, unknown>>): readonly string[] =>
  ["sh", "-c", 'printf %s "$1" > input.json; shift; exec "$@"', "sh", JSON.stringify(record), ...inside(route, "write", "--input", "../input.json", "--as", "person", "--by", "Founder")];

const DISPUTE = { id: "matter-1", name: "Test dispute", matter_type: "dispute", exposure: { value: 9000, currency: "USD" } };
const LICENCE = { id: "licence-1", title: "Test licence", counterparty: "test-party", contract_type: "licence", our_role: "licensor", ends: "2027-03-31" };
const QUESTION = {
  id: "resolve-matter-1", question: "How is Test dispute resolved?", options: ["settle", "defend", "do nothing", "sell the name"], status: "open",
  reasons: [{ kind: "context", claim: "It could cost 9000 USD", citations: [{ ref: "relationships/matters/matter-1" }] }],
};

export const use = {
  id: "a-dispute-and-a-licence",
  who: "a test founder with one dispute and one licence",
  wants: "A founder is asked what a dispute and an ending licence call for, once, and in the founder's own words after that",
  world: <W extends object>(given: W) => Effect.succeed({ ...given, env: { NAIVE_NOW: "2027-03-01" } }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I add the function that looks after the people outside", at: ["harness", "work-catalogue"], command: inside("add", "external-relationships", "--venture", "."), sees: { exit: 0, words: ["added External relationships"] } },
    { _tag: "Type", says: "With no dispute on record nothing is asked of me", at: ["work-catalogue", "rules"], command: inside("process", "12.4.7"), sees: { not: ["Question"] } },
    { _tag: "Type", says: "I write the dispute down", at: ["harness", "records"], command: writes("relationships/matters/matter-1", DISPUTE), sees: { exit: 0, words: ["\"note\": \"written\""] } },
    { _tag: "Type", says: "I write the licence down as a draft", at: ["harness", "records"], command: writes("relationships/contracts/licence-1", { ...LICENCE, status: "draft" }), sees: { exit: 0, words: ["\"note\": \"written\""] } },
    { _tag: "Type", says: "The licence is signed", at: ["harness", "records"], command: writes("relationships/contracts/licence-1", { ...LICENCE, status: "issued" }), sees: { exit: 0, words: ["\"note\": \"written\""] } },
    { _tag: "Type", says: "The dispute's process asks how it is resolved", at: ["work-catalogue", "decisions"], command: inside("process", "12.4.7"), sees: { exit: 0, words: ["How is Test dispute resolved?"] } },
    { _tag: "Type", says: "The process for rights asks for the licence that ends this month", at: ["work-catalogue", "rules"], command: inside("process", "12.4.6"), sees: { words: ["wants-contract--2027-03-31--contract--licence-1"] } },
    { _tag: "Type", says: "The request says what it is for, and by when", at: ["records"], command: inside("operations/requests/wants-contract--2027-03-31--contract--licence-1", "read"), sees: { exit: 0, words: ["Renew Test licence or let it end on 2027-03-31", "requested"] } },
    { _tag: "Type", says: "I add a fourth way out to the question", at: ["harness", "decisions"], command: writes("decisions/resolve-matter-1", QUESTION), sees: { exit: 0, words: ["\"note\": \"written\""] } },
    { _tag: "Type", says: "The other side asks for more, and I write that down", at: ["records"], command: writes("relationships/matters/matter-1", { ...DISPUTE, exposure: { value: 12000, currency: "USD" } }), sees: { exit: 0, words: ["\"note\": \"written\""] } },
    { _tag: "Type", says: "The process runs again", at: ["work-catalogue"], command: inside("process", "12.4.7"), sees: { exit: 0 } },
    { _tag: "Type", says: "The question has the new sum, and still has my way out", at: ["decisions"], command: inside("decisions/resolve-matter-1", "read"), sees: { exit: 0, words: ["12000 USD", "sell the name"], not: ["9000"] } },
    { _tag: "Type", says: "I decide", at: ["identity", "decisions"], command: inside("decide", "resolve-matter-1", "--answer", "settle", "--by", "Founder", "--confirm", "resolve-matter-1", "--why", "Test reason"), sees: { exit: 0 } },
    { _tag: "Type", says: "The process runs once more", at: ["work-catalogue"], command: inside("process", "12.4.7"), sees: { not: ["Question"] } },
    { _tag: "Type", says: "My answer stands as I gave it", at: ["decisions"], command: inside("decisions/resolve-matter-1", "read"), sees: { exit: 0, words: ["decided", "settle"] } },
  ],
};
