// A founder takes a dispute to a law firm and back. The firm that acts for the other side gets no work, and the one that
// may act gets it only after its agreement is in force and its budget is accepted. Every record is a test value.
//   node packages/daedalus/src/groundwork/run-use.ts "packages/naive/src/functions/external-relationships/12.4-manage-legal-and-ethical-issues/12.4.5-manage-outside-counsel/a-lawyer-for-a-dispute.use.ts"
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
/** Types a command inside the business on a day of March 2027, because each step here happens on its own day. */
const on = (day: number, ...words: readonly string[]): readonly string[] =>
  ["env", "-C", "magnanimity", `NAIVE_NOW=2027-03-${String(day).padStart(2, "0")}T09:00:00Z`, ...NAIVE, ...words];
/** Types a record in, the way a founder pipes one to the command. */
const writes = (day: number, route: string, record: Readonly<Record<string, unknown>>): readonly string[] =>
  ["sh", "-c", 'printf %s "$1" > input.json; shift; exec "$@"', "sh", JSON.stringify(record), ...on(day, route, "write", "--input", "../input.json", "--as", "person", "--by", "Founder")];
/** Answers the one question that waits, by the code beside it. */
const yes = (day: number, ...more: readonly string[]): readonly string[] =>
  ["sh", "-c", 'code=$("$@" process | sed -n "s/^Question \\([a-z0-9]*\\)\\..*/\\1/p" | head -1); "$@" process yes "$code" --by Founder ' + more.map((m) => `'${m}'`).join(" "), "sh", ...on(day)];
const decides = (day: number, id: string, answer: string): readonly string[] => on(day, "decide", id, "--answer", answer, "--by", "Founder", "--confirm", id, "--why", "Test reason");

const TASK = { id: "advise", what: "Say whether the agreement can end", done_by: "outside-counsel", knowledge: "contract law" };
const DISPUTE = { id: "matter-1", name: "Test dispute", matter_type: "dispute", counterparty: "test-other-side", status: "open", hold: "Test letters", question: "Can the business end the agreement?", tasks: [TASK] };
const LETTER = { id: "test-firm-letter", title: "Test engagement letter", counterparty: "test-firm", contract_type: "service" };
const SAID = { id: "test-firm-matter-1", person: "test-firm", capacity: "outside-counsel", matter: "relationships/matters/matter-1", whose: "another-client" };
const BUDGET = { id: "budget-1", matter: "matter-1", from: "test-firm", version: 1, status: "draft", stages: [{ name: "Advice", cost: { value: 1500, currency: "USD" } }] };
const WRITTEN = { exit: 0, words: ["\"note\": \"written\""] };

export const use = {
  id: "a-lawyer-for-a-dispute",
  who: "a test founder with one dispute and one law firm",
  wants: "A founder's dispute reaches a lawyer only after the founder agreed the problem, the choice, the agreement and the budget",
  world: <W extends object>(given: W) => Effect.succeed({ ...given, env: { NAIVE_NOW: "2027-03-01T09:00:00Z" } }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I add the function that looks after the people outside", at: ["harness", "work-catalogue"], command: on(1, "add", "external-relationships", "--venture", "."), sees: { exit: 0, words: ["added External relationships"] } },
    { _tag: "Type", says: "I add the function that keeps the suppliers", at: ["harness", "work-catalogue"], command: on(1, "add", "supply-chain", "--venture", "."), sees: { exit: 0, words: ["added Supply chain"] } },
    { _tag: "Type", says: "I write down the other side", at: ["records"], command: writes(1, "parties/test-other-side", { id: "test-other-side", kind: "organization", name: "Test other side" }), sees: { exit: 0 } },
    { _tag: "Type", says: "I write down a law firm", at: ["records"], command: writes(1, "parties/test-firm", { id: "test-firm", kind: "organization", name: "Test firm" }), sees: { exit: 0 } },
    { _tag: "Type", says: "The firm is an approved supplier", at: ["records"], command: writes(1, "supply-chain/suppliers/test-firm", { id: "test-firm", name: "Test firm", party: "test-firm", supplies: ["legal services"], status: "approved" }), sees: { exit: 0 } },
    { _tag: "Type", says: "I write down the dispute, the question and the work I want done", at: ["harness", "records"], command: writes(1, "relationships/matters/matter-1", DISPUTE), sees: WRITTEN },
    { _tag: "Type", says: "I'm asked to agree the problem before any lawyer is named", at: ["work-catalogue", "decisions"], command: on(2, "process", "12.4.5"), sees: { words: ["This settles what a lawyer would be hired for", "Say whether the agreement can end"], not: ["Test firm"] } },
    { _tag: "Type", says: "I say yes, and what the work may cost", at: ["identity", "decisions"], command: yes(2, "--set", 'tasks.advise.cost={"value":1500,"currency":"USD"}'), sees: { exit: 0, words: ["Your yes is recorded", "Which lawyer or law firm"] } },
    { _tag: "Type", says: "I choose the firm", at: ["identity", "decisions"], command: decides(3, "engage-counsel-for-matter-1", "test-firm"), sees: { exit: 0 } },
    { _tag: "Type", says: "Nothing is given to the firm yet", at: ["work-catalogue", "rules"], command: on(4, "process", "12.4.5"), sees: { words: ["no agreement with Test firm is in force", "has not said whom else they act for"], not: ["counsel-work/"] } },
    { _tag: "Type", says: "The firm says it acts for the other side", at: ["records"], command: writes(4, "relationships/interests/test-firm-matter-1", { ...SAID, interest: "We act for Test other side", declared_on: "2027-03-04" }), sees: WRITTEN },
    { _tag: "Type", says: "Its agreement is drafted", at: ["records"], command: writes(4, "relationships/contracts/test-firm-letter", { ...LETTER, status: "draft" }), sees: WRITTEN },
    { _tag: "Type", says: "Its agreement is signed", at: ["records"], command: writes(4, "relationships/contracts/test-firm-letter", { ...LETTER, status: "issued" }), sees: WRITTEN },
    { _tag: "Type", says: "It sends what the matter will cost", at: ["records"], command: writes(4, "relationships/matter-budgets/budget-1", BUDGET), sees: WRITTEN },
    { _tag: "Type", says: "I'm asked whether I accept the cost", at: ["work-catalogue", "decisions"], command: on(5, "process", "12.4.5"), sees: { words: ["Does the business accept what this lawyer says the matter will cost?", "1,500 USD"] } },
    { _tag: "Type", says: "I accept it, and the firm still gets no work, because it acts for the other side", at: ["identity", "rules"], command: yes(5), sees: { exit: 0, words: ["Your yes is recorded", "Test firm acts for the other side"], not: ["counsel-work/"] } },
    { _tag: "Type", says: "The firm gives that client up", at: ["records"], command: writes(6, "relationships/interests/test-firm-matter-1", { ...SAID, interest: "We act for Test other side", declared_on: "2027-03-04", handled_by: "gave-up-the-interest" }), sees: WRITTEN },
    { _tag: "Type", says: "Now it is given the work", at: ["work-catalogue", "rules"], command: on(7, "process", "12.4.5"), sees: { words: ["counsel-work/matter-1-advise-test-firm"], not: ["acts for the other side"] } },
    { _tag: "Type", says: "The work says what was asked, and of whom", at: ["records"], command: on(7, "relationships/counsel-work/matter-1-advise-test-firm", "read"), sees: { exit: 0, words: ["Say whether the agreement can end", "test-firm", "open"] } },
  ],
};
