// A founder says how a metric is worked out, Naive works it out from the records, and a figure it cannot work out is
// refused in words that say why (EE-626). Every record says TEST.
//   node packages/daedalus/src/groundwork/run-use.ts packages/naive/test/founder/capabilities/compute-a-metric.use.ts
import { Effect } from "effect";

const NAIVE = ["node", new URL("../../../src/interfaces/cli/naive.ts", import.meta.url).pathname] as const;
const inside = (...words: readonly string[]): readonly string[] => ["env", "-C", "magnanimity", ...NAIVE, ...words];
/** One write as it is typed: the record goes in by a pipe, and the founder is named. */
const write = (route: string, record: object): readonly string[] =>
  ["sh", "-c", 'record=$1; shift; printf "%s" "$record" | "$@"', "sh", JSON.stringify(record), ...inside(route, "write", "--input", "-", "--as", "person", "--by", "Founder")];
const invoice = (n: number, value: number, currency = "USD"): object =>
  ({ id: `test-${n}`, status: "draft", direction: "received", issue_date: "2026-12-01", currency, lines: [{ description: "TEST", line_amount: { value, currency } }], payable_amount: { value, currency } });
const metric = (computation?: object): object => ({
  id: "bills-received", name: "TEST bills received", information_need: "What do our suppliers bill us?", kind: "base", attribute: "the amount payable on each bill",
  unit: "USD", sources: ["finance/invoices"], defined_on: "2026-12-01", status: "proposed", ...(computation ? { computation } : {}),
});
const BILL = "finance/invoices/test-", METRIC = "capabilities/metrics/bills-received", COMPUTE = inside("metrics", "compute", "bills-received");

/** Plain data: the build kit that plays it checks its shape, and nothing here imports the kit (EE-420). */
export const use = {
  id: "compute-a-metric",
  who: "a founder who wants one number they can trust",
  wants: "I pick how the number is worked out, and Naive does the arithmetic from my records",
  world: (given: { readonly folder: string; readonly database?: string }) => Effect.succeed({ ...given, env: {} }),
  steps: [
    { _tag: "Type", says: "I start my business", at: ["harness", "records"], command: [...NAIVE, "new", "magnanimity", "--yes", "--skip-install"], sees: { exit: 0, words: ["Created magnanimity"] } },
    { _tag: "Type", says: "I file a bill", at: ["harness", "records"], command: write(`${BILL}1`, invoice(1, 0.1)), sees: { exit: 0, words: ['"draft": false'] } },
    { _tag: "Type", says: "I file another", at: ["harness", "records"], command: write(`${BILL}2`, invoice(2, 0.2)), sees: { exit: 0, words: ['"draft": false'] } },
    { _tag: "Type", says: "I name the metric and don't say how it is worked out", at: ["harness", "records"], command: write(METRIC, metric()), sees: { exit: 0, words: ['"draft": false'] } },
    { _tag: "Type", says: "I ask for the number, and Naive says what is missing", at: ["harness", "rules"], command: COMPUTE, sees: { exit: 1, words: ["does not say how it is worked out", "count, sum, average or share"] } },
    { _tag: "Type", says: "I pick a sum", at: ["harness", "records"], command: write(METRIC, metric({ function: "sum", field: "payable_amount.value" })), sees: { exit: 0, words: ['"draft": false'] } },
    { _tag: "Type", says: "I ask again, and get the number", at: ["harness", "records"], command: COMPUTE, sees: { exit: 0, words: ["TEST bills received: 0.3 USD", "from 2 records"] } },
    { _tag: "Type", says: "A bill in euros arrives", at: ["harness", "records"], command: write(`${BILL}3`, invoice(3, 5, "EUR")), sees: { exit: 0, words: ['"draft": false'] } },
    { _tag: "Type", says: "Naive does not add euros to dollars", at: ["harness", "rules"], command: COMPUTE, sees: { exit: 1, words: ["test-3 is in EUR", "code does not convert money"] } },
    { _tag: "Type", says: "I look, and only the one good number was kept", at: ["records"], command: ["sh", "-c", "find magnanimity -path '*metric-readings/*.json' | wc -l"], sees: { exit: 0, words: ["1"] } },
  ],
};
