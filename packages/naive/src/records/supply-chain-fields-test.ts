// A line of a plan's demand may describe what is needed before there is an item for it, but never leaves out both.
//   node packages/naive/src/records/supply-chain-fields-test.ts
import { readDataModel, schemaNameOf } from "./index.ts";
import { validateValue } from "./validate.ts";

let failed = 0;
const expect = (name: string, ok: boolean) => { console.log(`${ok ? "pass" : "FAIL"}  ${name}`); if (!ok) failed++; };
const records = readDataModel().records;
/** 0 when the value meets the record type's schema, 1 when the schema refuses it. */
const status = (id: string, value: unknown): number | null => validateValue(schemaNameOf(records.find((r) => r.id === id)?.schema ?? ""), value).status;

const plan = (line: Record<string, unknown>) => ({ id: "test-plan", kind: "materials", name: "TEST plan", approach: "TEST approach", demand: [{ quantity: 2, ...line }] });
expect("a demand line may name an item", status("procurement-plan", plan({ item: "test-part" })) === 0);
expect("a demand line may describe what has no item yet", status("procurement-plan", plan({ description: "TEST part" })) === 0);
expect("a demand line with neither is refused", status("procurement-plan", plan({})) === 1);

console.log(failed ? `${failed} failing` : "all hold");
process.exit(failed ? 1 : 0);
