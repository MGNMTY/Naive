// The record types Assets needs (./needed-types.ts), held to the definitions, the elements and the register. The cases
// named "specification" pass today: they show that the specification covers what the register found and nothing else.
// Each case named by a type fails today, because none of these types is on main.
//   node packages/naive/src/functions/assets/needed-types-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { parseFieldPath, schemaHasPath } from "../../core/field-path.ts";
import { readDataModel, readSchema } from "../../records/index.ts";
import { isOwed } from "../../records/record-type.ts";
import { type Json, validateValue } from "../../records/validate.ts";
import { isProposed, isVerified } from "../metamodel/element.ts";
import { elements } from "./elements.ts";
import { FIXED_ASSET_GAINS, NEEDED, NO_TYPE, OWNED_ELSEWHERE, TO_CHOOSE } from "./needed-types.ts";
import { TEST_RECORDS } from "./test-records.ts";
import register from "./document-contents.json" with { type: "json" };
import own from "./record-types.json" with { type: "json" };

type Content = { readonly item: string; readonly state: string; readonly note?: string; readonly holder?: string | null; readonly fields: readonly string[] };
type Row = { readonly activity: string; readonly contents: readonly Content[] };
type Own = { readonly id: string; readonly writer?: string; readonly data?: string; readonly lifecycle?: string | null; readonly required?: readonly string[] };
const rows: readonly Row[] = register.rows as never;
const contentOf = (activity: string, item: string): Content | undefined => rows.find((r) => r.activity === activity)?.contents.find((c) => c.item === item);
const contents = rows.flatMap((r) => r.contents.map((c) => ({ activity: r.activity, ...c })));
/** The drafted type a content waits for, which the register's note names. */
const waitsFor = (c: Content): string | null => /candidate: ([a-z-]+)/.exec(c.note ?? "")?.[1] ?? null;
const outputs = (x: unknown): readonly { readonly record: unknown }[] => (isProposed(x) || isVerified(x) ? x.value as never : []);

test("specification: every drafted type the register waits for is needed, refused, put to Torian or another function's, once", () => {
  const said = [...NEEDED, ...NO_TYPE, ...TO_CHOOSE].map((t) => t.type).concat(Object.keys(OWNED_ELSEWHERE));
  assert.deepEqual([...said].sort(), [...new Set(contents.map(waitsFor).filter((t): t is string => t !== null))].sort());
});
test("specification: a needed type closes exactly the contents the register says wait for it", () => {
  for (const t of NEEDED) assert.deepEqual(t.closes.map((c) => `${c.activity} ${c.item}`).sort(), contents.filter((c) => waitsFor(c) === t.type).map((c) => `${c.activity} ${c.item}`).sort(), t.type);
});
test("specification: each writer is an activity of Assets, or a process with none under it", () => {
  assert.deepEqual(NEEDED.flatMap((t) => t.writers.filter((w) => !rows.some((r) => r.activity === w)).map((w) => `${t.type} ${w}`)), []);
});

test("specification: what fixed-asset gains closes exactly the contents that wait for the drafted asset-book-record", () => {
  assert.deepEqual(FIXED_ASSET_GAINS.closes.map((c) => `${c.activity} ${c.item}`).sort(), contents.filter((c) => waitsFor(c) === "asset-book-record").map((c) => `${c.activity} ${c.item}`).sort());
});
test("fixed-asset: holds when it was put to use, where it moved, what it is worth and how its cost is spread", () => {
  const schema = readSchema("fixed-asset") as never;
  const missing = [...new Set([...Object.keys(FIXED_ASSET_GAINS.fields), ...FIXED_ASSET_GAINS.closes.flatMap((c) => c.fields)])].filter((f) => !schemaHasPath(schema, parseFieldPath(f) ?? []));
  const open = FIXED_ASSET_GAINS.closes.filter((c) => {
    const at = contentOf(c.activity, c.item);
    return at?.holder !== "fixed-asset" && !(at?.state === "held" && c.fields.every((f) => at.fields.includes(`fixed-asset.${f}`)));
  }).map((c) => `${c.activity} ${c.item}`);
  assert.deepEqual({ missing, open }, { missing: [], open: [] });
});

for (const t of NEEDED) test(`${t.type}: ${t.fact}`, () => {
  const wrong: string[] = [], no = (is: boolean, why: string): void => { if (!is) wrong.push(why); };
  const defined = (own.types as readonly Own[]).find((o) => o.id === t.type);
  no(defined !== undefined, "record-types.json does not define it");
  if (defined) {
    no(defined.data === t.class, `it is ${defined.data} data and should be ${t.class}`);
    no((defined.lifecycle ?? null) === t.lifecycle, `its lifecycle is ${defined.lifecycle} and should be ${t.lifecycle}`);
    no((defined.writer === undefined) === (t.openTo !== undefined), t.openTo ? `it names a writer, so the door refuses ${t.openTo.join(", ")}` : "it names no writer, so another function could write it");
    no(t.required.every((r) => defined.required?.includes(r)), `it does not demand each of ${t.required.join(", ")}`);
  }
  const built = readDataModel().records.some((r) => r.id === t.type) && existsSync(new URL(`../../records/${t.type}.schema.json`, import.meta.url));
  no(built, "it has no schema, so the door refuses it and it has no table");
  if (built) {
    const schema = readSchema(t.type) as never;
    for (const f of new Set([...t.closes.flatMap((c) => c.fields), ...(t.serves ?? []).flatMap((c) => c.fields), ...(t.adds?.fields ?? [])])) no(schemaHasPath(schema, parseFieldPath(f) ?? []), `it has no field ${f}`);
    const filled = TEST_RECORDS[t.type] as { readonly [k: string]: Json } | undefined;
    no(filled !== undefined && validateValue(`${t.type}.schema.json`, filled).status === 0, "test-records.ts holds no filled record of it that the validator takes, so the Postgres test does not write one");
    if (filled && t.takes) no(validateValue(`${t.type}.schema.json`, { ...filled, ...t.takes }).status === 0, `it does not take ${JSON.stringify(t.takes)}`);
    for (const r of t.required) if (filled) no(validateValue(`${t.type}.schema.json`, Object.fromEntries(Object.entries(filled).filter(([k]) => k !== r))).status !== 0, `a record with no ${r} is taken`);
  }
  for (const w of t.writers) {
    const out = outputs(elements.find((e) => e.id === w)?.outputs).map((o) => o.record).find((r) => (r as { readonly id?: string }).id === t.type);
    no(out !== undefined, `${w} does not list it as an output`);
    if (out !== undefined) no(!isOwed(out as never), `${w} still owes it, and should import the type`);
  }
  for (const c of t.closes) {
    const at = contentOf(c.activity, c.item);
    if (t.writers.includes(c.activity)) no(at?.state === "held" && c.fields.every((f) => at.fields.includes(`${t.type}.${f}`)), `${c.activity} "${c.item}" is not held by it`);
    else no(at?.holder === t.type, `${c.activity} "${c.item}" does not name it as the holder`);
  }
  assert.deepEqual(wrong, []);
});
