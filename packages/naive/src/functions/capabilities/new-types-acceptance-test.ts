// The record types and fields Capabilities' documents need (new-record-types.ts), asked of the repository. It fails for each
// one until a person has agreed it and it is built, with the whole schema as proposed. new-types-test.ts shows that the
// check it runs (new-types-check-for-tests.ts) passes a right build and refuses wrong ones.
//   node packages/naive/src/functions/capabilities/new-types-acceptance-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { registryOf } from "../../records/validate.ts";
import { elements } from "./elements.ts";
import { proposal } from "./new-record-types.ts";
import { built, closesOf, contentOf, missing, missingAsk, missingField, named, type Node, type World } from "./new-types-check-for-tests.ts";

const registry = registryOf();
const outputs = (activity: string): readonly string[] => {
  const e = elements.find((x) => x.id === activity);
  if (!e || !("value" in e.outputs) || !Array.isArray(e.outputs.value)) return [];
  return (e.outputs.value as readonly { readonly record?: { readonly id: string; readonly owed?: string } }[]).flatMap((o) => (o.record && o.record.owed === undefined ? [o.record.id] : []));
};
const today: World = { type: (id) => built.find((t) => t.id === id), schema: (id) => registry.get(`${id}.schema.json`) as Node | undefined, writes: outputs, content: contentOf };
const none = (m: readonly string[]): void => assert.ok(!m.length, `${m.slice(0, 3).join("; ")}${m.length > 3 ? `; and ${m.length - 3} more` : ""}`);

for (const t of proposal.types) test(`${t.id} is a record type and settles ${closesOf(t.id).length} contents`, () => none(missing(t, today)));
for (const a of proposal.adds) test(`${a.type} has ${a.path} and settles ${a.closes.length} contents`, () => none(missingField(a, today)));
test(`the ${proposal.reuse.length} contents a record on main holds name it as their holder`, () => {
  none(proposal.reuse.filter((r) => { const i = contentOf(r.activity, r.item); return i?.holder !== r.type && !i?.fields.some((f) => f.startsWith(`${r.type}.`)); }).map(named));
});
const fieldOf = (a: { readonly type: string; readonly field: string }): string => `${a.type}.${a.field}`;
for (const field of new Set(proposal.asks.map(fieldOf))) {
  const asks = proposal.asks.filter((a) => fieldOf(a) === field);
  test(`${field}, asked of ${asks[0]?.owner}, holds ${asks.length} contents`, () => none(asks.flatMap((a) => missingAsk(a, today))));
}
