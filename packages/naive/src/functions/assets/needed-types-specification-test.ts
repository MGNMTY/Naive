// Whether the specification of the record types Assets needs (./needed-types.ts, written out in full in
// ./needed-types-catalog.ts) covers what the register found and could be built as it stands. It says
// nothing of whether a type exists, which ./needed-types-test.ts does.
//   node packages/naive/src/functions/assets/needed-types-specification-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readDataModel } from "../../records/index.ts";
import { catalogProblems, schemaOf } from "../../records/record-catalog.ts";
import type { Json } from "../../records/validate.ts";
import { FIXED_ASSET_GAINS, NEEDED, MAINTENANCE_PLAN_GAINS, NO_TYPE, OWNED_ELSEWHERE } from "./needed-types.ts";
import { SHAPES, entryOf, fieldsOf, refusals, sampleOf, type Content, type Row } from "./needed-types-faults-for-tests.ts";
import { ENTRIES, FIXED_ASSET_FIELDS, WAITING } from "./needed-types-catalog.ts";
import register from "./document-contents.json" with { type: "json" };

const rows: readonly Row[] = register.rows as never;
const contents = rows.flatMap((r) => r.contents.map((c) => ({ activity: r.activity, ...c })));
/** The drafted type a content waits for, which the register's note names. */
const waitsFor = (c: Content): string | null => /candidate: ([a-z-]+)/.exec(c.note ?? "")?.[1] ?? null;
const main = readDataModel().records.map((r) => r.id);
const pathsOf = (type: string): ReadonlyMap<string, Readonly<Record<string, unknown>>> => new Map(fieldsOf(schemaOf(entryOf(type), SHAPES)));

/** The contents the register says a type holds, or will hold. */
const heldBy = (type: string): readonly string[] => contents.filter((c) => waitsFor(c) === type || c.holder === type || c.fields.some((f) => f.startsWith(`${type}.`))).map((c) => `${c.activity} ${c.item}`).sort();

test("every drafted type the register waits for is needed, refused or another function's, once", () => {
  const said = [...NEEDED, ...NO_TYPE].map((t) => t.type).concat(Object.keys(OWNED_ELSEWHERE));
  assert.deepEqual([...new Set(said)].sort(), [...said].sort());
  assert.deepEqual(contents.map(waitsFor).filter((t) => t !== null && !said.includes(t)), []);
});
test("a needed type closes exactly the contents the register says it holds", () => {
  for (const t of NEEDED) assert.deepEqual(t.closes.map((c) => `${c.activity} ${c.item}`).sort(), heldBy(t.type), t.type);
});
test("each writer is an activity of Assets, or a process with none under it", () => {
  assert.deepEqual(NEEDED.flatMap((t) => t.writers.filter((w) => !rows.some((r) => r.activity === w)).map((w) => `${t.type} ${w}`)), []);
});

test("what fixed-asset gains closes every content that waited for the drafted asset-book-record", () => {
  assert.deepEqual(FIXED_ASSET_GAINS.closes.map((c) => `${c.activity} ${c.item}`).filter((c) => !heldBy("fixed-asset").includes(c)), []);
  assert.deepEqual(contents.filter((c) => waitsFor(c) === "asset-book-record"), []);
});
test("what the maintenance plan gains closes every content that waited for the drafted capital-plan", () => {
  assert.deepEqual(MAINTENANCE_PLAN_GAINS.closes.map((c) => `${c.activity} ${c.item}`).filter((c) => !heldBy("maintenance-plan").includes(c)), []);
  assert.deepEqual(contents.filter((c) => waitsFor(c) === "capital-plan"), []);
});
test("every needed type is written out in full, once, with the class, the lifecycle and the demanded fields the table gives", () => {
  assert.deepEqual(ENTRIES.map((e) => e.id), NEEDED.map((t) => t.type));
  for (const t of NEEDED) {
    const e = entryOf(t.type);
    assert.deepEqual({ class: e.data, lifecycle: e.lifecycle, required: [...e.required ?? []].sort(), open: e.writer === undefined }, { class: t.class, lifecycle: t.lifecycle, required: [...t.required].sort(), open: t.openTo !== undefined }, t.type);
  }
});
test("the generator would take every type as it is written", () => {
  assert.deepEqual(catalogProblems({ function: "assets", types: [...ENTRIES] }, SHAPES, new Set(main.filter((r) => !NEEDED.some((t) => t.type === r))), (folder) => folder.split("/")[0] ?? null), []);
});
test("every field a content, another function or an addition names is one the type defines", () => {
  const wrong = NEEDED.flatMap((t) => { const has = pathsOf(t.type); return [...t.closes, ...t.serves ?? [], ...(t.adds ? [t.adds] : [])].flatMap((c) => c.fields).filter((f) => !has.has(f)).map((f) => `${t.type}.${f}`); });
  assert.deepEqual([...new Set(wrong)], []);
  const gains = fieldsOf({ properties: FIXED_ASSET_FIELDS }).map(([f]) => f);
  assert.deepEqual(Object.keys(FIXED_ASSET_GAINS.fields).filter((f) => !gains.includes(f)), []);
  assert.deepEqual(gains.filter((f) => !(f in FIXED_ASSET_GAINS.fields) && gains.every((g) => !g.startsWith(`${f}[]`))), [], "a field fixed-asset gains that the table does not explain");
});
test("every field that names a record of another type is a reference, or waits for a type nobody has written yet", () => {
  const wrong = ENTRIES.flatMap((e) => {
    const fields = pathsOf(e.id), refs = new Set((e.refs ?? []).map((r) => r.field)), waits = WAITING.filter((x) => x.type === e.id);
    return [
      ...[...refs, ...waits.map((x) => x.field)].filter((f) => !fields.has(f)).map((f) => `${e.id}.${f} is a reference and no field`),
      // Someone who may be a person or an outside party cannot be one reference, so such a field is left as a name.
      ...[...fields].filter(([f, v]) => /by people record id/.test(String(v["description"])) && !/or by party id/.test(String(v["description"])) && !refs.has(f)).map(([f]) => `${e.id}.${f} names a person and is no reference`),
      ...waits.filter((x) => main.includes(x.to)).map((x) => `${e.id}.${x.field} waits for ${x.to}, which is there`),
    ];
  });
  assert.deepEqual(wrong, []);
});
test("a record with every field filled in is taken, and one that lacks a demanded field or adds one is refused", () => {
  const wrong = NEEDED.flatMap((t) => {
    const schema = schemaOf(entryOf(t.type), SHAPES), whole = sampleOf(schema) as { readonly [k: string]: Json };
    return [
      ...refusals(t.type, schema, whole).map((p) => `${t.type}: ${p}`),
      ...refusals(t.type, schema, { ...whole, ...t.takes }).map((p) => `${t.type} with ${JSON.stringify(t.takes)}: ${p}`),
      ...t.required.filter((r) => refusals(t.type, schema, Object.fromEntries(Object.entries(whole).filter(([k]) => k !== r))).length === 0).map((r) => `${t.type} is taken with no ${r}`),
      ...(refusals(t.type, schema, { ...whole, made_up: 1 }).length ? [] : [`${t.type} takes a field nobody defined`]),
    ];
  });
  assert.deepEqual(wrong, []);
});
