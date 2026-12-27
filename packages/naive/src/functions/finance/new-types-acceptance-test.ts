// The record types and fields Finance's documents need, on the repository as it is: one test for each type and one for each
// content a new field settles. The 11 types are built and pass, and so do the fields Finance owns. 18 tests are still red,
// because their fields belong to Assets (fixed-asset) and to Marketing and Sales (interaction.invoices). Nobody
// weakens one to make it pass. new-types-test.ts shows that a wrong build does not pass them.
//   node packages/naive/src/functions/finance/new-types-acceptance-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readDataModel } from "../../records/index.ts";
import type { Catalog } from "../../records/record-catalog.ts";
import { registryOf } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { closesOf, contentOf, missing, missingGain, type Node, proposal, read, type World } from "./new-types-for-tests.ts";

const built = read<Catalog>("./record-types.json").types, model = readDataModel().records, registry = registryOf();
const outputs = (activity: string): readonly string[] => {
  const e = elements.find((x) => x.id === activity);
  const named: unknown = !e ? [] : "value" in e.outputs ? e.outputs.value : e.outputs;
  if (!Array.isArray(named)) return [];
  return (named as readonly { readonly record?: { readonly id: string; readonly owed?: string } }[]).flatMap((o) => (o.record && o.record.owed === undefined ? [o.record.id] : []));
};
const today: World = {
  type: (id) => built.find((t) => t.id === id), schema: (id) => registry.get(`${id}.schema.json`) as Node | undefined,
  model: (id) => { const r = model.find((x) => x.id === id); return r && { function: r.function, refs: r.refs ?? [] }; }, writes: outputs, content: contentOf,
};
const holds = (all: readonly string[]): void => assert.ok(!all.length, `${all.slice(0, 3).join("; ")}${all.length > 3 ? `; and ${all.length - 3} more` : ""}`);

for (const t of proposal.types) test(`${t.id} is a record type and settles ${closesOf(t.id).length} contents`, () => holds(missing(t, today)));
for (const f of proposal.fields) test(`${f.type}.${f.field} exists and holds "${f.item}" of ${f.activity}`, () => holds(missingGain(f, today)));
