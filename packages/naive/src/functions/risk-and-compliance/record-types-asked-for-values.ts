// What the tests of record-types-asked-for.ts read: the whole schema each type asked for has to have, a test value of
// each kind of field, and values each kind has to refuse. Every value here is a test value.

import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import type { Item, Register } from "../../checks/check-document-contents.ts";
import { readJson } from "../../core/effect/fs.ts";
import { parseFieldPath } from "../../core/field-path.ts";
import { readDataModel, ROOT } from "../../records/index.ts";
import type { SchemaFragment } from "../../records/record-catalog.ts";
import { schemaOf } from "../../engine/generators/generate.ts";
import type { AskedFor, Change, Content, Kind } from "./record-types-asked-for.ts";

/** Reads the document control register. A test runs it, at the edge. */
export const readRegister = readJson(join(ROOT, "packages/naive/src/functions/risk-and-compliance/document-contents.json")).pipe(Effect.map((r) => r as Register));
export const named = (c: Content): string => `${c.activity} content ${c.at}`;
export const itemOf = (register: Register, c: Content): Item => {
  const item = register.rows.find((r) => r.activity === c.activity)?.contents[c.at];
  assert.ok(item, `the register has ${named(c)}`);
  return item;
};
export const typeOf = (id: string) => readDataModel().records.find((r) => r.id === id);
export const pointsAt = (k: Kind): string | null => (typeof k === "string" ? null : "id" in k ? k.id : "ids" in k ? k.ids : null);

const ID = { type: "string", pattern: "^[a-z0-9-]+$" };
const TEXT = { type: "string", minLength: 1 };
const CURRENCY = { type: "string", pattern: "^[A-Z]{3}$" };

/** One plain kind: its schema, a value it takes, and values it refuses. */
const PLAIN: Readonly<Record<Extract<Kind, string>, { readonly schema: SchemaFragment; readonly right: unknown; readonly wrong: readonly unknown[] }>> = {
  "text": { schema: TEXT, right: "Test words", wrong: ["", 7] },
  "texts": { schema: { type: "array", items: TEXT }, right: ["Test words"], wrong: ["Test words", [""], [7]] },
  "day": { schema: { type: "string", format: "date" }, right: "2027-05-20", wrong: ["last week", "2027-13-40", 20270520] },
  "chance": { schema: { type: "number", minimum: 0, maximum: 1 }, right: 0.1, wrong: [-0.1, 1.1, "likely"] },
  "amount": { schema: { type: "number", minimum: 0 }, right: 100, wrong: [-1, "100"] },
  "years": { schema: { type: "number", exclusiveMinimum: 0 }, right: 7, wrong: [0, "seven"] },
  "currency": { schema: CURRENCY, right: "USD", wrong: ["dollars", "usd"] },
  "money": {
    schema: { type: "object", required: ["value", "currency"], additionalProperties: false, properties: { value: { type: "number", minimum: 0 }, currency: CURRENCY } },
    right: { value: 100, currency: "USD" },
    wrong: [100, { value: 100 }, { currency: "USD" }, { value: -1, currency: "USD" }, { value: "100", currency: "USD" }, { value: 100, currency: "dollars" }, { value: 100, currency: "USD", note: "x" }],
  },
  "yes-no": { schema: { type: "boolean" }, right: true, wrong: ["yes", 1] },
  "country": { schema: { type: "string", pattern: "^[A-Z]{2}$" }, right: "US", wrong: ["Texas", "US-TX"] },
  "place": { schema: { type: "string", pattern: "^[A-Z]{2}(-[A-Z0-9]{1,3})?$" }, right: "US-TX", wrong: ["Texas", "us"] },
  "web-address": { schema: { type: "string", pattern: "^https?://" }, right: "https://example.com/rules", wrong: ["the state's page", ""] },
  "evidence-ids": { schema: { type: "array", minItems: 1, items: ID }, right: ["e1"], wrong: [[], ["Not an id"], "e1"] },
};

export const kindSchema = (k: Kind): SchemaFragment => (typeof k === "string" ? PLAIN[k].schema
  : "one_of" in k ? { enum: [...k.one_of] } : "ids" in k ? { type: "array", items: ID } : ID);
const sample = (k: Kind): unknown => (typeof k === "string" ? PLAIN[k].right : "one_of" in k ? k.one_of[0] : "ids" in k ? ["test-a"] : "test-a");
/** Values a field of this kind has to refuse. */
export const wrongOf = (k: Kind): readonly unknown[] => (typeof k === "string" ? PLAIN[k].wrong
  : "one_of" in k ? ["test-of-no-such-value"] : "ids" in k ? ["test-a", ["Not an id"]] : ["Not an id", ["test-a"]]);

type Names = readonly { readonly name: string; readonly list: boolean }[];
const namesOf = (path: string): Names =>
  (parseFieldPath(path) ?? []).flatMap((s, i, all) => (s.k === "field" ? [{ name: s.name, list: all[i + 1]?.k === "each" }] : []));

type Shape = { readonly fields: AskedFor["fields"]; readonly required: readonly string[]; readonly not_empty?: readonly string[]; readonly person_acts?: readonly string[] };

/** The schema of everything under one path: closed, with what it requires. The top is the path "". */
const under = (t: Shape, at: string): SchemaFragment => {
  const start = at === "" ? "" : `${at}.`;
  const inside = [...new Set(Object.keys(t.fields).filter((f) => f.startsWith(start)).map((f) => f.slice(start.length).split(".")[0]!))];
  const bare = (n: string): string => n.replace(/\[\]$/, "");
  const required = inside.map(bare).filter((n) => t.required.includes(start + n));
  return {
    type: "object",
    ...(required.length > 0 ? { required } : {}),
    additionalProperties: false,
    properties: Object.fromEntries(inside.map((n) => {
      const path = start + n, field = t.fields[path];
      const least = t.not_empty?.includes(bare(path)) ? { minItems: 1 } : {};
      if (field) return [bare(n), { ...kindSchema(field[0]), ...least, ...(t.person_acts?.includes(path) ? { "x-person-act": true } : {}) }];
      return [bare(n), n.endsWith("[]") ? { type: "array", ...least, items: under(t, path) } : under(t, path)];
    })),
  };
};
/** The schema a type asked for has to have for its own fields, with no descriptions. */
export const wholeSchema = (t: Shape): SchemaFragment => under(t, "");

/** A built schema with its descriptions left out and each list of required fields sorted, so that only what it takes is compared. */
export const plain = (schema: unknown): unknown => {
  if (Array.isArray(schema)) return schema.map(plain);
  if (typeof schema !== "object" || schema === null) return schema;
  return Object.fromEntries(Object.entries(schema).flatMap(([k, v]) => {
    if (k === "description") return [];
    if (k === "required" && Array.isArray(v)) return [[k, v.map(String).toSorted()]];
    if (k === "properties") return [[k, Object.fromEntries(Object.entries(v as object).map(([n, p]) => [n, plain(p)]))]];
    return [[k, plain(v)]];
  }));
};

type Rec = Record<string, unknown>;
/** The object that holds the last name of a path, making each group and each list of one on the way. */
const holderOf = (record: Rec, names: Names): Rec => {
  let at = record;
  for (const { name, list } of names.slice(0, -1)) at = list ? ((at[name] ??= [{}]) as Rec[])[0]! : ((at[name] ??= {}) as Rec);
  return at;
};
/** A whole test record of the type. `change` alters the group or list item that holds one field, given that field's own name. */
export const recordOf = (t: Shape, change?: readonly [path: string, (holder: Rec, name: string) => void]): Rec => {
  const out: Rec = { id: "test-a" };
  for (const [path, [kind]] of Object.entries(t.fields)) {
    const names = namesOf(path);
    holderOf(out, names)[names.at(-1)!.name] = sample(kind);
  }
  if (change) {
    const names = namesOf(change[0]);
    change[1](holderOf(out, names), names.at(-1)!.name);
  }
  return out;
};

/** The type of another function that one choice waits for. Its case is in record-types-that-wait-test.ts. */
export const WAITS_FOR = "crisis-arrangement";

/** Holds the fields a change adds to the schema the specification writes out, and the rest of the type to what it requires today. */
export const adds = (change: Change, requiredToday: readonly string[]): void => {
  const asked = wholeSchema(change)["properties"] as Readonly<Record<string, unknown>>;
  const built = schemaOf(change.type);
  for (const [name, schema] of Object.entries(asked)) assert.deepEqual(plain(built.properties[name]), plain(schema), `${change.type}.${name}`);
  assert.deepEqual([...(built.required ?? [])].toSorted(), [...requiredToday].toSorted(), `${change.type} asks for what it asks for today`);
};
