// A founder has a bill that is overdue and paid only in part, and asks Naive what to do about it (process 9.2.4).
// What is real: every command, the founder's answers, what is still owed, and the records. What stands in: the words a
// model would write, which are the saved answers below, handed over with --fixtures.
// One step fails today: a receipt that comes in while the process waits for the founder does not reach the open question.
//   node packages/daedalus/src/groundwork/run-use.ts <this file> --write
import { join } from "node:path";
import { Effect } from "effect";
import { NodeFs, writeJson } from "../../../../core/effect/fs.ts";

const NAIVE = ["node", new URL("../../../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** Types a record into a command, the way a founder pipes a file into it. */
const written = (route: string, record: { readonly id: string }): readonly string[] =>
  ["sh", "-c", 'printf %s "$1" > record.json; shift; exec "$@"', "sh", JSON.stringify(record), ...inside(`${route}/${record.id}`, "write", "--input", "../record.json", "--as", "person")];
const usd = (value: number) => ({ value, currency: "USD" });
const bill = { id: "test-bill", direction: "issued", status: "issued", customer: "test-buyer", issue_date: "2026-11-01", due_date: "2026-11-30", currency: "USD", payable_amount: usd(900), lines: [{ description: "TEST benches", line_amount: usd(900) }] };
const receipt = (id: string, day: string, amount: number) => ({ id, direction: "incoming", kind: "payment", status: "fulfilled", invoice: "test-bill", value_date: day, amount: usd(amount), money_account: "test-bank" });
const reasons = (owed: number): string => JSON.stringify([{ id: "overdue-test-bill", reasons: [
  { claim: `${owed} USD is still owed and was due on 2026-11-30`, kind: "for" }, { claim: "Nobody has looked at what the customer said", kind: "context" },
] }]);
const saved = (owed: number) => ({ answers: { reasonsForNextStep: [reasons(owed)] } });

export const use = {
  id: "chase-an-unpaid-bill",
  who: "a test founder whose customer paid a third of a bill and is late with the rest",
  wants: "A founder is asked what to do about an overdue bill, and is told what is still owed",
  world: (given: { readonly folder: string }) => writeJson(join(given.folder, "answers.json"), saved(600)).pipe(
    Effect.andThen(writeJson(join(given.folder, "later.json"), saved(400))), Effect.as({ ...given, env: { NAIVE_NOW: "2026-12-29T09:00:00Z" } }), Effect.provide(NodeFs)),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I record a bill of 900 dollars that was due on 30 November", at: ["harness", "records"], command: written("finance/invoices", bill), sees: { exit: 0, words: ["test-bill"] } },
    { _tag: "Type", says: "I record that 300 dollars came in", at: ["harness", "records"], command: written("finance/payments", receipt("test-part", "2026-12-05", 300)), sees: { exit: 0, words: ["test-part"] } },
    { _tag: "Type", says: "I ask what to do about late customers", at: ["harness", "runtime", "rules"], command: inside("process", "9.2.4", "--fixtures", "../answers.json"), sees: { exit: 5, words: ["Overdue accounts, 2026-12-29"], not: ["is blocked"] } },
    { _tag: "Type", says: "I look at the decisions that wait on me, and the bill is there", at: ["harness", "decisions"], command: inside("decisions"), sees: { exit: 0, words: ["overdue-test-bill"] } },
    {
      _tag: "Type", says: "I read the question: which bill, since when, and what is still owed", at: ["records", "decisions"], command: inside("decisions/overdue-test-bill", "read", "--as", "person"),
      sees: { exit: 0, words: ["What do we do next about bill test-bill to test-buyer, which was due on 2026-11-30?", "600 USD is still owed", "Send a reminder", "finance-agent"] },
    },
    { _tag: "Type", says: "I record that 200 dollars more came in", at: ["harness", "records"], command: written("finance/payments", receipt("test-more", "2026-12-20", 200)), sees: { exit: 0, words: ["test-more"] } },
    { _tag: "Type", says: "I ask again", at: ["harness", "runtime"], command: inside("process", "9.2.4", "--fixtures", "../later.json"), sees: { words: ["Overdue accounts, 2026-12-29"], not: ["is blocked"] } },
    { _tag: "Type", says: "I read the question again: 400 dollars are still owed", at: ["records", "state"], command: inside("decisions/overdue-test-bill", "read", "--as", "person"), sees: { exit: 0, words: ["400 USD is still owed"], not: ["600 USD"] } },
    { _tag: "Type", says: "I choose to send a reminder", at: ["harness", "decisions"], command: inside("decide", "overdue-test-bill", "--by", "founder", "--answer", "Send a reminder", "--confirm", "overdue-test-bill"), sees: { exit: 0, words: ["overdue-test-bill"] } },
    { _tag: "Type", says: "I read it once more: it is decided, by me", at: ["records", "state"], command: inside("decisions/overdue-test-bill", "read", "--as", "person"), sees: { exit: 0, words: ["decided", "Send a reminder"] } },
  ],
};
