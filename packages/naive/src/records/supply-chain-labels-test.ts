// Seven fields of Supply Chain's records are named like a state (stage, outcome, firmness) and are labels: each says how
// one thing was judged or sorted, and is written once. This holds each to its few words, to a written reason in the
// graph's list, and to no moves of its own. It also holds two choices the documents need: a sourcing plan, and a
// shipment between two places of the business.
//   node packages/naive/src/records/supply-chain-labels-test.ts
import { readFileSync } from "node:fs";
import { statusFields } from "../checks/check-graph-coverage.ts";
import { readDataModel, readSchema, schemaNameOf, SUFFIX } from "./index.ts";
import { validateValue } from "./validate.ts";

let failed = 0;
const expect = (name: string, ok: boolean) => { console.log(`${ok ? "pass" : "FAIL"}  ${name}`); if (!ok) failed++; };

const records = readDataModel().records;
const fileOf = (id: string): string => schemaNameOf(records.find((r) => r.id === id)?.schema ?? "");
/** 0 when the value meets the record type's schema, 1 when the schema refuses it. */
const status = (id: string, value: unknown): number | null => validateValue(fileOf(id), value).status;
const listed: { covered: Record<string, string>; exceptions: Record<string, string> } = JSON.parse(readFileSync(new URL("../checks/graph-coverage.json", import.meta.url), "utf8"));

const plan = { id: "test-plan", kind: "materials", name: "TEST plan", approach: "TEST approach" };
const shipment = { id: "test-shipment", direction: "outbound", lines: [{ item: "test-part", quantity: 2 }] };
const requisition = { id: "test-requisition", requested_by: "test-person", purpose: "TEST purpose", lines: [{ description: "TEST part", quantity: 2 }] };
const inspection = { id: "test-inspection", kind: "incoming", inspected_at: "2026-12-01T09:00:00Z", verdict: "accept" };
const supplier = { id: "test-supplier", name: "TEST supplier", supplies: ["test-part"], status: "approved" };
const review = { reviewed_by: "test-person", reviewed_on: "2026-12-01" };
const judged = { id: "first", on: "2026-12-01" };

/** Each label: its record type, its place, the words it takes, the record around one word, and the kinds of reason that fit it. */
const LABELS: readonly (readonly [string, string, readonly string[], (word: string) => unknown, readonly string[]])[] = [
  ["inspection", "readings[].stage", ["as-found", "as-left"], (w) => ({ ...inspection, readings: [{ characteristic: "TEST length", stage: w }] }), ["classification"]],
  ["procurement-plan", "stage", ["unconstrained", "constrained"], (w) => ({ ...plan, stage: w }), ["classification"]],
  ["procurement-plan", "demand[].firmness", ["firm", "planning"], (w) => ({ ...plan, demand: [{ item: "test-part", quantity: 2, firmness: w }] }), ["classification"]],
  ["requisition", "review.outcome", ["ready", "returned"], (w) => ({ ...requisition, review: { ...review, outcome: w } }), ["payload"]],
  ["shipment", "lines[].disposition.outcome", ["restock", "repair", "salvage", "return-to-supplier", "donate", "recycle", "scrap"], (w) => ({ ...shipment, lines: [{ item: "test-part", quantity: 2, disposition: { outcome: w } }] }), ["payload"]],
  ["supplier", "evaluations[].stage", ["evaluation", "selection", "monitoring", "re-evaluation"], (w) => ({ ...supplier, evaluations: [{ ...judged, stage: w }] }), ["classification"]],
  ["supplier", "evaluations[].outcome", ["accepted", "conditional", "refused"], (w) => ({ ...supplier, evaluations: [{ ...judged, stage: "evaluation", outcome: w }] }), ["grade"]],
];

for (const [id, path, words, around, reasons] of LABELS) {
  const file = `${fileOf(id).replace(SUFFIX, "")}${SUFFIX}`, key = `schema:${file}#${path}`;
  const schema: unknown = readSchema(fileOf(id));
  const field = statusFields(file, schema).find((f) => f.key === key);
  expect(`${id}: ${path} takes ${words.join(", ")} and no other word`, field !== undefined && JSON.stringify([...field.values].sort()) === JSON.stringify([...words].sort()));
  expect(`${id}: a record with each word is taken`, words.every((w) => status(id, around(w)) === 0));
  expect(`${id}: a record with another word for ${path} is refused`, status(id, around(words[0] ?? "")) === 0 && status(id, around("test-other")) === 1);
  const reason = listed.exceptions[key] ?? "";
  expect(`${id}: ${path} is listed as a label with its reason, and not as something that is not built`, reasons.some((r) => reason.startsWith(`${r}: `) && reason.length > r.length + 20) && !(key in listed.covered));
  const moves = schema !== null && typeof schema === "object" && "transitions" in schema ? JSON.stringify(schema.transitions) : "";
  expect(`${id}: the record's own moves are not made on ${path}`, field !== undefined && !moves.includes(`"field":"${path}"`));
}

expect("a procurement plan may be a sourcing plan", status("procurement-plan", { ...plan, kind: "sourcing" }) === 0);
expect("and a kind nobody defined is refused", status("procurement-plan", { ...plan, kind: "test-other" }) === 1);
expect("a shipment may be a transfer between two places of the business", status("shipment", { ...shipment, direction: "transfer" }) === 0);
expect("and a direction nobody defined is refused", status("shipment", { ...shipment, direction: "test-other" }) === 1);
for (const [id, value] of [["procurement-plan", plan], ["shipment", shipment], ["requisition", requisition], ["inspection", inspection], ["supplier", supplier]] as const) {
  expect(`${id}: a record written before these fields existed still holds`, status(id, value) === 0);
}

console.log(failed ? `${failed} failing` : "all hold");
process.exit(failed ? 1 : 0);
