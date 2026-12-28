// A founder pays a bill, books an entry and sets a budget, and Naive refuses or holds what would make the books wrong.
//   node packages/daedalus/src/groundwork/run-use.ts packages/naive/src/functions/finance/keep-the-books-right.use.ts
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
const PERSON = ["--as", "person"], AGENT = ["--as", "agent"];
/** Types a record into a command, the way a founder pipes a file into it. */
const written = (route: string, record: { readonly id: string }, as: readonly string[] = PERSON): readonly string[] =>
  ["sh", "-c", 'printf %s "$1" > record.json; shift; exec "$@"', "sh", JSON.stringify(record), ...inside(`${route}/${record.id}`, "write", "--input", "../record.json", ...as)];

const usd = (value: number) => ({ value, currency: "USD" });
const bill = { id: "test-hosting", status: "issued", direction: "received", issue_date: "2026-12-01", currency: "USD", lines: [{ description: "TEST hosting", line_amount: usd(100) }], payable_amount: usd(100) };
const paid = (id: string) => ({ id, status: "fulfilled", direction: "outgoing", amount: usd(100), invoice: "test-hosting" });
const entry = (credit: number) => ({ id: "test-entry", status: "issued", entry_date: "2026-12-01", lines: [{ account: "test-hosting-cost", debit: usd(100) }, { account: "test-bank", credit: usd(credit) }] });
const budget = (amount: number) => ({
  id: "test-2027", title: "TEST 2027", currency: "USD", scenario: "base", start: "2027-01", end: "2027-12", opening_cash: { amount: 1000, as_of: "2026-12-31", source: "money/_summary" },
  lines: [{ category: "software", period: "2027-01", kind: "spend", amount, source: "assumption: a test figure" }],
});

export const use = {
  id: "keep-the-books-right",
  who: "a founder who keeps the books",
  wants: "A bill is not paid twice, an entry balances, and only a person changes the budget",
  world: (given: object) => Effect.succeed({ ...given, env: {} }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I record a bill of 100 dollars", at: ["harness", "records"], command: written("finance/invoices", bill), sees: { exit: 0, words: ["test-hosting"] } },
    { _tag: "Type", says: "I record that I paid it by card", at: ["harness", "records"], command: written("finance/payments", paid("test-card")), sees: { exit: 0, words: ["test-card"] } },
    { _tag: "Type", says: "I record it as paid a second time, by transfer, and Naive says what is left to pay", at: ["rules"], command: written("finance/payments", paid("test-transfer")), sees: { exit: 1, words: ["test-card (100 USD, paid)", "Left to pay: 0 USD"] } },
    { _tag: "Type", says: "I look: the second payment is not there", at: ["records"], command: inside("finance/payments", "read", "--as", "person"), sees: { exit: 0, words: ["test-card"], not: ["test-transfer"] } },
    { _tag: "Type", says: "I issue an entry whose two sides differ", at: ["rules"], command: written("finance/journal", entry(90)), sees: { exit: 1, words: ["debits come to 100 USD", "credits to 90 USD"] } },
    { _tag: "Type", says: "I put it right and issue it", at: ["harness", "records"], command: written("finance/journal", entry(100)), sees: { exit: 0, words: ["test-entry"] } },
    { _tag: "Type", says: "I set the budget", at: ["harness", "records"], command: written("finance/budget", budget(100)), sees: { exit: 0, words: ["test-2027"] } },
    { _tag: "Type", says: "Finance's agent raises it, and the change waits for me", at: ["identity", "rules"], command: ["env", "MENTURA_ACTOR_ID=finance-agent", ...written("finance/budget", budget(900), AGENT)], sees: { exit: 0, words: ["for a person to accept"] } },
    { _tag: "Type", says: "I look: the budget is as I set it", at: ["records"], command: inside("finance/budget/test-2027", "read", "--as", "person"), sees: { exit: 0, words: ["100"], not: ["900"] } },
    { _tag: "Type", says: "I accept the change", at: ["decisions"], command: inside("accept", "finance/budget/test-2027", "--by", "founder"), sees: { exit: 0, words: [] } },
    { _tag: "Type", says: "I look again: now it is changed", at: ["records"], command: inside("finance/budget/test-2027", "read", "--as", "person"), sees: { exit: 0, words: ["900"] } },
  ],
};
