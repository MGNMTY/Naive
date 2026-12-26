// The acceptance tests of the record types Human Capital's documents need (new-types.ts, new-record-types.json). RED ON
// PURPOSE: a type fails here until a person agreed it and it is built, written by its activities and named in the register.
// The built type is compared with the proposed one whole: every field with its type, limits and words, every required
// field, and every reference. Only descriptions may differ. Nobody weakens one of these to make it pass.
//   node packages/naive/src/functions/human-capital/new-types-acceptance-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readDataModel } from "../../records/index.ts";
import type { Catalog } from "../../records/record-catalog.ts";
import { registryOf } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { closesOf, contentOf, differences, missing, type Node, onMain, partAt, proposal, type Ref, unsettled, type World } from "./new-types-for-tests.ts";
import { CHOICES } from "./new-types.ts";

const short = (all: readonly string[]): string => `${all.slice(0, 3).join("; ")}${all.length > 3 ? `; and ${all.length - 3} more` : ""}`;
const built = (JSON.parse(readFileSync(new URL("./record-types.json", import.meta.url), "utf8")) as Catalog).types;
const registry = registryOf(), model: readonly { readonly id: string; readonly refs?: readonly Ref[] }[] = readDataModel().records;
const outputs = (activity: string): readonly string[] => {
  const e = elements.find((x) => x.id === activity);
  if (!e || !("value" in e.outputs) || !Array.isArray(e.outputs.value)) return [];
  return (e.outputs.value as readonly { readonly record?: { readonly id: string; readonly owed?: string } }[]).flatMap((o) => (o.record && o.record.owed === undefined ? [o.record.id] : []));
};
const today: World = {
  type: (id) => built.find((t) => t.id === id), schema: (id) => registry.get(`${id}.schema.json`) as Node | undefined, refs: (id) => model.find((r) => r.id === id)?.refs ?? [],
  writes: outputs, content: contentOf,
};

for (const t of proposal.types) test(`${t.id} is a record type and settles ${closesOf(t.id).length} contents`, () => { const m = missing(t, today); assert.ok(!m.length, short(m)); });
for (const [id, fields] of Object.entries(proposal.added)) test(`${id} has ${Object.keys(fields).join(" and ")}`, () => {
  const m = [...Object.entries(fields).flatMap(([path, want]) => { const got = partAt(today.schema(id), path); return got ? differences(want, got, path) : [`it has no ${path}`]; }), ...unsettled(id, today)];
  assert.ok(!m.length, short(m));
});
// Either answer to a choice settles its contents, so this asks only that some record type that exists holds each one.
for (const [id, c] of Object.entries(CHOICES)) test(`${id}: ${c.question} Its ${closesOf(id).length} contents have a holder`, () => {
  const open = closesOf(id).filter((x) => { const i = contentOf(x.activity, x.item); return i?.state !== "held" && !(i?.holder && onMain.has(i.holder)); });
  assert.ok(!open.length, short(open.map((x) => `${x.activity} "${x.item}"`)));
});
