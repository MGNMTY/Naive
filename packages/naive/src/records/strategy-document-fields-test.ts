// The four fields the long-term strategy and the customer experience strategy draw on, so both can be documents and
// not records: the markets a unit serves, what drives a metric, and, for each stage of a customer journey, whether it
// is a moment that matters and what the customer thinks and feels there.
//   node packages/naive/src/records/strategy-document-fields-test.ts
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readDataModel, schemaNameOf } from "./index.ts";
import { validateValue } from "./validate.ts";

let failed = 0;
const expect = (name: string, ok: boolean) => { console.log(`${ok ? "pass" : "FAIL"}  ${name}`); if (!ok) failed++; };

const records = readDataModel().records;
/** 0 when the value meets the record type's schema, 1 when the schema refuses it. */
const status = (id: string, value: unknown): number | null => {
  const schema = records.find((r) => r.id === id)?.schema;
  return schema ? validateValue(schemaNameOf(schema), value).status : null;
};

const unit = { id: "east-shop", name: "East shop" };
const metric = { id: "repeat-orders", name: "Repeat orders", information_need: "Do customers come back?", kind: "base", attribute: "orders after the first", unit: "count" };
const journey = (stage: object) => ({ id: "first-order", name: "First order", stages: [{ id: "delivery", name: "Delivery", ...stage }] });

/** Each field: the record type, values its schema takes, and values it refuses. */
const FIELDS: readonly (readonly [string, string, readonly unknown[], readonly unknown[]])[] = [
  ["org-unit", "markets", [{ ...unit, markets: ["local-families", "offices"] }], [{ ...unit, markets: ["Local families"] }, { ...unit, markets: "offices" }]],
  ["metric", "drivers", [{ ...metric, drivers: ["how late the delivery is"] }], [{ ...metric, drivers: [""] }, { ...metric, drivers: "how late the delivery is" }]],
  ["customer-journey", "stages[].moment_that_matters", [journey({ moment_that_matters: true }), journey({ moment_that_matters: false })], [journey({ moment_that_matters: "yes" })]],
  ["customer-journey", "stages[].thinks_and_feels", [journey({ thinks_and_feels: "Worried it will come late" })], [journey({ thinks_and_feels: "" })]],
];

for (const [id, field, taken, refused] of FIELDS) {
  expect(`${id}: ${field} is taken`, taken.every((v) => status(id, v) === 0));
  expect(`${id}: a ${field} of the wrong shape is refused`, refused.every((v) => status(id, v) === 1));
}
for (const [id, value] of [["org-unit", unit], ["metric", metric], ["customer-journey", journey({})]] as const) {
  expect(`${id}: a record written before the field existed still holds`, status(id, value) === 0);
}

// The link is held on a business's own records: check-ventures.ts runs on a copy of the software example.
const CHECK = "packages/naive/src/checks/check-ventures.ts";
const root = join(import.meta.dirname, "../../../..");
/** What check-ventures.ts says of the software example with one segment, offices, and a unit that serves `markets`. */
const checked = (markets: readonly string[]): { readonly ok: boolean, readonly said: string } => {
  const dir = mkdtempSync(join(tmpdir(), "unit-markets-"));
  try {
    cpSync(join(root, "packages/naive/src/records/examples/software"), dir, { recursive: true });
    for (const [folder, value] of [["marketing/segments", { id: "offices", name: "Offices" }], ["people/org-units", { ...unit, markets }]] as const) {
      mkdirSync(join(dir, "ventures/relay", folder), { recursive: true });
      writeFileSync(join(dir, "ventures/relay", folder, `${value.id}.json`), JSON.stringify(value));
    }
    const run = spawnSync("node", [join(root, CHECK), dir], { encoding: "utf8" });
    return { ok: run.status === 0, said: run.stdout + run.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
expect("the data model links a unit's markets to segments, and names the check that holds the link", !!records.find((r) => r.id === "org-unit")?.refs?.some((ref) => ref.field === "markets[]" && ref.to === "segment" && ref.checked_by === CHECK));
expect("a unit that serves a segment the business holds passes", checked(["offices"]).ok);
const unknown = checked(["offices", "schools"]);
expect("a unit that serves a segment the business does not hold is refused by name", !unknown.ok && unknown.said.includes("east-shop") && unknown.said.includes("schools") && !unknown.said.includes("offices"));

console.log(failed ? `${failed} failed` : "strategy document fields: all pass");
process.exitCode = failed ? 1 : 0;
