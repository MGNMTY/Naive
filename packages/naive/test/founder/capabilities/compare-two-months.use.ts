// A founder compares this month's bills with last month's: the metric names the date that puts a bill in a month, and a
// bill without that date is left out and counted (EE-627). Every record says TEST, and the day is set to 2026-12-16.
//   node packages/daedalus/src/groundwork/run-use.ts packages/naive/test/founder/capabilities/compare-two-months.use.ts
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../src/interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** One write as it is typed: the record goes in by a pipe, and the founder is named. */
const write = (route: string, record: object): readonly string[] =>
  ["sh", "-c", 'record=$1; shift; printf "%s" "$record" | "$@"', "sh", JSON.stringify(record), ...inside(route, "write", "--input", "-", "--as", "person", "--by", "Founder")];
const invoice = (n: number, value: number, issue_date: string, due_date?: string): object =>
  ({ id: `test-${n}`, status: "draft", direction: "received", issue_date, ...(due_date ? { due_date } : {}), currency: "USD", lines: [{ description: "TEST", line_amount: { value, currency: "USD" } }], payable_amount: { value, currency: "USD" } });
const metric = (dated_by: string): object => ({
  id: "bills", name: "TEST bills", information_need: "What do our suppliers bill us each month?", kind: "base", attribute: "the amount payable on each bill",
  unit: "USD", frequency: "monthly", sources: ["finance/invoices"], defined_on: "2026-11-01", status: "proposed", computation: { function: "sum", field: "payable_amount.value", dated_by },
});
const BILL = "finance/invoices/test-";
const kept = { exit: 0, words: ['"draft": false'] };

/** Plain data: the build kit that plays it checks its shape, and nothing here imports the kit (EE-420). */
export const use = {
  id: "compare-two-months",
  who: "a founder who wants to see whether a number is moving",
  wants: "I see this month beside last month, and I'm told which bills could not be counted",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: { NAIVE_NOW: "2026-12-16T12:00:00Z" } }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I file November's bill", at: ["harness", "records"], command: write(`${BILL}1`, invoice(1, 40, "2026-11-20", "2026-12-20")), sees: kept },
    { _tag: "Type", says: "I file December's bill, with no due date on it", at: ["harness", "records"], command: write(`${BILL}2`, invoice(2, 25, "2026-12-03")), sees: kept },
    { _tag: "Type", says: "I say that the issue date counts", at: ["harness", "records"], command: write("capabilities/metrics/bills", metric("issue_date")), sees: kept },
    { _tag: "Type", says: "I ask for this month", at: ["harness", "records"], command: inside("metrics", "compute", "bills"), sees: { exit: 0, words: ["TEST bills: 25 USD for 2026-12-01 to 2026-12-16", "from 1 record"] } },
    { _tag: "Type", says: "I ask for last month", at: ["harness", "records"], command: inside("metrics", "compute", "bills", "--on", "2026-11-30"), sees: { exit: 0, words: ["TEST bills: 40 USD for 2026-11-01 to 2026-11-30", "from 1 record"] } },
    { _tag: "Type", says: "I ask for a month from before I defined the number", at: ["harness", "rules"], command: inside("metrics", "compute", "bills", "--on", "2026-10-15"), sees: { exit: 1, words: ["was over before its definition took force on 2026-11-01"] } },
    { _tag: "Type", says: "I name a second number, by the day a bill is due", at: ["harness", "records"], command: write("capabilities/metrics/bills-due", { ...metric("due_date"), id: "bills-due", name: "TEST bills due" }), sees: kept },
    { _tag: "Type", says: "I ask for it, and Naive says one bill has no due date", at: ["harness", "records"], command: inside("metrics", "compute", "bills-due"), sees: { exit: 0, words: ["TEST bills due: 40 USD", "left out: 1 with no due_date"] } },
  ],
};
