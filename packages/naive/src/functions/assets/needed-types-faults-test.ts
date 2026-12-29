// Proves the test of the record types Assets needs (./needed-types-test.ts): a made-up build that follows the
// specification passes, and each wrong one is found. Nothing is written: every build lives in this file's memory.
//   node packages/naive/src/functions/assets/needed-types-faults-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readDataModel, readSchema } from "../../records/index.ts";
import { dataModelEntryOf, schemaOf } from "../../records/record-catalog.ts";
import type { Json } from "../../records/validate.ts";
import { FIXED_ASSET_GAINS, MAINTENANCE_PLAN_GAINS, NEEDED, type Needed } from "./needed-types.ts";
import { SHAPES, entryOf, fieldsOf, missingOf, missingOfFixedAsset, missingOfMaintenancePlan, sampleOf, type Entry, type Fragment, type Row, type World } from "./needed-types-faults-for-tests.ts";
import { CAPITAL_LINE_FIELDS, ENTRIES, FIXED_ASSET_FIELDS } from "./needed-types-catalog.ts";
import register from "./document-contents.json" with { type: "json" };

type Open = { [k: string]: unknown };
const copy = <T>(v: T): T => structuredClone(v);
const map = (v: unknown): Open => v as Open;
const model: readonly Entry[] = [...(readDataModel().records as never as Entry[]).filter((r) => !ENTRIES.some((e) => e.id === r.id)), ...ENTRIES.map((e) => dataModelEntryOf(e, "assets", "operations") as Entry)];
const schemas: ReadonlyMap<string, Fragment> = new Map(ENTRIES.map((e) => [e.id, schemaOf(e, SHAPES)] as const));
const asset: Fragment = (() => { const s = map(copy(readSchema("fixed-asset"))); s["properties"] = { ...map(s["properties"]), ...FIXED_ASSET_FIELDS }; return s; })();
const plan: Fragment = (() => { const s = map(copy(readSchema("maintenance-plan"))), line = map(map(map(s["properties"])["capital_lines"])["items"]); line["properties"] = { ...map(line["properties"]), ...CAPITAL_LINE_FIELDS }; return s; })();
const all = [...NEEDED.flatMap((t) => t.closes.map((c) => ({ ...c, type: t.type, writes: t.writers.includes(c.activity) }))), ...FIXED_ASSET_GAINS.closes.map((c) => ({ ...c, type: "fixed-asset", writes: false })), ...MAINTENANCE_PLAN_GAINS.closes.map((c) => ({ ...c, type: "maintenance-plan", writes: false }))];
const rows: readonly Row[] = (register.rows as unknown as readonly Row[]).map((r) => ({ ...r, contents: r.contents.map((x) => {
  const c = all.find((y) => y.activity === r.activity && y.item === x.item);
  return !c ? x : c.writes ? { ...x, state: c.part ? "partly" : "held", fields: c.fields.map((f) => `${c.type}.${f}`) } : { ...x, holder: c.type };
}) }));
/** The register with nothing said to hold those contents, and the data model without the plan's new references: how both stood before the types. */
const unclosed: readonly Row[] = rows.map((r) => ({ ...r, contents: r.contents.map((x) => all.some((y) => y.activity === r.activity && y.item === x.item) ? { item: x.item, state: "absent", fields: [], holder: null } : x) }));
const unreferred: readonly Entry[] = model.map((r) => r.id === "maintenance-plan" ? { ...r, refs: (r.refs ?? []).filter((x) => !MAINTENANCE_PLAN_GAINS.refs.some((g) => g.field === x.field)) } : r);
/** A build that follows the specification. */
const right: World = {
  model: unreferred.map((r) => r.id === "maintenance-plan" ? { ...r, refs: [...r.refs ?? [], ...MAINTENANCE_PLAN_GAINS.refs] } : r), rows,
  schema: (type) => type === "fixed-asset" ? asset : type === "maintenance-plan" ? plan : schemas.get(type) ?? null,
  outputs: (activity) => NEEDED.filter((t) => t.writers.includes(activity)).map((t) => t.type),
  filled: (type) => type === "fixed-asset" ? sampleOf(asset) : type === "maintenance-plan" ? sampleOf(plan) : sampleOf(schemas.get(type) ?? {}),
};
/** The same build with one schema changed. The filled record is made again from the changed schema, as a builder's would be. */
const withSchema = (type: string, change: (_s: Open) => void): World => {
  const s = map(copy(right.schema(type)));
  change(s);
  return { ...right, schema: (t) => t === type ? s : right.schema(t), filled: (t) => t === type ? sampleOf(s) : right.filled(t) };
};
const withEntry = (type: string, change: (_e: Open) => void): World => ({ ...right, model: right.model.map((r) => { if (r.id !== type) return r; const e = copy(r); change(map(e)); return e; }) });
/** The first nested field, or list line, that has the part asked for. */
const deep = (s: Open, has: (_v: Fragment) => boolean): Open => { const f = fieldsOf(s).find(([, v]) => has(v)); assert.ok(f, "the type has such a field"); return map(f[1]); };
const linesOf = (v: Fragment): Open => map(v["items"]);

const FAULTS: Readonly<Record<string, { readonly build: (_t: Needed) => World; readonly says: RegExp; readonly when?: (_t: Needed) => boolean }>> = {
  "has every field by name and takes anything in it": { says: /is not there|and not/, build: (t) => withSchema(t.type, (s) => { s["properties"] = Object.fromEntries(Object.keys(map(s["properties"])).map((k) => [k, {}])); }) },
  "demands one field fewer": { says: /\.required is .* and not/, build: (t) => withSchema(t.type, (s) => { (s["required"] as string[]).pop(); }) },
  "demands nothing inside a list's lines": { says: /\.items\.required is (not there|.* and not)/, when: (t) => fieldsOf(schemas.get(t.type) ?? {}).some(([, v]) => Array.isArray(linesOf(v)?.["required"])), build: (t) => withSchema(t.type, (s) => { linesOf(deep(s, (v) => Array.isArray(linesOf(v)?.["required"])))["required"] = []; }) },
  "takes one more word than a field may say": { says: /\.enum is .* and not/, build: (t) => withSchema(t.type, (s) => { const f = deep(s, (v) => Array.isArray(v["enum"]) && v !== map(s["properties"])["status"]); f["enum"] = [...f["enum"] as Json[], "anything"]; }) },
  "keeps a date as any text": { says: /\.format is not there/, build: (t) => withSchema(t.type, (s) => { delete deep(s, (v) => String(v["format"]).startsWith("date") && v !== map(s["properties"])["updated"])["format"]; }), when: (t) => fieldsOf(schemas.get(t.type) ?? {}).some(([f, v]) => f !== "updated" && String(v["format"]).startsWith("date")) },
  "takes any field at all": { says: /additionalProperties is true and not false/, build: (t) => withSchema(t.type, (s) => { s["additionalProperties"] = true; }) },
  "adds a field nobody specified": { says: /is there and is not specified/, build: (t) => withSchema(t.type, (s) => { map(s["properties"])["score"] = { type: "number" }; }) },
  "moves otherwise than its lifecycle": { says: /transitions/, when: (t) => t.lifecycle !== null, build: (t) => withSchema(t.type, (s) => { delete s["transitions"]; }) },
  "lacks a reference": { says: /is no reference to/, build: (t) => withEntry(t.type, (e) => { (e["refs"] as unknown[]).pop(); }) },
  "is of the other class": { says: /says data is/, build: (t) => withEntry(t.type, (e) => { e["data"] = t.class === "master" ? "transactional" : "master"; }) },
  "lets another function write it, or shuts one out that must": { says: /says writer is/, build: (t) => withEntry(t.type, (e) => { if (t.openTo) e["writer"] = "function"; else delete e["writer"]; }) },
  "is written by nobody": { says: /does not list it as an output/, build: () => ({ ...right, outputs: () => [] }) },
  "is said to hold the whole of a content it holds only in part": { says: /is not partly held by/, when: (t) => t.closes.some((c) => c.part), build: () => ({ ...right, rows: right.rows.map((r) => ({ ...r, contents: r.contents.map((x) => x.state === "partly" ? { ...x, state: "held" } : x) })) }) },
  "leaves the register as it was": { says: /is not held by/, build: () => ({ ...right, rows: unclosed }) },
  "has no filled test record": { says: /holds no filled record/, build: () => ({ ...right, filled: () => undefined }) },
  "has a test record with only the demanded fields": { says: /its filled test record gives no/, build: (t) => ({ ...right, filled: (x) => Object.fromEntries(Object.entries(map(right.filled(x))).filter(([k]) => k === "id" || entryOf(t.type).required?.includes(k))) as Json }), when: (t) => t.closes.some((c) => c.fields.some((f) => !t.required.includes(f.split(/[.[]/)[0] ?? ""))) },
};

test("a build that follows the specification passes, for every type, for fixed-asset and for the maintenance plan", () => {
  assert.deepEqual([...NEEDED.flatMap((t) => missingOf(t, right).map((m) => `${t.type}: ${m}`)), ...missingOfFixedAsset(right), ...missingOfMaintenancePlan(right)], []);
});
for (const [says, f] of Object.entries(FAULTS)) test(`a type that ${says} is found`, () => {
  const can = NEEDED.filter((t) => f.when?.(t) ?? true);
  assert.ok(can.length > 0, "at least one type can have this fault");
  assert.deepEqual(can.filter((t) => !missingOf(t, f.build(t)).some((m) => f.says.test(m))).map((t) => t.type), []);
});
test("a type that waits for another to exist has to refer to it once it does", () => {
  const t = NEEDED.find((x) => x.type === "workplace-layout");
  assert.ok(t);
  assert.deepEqual(missingOf(t, { ...right, model: [...model, { id: "design-specification" }] }), ["specification is no reference to design-specification"]);
});
test("a maintenance plan whose lines lack a new field, or a reference, is found", () => {
  const found = (w: World, says: RegExp): boolean => missingOfMaintenancePlan(w).some((m) => says.test(m));
  assert.ok(found(withSchema("maintenance-plan", (s) => { delete map(map(map(map(s["properties"])["capital_lines"])["items"])["properties"])["guaranteed_by"]; }), /has no capital_lines/));
  assert.ok(found({ ...right, model: unreferred }, /is no reference to people/));
  assert.ok(found({ ...right, filled: () => ({}) }, /gives no capital_lines/));
});
test("fixed-asset with a field it gains missing, taking anything, or never filled is found", () => {
  const found = (w: World, says: RegExp): boolean => missingOfFixedAsset(w).some((m) => says.test(m));
  assert.ok(found(withSchema("fixed-asset", (s) => { delete map(s["properties"])["moves"]; }), /has no moves/));
  assert.ok(found(withSchema("fixed-asset", (s) => { map(s["properties"])["worth"] = {}; }), /worth\.type is not there/));
  assert.ok(found({ ...right, filled: () => ({}) }, /gives no in_use_on/));
  assert.ok(found({ ...right, rows: unclosed }, /is not held by/));
});
