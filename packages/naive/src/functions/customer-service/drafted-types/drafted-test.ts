// The drafted types hold together: each would pass the catalog's own rules, repeats no fact a type on main holds,
// names real contents of the register, and defines every field it says closes one.
//   node packages/naive/src/functions/customer-service/drafted-types/drafted-test.ts

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { definesPath } from "../../../checks/check-document-contents.ts";
import { schemaHasPath } from "../../../core/field-path.ts";
import { PACKAGE_FUNCTION } from "../../../core/venture-paths.ts";
import { readDataModel } from "../../../records/index.ts";
import { catalogProblems, schemaOf, type Shapes } from "../../../records/record-catalog.ts";
import { drafted, elsewhere, reused } from "./drafted.ts";

type Item = { readonly item: string; readonly state: string; readonly note?: string };
type Row = { readonly activity: string; readonly contents: readonly Item[] };
const read = (path: string): unknown => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const { rows } = read("../document-contents.json") as { readonly rows: readonly Row[] };
const { shapes } = read("../../../records/lifecycle-shapes.json") as { readonly shapes: Shapes };
const onMain = new Set(readDataModel().records.map((r) => r.id));
const closes = drafted.flatMap((d) => d.closes.map((c) => ({ ...c, type: d.entry.id })));

test("each type would pass the catalog's rules, and none is in the catalog yet", () => {
  const entries = drafted.map((d) => d.entry);
  assert.deepEqual(catalogProblems({ function: "customer-service", types: entries }, shapes, onMain, (folder) => PACKAGE_FUNCTION[folder.split("/")[0] ?? ""] ?? null), []);
  assert.deepEqual(entries.filter((e) => onMain.has(e.id)).map((e) => e.id), []);
});

test("every field a type says closes a content, and every field it refers from, is in its schema", () => {
  assert.deepEqual(drafted.flatMap(({ entry, closes: cs }) => {
    const schema = schemaOf(entry, shapes);
    return [...cs.flatMap((c) => c.fields), ...(entry.refs ?? []).map((r) => r.field)].filter((f) => !schemaHasPath(schema, f)).map((f) => `${entry.id}.${f}`);
  }), []);
});

test("every type has a writer among the activities, and each content it closes is in the register, once", () => {
  assert.deepEqual(drafted.filter((d) => !d.closes.some((c) => c.by === "writes")).map((d) => d.entry.id), []);
  const all = [...closes, ...elsewhere];
  assert.deepEqual(all.filter((c) => !rows.some((r) => r.activity === c.activity && r.contents.some((i) => i.item === c.item))).map((c) => `${c.activity}: ${c.item}`), []);
  assert.equal(new Set(all.map((c) => `${c.activity}: ${c.item}`)).size, all.length);
});

test("no content of the register that waits on one of these drafts is forgotten", () => {
  const names = [...drafted.map((d) => d.entry.id), reused.draft];
  const waiting = rows.flatMap((r) => r.contents.filter((i) => i.state !== "held" && names.some((n) => i.note?.includes(n))).map((i) => `${r.activity}: ${i.item}`));
  const known = new Set([...closes, ...elsewhere].map((c) => `${c.activity}: ${c.item}`));
  assert.deepEqual(waiting.filter((w) => !known.has(w)), []);
});

test("the draft that becomes no type has every field on the type that replaces it, but the ones it names", () => {
  assert.ok(onMain.has(reused.type));
  assert.deepEqual(Object.values(reused.fields).filter((f) => !definesPath(reused.type, f)), []);
  assert.deepEqual(Object.keys(reused.missing).filter((f) => definesPath(reused.type, f)), []);
});
