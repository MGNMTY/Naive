// The vendor list shows how each supplier was judged, what went wrong on an order, and the contract and the first promised
// date beside each order. A business that holds none of these sees no empty table. Rendered as a founder reads it, from
// a test supplier and a test order that meet their schemas, on a copy of the coaching example.
//   node packages/naive/src/functions/supply-chain/vendor-list-test.ts
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runPromise } from "../../core/effect/run.ts";
import { render } from "../../engine/render-document.ts";
import { schemaNameOf } from "../../records/index.ts";
import { validateValue } from "../../records/validate.ts";

const repo = new URL("../../../../../", import.meta.url).pathname;
let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const tmp = mkdtempSync(join(tmpdir(), "vendor-list-test-")), business = join(tmp, "steadfast");
cpSync(join(repo, "packages/naive/src/records/examples/coaching/ventures/steadfast"), business, { recursive: true });

const supplier = { id: "test-supplier", name: "TEST supplier", supplies: ["test-part"], status: "approved" };
const order = { id: "test-order", supplier: "test-supplier", lines: [{ item: "test-part", quantity: 2, unit_price: 5 }], currency: "USD", status: "sent" };
const judged = { ...supplier, evaluations: [{ id: "first", stage: "selection", on: "2026-11-03", by: "test-buyer", outcome: "conditional", reason: "TEST reason" }] };
const troubled = {
  ...order, contract: "test-contract", first_promised_on: "2026-11-20", lines: [{ ...order.lines[0], category: "test-category" }],
  exceptions: [{ id: "short", kind: "short", item: "test-part", quantity: 1, found_on: "2026-11-21", description: "TEST one unit was missing", action: "replace", agreed_by: "test-buyer", settled_on: "2026-11-25", settlement: "TEST the unit came" }],
};
const put = (folder: string, value: { id: string }) => { mkdirSync(join(business, "supply-chain", folder), { recursive: true }); writeFileSync(join(business, "supply-chain", folder, `${value.id}.json`), JSON.stringify(value)); };
const shown = async (): Promise<string> => { await runPromise(render(business, "vendor-list", "md", { now: "2026-12-01T00:00:00Z" })); return readFileSync(join(business, "artifacts/vendor-list-reading-copy.md"), "utf8"); };
/** The part of the page under one title, up to the next title. */
const under = (page: string, title: string): string => page.split(`\n## ${title}\n`)[1]?.split("\n## ")[0] ?? "";
const holds = (part: string, words: readonly string[]): boolean => words.every((w) => part.includes(w));

try {
  for (const [file, value] of [["supplier.schema.json", judged], ["purchase-order.schema.json", troubled], ["supplier.schema.json", supplier], ["purchase-order.schema.json", order]] as const) expect(`the test record meets ${file}`, validateValue(schemaNameOf(file), value).status === 0);

  put("suppliers", supplier); put("purchase-orders", order);
  const before = await shown();
  expect("the supplier and the order are on the page", holds(under(before, "Suppliers"), ["TEST supplier"]) && holds(under(before, "Purchase orders"), ["test-order"]), before);
  expect("a business that judged no supplier and had no problem sees neither table", !before.includes("How each supplier was judged") && !before.includes("What went wrong on an order"), before);

  put("suppliers", judged); put("purchase-orders", troubled);
  const page = await shown();
  const reviews = under(page, "How each supplier was judged"), problems = under(page, "What went wrong on an order");
  expect("each time a supplier was judged: whom, for what, when, by whom, the outcome and why", holds(reviews, ["TEST supplier", "selection", "2026-11-03", "test-buyer", "conditional", "TEST reason"]), reviews);
  expect("each problem on an order: which order, what, how many, when found, what was agreed, by whom and how it ended", holds(problems, ["test-order", "short", "test-part", "1", "2026-11-21", "TEST one unit was missing", "replace", "test-buyer", "2026-11-25", "TEST the unit came"]), problems);
  expect("beside each order its contract and the date first promised", holds(under(page, "Purchase orders"), ["test-contract", "2026-11-20"]), page);
  expect("beside each line its order and its category", holds(under(page, "What was ordered"), ["test-order", "test-category"]), page);
} finally { rmSync(tmp, { recursive: true, force: true }); }

console.log(failed ? `${failed} failing` : "the vendor list: all hold");
process.exitCode = failed ? 1 : 0;
